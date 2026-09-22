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
import { useAccounts, useTransferFunds } from '@/features/accounts/hooks/use-accounts';
import { appAlert } from '@/providers/alert-provider';

export default function TransferScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fromAccountId } = useLocalSearchParams<{ fromAccountId?: string }>();

  const { data: accounts = [], isLoading } = useAccounts();
  const transferMutation = useTransferFunds();

  const activeAccounts = useMemo(() => {
    return accounts.filter((a) => !a.archivedAt);
  }, [accounts]);

  const [sourceId, setSourceId] = useState<string>(fromAccountId || activeAccounts[0]?.id || '');
  const [targetId, setTargetId] = useState<string>(() => {
    const candidate = activeAccounts.find((a) => a.id !== (fromAccountId || activeAccounts[0]?.id));
    return candidate?.id || '';
  });
  const [amount, setAmount] = useState('');
  const [fee, setFee] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sourceAccount = activeAccounts.find((a) => a.id === sourceId);
  const targetAccount = activeAccounts.find((a) => a.id === targetId);

  const sourceBalance = sourceAccount?.currentBalance ?? 0;
  const currency = sourceAccount?.currency || 'XAF';

  const handleTransfer = async () => {
    setError(null);
    const parsedAmount = Number.parseFloat(amount);
    const parsedFee = fee ? Number.parseFloat(fee) : 0;

    if (!sourceId || !targetId) {
      setError('Please select both source and destination accounts.');
      return;
    }
    if (sourceId === targetId) {
      setError('Source and destination accounts must be different.');
      return;
    }
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid transfer amount.');
      return;
    }
    if (parsedAmount + parsedFee > sourceBalance) {
      setError(
        `Insufficient balance in ${sourceAccount?.name}. Available: ${sourceBalance.toLocaleString()} ${currency}`,
      );
      return;
    }

    try {
      const fullDescription = [
        parsedFee > 0 ? `[Fee: ${parsedFee.toLocaleString()} ${currency}]` : null,
        description.trim() || null,
      ]
        .filter(Boolean)
        .join(' ');

      await transferMutation.mutateAsync({
        fromAccountId: sourceId,
        toAccountId: targetId,
        amount: parsedAmount,
        date: new Date().toISOString(),
        description: fullDescription || undefined,
      });

      appAlert({
        title: 'Transfer Complete',
        message: `Transferred ${parsedAmount.toLocaleString()} ${currency} from ${sourceAccount?.name} to ${targetAccount?.name}.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Transfer failed. Please check account balances.');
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

  if (activeAccounts.length < 2) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
          { paddingTop: insets.top, paddingHorizontal: Spacing.four },
        ]}
      >
        <Ionicons name="swap-horizontal-outline" size={48} color={Palette.textSecondary} />
        <Text style={styles.errorTitle}>At Least 2 Accounts Required</Text>
        <Text style={styles.errorSubtitle}>
          Inter-account transfers allow moving money between two existing physical accounts. Add
          another account to start transferring.
        </Text>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/accounts/new')}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={18} color={Palette.white} />
          <Text style={styles.actionButtonText}>Add Another Account</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelSecondaryButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelSecondaryText}>Go Back</Text>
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
        {/* Header */}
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
          <Text style={styles.headerTitle}>Transfer Funds</Text>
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

          {/* Transfer Route Card */}
          <View style={styles.formCard}>
            {/* From Account */}
            <Text style={styles.fieldLabel}>FROM ACCOUNT (SOURCE)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
              {activeAccounts.map((acc) => {
                const isSelected = acc.id === sourceId;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.accountChip, isSelected && styles.accountChipActive]}
                    onPress={() => {
                      setSourceId(acc.id);
                      if (targetId === acc.id) {
                        const other = activeAccounts.find((a) => a.id !== acc.id);
                        if (other) setTargetId(other.id);
                      }
                    }}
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

            <View style={styles.routeDivider}>
              <View style={styles.dividerLine} />
              <View style={styles.swapIconBubble}>
                <Ionicons name="arrow-down" size={16} color={Palette.forestGreen} />
              </View>
              <View style={styles.dividerLine} />
            </View>

            {/* To Account */}
            <Text style={styles.fieldLabel}>TO ACCOUNT (DESTINATION)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
              {activeAccounts
                .filter((acc) => acc.id !== sourceId)
                .map((acc) => {
                  const isSelected = acc.id === targetId;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.accountChip, isSelected && styles.accountChipActive]}
                      onPress={() => setTargetId(acc.id)}
                    >
                      <Ionicons
                        name="wallet-outline"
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

          {/* Amount Inputs Card */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>TRANSFER AMOUNT ({currency})</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor={Palette.textSecondary}
              />
              <Text style={styles.availableHint}>
                Max available: {sourceBalance.toLocaleString()} {currency}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>TRANSFER FEE (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                value={fee}
                onChangeText={setFee}
                keyboardType="numeric"
                placeholder="0.00 (e.g. withdrawal fee)"
                placeholderTextColor={Palette.textSecondary}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>DESCRIPTION / NOTE (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. ATM withdrawal, MoMo cashout"
                placeholderTextColor={Palette.textSecondary}
              />
            </View>
          </View>

          {/* Confirm Transfer Button */}
          <TouchableOpacity
            style={styles.transferButton}
            onPress={handleTransfer}
            disabled={transferMutation.isPending}
            activeOpacity={0.85}
          >
            {transferMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="swap-horizontal" size={20} color={Palette.white} />
                <Text style={styles.transferButtonText}>Confirm Transfer</Text>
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
  routeDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.three,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  swapIconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.three,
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
  transferButton: {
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
  transferButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  errorSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.one,
    marginBottom: Spacing.four,
    lineHeight: 18,
    maxWidth: 280,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenDark,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    gap: 6,
    marginBottom: Spacing.two,
  },
  actionButtonText: {
    color: Palette.white,
    fontWeight: '700',
    fontSize: 14,
  },
  cancelSecondaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  cancelSecondaryText: {
    color: Palette.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
