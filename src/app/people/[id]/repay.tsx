import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { usePerson, usePersonDebtSummary, useRepayDebt } from '@/features/people/hooks/use-people';
import { appAlert } from '@/providers/alert-provider';
import { RepaymentDirection } from '@/types/enums';

export default function RepayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: person, isLoading: loadingPerson } = usePerson(id || '');
  const { data: debtSummary, isLoading: loadingDebt } = usePersonDebtSummary(id || '');
  const { data: accounts = [], isLoading: loadingAccounts } = useAccounts();
  const repayMutation = useRepayDebt();

  const [direction, setDirection] = useState<RepaymentDirection>(RepaymentDirection.RECEIVED);
  const [accountId, setAccountId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const currentNet = debtSummary?.netBalance ?? 0;

  // Smart initial direction detection
  useEffect(() => {
    if (debtSummary) {
      if (debtSummary.netBalance < 0) {
        setDirection(RepaymentDirection.PAID);
      } else {
        setDirection(RepaymentDirection.RECEIVED);
      }
    }
  }, [debtSummary]);

  const activeAccounts = accounts.filter((a) => !a.archivedAt);
  const selectedAccount = activeAccounts.find((a) => a.id === accountId) || activeAccounts[0];
  const effectiveAccountId = accountId || selectedAccount?.id || '';

  const selectedBalance = selectedAccount?.currentBalance ?? 0;
  const currency = selectedAccount?.currency || 'XAF';

  const parsedAmount = Number.parseFloat(amount);
  const isValidAmount = !Number.isNaN(parsedAmount) && parsedAmount > 0;

  // Projected balance calculation
  // In ledger:
  // If direction is RECEIVED: amount is positive, so netBalance decreases: net = current - amount
  // If direction is PAID: amount is paid out, user owes less: net = current + amount
  const projectedBalance = isValidAmount
    ? direction === RepaymentDirection.RECEIVED
      ? currentNet - parsedAmount
      : currentNet + parsedAmount
    : currentNet;

  const outstandingAbs = Math.abs(currentNet);

  const handleSettleFull = () => {
    if (outstandingAbs > 0) {
      setAmount(outstandingAbs.toString());
    }
  };

  const handleRepay = async () => {
    if (!id) return;
    setError(null);

    if (!effectiveAccountId) {
      setError('Please select an account for the repayment.');
      return;
    }
    if (!isValidAmount) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }
    if (direction === RepaymentDirection.PAID && parsedAmount > selectedBalance) {
      setError(
        `Insufficient balance in ${selectedAccount?.name}. Available: ${selectedBalance.toLocaleString()} ${currency}`,
      );
      return;
    }

    try {
      await repayMutation.mutateAsync({
        id,
        payload: {
          accountId: effectiveAccountId,
          amount: parsedAmount,
          direction,
          date: new Date().toISOString(),
          notes: notes.trim() || undefined,
        },
      });

      appAlert({
        title: 'Repayment Recorded',
        message:
          direction === RepaymentDirection.RECEIVED
            ? `Received ${parsedAmount.toLocaleString()} ${currency} repayment from ${person?.name}.`
            : `Paid ${parsedAmount.toLocaleString()} ${currency} repayment to ${person?.name}.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to record repayment. Please try again.');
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
          <Text style={styles.headerTitle}>Record Repayment</Text>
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

          {/* Direction Segmented Control */}
          <View style={styles.segmentedCard}>
            <TouchableOpacity
              style={[
                styles.segmentTab,
                direction === RepaymentDirection.RECEIVED && styles.segmentTabActive,
              ]}
              onPress={() => setDirection(RepaymentDirection.RECEIVED)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-down-circle"
                size={16}
                color={
                  direction === RepaymentDirection.RECEIVED ? Palette.white : Palette.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentLabel,
                  direction === RepaymentDirection.RECEIVED && styles.segmentLabelActive,
                ]}
              >
                Received from Contact
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentTab,
                direction === RepaymentDirection.PAID && styles.segmentTabActive,
              ]}
              onPress={() => setDirection(RepaymentDirection.PAID)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-up-circle"
                size={16}
                color={
                  direction === RepaymentDirection.PAID ? Palette.white : Palette.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentLabel,
                  direction === RepaymentDirection.PAID && styles.segmentLabelActive,
                ]}
              >
                Paid to Contact
              </Text>
            </TouchableOpacity>
          </View>

          {/* Contact & Current Debt Info */}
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
              <Text style={styles.recipientName}>{person?.name}</Text>
              <Text style={styles.currentDebtText}>
                Outstanding Balance:{' '}
                <Text
                  style={{
                    fontWeight: '700',
                    color: currentNet >= 0 ? Palette.forestGreen : '#DC2626',
                  }}
                >
                  {currentNet === 0
                    ? 'Settled (0)'
                    : currentNet > 0
                      ? `Owes you ${currentNet.toLocaleString()} ${currency}`
                      : `You owe ${Math.abs(currentNet).toLocaleString()} ${currency}`}
                </Text>
              </Text>
            </View>
            {outstandingAbs > 0 && (
              <TouchableOpacity
                style={styles.quickFillChip}
                onPress={handleSettleFull}
                activeOpacity={0.75}
              >
                <Text style={styles.quickFillText}>Settle Full</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Account Selection Card */}
          <View style={styles.formCard}>
            <Text style={styles.fieldLabel}>
              {direction === RepaymentDirection.RECEIVED
                ? 'DEPOSIT ACCOUNT (WHERE CASH GOES)'
                : 'PAYMENT ACCOUNT (WHERE CASH COMES FROM)'}
            </Text>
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

          {/* Amount & Notes Card */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>REPAYMENT AMOUNT ({currency})</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor={Palette.textSecondary}
              />
              {direction === RepaymentDirection.PAID && (
                <Text style={styles.availableHint}>
                  Available in {selectedAccount?.name}: {selectedBalance.toLocaleString()}{' '}
                  {currency}
                </Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>NOTE / DETAILS (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Partial repayment, settled in cash"
                placeholderTextColor={Palette.textSecondary}
              />
            </View>

            {isValidAmount && (
              <View style={styles.previewBox}>
                <Ionicons name="information-circle-outline" size={18} color={Palette.forestGreen} />
                <Text style={styles.previewText}>
                  After this payment, the remaining balance will be{' '}
                  <Text style={{ fontWeight: '700' }}>
                    {Math.abs(projectedBalance).toLocaleString()} {currency}
                  </Text>{' '}
                  {projectedBalance === 0
                    ? '(Completely Settled 🎉)'
                    : projectedBalance > 0
                      ? '(They still owe you)'
                      : '(You still owe them)'}
                  .
                </Text>
              </View>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleRepay}
            disabled={repayMutation.isPending}
            activeOpacity={0.85}
          >
            {repayMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="checkmark-done-circle-outline" size={20} color={Palette.white} />
                <Text style={styles.submitButtonText}>Confirm Repayment</Text>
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
  segmentedCard: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
    gap: 4,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  segmentTabActive: {
    backgroundColor: Palette.forestGreenDark,
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  segmentLabelActive: {
    color: Palette.white,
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
    gap: 10,
  },
  avatarBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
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
  quickFillChip: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  quickFillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreenDark,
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
