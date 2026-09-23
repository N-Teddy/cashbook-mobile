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
import {
  usePerson,
  usePersonDebtSummary,
  useWriteOffDebt,
} from '@/features/people/hooks/use-people';
import { appAlert } from '@/providers/alert-provider';

export default function WriteOffScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: person, isLoading: loadingPerson } = usePerson(id || '');
  const { data: debtSummary, isLoading: loadingDebt } = usePersonDebtSummary(id || '');
  const writeOffMutation = useWriteOffDebt();

  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const currentNet = debtSummary?.netBalance ?? 0;
  const absDebt = Math.abs(currentNet);

  const handleFillFull = () => {
    if (absDebt > 0) {
      setAmount(absDebt.toString());
    }
  };

  const handleWriteOff = async () => {
    if (!id) return;
    setError(null);

    const trimmedNotes = notes.trim();
    if (!trimmedNotes) {
      setError('Please provide a reason or rationale for writing off this debt.');
      return;
    }

    const parsedAmount = amount ? Number.parseFloat(amount) : undefined;
    if (parsedAmount !== undefined && (Number.isNaN(parsedAmount) || parsedAmount <= 0)) {
      setError('Please enter a valid positive write-off amount.');
      return;
    }

    if (parsedAmount !== undefined && parsedAmount > absDebt) {
      setError(
        `Write-off amount cannot exceed the total outstanding debt (${absDebt.toLocaleString()}).`,
      );
      return;
    }

    try {
      await writeOffMutation.mutateAsync({
        id,
        payload: {
          amount: parsedAmount,
          notes: trimmedNotes,
          date: new Date().toISOString(),
        },
      });

      appAlert({
        title: 'Debt Forgiven',
        message: `Successfully wrote off debt with ${person?.name}.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to write off debt. Please try again.');
      }
    }
  };

  if (loadingPerson || loadingDebt) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  if (absDebt < 0.01) {
    return (
      <View style={[styles.container, styles.center, { paddingHorizontal: Spacing.four }]}>
        <Ionicons name="checkmark-circle-outline" size={60} color={Palette.forestGreen} />
        <Text style={styles.zeroTitle}>No Outstanding Debt</Text>
        <Text style={styles.zeroSubtitle}>
          {person?.name} currently has a settled net balance of 0. There is no outstanding debt to
          forgive or write off.
        </Text>
        <TouchableOpacity style={styles.backHomeBtn} onPress={() => router.back()}>
          <Text style={styles.backHomeBtnText}>Go Back</Text>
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
          <Text style={styles.headerTitle}>Forgive / Write-Off Debt</Text>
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

          {/* Current Debt Card */}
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
                Total Outstanding:{' '}
                <Text
                  style={{
                    fontWeight: '700',
                    color: currentNet >= 0 ? Palette.forestGreen : '#DC2626',
                  }}
                >
                  {currentNet > 0
                    ? `Owes you ${absDebt.toLocaleString()}`
                    : `You owe ${absDebt.toLocaleString()}`}
                </Text>
              </Text>
            </View>
            <TouchableOpacity
              style={styles.quickFillChip}
              onPress={handleFillFull}
              activeOpacity={0.8}
            >
              <Text style={styles.quickFillText}>Write Off All</Text>
            </TouchableOpacity>
          </View>

          {/* Amount & Reason Form */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>WRITE-OFF AMOUNT (OPTIONAL)</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder={absDebt.toString()}
                placeholderTextColor={Palette.textSecondary}
              />
              <Text style={styles.availableHint}>
                Leave blank or enter exact amount to forgive up to {absDebt.toLocaleString()}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>REASON / RATIONALE * (REQUIRED)</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Debtor unable to repay, agreed debt forgiveness"
                placeholderTextColor={Palette.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.infoBannerBox}>
              <Ionicons name="information-circle-outline" size={18} color="#92400E" />
              <Text style={styles.infoBannerText}>
                <Text style={{ fontWeight: '700' }}>Cash Neutral:</Text> Debt forgiveness reconciles
                the contact's outstanding net balance without shifting cash in or out of your
                physical bank or wallet accounts.
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleWriteOff}
            disabled={writeOffMutation.isPending}
            activeOpacity={0.85}
          >
            {writeOffMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="hand-left-outline" size={18} color={Palette.white} />
                <Text style={styles.submitButtonText}>Confirm Debt Forgiveness</Text>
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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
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
  inputGroup: {
    paddingVertical: Spacing.two,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
    marginBottom: Spacing.two,
  },
  amountInput: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    paddingVertical: 4,
  },
  availableHint: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  input: {
    fontSize: 16,
    color: Palette.forestGreenDark,
    paddingVertical: 6,
  },
  multilineInput: {
    minHeight: 64,
    paddingTop: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  infoBannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: Spacing.three,
    borderRadius: 14,
    marginTop: Spacing.three,
    gap: 8,
  },
  infoBannerText: {
    fontSize: 12,
    color: '#92400E',
    lineHeight: 17,
    flex: 1,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97706',
    paddingVertical: 15,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#D97706',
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
  zeroTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  zeroSubtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  backHomeBtn: {
    backgroundColor: Palette.forestGreenDark,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  backHomeBtnText: {
    color: Palette.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
