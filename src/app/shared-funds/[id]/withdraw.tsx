import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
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
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useRecordWithdrawal, useSharedFund } from '@/features/shared-funds/hooks/use-shared-funds';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function RecordWithdrawalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeProfileId } = useAuth();

  const { data: sharedFund, isLoading: isFundLoading } = useSharedFund(id || '');
  const { data: accounts = [] } = useAccounts();
  const { data: profiles = [] } = useProfiles();
  const recordWithdrawalMutation = useRecordWithdrawal();

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const defaultCurrency =
    sharedFund?.defaultAccount?.currency || currentProfile?.currency?.toUpperCase() || 'XAF';

  const activeAccounts = useMemo(() => {
    return accounts.filter((a) => !a.archivedAt);
  }, [accounts]);

  // Form State
  const [amountText, setAmountText] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    sharedFund?.defaultAccountId ||
      activeAccounts.find((a) => a.isDefault)?.id ||
      activeAccounts[0]?.id ||
      '',
  );
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const availableBalance = sharedFund?.currentBalance ?? 0;

  const handleMaxAmount = () => {
    setAmountText(availableBalance.toString());
  };

  const handleSubmit = async () => {
    setError(null);

    const amount = Number(amountText.replace(/,/g, ''));
    if (!amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid positive withdrawal amount.');
      return;
    }

    if (amount > availableBalance) {
      setError(
        `Withdrawal exceeds available pool balance (${availableBalance.toLocaleString()} ${defaultCurrency}).`,
      );
      return;
    }

    if (!note.trim()) {
      setError('Please provide a purpose or explanation for this withdrawal.');
      return;
    }

    const payload = {
      amount,
      currency: defaultCurrency,
      accountId: selectedAccountId || undefined,
      note: note.trim(),
    };

    try {
      await recordWithdrawalMutation.mutateAsync({
        id: sharedFund!.id,
        payload,
      });

      appAlert({
        title: 'Withdrawal Recorded',
        message: `Recorded expense withdrawal of ${amount.toLocaleString()} ${defaultCurrency}.`,
      });
      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to record withdrawal.');
    }
  };

  if (isFundLoading || !sharedFund) {
    return (
      <View style={[styles.container, styles.centerLoader, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>Record Withdrawal</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.poolBanner}>
          <Text style={styles.poolBannerLabel}>WITHDRAWING FROM</Text>
          <Text style={styles.poolBannerName}>{sharedFund.name}</Text>
          <View style={styles.poolBalanceBadge}>
            <Text style={styles.poolBalanceText}>
              Available in Pool: {availableBalance.toLocaleString()} {defaultCurrency}
            </Text>
          </View>
        </View>

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Amount Input Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeaderTitle}>WITHDRAWAL AMOUNT *</Text>
            <TouchableOpacity onPress={handleMaxAmount}>
              <Text style={styles.maxButtonText}>Use Max</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.amountInputRow}>
            <Text style={styles.currencyBadge}>{defaultCurrency}</Text>
            <TextInput
              style={styles.amountInput}
              value={amountText}
              onChangeText={setAmountText}
              placeholder="0"
              placeholderTextColor={Palette.textSecondary}
              keyboardType="numeric"
              autoFocus
            />
          </View>
        </View>

        {/* Source Account Selection */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>SOURCE ACCOUNT (OPTIONAL)</Text>
          <Text style={styles.fieldHint}>
            Select the physical account that holds the cash being spent, or leave unassigned.
          </Text>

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
                  Direct Cash Out (No Account)
                </Text>
              </View>
            </TouchableOpacity>

            {activeAccounts.map((account) => {
              const isSelected = selectedAccountId === account.id;
              const accountBalance = account.currentBalance ?? 0;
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
                    {accountBalance.toLocaleString()} {account.currency}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Expense Purpose / Note */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>PURPOSE / EXPLANATION *</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={note}
            onChangeText={setNote}
            placeholder="e.g. Venue reservation deposit, 50 plastic chairs, catering supplies..."
            placeholderTextColor={Palette.textSecondary}
            multiline
            numberOfLines={3}
            maxLength={500}
          />
        </View>
      </ScrollView>

      {/* Pinned Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            recordWithdrawalMutation.isPending && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={recordWithdrawalMutation.isPending}
          activeOpacity={0.85}
        >
          {recordWithdrawalMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="arrow-up-circle" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>Record Withdrawal</Text>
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
  centerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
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
  poolBanner: {
    backgroundColor: Palette.white,
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
  },
  poolBannerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  poolBannerName: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: 2,
  },
  poolBalanceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  poolBalanceText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  cardHeaderTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  maxButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.warmCream,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
  },
  currencyBadge: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginRight: Spacing.two,
  },
  amountInput: {
    flex: 1,
    paddingVertical: Spacing.three,
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  fieldHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 16,
    marginTop: 4,
    marginBottom: Spacing.two,
  },
  accountsGrid: {
    gap: Spacing.two,
    marginTop: Spacing.two,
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
    backgroundColor: '#B45309',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#B45309',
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
