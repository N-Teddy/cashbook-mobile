import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { useFunds } from '@/features/funds/hooks/use-funds';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useCreateSharedFund } from '@/features/shared-funds/hooks/use-shared-funds';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function NewSharedFundScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();
  const { data: profiles = [] } = useProfiles();
  const { data: accounts = [] } = useAccounts();
  const { data: funds = [] } = useFunds();
  const createMutation = useCreateSharedFund();

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currency = currentProfile?.currency?.toUpperCase() || 'XAF';

  // Active Physical Accounts
  const activeAccounts = useMemo(() => {
    return accounts.filter((a) => !a.archivedAt);
  }, [accounts]);

  // Active Purpose Funds
  const activeFunds = useMemo(() => {
    return funds.filter((f) => !f.archivedAt);
  }, [funds]);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmountText, setTargetAmountText] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    activeAccounts.find((a) => a.isDefault)?.id || activeAccounts[0]?.id || '',
  );
  const [allowWithdrawals, setAllowWithdrawals] = useState(true);
  const [isRefundable, setIsRefundable] = useState(true);
  const [selectedFundId, setSelectedFundId] = useState<string>('');

  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!name.trim()) {
      setError('Please provide a name for this shared collection pool.');
      return;
    }

    if (!selectedAccountId) {
      setError('A default receiving account is required so we know where cash will be deposited.');
      return;
    }

    const targetAmount = targetAmountText.trim()
      ? Number(targetAmountText.replace(/,/g, ''))
      : undefined;
    if (targetAmount !== undefined && (isNaN(targetAmount) || targetAmount < 0)) {
      setError('Please enter a valid target goal amount.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      targetAmount,
      defaultAccountId: selectedAccountId || undefined,
      allowWithdrawals,
      isRefundable,
      fundId: selectedFundId || undefined,
    };

    try {
      const created = await createMutation.mutateAsync(payload);
      appAlert({
        title: 'Shared Pool Created',
        message: `'${name.trim()}' is now open for collaborative contributions.`,
      });
      router.replace(`/shared-funds/${created.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to create shared fund.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Shared Pool</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Intro Hero */}
        <View style={styles.headerArea}>
          <View style={styles.heroIconCircle}>
            <Ionicons name="people" size={32} color={Palette.forestGreen} />
          </View>
          <Text style={styles.title}>Collaborative Fund</Text>
          <Text style={styles.subtitle}>
            Collect contributions from multiple people for church harvesters, family events, group
            trips, or community projects.
          </Text>
        </View>

        {/* Error Notification */}
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Section 1: Basic Info */}
        <View style={styles.card}>
          <Text style={styles.cardHeaderTitle}>COLLECTION DETAILS</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>POOL NAME *</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Church Harvest 2026, Family Beach Trip"
              placeholderTextColor={Palette.textSecondary}
              maxLength={100}
            />
          </View>

          <View style={[styles.fieldGroup, { marginTop: Spacing.three }]}>
            <Text style={styles.fieldLabel}>DESCRIPTION (OPTIONAL)</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add details, collection goals, or organizers..."
              placeholderTextColor={Palette.textSecondary}
              multiline
              numberOfLines={3}
              maxLength={500}
            />
          </View>

          <View style={[styles.fieldGroup, { marginTop: Spacing.three }]}>
            <Text style={styles.fieldLabel}>TARGET COLLECTION GOAL (OPTIONAL)</Text>
            <View style={styles.amountInputRow}>
              <Text style={styles.currencyBadge}>{currency}</Text>
              <TextInput
                style={styles.amountInput}
                value={targetAmountText}
                onChangeText={setTargetAmountText}
                placeholder="0"
                placeholderTextColor={Palette.textSecondary}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>

        {/* Section 2: Physical Financial Routing */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>FINANCIAL ROUTING (OPTIONAL)</Text>
          <Text style={styles.fieldHint}>
            Optionally set a default account. You can collect into or spend from any account when
            recording transactions.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>DEFAULT RECEIVING ACCOUNT (OPTIONAL)</Text>
            <View style={styles.accountsGrid}>
              <TouchableOpacity
                style={[styles.accountOption, !selectedAccountId && styles.accountOptionSelected]}
                onPress={() => setSelectedAccountId('')}
                activeOpacity={0.8}
              >
                <View style={styles.accountOptionHeader}>
                  <Ionicons
                    name={!selectedAccountId ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={!selectedAccountId ? Palette.forestGreen : Palette.textSecondary}
                  />
                  <Text
                    style={[
                      styles.accountOptionName,
                      !selectedAccountId && styles.accountOptionNameSelected,
                    ]}
                  >
                    None (Choose per contribution)
                  </Text>
                </View>
              </TouchableOpacity>

              {activeAccounts.map((account) => {
                const isSelected = selectedAccountId === account.id;
                return (
                  <TouchableOpacity
                    key={account.id}
                    style={[styles.accountOption, isSelected && styles.accountOptionSelected]}
                    onPress={() => setSelectedAccountId(account.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.accountOptionHeader}>
                      <Ionicons
                        name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                      />
                      <Text
                        style={[
                          styles.accountOptionName,
                          isSelected && styles.accountOptionNameSelected,
                        ]}
                      >
                        {account.name}
                      </Text>
                    </View>
                    <Text style={styles.accountOptionBalance}>
                      {(account.currentBalance ?? 0).toLocaleString()} {account.currency}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Optional Link to Purpose Envelope */}
          {activeFunds.length > 0 && (
            <View style={[styles.fieldGroup, { marginTop: Spacing.four }]}>
              <Text style={styles.fieldLabel}>LINK TO PURPOSE ENVELOPE (OPTIONAL)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.fundsPillsRow}
              >
                <TouchableOpacity
                  style={[styles.fundPill, !selectedFundId && styles.fundPillSelected]}
                  onPress={() => setSelectedFundId('')}
                >
                  <Text
                    style={[styles.fundPillText, !selectedFundId && styles.fundPillTextSelected]}
                  >
                    None (Standalone)
                  </Text>
                </TouchableOpacity>
                {activeFunds.map((fund) => {
                  const isSelected = selectedFundId === fund.id;
                  return (
                    <TouchableOpacity
                      key={fund.id}
                      style={[styles.fundPill, isSelected && styles.fundPillSelected]}
                      onPress={() => setSelectedFundId(fund.id)}
                    >
                      <Text
                        style={[styles.fundPillText, isSelected && styles.fundPillTextSelected]}
                      >
                        {fund.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Section 3: Collection Rules & Policy Lock */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>RULES & POLICIES</Text>

          {/* Allow Withdrawals */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextGroup}>
              <Text style={styles.toggleTitle}>Allow Withdrawals & Spending</Text>
              <Text style={styles.toggleSubtitle}>
                Permits organizers to record disbursements or expense withdrawals before pool
                closure.
              </Text>
            </View>
            <Switch
              value={allowWithdrawals}
              onValueChange={setAllowWithdrawals}
              trackColor={{ false: Palette.cardBorder, true: Palette.forestGreen }}
              thumbColor={Palette.white}
            />
          </View>

          <View style={styles.divider} />

          {/* Refund Policy Lock */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextGroup}>
              <View style={styles.policyTitleRow}>
                <Text style={styles.toggleTitle}>Allow Refunds / Refundable</Text>
                <View style={styles.lockBadge}>
                  <Ionicons name="lock-closed" size={10} color="#B45309" />
                  <Text style={styles.lockBadgeText}>PERMANENT LOCK</Text>
                </View>
              </View>
              <Text style={styles.toggleSubtitle}>
                Permits individual contribution refunds and cancellation refunds.
              </Text>
            </View>
            <Switch
              value={isRefundable}
              onValueChange={setIsRefundable}
              trackColor={{ false: Palette.cardBorder, true: Palette.forestGreen }}
              thumbColor={Palette.white}
            />
          </View>

          {/* Policy Callout Alert */}
          <View style={[styles.policyCallout, !isRefundable && styles.policyCalloutWarning]}>
            <Ionicons
              name={isRefundable ? 'information-circle' : 'warning'}
              size={18}
              color={isRefundable ? Palette.forestGreen : '#B45309'}
            />
            <Text
              style={[styles.policyCalloutText, !isRefundable && styles.policyCalloutTextWarning]}
            >
              {isRefundable
                ? 'This setting is permanently locked once created. Contributors can be refunded individually or upon pool cancellation.'
                : 'Warning: Setting this pool to Non-Refundable permanently disables all contributor and cancellation refunds. This cannot be modified later.'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Pinned Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitButton, createMutation.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={createMutation.isPending}
          activeOpacity={0.85}
        >
          {createMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="people" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>Create Shared Pool</Text>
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
  headerArea: {
    alignItems: 'center',
    marginBottom: Spacing.four,
    marginTop: Spacing.one,
  },
  heroIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
    textAlign: 'center',
    marginBottom: Spacing.one,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: Spacing.two,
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
  card: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: Spacing.three,
  },
  fieldGroup: {
    marginBottom: Spacing.two,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    marginBottom: 6,
  },
  fieldHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 16,
    marginBottom: Spacing.three,
  },
  textInput: {
    backgroundColor: Palette.warmCream,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    fontSize: 15,
    color: Palette.forestGreenDark,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.warmCream,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
  },
  currencyBadge: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginRight: Spacing.two,
  },
  amountInput: {
    flex: 1,
    paddingVertical: Spacing.two + 2,
    fontSize: 16,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  accountsGrid: {
    gap: Spacing.two,
  },
  accountOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.three,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.warmCream,
  },
  accountOptionSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: '#F0FDF4',
  },
  accountOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountOptionName: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  accountOptionNameSelected: {
    color: Palette.forestGreenDark,
    fontWeight: '700',
  },
  accountOptionBalance: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  warningNotice: {
    fontSize: 13,
    color: '#DC2626',
    fontStyle: 'italic',
  },
  fundsPillsRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  fundPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.warmCream,
    marginRight: 8,
  },
  fundPillSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreen,
  },
  fundPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: Palette.textSecondary,
  },
  fundPillTextSelected: {
    color: Palette.white,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  toggleTextGroup: {
    flex: 1,
    paddingRight: Spacing.three,
  },
  policyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  toggleSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 16,
    marginTop: 2,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  lockBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#B45309',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
    marginVertical: Spacing.two,
  },
  policyCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FDF4',
    padding: Spacing.three,
    borderRadius: 12,
    marginTop: Spacing.three,
    gap: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  policyCalloutWarning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  policyCalloutText: {
    flex: 1,
    fontSize: 12,
    color: '#15803D',
    lineHeight: 17,
  },
  policyCalloutTextWarning: {
    color: '#92400E',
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
    backgroundColor: Palette.forestGreen,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
    letterSpacing: -0.2,
  },
});
