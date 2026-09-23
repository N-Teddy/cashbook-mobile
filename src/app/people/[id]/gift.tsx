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
import { usePerson, useRecordGift } from '@/features/people/hooks/use-people';
import { appAlert } from '@/providers/alert-provider';
import { GiftDirection } from '@/types/enums';

export default function GiftScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: person, isLoading: loadingPerson } = usePerson(id || '');
  const { data: accounts = [], isLoading: loadingAccounts } = useAccounts();
  const giftMutation = useRecordGift();

  const [direction, setDirection] = useState<GiftDirection>(GiftDirection.GIVEN);
  const [accountId, setAccountId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeAccounts = accounts.filter((a) => !a.archivedAt);
  const selectedAccount = activeAccounts.find((a) => a.id === accountId) || activeAccounts[0];
  const effectiveAccountId = accountId || selectedAccount?.id || '';

  const selectedBalance = selectedAccount?.currentBalance ?? 0;
  const currency = selectedAccount?.currency || 'XAF';

  const parsedAmount = Number.parseFloat(amount);
  const isValidAmount = !Number.isNaN(parsedAmount) && parsedAmount > 0;

  const handleGift = async () => {
    if (!id) return;
    setError(null);

    if (!effectiveAccountId) {
      setError('Please select an account for the gift.');
      return;
    }
    if (!isValidAmount) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }
    if (direction === GiftDirection.GIVEN && parsedAmount > selectedBalance) {
      setError(
        `Insufficient balance in ${selectedAccount?.name}. Available: ${selectedBalance.toLocaleString()} ${currency}`,
      );
      return;
    }

    try {
      await giftMutation.mutateAsync({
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
        title: 'Gift Recorded',
        message:
          direction === GiftDirection.GIVEN
            ? `Recorded gift of ${parsedAmount.toLocaleString()} ${currency} given to ${person?.name}.`
            : `Recorded gift of ${parsedAmount.toLocaleString()} ${currency} received from ${person?.name}.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to record gift. Please try again.');
      }
    }
  };

  if (loadingPerson || loadingAccounts) {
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
          <Text style={styles.headerTitle}>Record Gift</Text>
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
                direction === GiftDirection.GIVEN && styles.segmentTabActive,
              ]}
              onPress={() => setDirection(GiftDirection.GIVEN)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="gift-outline"
                size={16}
                color={direction === GiftDirection.GIVEN ? Palette.white : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.segmentLabel,
                  direction === GiftDirection.GIVEN && styles.segmentLabelActive,
                ]}
              >
                Gift Given (Sent)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentTab,
                direction === GiftDirection.RECEIVED && styles.segmentTabActive,
              ]}
              onPress={() => setDirection(GiftDirection.RECEIVED)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="gift"
                size={16}
                color={direction === GiftDirection.RECEIVED ? Palette.white : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.segmentLabel,
                  direction === GiftDirection.RECEIVED && styles.segmentLabelActive,
                ]}
              >
                Gift Received
              </Text>
            </TouchableOpacity>
          </View>

          {/* Person Info Card */}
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
              <Text style={styles.recipientName}>
                {direction === GiftDirection.GIVEN
                  ? `Gift for ${person?.name}`
                  : `Gift from ${person?.name}`}
              </Text>
              <Text style={styles.helperSubtext}>Zero impact on debt ledger</Text>
            </View>
          </View>

          {/* Account Selection Card */}
          <View style={styles.formCard}>
            <Text style={styles.fieldLabel}>
              {direction === GiftDirection.GIVEN
                ? 'PAYMENT ACCOUNT (WHERE CASH COMES FROM)'
                : 'DEPOSIT ACCOUNT (WHERE CASH GOES)'}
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

          {/* Amount & Occasion Card */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>GIFT AMOUNT ({currency})</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor={Palette.textSecondary}
              />
              {direction === GiftDirection.GIVEN && (
                <Text style={styles.availableHint}>
                  Available in {selectedAccount?.name}: {selectedBalance.toLocaleString()}{' '}
                  {currency}
                </Text>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>OCCASION / NOTES (OPTIONAL)</Text>
              <TextInput
                style={styles.input}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Birthday gift, wedding celebration"
                placeholderTextColor={Palette.textSecondary}
              />
            </View>

            <View style={styles.infoBannerBox}>
              <Ionicons name="shield-checkmark-outline" size={18} color={Palette.forestGreen} />
              <Text style={styles.infoBannerText}>
                <Text style={{ fontWeight: '700' }}>Gift Neutrality:</Text> Gifts adjust your
                physical cash balance but do not create any debt obligations or alter net debt.
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleGift}
            disabled={giftMutation.isPending}
            activeOpacity={0.85}
          >
            {giftMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="heart" size={18} color={Palette.white} />
                <Text style={styles.submitButtonText}>Confirm Gift</Text>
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
    gap: 12,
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
  helperSubtext: {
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
  infoBannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenLight,
    padding: Spacing.three,
    borderRadius: 14,
    marginTop: Spacing.three,
    gap: 8,
  },
  infoBannerText: {
    fontSize: 12,
    color: Palette.forestGreenDark,
    lineHeight: 17,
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
