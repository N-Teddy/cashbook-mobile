import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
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
import { useLendMoney, usePerson, usePersonDebtSummary } from '@/features/people/hooks/use-people';
import { appAlert } from '@/providers/alert-provider';

export default function LendMoneyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: person, isLoading: loadingPerson } = usePerson(id || '');
  const { data: debtSummary, isLoading: loadingDebt } = usePersonDebtSummary(id || '');
  const { data: accounts = [], isLoading: loadingAccounts } = useAccounts();
  const lendMutation = useLendMoney();

  const [accountId, setAccountId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Set default account if not selected
  const activeAccounts = accounts.filter((a) => !a.archivedAt);
  const selectedAccount = activeAccounts.find((a) => a.id === accountId) || activeAccounts[0];
  const effectiveAccountId = accountId || selectedAccount?.id || '';

  const selectedBalance = selectedAccount?.currentBalance ?? 0;
  const currency = selectedAccount?.currency || 'XAF';

  const currentNet = debtSummary?.netBalance ?? 0;
  const parsedAmount = Number.parseFloat(amount);
  const isValidAmount = !Number.isNaN(parsedAmount) && parsedAmount > 0;
  const projectedBalance = isValidAmount ? currentNet + parsedAmount : currentNet;

  const handleLend = async () => {
    if (!id) return;
    setError(null);

    if (!effectiveAccountId) {
      setError('Please select an account to lend from.');
      return;
    }
    if (!isValidAmount) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }
    if (parsedAmount > selectedBalance) {
      setError(
        `Insufficient balance in ${selectedAccount?.name}. Available: ${selectedBalance.toLocaleString()} ${currency}`,
      );
      return;
    }

    try {
      await lendMutation.mutateAsync({
        id,
        payload: {
          accountId: effectiveAccountId,
          amount: parsedAmount,
          date: new Date().toISOString(),
          notes: notes.trim() || undefined,
        },
      });

      appAlert({
        title: 'Loan Recorded',
        message: `Lent ${parsedAmount.toLocaleString()} ${currency} to ${person?.name}.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to record loan. Please check your balance.');
      }
    }
  };

  if (loadingPerson || loadingDebt || loadingAccounts) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lend Money</Text>
          <View style={styles.headerRightSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
          showsVerticalScrollIndicator={false}
        >
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color="#DC2626" />
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

          {/* Recipient & Balance Card */}
          <View style={styles.recipientCard}>
            <View style={styles.avatarBubble}>
              <Text style={styles.avatarText}>
                {person?.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <View style={styles.recipientDetails}>
              <Text style={styles.recipientName}>Lending to {person?.name}</Text>
              <Text style={styles.currentDebtText}>
                Current Balance:{' '}
                <Text
                  style={{
                    fontWeight: '700',
                    color: currentNet >= 0 ? Palette.forestGreen : '#DC2626',
                  }}
                >
                  {currentNet >= 0
                    ? `Owes you ${currentNet.toLocaleString()} ${currency}`
                    : `You owe ${Math.abs(currentNet).toLocaleString()} ${currency}`}
                </Text>
              </Text>
            </View>
          </View>

          {/* Account Selector Card */}
          <View style={styles.formCard}>
            <Text style={styles.fieldLabel}>SOURCE ACCOUNT (WHERE CASH COMES FROM)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
              {activeAccounts.map((acc) => {
                const isSelected = acc.id === effectiveAccountId;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.accountChip, isSelected && styles.accountChipActive]}
                    onPress={() => setAccountId(acc.id)}
                  >
                    <Ionicons
                      name="card-outline"
                      size={16}
                      color={isSelected ? Palette.white : Palette.forestGreenDark}
                    />
                    <Text style={[styles.chipName, isSelected && styles.chipTextActive]}>
                      {acc.name}
                    </Text>
                    <Text style={[styles.chipBalance, isSelected && styles.chipTextActive]}>
                      {(acc.currentBalance ?? 0).toLocaleString()} {acc.currency}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Amount and Notes Card */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>AMOUNT TO LEND ({currency})</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor={Palette.textSecondary}
              />
              <Text style={styles.availableHint}>
                Available balance: {selectedBalance.toLocaleString()} {currency}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>NOTE / REASON (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Lunch money, emergency help"
                placeholderTextColor={Palette.textSecondary}
              />
            </View>

            {isValidAmount && (
              <View style={styles.previewBox}>
                <Ionicons name="information-circle-outline" size={18} color={Palette.forestGreen} />
                <Text style={styles.previewText}>
                  After this loan, {person?.name} will owe you{' '}
                  <Text style={{ fontWeight: '700' }}>
                    {projectedBalance.toLocaleString()} {currency}
                  </Text>
                  .
                </Text>
              </View>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleLend}
            disabled={lendMutation.isPending}
            activeOpacity={0.85}
          >
            {lendMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="arrow-up-circle-outline" size={20} color={Palette.white} />
                <Text style={styles.submitButtonText}>Confirm Loan</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  center: {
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    padding: Spacing.three,
    borderRadius: 12,
    marginBottom: Spacing.three,
    gap: Spacing.two,
  },
  errorBannerText: {
    fontSize: 13,
    color: '#DC2626',
    flex: 1,
  },
  recipientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
    gap: 12,
  },
  avatarBubble: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  recipientDetails: {
    flex: 1,
  },
  recipientName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 2,
  },
  currentDebtText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  formCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
    marginBottom: Spacing.two,
  },
  chipsRow: {
    flexDirection: 'row',
    marginBottom: Spacing.two,
  },
  accountChip: {
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    marginRight: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: 3,
  },
  accountChipActive: {
    backgroundColor: Palette.forestGreenDark,
    borderColor: Palette.forestGreenDark,
  },
  chipName: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  chipBalance: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  chipTextActive: {
    color: Palette.white,
  },
  inputGroup: {
    paddingVertical: Spacing.two,
  },
  amountInput: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    paddingVertical: 4,
  },
  availableHint: {
    fontSize: 11,
    color: Palette.forestGreen,
    fontWeight: '500',
    marginTop: 2,
  },
  input: {
    fontSize: 16,
    color: Palette.forestGreenDark,
    paddingVertical: 6,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenLight,
    padding: Spacing.three,
    borderRadius: 14,
    marginTop: Spacing.three,
    gap: 8,
  },
  previewText: {
    fontSize: 13,
    color: Palette.forestGreenDark,
    flex: 1,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.forestGreenDark,
    paddingVertical: 15,
    borderRadius: 16,
    gap: 8,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
});
