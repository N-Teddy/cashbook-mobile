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
import { useAccount, useReconcileAccount } from '@/features/accounts/hooks/use-accounts';
import { appAlert } from '@/providers/alert-provider';

export default function ReconcileAccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { accountId } = useLocalSearchParams<{ accountId: string }>();

  const { data: account, isLoading, error: fetchError } = useAccount(accountId || '');
  const reconcileMutation = useReconcileAccount();

  const [actualBalanceInput, setActualBalanceInput] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const systemBalance = account?.currentBalance ?? 0;
  const currency = account?.currency || 'XAF';

  const parsedActual = Number.parseFloat(actualBalanceInput);
  const hasValidInput = !Number.isNaN(parsedActual);
  const discrepancy = hasValidInput ? parsedActual - systemBalance : 0;

  const handleReconcile = async () => {
    if (!account) return;
    if (!hasValidInput) {
      setError('Please enter the actual physical cash amount you have.');
      return;
    }

    setError(null);
    try {
      await reconcileMutation.mutateAsync({
        id: account.id,
        payload: {
          actualBalance: parsedActual,
          notes: notes.trim() || undefined,
          date: new Date().toISOString(),
        },
      });

      appAlert({
        title: 'Account Reconciled',
        message: `Balance for "${account.name}" updated to ${parsedActual.toLocaleString()} ${currency}.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to reconcile balance.');
      }
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  if (fetchError || !account) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.errorTitle}>Account Not Found</Text>
        <TouchableOpacity style={styles.goBackButton} onPress={() => router.back()}>
          <Text style={styles.goBackText}>Return to Pockets</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Top Header */}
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
          <Text style={styles.headerTitle}>Reconcile Balance</Text>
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

          {/* System Balance Card */}
          <View style={styles.systemCard}>
            <Text style={styles.systemCardLabel}>CURRENT SYSTEM BALANCE</Text>
            <Text style={styles.systemAmount}>
              {systemBalance.toLocaleString()} <Text style={styles.systemCurrency}>{currency}</Text>
            </Text>
            <Text style={styles.systemHint}>
              Derived from calculated transaction records for &quot;{account.name}&quot;.
            </Text>
          </View>

          {/* Actual Count Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.fieldLabel}>ACTUAL PHYSICAL COUNT ({currency})</Text>
            <TextInput
              style={styles.amountInput}
              value={actualBalanceInput}
              onChangeText={setActualBalanceInput}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={Palette.textSecondary}
              autoFocus
            />
            <Text style={styles.inputHint}>
              Enter the exact physical cash or live balance in your wallet or provider.
            </Text>

            {/* Discrepancy Indicator */}
            {hasValidInput && (
              <View
                style={[
                  styles.discrepancyBox,
                  discrepancy > 0 && styles.discrepancySurplus,
                  discrepancy < 0 && styles.discrepancyDeficit,
                  discrepancy === 0 && styles.discrepancyBalanced,
                ]}
              >
                <Ionicons
                  name={
                    discrepancy > 0
                      ? 'trending-up'
                      : discrepancy < 0
                        ? 'trending-down'
                        : 'checkmark-circle'
                  }
                  size={18}
                  color={
                    discrepancy > 0
                      ? '#15803D'
                      : discrepancy < 0
                        ? '#DC2626'
                        : Palette.forestGreenDark
                  }
                />
                <Text
                  style={[
                    styles.discrepancyText,
                    discrepancy > 0 && styles.discrepancyTextSurplus,
                    discrepancy < 0 && styles.discrepancyTextDeficit,
                  ]}
                >
                  {discrepancy === 0
                    ? 'Exact Match (No Adjustment Needed)'
                    : discrepancy > 0
                      ? `Surplus: +${discrepancy.toLocaleString()} ${currency}`
                      : `Deficit: ${discrepancy.toLocaleString()} ${currency}`}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>REASON / AUDIT NOTE</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Missing taxi receipt, ATM fee discrepancy"
                placeholderTextColor={Palette.textSecondary}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Reconcile Action Button */}
          <TouchableOpacity
            style={styles.reconcileButton}
            onPress={handleReconcile}
            disabled={reconcileMutation.isPending}
            activeOpacity={0.85}
          >
            {reconcileMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="checkmark-done-outline" size={20} color={Palette.white} />
                <Text style={styles.reconcileButtonText}>Confirm Reconciliation</Text>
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
    padding: Spacing.four,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  goBackButton: {
    backgroundColor: Palette.forestGreenDark,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: Spacing.four,
  },
  goBackText: {
    color: Palette.white,
    fontWeight: '600',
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
  systemCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  systemCardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
  },
  systemAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    marginTop: 4,
    letterSpacing: -0.5,
  },
  systemCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  systemHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: Spacing.two,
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
  amountInput: {
    fontSize: 30,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    paddingVertical: 4,
  },
  inputHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  discrepancyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: 12,
    marginTop: Spacing.three,
    gap: Spacing.two,
  },
  discrepancySurplus: {
    backgroundColor: '#DCFCE7',
  },
  discrepancyDeficit: {
    backgroundColor: '#FEE2E2',
  },
  discrepancyBalanced: {
    backgroundColor: Palette.forestGreenLight,
  },
  discrepancyText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  discrepancyTextSurplus: {
    color: '#15803D',
  },
  discrepancyTextDeficit: {
    color: '#DC2626',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
    marginVertical: Spacing.three,
  },
  inputGroup: {
    paddingVertical: Spacing.one,
  },
  input: {
    fontSize: 15,
    color: Palette.forestGreenDark,
    paddingVertical: 4,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  reconcileButton: {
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
  reconcileButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
});
