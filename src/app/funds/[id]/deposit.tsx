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
import { useCategories } from '@/features/categories/hooks/use-categories';
import {
  resolveFundColor,
  resolveFundIcon,
} from '@/features/funds/constants/funds-presets.constants';
import { useDepositFund, useFund } from '@/features/funds/hooks/use-funds';
import { depositFundSchema } from '@/features/funds/validation/funds.schemas';
import { usePeople } from '@/features/people/hooks/use-people';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function FundDepositScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  const { data: profiles = [] } = useProfiles();
  const { data: fund, isLoading: isFundLoading } = useFund(id || '');
  const { data: accounts = [] } = useAccounts();
  const { data: people = [] } = usePeople();
  const { data: categories = [] } = useCategories();
  const depositMutation = useDepositFund();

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

  // Form State
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    activeAccounts.find((a) => a.isDefault)?.id || activeAccounts[0]?.id || '',
  );
  const [amountText, setAmountText] = useState('');
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const accentColor = fund?.color || resolveFundColor(fund?.type);
  const iconName = resolveFundIcon(fund?.type);
  const amount = Number(amountText) || 0;

  const handleSubmit = async () => {
    if (!fund) return;
    setError(null);

    const payload = {
      accountId: selectedAccountId,
      amount,
      personId: selectedPersonId || undefined,
      categorySlug: selectedCategorySlug || undefined,
      description: description.trim() || undefined,
    };

    const validation = depositFundSchema.safeParse(payload);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || 'Please check your inputs.');
      return;
    }

    try {
      await depositMutation.mutateAsync({
        id: fund.id,
        payload,
      });

      appAlert({
        title: 'Deposit Recorded',
        message: `Successfully deposited ${amount.toLocaleString()} ${currency} into '${fund.name}'.`,
      });
      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to record deposit.');
    }
  };

  if (isFundLoading && !fund) {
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
        <Text style={styles.headerTitle}>Deposit into Fund</Text>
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

        {/* Target Fund Banner */}
        <View style={styles.targetFundCard}>
          <View style={[styles.targetIconSquircle, { backgroundColor: `${accentColor}18` }]}>
            <Ionicons name={iconName} size={22} color={accentColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.targetFundLabel}>DEPOSITING INTO</Text>
            <Text style={styles.targetFundName}>{fund.name}</Text>
            <Text style={styles.targetFundBal}>
              Current Balance: {(fund.currentBalance ?? 0).toLocaleString()} {currency}
            </Text>
          </View>
        </View>

        {/* Amount Input */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>1. Deposit Amount</Text>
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
        </View>

        {/* Receiving Physical Account (Mandatory) */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
          2. Receiving Physical Account *
        </Text>
        <Text style={styles.sectionSubtitle}>
          Select which account physically receives and stores this cash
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

        {/* Optional Person / Contributor Link */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
          3. Received From (Optional)
        </Text>
        <Text style={styles.sectionSubtitle}>
          Optionally associate this inflow with a specific contact or person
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
              No Person / Self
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
              4. Category (Optional)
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
          <Text style={styles.fieldLabel}>DEPOSIT DESCRIPTION (OPTIONAL)</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="e.g. Monthly contribution for school fees..."
            placeholderTextColor={Palette.textSecondary}
            multiline
            numberOfLines={2}
          />
        </View>
      </ScrollView>

      {/* Floating Bottom Button */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitButton, depositMutation.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={depositMutation.isPending}
          activeOpacity={0.85}
        >
          {depositMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="arrow-down-circle" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>Record Deposit</Text>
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
  targetFundCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  targetIconSquircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  targetFundLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  targetFundName: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: 1,
  },
  targetFundBal: {
    fontSize: 12,
    color: Palette.forestGreen,
    fontWeight: '600',
    marginTop: 2,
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
  accountCardBal: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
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
