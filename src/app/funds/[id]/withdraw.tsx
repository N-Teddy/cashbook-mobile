import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { useCategories } from '@/features/categories/hooks/use-categories';
import {
  resolveFundColor,
  resolveFundIcon,
} from '@/features/funds/constants/funds-presets.constants';
import { useFund, useFundBreakdown, useWithdrawFund } from '@/features/funds/hooks/use-funds';
import { withdrawFundSchema } from '@/features/funds/validation/funds.schemas';
import { usePeople } from '@/features/people/hooks/use-people';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function FundWithdrawScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  const { data: profiles = [] } = useProfiles();
  const { data: fund, isLoading: isFundLoading } = useFund(id || '');
  const { data: breakdown, isLoading: isBreakdownLoading } = useFundBreakdown(id || '');
  const { data: accounts = [] } = useAccounts();
  const { data: people = [] } = usePeople();
  const { data: categories = [] } = useCategories();
  const withdrawMutation = useWithdrawFund();

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currency = currentProfile?.currency?.toUpperCase() || fund?.currency || 'XAF';

  const activeAccounts = useMemo(() => {
    return accounts.filter((a) => !a.archivedAt);
  }, [accounts]);

  const activePeople = useMemo(() => {
    return people.filter((p) => !p.archivedAt);
  }, [people]);

  // Determine physical accounts holding money for this fund (UC-707)
  const holdingAccounts = useMemo(() => {
    return (breakdown?.accountBreakdown || []).filter((h) => Number(h.allocatedAmount) > 0.001);
  }, [breakdown]);

  const hasSingleHoldingAccount = holdingAccounts.length === 1;
  const singleHolding = hasSingleHoldingAccount ? holdingAccounts[0] : null;

  // Form State
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [amountText, setAmountText] = useState('');
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Auto-select when single holding account exists or initialize default
  useEffect(() => {
    if (hasSingleHoldingAccount && singleHolding) {
      if (selectedAccountId !== singleHolding.accountId) {
        setSelectedAccountId(singleHolding.accountId);
      }
    } else if (!selectedAccountId && holdingAccounts.length > 1) {
      setSelectedAccountId(holdingAccounts[0].accountId);
    } else if (!selectedAccountId && activeAccounts.length > 0) {
      const defaultAcc = activeAccounts.find((a) => a.isDefault)?.id || activeAccounts[0]?.id || '';
      setSelectedAccountId(defaultAcc);
    }
  }, [hasSingleHoldingAccount, singleHolding, holdingAccounts, activeAccounts, selectedAccountId]);

  const accentColor = fund?.color || resolveFundColor(fund?.type);
  const iconName = resolveFundIcon(fund?.type);
  const amount = Number(amountText) || 0;
  const currentFundBalance = fund?.currentBalance ?? 0;
  const isFundEmpty = currentFundBalance <= 0;

  const selectedAccount = activeAccounts.find((a) => a.id === selectedAccountId);
  const accountBalance = Number(selectedAccount?.currentBalance || 0);

  const selectedHoldingAccount = holdingAccounts.find((h) => h.accountId === selectedAccountId);
  const allocatedInSelected = selectedHoldingAccount
    ? Number(selectedHoldingAccount.allocatedAmount)
    : currentFundBalance;

  const isFundOverdrawn = amount > currentFundBalance;
  const isHoldingOverdrawn = holdingAccounts.length > 1 && amount > allocatedInSelected;
  const isAccountOverdrawn = selectedAccount && amount > accountBalance;

  const handleSubmit = async () => {
    if (!fund) return;
    setError(null);

    if (isFundEmpty) {
      setError(`Cannot spend from this fund because available balance is 0 ${currency}.`);
      return;
    }

    if (isFundOverdrawn) {
      setError(
        `Withdrawal amount (${amount.toLocaleString()} ${currency}) exceeds available fund balance (${currentFundBalance.toLocaleString()} ${currency}).`,
      );
      return;
    }

    if (isHoldingOverdrawn) {
      setError(
        `Amount (${amount.toLocaleString()} ${currency}) exceeds allocated balance in '${selectedAccount?.name}' (${allocatedInSelected.toLocaleString()} ${currency}).`,
      );
      return;
    }

    if (!selectedAccountId) {
      setError('Please select a physical source account.');
      return;
    }

    const payload = {
      accountId: selectedAccountId,
      amount,
      personId: selectedPersonId || undefined,
      categorySlug: selectedCategorySlug || undefined,
      description: description.trim() || undefined,
    };

    const validation = withdrawFundSchema.safeParse(payload);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || 'Please check your inputs.');
      return;
    }

    try {
      await withdrawMutation.mutateAsync({
        id: fund.id,
        payload,
      });

      appAlert({
        title: 'Spending Recorded',
        message: `Successfully recorded spending of ${amount.toLocaleString()} ${currency} from '${fund.name}'.`,
      });
      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to record spending.');
    }
  };

  if ((isFundLoading || isBreakdownLoading) && !fund) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  if (!fund) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={{ color: Palette.textSecondary }}>Fund not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Spend from Fund</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {isFundEmpty && (
          <View style={styles.emptyBalanceBanner}>
            <Ionicons name="warning-outline" size={20} color="#DC2626" />
            <View style={{ flex: 1 }}>
              <Text style={styles.emptyBalanceTitle}>Zero Available Balance</Text>
              <Text style={styles.emptyBalanceText}>
                This fund currently has 0 {currency}. You cannot spend until money is deposited or
                reallocated into it.
              </Text>
            </View>
          </View>
        )}

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Source Fund Banner */}
        <View style={styles.sourceFundCard}>
          <View style={[styles.sourceIconSquircle, { backgroundColor: `${accentColor}18` }]}>
            <Ionicons name={iconName} size={24} color={accentColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sourceFundLabel}>SPENDING PURPOSE</Text>
            <Text style={styles.sourceFundName}>{fund.name}</Text>
            <View style={styles.fundBalanceRow}>
              <Text style={styles.fundBalanceValue}>
                {currentFundBalance.toLocaleString()} {currency}
              </Text>
              <Text style={styles.fundBalanceSubtitle}>available</Text>
            </View>
          </View>
        </View>

        {/* Amount Input */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>1. Amount to Spend</Text>
        <View
          style={[
            styles.amountCard,
            (isFundOverdrawn || isHoldingOverdrawn) && styles.amountCardDanger,
            isFundEmpty && styles.cardDisabled,
          ]}
        >
          <View style={styles.amountHeaderRow}>
            <Text style={styles.fieldLabel}>AMOUNT ({currency}) *</Text>
            {isFundOverdrawn && <Text style={styles.insufficientBadge}>Exceeds Fund</Text>}
            {!isFundOverdrawn && isHoldingOverdrawn && (
              <Text style={styles.insufficientBadge}>Exceeds Account Allocation</Text>
            )}
          </View>
          <TextInput
            style={[
              styles.amountInput,
              (isFundOverdrawn || isHoldingOverdrawn) && { color: '#DC2626' },
            ]}
            value={amountText}
            onChangeText={(txt) => {
              setAmountText(txt);
              setError(null);
            }}
            placeholder="0"
            keyboardType="numeric"
            editable={!isFundEmpty}
            placeholderTextColor={Palette.textSecondary}
          />
          {isFundOverdrawn && (
            <Text style={styles.inlineWarningText}>
              Fund balance is {currentFundBalance.toLocaleString()} {currency}.
            </Text>
          )}
          {!isFundOverdrawn && isHoldingOverdrawn && (
            <Text style={styles.inlineWarningText}>
              This fund only holds {allocatedInSelected.toLocaleString()} {currency} in '
              {selectedAccount?.name}'.
            </Text>
          )}
        </View>

        {/* Physical Source Account Section */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
          2. Physical Source Account *
        </Text>

        {/* Case A: Fund resides solely in ONE physical account -> Locked card, no selection needed */}
        {hasSingleHoldingAccount && singleHolding ? (
          <View style={styles.soleAccountCard}>
            <View style={styles.soleAccountTop}>
              <View style={styles.soleAccountIconCircle}>
                <Ionicons name="wallet-outline" size={20} color={Palette.forestGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.soleAccountTagRow}>
                  <Text style={styles.soleAccountTag}>SOLE HOLDING POCKET</Text>
                  <View style={styles.autoSelectedBadge}>
                    <Ionicons name="checkmark-circle" size={13} color="#059669" />
                    <Text style={styles.autoSelectedText}>Auto-selected</Text>
                  </View>
                </View>
                <Text style={styles.soleAccountName}>{singleHolding.accountName}</Text>
                <Text style={styles.soleAccountBalance}>
                  Entire {currentFundBalance.toLocaleString()} {currency} balance of this fund
                  resides in this account.
                </Text>
              </View>
            </View>
          </View>
        ) : holdingAccounts.length > 1 ? (
          /* Case B: Fund resides in MULTIPLE accounts -> User must select where money is leaving from */
          <>
            <Text style={styles.sectionSubtitle}>
              This fund is distributed across multiple physical pockets. Select which account
              disburses the cash:
            </Text>
            <View style={styles.accountsList}>
              {holdingAccounts.map((hAcc) => {
                const isSelected = selectedAccountId === hAcc.accountId;
                const totalAcc = activeAccounts.find((a) => a.id === hAcc.accountId);
                return (
                  <TouchableOpacity
                    key={hAcc.accountId}
                    style={[styles.accountCard, isSelected && styles.accountCardSelected]}
                    onPress={() => {
                      setSelectedAccountId(hAcc.accountId);
                      setError(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                    />
                    <View style={{ flex: 1, marginLeft: Spacing.two }}>
                      <Text style={styles.accountCardName}>{hAcc.accountName}</Text>
                      <Text style={styles.accountCardAllocated}>
                        In this fund: {Number(hAcc.allocatedAmount).toLocaleString()} {currency}
                      </Text>
                      {totalAcc && (
                        <Text style={styles.accountCardBal}>
                          Total Account Balance:{' '}
                          {Number(totalAcc.currentBalance || 0).toLocaleString()}{' '}
                          {totalAcc.currency}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : (
          /* Case C: Fallback to all active accounts */
          <>
            <Text style={styles.sectionSubtitle}>
              Select which physical account disburses the funds
            </Text>
            <View style={styles.accountsList}>
              {activeAccounts.map((acc) => {
                const isSelected = selectedAccountId === acc.id;
                const bal = Number(acc.currentBalance || 0);
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.accountCard, isSelected && styles.accountCardSelected]}
                    onPress={() => {
                      setSelectedAccountId(acc.id);
                      setError(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                    />
                    <View style={{ flex: 1, marginLeft: Spacing.two }}>
                      <Text style={styles.accountCardName}>{acc.name}</Text>
                      <Text style={styles.accountCardBal}>
                        Balance: {bal.toLocaleString()} {acc.currency}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {isAccountOverdrawn && (
          <View style={[styles.warningBox, { marginTop: Spacing.two }]}>
            <Ionicons name="information-circle-outline" size={16} color="#D97706" />
            <Text style={styles.warningBoxText}>
              Note: This amount exceeds physical balance ({accountBalance.toLocaleString()}{' '}
              {currency}) of '{selectedAccount?.name}'.
            </Text>
          </View>
        )}

        {/* Optional Person / Payee Link */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
          3. Paid To / Payee (Optional)
        </Text>
        <Text style={styles.sectionSubtitle}>
          Optionally associate this expense with a contact or vendor
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.peopleRow}
        >
          <TouchableOpacity
            style={[styles.personChip, selectedPersonId === null && styles.personChipSelected]}
            onPress={() => setSelectedPersonId(null)}
            activeOpacity={0.8}
          >
            <Ionicons
              name="person-outline"
              size={14}
              color={selectedPersonId === null ? Palette.white : Palette.textSecondary}
            />
            <Text
              style={[
                styles.personChipText,
                selectedPersonId === null && styles.personChipTextSelected,
              ]}
            >
              No Person / General
            </Text>
          </TouchableOpacity>

          {activePeople.map((person) => {
            const isChosen = selectedPersonId === person.id;
            return (
              <TouchableOpacity
                key={person.id}
                style={[styles.personChip, isChosen && styles.personChipSelected]}
                onPress={() => setSelectedPersonId(person.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.personChipText, isChosen && styles.personChipTextSelected]}>
                  {person.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Optional Category Link */}
        {categories.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
              4. Expense Category (Optional)
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesRow}
            >
              <TouchableOpacity
                style={[
                  styles.categoryChip,
                  selectedCategorySlug === null && styles.categoryChipSelected,
                ]}
                onPress={() => setSelectedCategorySlug(null)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategorySlug === null && styles.categoryChipTextSelected,
                  ]}
                >
                  None
                </Text>
              </TouchableOpacity>

              {categories.map((cat) => {
                const isChosen = selectedCategorySlug === cat.slug;
                return (
                  <TouchableOpacity
                    key={cat.id || cat.slug}
                    style={[styles.categoryChip, isChosen && styles.categoryChipSelected]}
                    onPress={() => setSelectedCategorySlug(cat.slug)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[styles.categoryChipText, isChosen && styles.categoryChipTextSelected]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        )}

        {/* Description / Notes */}
        <View style={[styles.fieldGroup, { marginTop: Spacing.four }]}>
          <Text style={styles.fieldLabel}>PURPOSE / REASON (OPTIONAL)</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="e.g. Purchased workshop equipment, travel tickets..."
            placeholderTextColor={Palette.textSecondary}
            multiline
            numberOfLines={2}
          />
        </View>
      </ScrollView>

      {/* Floating Bottom Button */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            (withdrawMutation.isPending || isFundEmpty || isFundOverdrawn || isHoldingOverdrawn) &&
              styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={
            withdrawMutation.isPending || isFundEmpty || isFundOverdrawn || isHoldingOverdrawn
          }
          activeOpacity={0.85}
        >
          {withdrawMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="arrow-up-circle" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>
                {isFundEmpty ? 'No Available Balance' : 'Record Spending'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.warmCream,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  backButton: {
    padding: Spacing.one,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  headerRightSpacer: {
    width: 32,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
  },
  emptyBalanceBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: Spacing.three,
    borderRadius: 14,
    marginBottom: Spacing.three,
    gap: 10,
  },
  emptyBalanceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },
  emptyBalanceText: {
    fontSize: 12,
    color: '#B91C1C',
    marginTop: 2,
    lineHeight: 17,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: Spacing.three,
    borderRadius: 12,
    marginBottom: Spacing.three,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
  sourceFundCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  sourceIconSquircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  sourceFundLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  sourceFundName: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: 1,
  },
  fundBalanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 2,
  },
  fundBalanceValue: {
    fontSize: 14,
    color: '#D97706',
    fontWeight: '800',
  },
  fundBalanceSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginBottom: Spacing.two,
  },
  amountCard: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  amountCardDanger: {
    borderColor: '#F87171',
    backgroundColor: '#FEF2F2',
  },
  cardDisabled: {
    opacity: 0.6,
  },
  amountHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  insufficientBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  amountInput: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    paddingVertical: Spacing.one,
  },
  inlineWarningText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
    marginTop: 4,
  },
  soleAccountCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#86EFAC',
    padding: Spacing.three,
  },
  soleAccountTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  soleAccountIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soleAccountTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  soleAccountTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
    letterSpacing: 0.5,
  },
  autoSelectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  autoSelectedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  soleAccountName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  soleAccountBalance: {
    fontSize: 12,
    color: '#166534',
    marginTop: 2,
    lineHeight: 16,
  },
  accountsList: {
    gap: 8,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  accountCardSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreenLight,
  },
  accountCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  accountCardAllocated: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginTop: 2,
  },
  accountCardBal: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 10,
    gap: 6,
  },
  warningBoxText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  peopleRow: {
    gap: 8,
    paddingVertical: 4,
  },
  personChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: 6,
  },
  personChipSelected: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  personChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  personChipTextSelected: {
    color: Palette.white,
  },
  categoriesRow: {
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  categoryChipSelected: {
    backgroundColor: Palette.forestGreenDark,
    borderColor: Palette.forestGreenDark,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  categoryChipTextSelected: {
    color: Palette.white,
  },
  fieldGroup: {
    marginBottom: Spacing.three,
  },
  textInput: {
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 14,
    color: Palette.forestGreenDark,
  },
  textArea: {
    height: 64,
    textAlignVertical: 'top',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Palette.warmCream,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97706',
    height: 52,
    borderRadius: 16,
    gap: Spacing.two,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.5,
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
    letterSpacing: -0.2,
  },
});
