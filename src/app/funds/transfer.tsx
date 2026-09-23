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
import {
  resolveFundColor,
  resolveFundIcon,
} from '@/features/funds/constants/funds-presets.constants';
import { useFunds, useTransferFund } from '@/features/funds/hooks/use-funds';
import { fundTransferSchema } from '@/features/funds/validation/funds.schemas';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function FundTransferScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fromFundId } = useLocalSearchParams<{ fromFundId?: string }>();
  const { activeProfileId } = useAuth();

  const { data: profiles = [] } = useProfiles();
  const { data: funds = [], isLoading: isFundsLoading } = useFunds();
  const transferMutation = useTransferFund();

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currency = currentProfile?.currency?.toUpperCase() || 'XAF';

  const activeFunds = useMemo(() => {
    return funds.filter((f) => !f.archivedAt);
  }, [funds]);

  // Form State
  const [sourceFundId, setSourceFundId] = useState<string>(
    fromFundId && activeFunds.some((f) => f.id === fromFundId)
      ? fromFundId
      : activeFunds[0]?.id || '',
  );

  const availableDestFunds = useMemo(() => {
    return activeFunds.filter((f) => f.id !== sourceFundId);
  }, [activeFunds, sourceFundId]);

  const [targetFundId, setTargetFundId] = useState<string>(availableDestFunds[0]?.id || '');
  const [amountText, setAmountText] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sourceFund = activeFunds.find((f) => f.id === sourceFundId);
  const targetFund = activeFunds.find((f) => f.id === targetFundId);

  const sourceBalance = sourceFund?.currentBalance ?? 0;
  const targetBalance = targetFund?.currentBalance ?? 0;
  const amount = Number(amountText) || 0;

  const handleApplyPercentage = (pct: number) => {
    if (sourceBalance <= 0) return;
    const computed = Math.floor(sourceBalance * pct);
    setAmountText(computed.toString());
    setError(null);
  };

  const handleSubmit = async () => {
    setError(null);

    if (activeFunds.length <= 1) {
      setError('You need at least 2 active funds to perform a purpose transfer.');
      return;
    }

    if (!sourceFundId || !targetFundId) {
      setError('Please select both source and destination funds.');
      return;
    }

    const payload = {
      sourceFundId,
      targetFundId,
      amount,
      notes: notes.trim() || undefined,
    };

    const validation = fundTransferSchema.safeParse(payload);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || 'Please check your inputs.');
      return;
    }

    if (amount > sourceBalance) {
      setError(
        `Insufficient balance in '${sourceFund?.name}'. Available: ${sourceBalance.toLocaleString()} ${currency}`,
      );
      return;
    }

    try {
      await transferMutation.mutateAsync({
        sourceFundId,
        payload: {
          targetFundId,
          amount,
          notes: notes.trim() || undefined,
        },
      });

      appAlert({
        title: 'Purpose Transfer Successful',
        message: `Successfully reallocated ${amount.toLocaleString()} ${currency} from '${sourceFund?.name}' to '${targetFund?.name}'.`,
      });
      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to complete purpose transfer.');
    }
  };

  if (isFundsLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  if (activeFunds.length <= 1) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Ionicons name="wallet-outline" size={48} color={Palette.textSecondary} />
        <Text style={styles.emptyTitle}>More Funds Needed</Text>
        <Text style={styles.emptySubtitle}>
          You must have at least two active purpose funds to reallocate balance between them.
        </Text>
        <TouchableOpacity style={styles.createFundBtn} onPress={() => router.replace('/funds/new')}>
          <Text style={styles.createFundBtnText}>Create Another Fund</Text>
        </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Transfer Between Funds</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Source Fund Selector */}
        <Text style={styles.sectionTitle}>1. Transfer From (Source Fund)</Text>
        <View style={styles.fundsList}>
          {activeFunds.map((f) => {
            const isSelected = sourceFundId === f.id;
            const bal = f.currentBalance ?? 0;
            const col = f.color || resolveFundColor(f.type);
            const ico = resolveFundIcon(f.type);
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.fundCard, isSelected && styles.fundCardSelected]}
                onPress={() => {
                  setSourceFundId(f.id);
                  if (targetFundId === f.id) {
                    const fallback = activeFunds.find((other) => other.id !== f.id)?.id || '';
                    setTargetFundId(fallback);
                  }
                  setError(null);
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.fundIconSquircle, { backgroundColor: `${col}18` }]}>
                  <Ionicons name={ico} size={18} color={col} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fundCardName}>{f.name}</Text>
                  <Text style={styles.fundCardBal}>
                    Available: {bal.toLocaleString()} {currency}
                  </Text>
                </View>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Destination Fund Selector */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
          2. Transfer To (Destination Fund)
        </Text>
        <View style={styles.fundsList}>
          {availableDestFunds.map((f) => {
            const isSelected = targetFundId === f.id;
            const bal = f.currentBalance ?? 0;
            const col = f.color || resolveFundColor(f.type);
            const ico = resolveFundIcon(f.type);
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.fundCard, isSelected && styles.fundCardSelected]}
                onPress={() => {
                  setTargetFundId(f.id);
                  setError(null);
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.fundIconSquircle, { backgroundColor: `${col}18` }]}>
                  <Ionicons name={ico} size={18} color={col} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fundCardName}>{f.name}</Text>
                  <Text style={styles.fundCardBal}>
                    Current: {bal.toLocaleString()} {currency}
                  </Text>
                </View>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Amount Input */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>3. Transfer Amount</Text>
        <View style={styles.amountCard}>
          <Text style={styles.fieldLabel}>AMOUNT ({currency}) *</Text>
          <TextInput
            style={styles.amountInput}
            value={amountText}
            onChangeText={(txt) => {
              setAmountText(txt);
              setError(null);
            }}
            placeholder="0"
            keyboardType="numeric"
            placeholderTextColor={Palette.textSecondary}
          />

          {/* Quick Percentage Chips */}
          <View style={styles.quickChipsRow}>
            {[
              { label: '25%', value: 0.25 },
              { label: '50%', value: 0.5 },
              { label: '75%', value: 0.75 },
              { label: 'All', value: 1.0 },
            ].map((chip) => (
              <TouchableOpacity
                key={chip.label}
                style={styles.chipButton}
                onPress={() => handleApplyPercentage(chip.value)}
                activeOpacity={0.8}
              >
                <Text style={styles.chipButtonText}>{chip.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Real-time Before / After Preview */}
        {amount > 0 && sourceFund && targetFund && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Balance Allocation Preview</Text>
            <View style={styles.previewRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewFundName}>{sourceFund.name}</Text>
                <Text style={styles.previewBefore}>
                  {sourceBalance.toLocaleString()} {currency}
                </Text>
                <Text style={[styles.previewAfter, { color: '#DC2626' }]}>
                  ↓ {Math.max(0, sourceBalance - amount).toLocaleString()} {currency}
                </Text>
              </View>

              <Ionicons name="arrow-forward" size={20} color={Palette.forestGreenDark} />

              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.previewFundName}>{targetFund.name}</Text>
                <Text style={styles.previewBefore}>
                  {targetBalance.toLocaleString()} {currency}
                </Text>
                <Text style={[styles.previewAfter, { color: Palette.forestGreenDark }]}>
                  ↑ {(targetBalance + amount).toLocaleString()} {currency}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Educational Notice */}
        <View style={styles.zeroNotice}>
          <Ionicons name="shield-checkmark" size={18} color={Palette.forestGreenDark} />
          <Text style={styles.zeroNoticeText}>
            Zero Physical Cash Impact: Cash remains inside your physical accounts; only the
            earmarked purpose allocation changes.
          </Text>
        </View>

        {/* Notes Input */}
        <View style={[styles.fieldGroup, { marginTop: Spacing.four }]}>
          <Text style={styles.fieldLabel}>PURPOSE TRANSFER REASON (OPTIONAL)</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g. Reallocating travel savings to emergency fund..."
            placeholderTextColor={Palette.textSecondary}
            multiline
            numberOfLines={2}
          />
        </View>
      </ScrollView>

      {/* Floating Bottom Button */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitButton, transferMutation.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={transferMutation.isPending}
          activeOpacity={0.85}
        >
          {transferMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="swap-horizontal" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>Confirm Purpose Transfer</Text>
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
    padding: Spacing.four,
    backgroundColor: Palette.warmCream,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.four,
  },
  createFundBtn: {
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 12,
  },
  createFundBtnText: {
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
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
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: Spacing.two,
  },
  fundsList: {
    gap: 8,
  },
  fundCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  fundCardSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreenLight,
  },
  fundIconSquircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  fundCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  fundCardBal: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  amountCard: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  amountInput: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    paddingVertical: Spacing.one,
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  chipButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Palette.forestGreenLight,
  },
  chipButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  previewCard: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: Spacing.two,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewFundName: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  previewBefore: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  previewAfter: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  zeroNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenLight,
    padding: Spacing.three,
    borderRadius: 12,
    marginTop: Spacing.three,
    gap: 8,
  },
  zeroNoticeText: {
    flex: 1,
    fontSize: 12,
    color: Palette.forestGreenDark,
    lineHeight: 16,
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
    backgroundColor: Palette.forestGreen,
    height: 52,
    borderRadius: 16,
    gap: Spacing.two,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
    letterSpacing: -0.2,
  },
});
