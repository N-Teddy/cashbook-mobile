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
import { usePeople } from '@/features/people/hooks/use-people';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useAddContribution, useSharedFund } from '@/features/shared-funds/hooks/use-shared-funds';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

const QUICK_AMOUNTS = [5000, 10000, 25000, 50000];

export default function RecordContributionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeProfileId } = useAuth();

  const { data: sharedFund, isLoading: isFundLoading } = useSharedFund(id || '');
  const { data: accounts = [] } = useAccounts();
  const { data: people = [] } = usePeople();
  const { data: profiles = [] } = useProfiles();
  const addContributionMutation = useAddContribution();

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
  const [contributorType, setContributorType] = useState<'contact' | 'temporary'>('contact');
  const [selectedPersonId, setSelectedPersonId] = useState<string>(people[0]?.id || '');
  const [tempContributorName, setTempContributorName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    sharedFund?.defaultAccountId ||
      activeAccounts.find((a) => a.isDefault)?.id ||
      activeAccounts[0]?.id ||
      '',
  );
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleQuickAmount = (val: number) => {
    const current = Number(amountText.replace(/,/g, '')) || 0;
    setAmountText((current + val).toString());
  };

  const handleSubmit = async () => {
    setError(null);

    const amount = Number(amountText.replace(/,/g, ''));
    if (!amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid positive contribution amount.');
      return;
    }

    if (!selectedAccountId) {
      setError('A receiving account is required so we know where cash is deposited.');
      return;
    }

    if (contributorType === 'contact' && !selectedPersonId) {
      setError('Please select a contact person who made this contribution.');
      return;
    }

    if (contributorType === 'temporary' && !tempContributorName.trim()) {
      setError('Please enter a temporary name for the contributor.');
      return;
    }

    const payload = {
      amount,
      currency: defaultCurrency,
      accountId: selectedAccountId || undefined,
      personId: contributorType === 'contact' ? selectedPersonId : undefined,
      tempContributorName: contributorType === 'temporary' ? tempContributorName.trim() : undefined,
      note: note.trim() || undefined,
    };

    try {
      await addContributionMutation.mutateAsync({
        id: sharedFund!.id,
        payload,
      });

      const contributorDisplay =
        contributorType === 'contact'
          ? people.find((p) => p.id === selectedPersonId)?.name || 'Contact'
          : tempContributorName.trim();

      appAlert({
        title: 'Contribution Recorded',
        message: `Recorded ${amount.toLocaleString()} ${defaultCurrency} from ${contributorDisplay}.`,
      });
      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to record contribution.');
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
        <Text style={styles.headerTitle}>Add Contribution</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.poolBanner}>
          <Text style={styles.poolBannerLabel}>COLLECTING FOR</Text>
          <Text style={styles.poolBannerName}>{sharedFund.name}</Text>
        </View>

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Amount Input Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeaderTitle}>CONTRIBUTION AMOUNT *</Text>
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

          {/* Quick amount chips */}
          <View style={styles.quickChipsRow}>
            {QUICK_AMOUNTS.map((val) => (
              <TouchableOpacity
                key={val}
                style={styles.chipButton}
                onPress={() => handleQuickAmount(val)}
                activeOpacity={0.7}
              >
                <Text style={styles.chipButtonText}>+{val.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Contributor Selection */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>WHO CONTRIBUTED? *</Text>

          {/* Segmented Switcher */}
          <View style={styles.contributorTypeSwitcher}>
            <TouchableOpacity
              style={[
                styles.typeSwitchBtn,
                contributorType === 'contact' && styles.typeSwitchBtnActive,
              ]}
              onPress={() => setContributorType('contact')}
            >
              <Ionicons
                name="person-outline"
                size={16}
                color={contributorType === 'contact' ? Palette.white : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.typeSwitchBtnText,
                  contributorType === 'contact' && styles.typeSwitchBtnTextActive,
                ]}
              >
                Saved Contact
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeSwitchBtn,
                contributorType === 'temporary' && styles.typeSwitchBtnActive,
              ]}
              onPress={() => setContributorType('temporary')}
            >
              <Ionicons
                name="person-add-outline"
                size={16}
                color={contributorType === 'temporary' ? Palette.white : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.typeSwitchBtnText,
                  contributorType === 'temporary' && styles.typeSwitchBtnTextActive,
                ]}
              >
                Temporary Name
              </Text>
            </TouchableOpacity>
          </View>

          {contributorType === 'contact' ? (
            <View style={styles.peoplePickerSection}>
              {people.length === 0 ? (
                <View style={styles.emptyContactsNotice}>
                  <Text style={styles.emptyContactsText}>
                    No saved contacts found. Switch to "Temporary Name" or add a person first.
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.peoplePills}
                >
                  {people.map((person) => {
                    const isSelected = selectedPersonId === person.id;
                    return (
                      <TouchableOpacity
                        key={person.id}
                        style={[styles.personPill, isSelected && styles.personPillSelected]}
                        onPress={() => setSelectedPersonId(person.id)}
                      >
                        <Ionicons
                          name="person-circle"
                          size={20}
                          color={isSelected ? Palette.white : Palette.forestGreen}
                        />
                        <Text
                          style={[
                            styles.personPillName,
                            isSelected && styles.personPillNameSelected,
                          ]}
                        >
                          {person.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          ) : (
            <View style={styles.temporaryNameSection}>
              <Text style={styles.fieldLabel}>TEMPORARY CONTRIBUTOR NAME *</Text>
              <TextInput
                style={styles.textInput}
                value={tempContributorName}
                onChangeText={setTempContributorName}
                placeholder="e.g. Uncle Bob, Guest Speaker, Cousin Eric"
                placeholderTextColor={Palette.textSecondary}
                maxLength={100}
              />
              <Text style={styles.fieldHint}>
                You can easily rename or upgrade this contributor to a permanent contact later.
              </Text>
            </View>
          )}
        </View>

        {/* Receiving Account */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>RECEIVING ACCOUNT (OPTIONAL)</Text>
          <Text style={styles.fieldHint}>
            Select where this contribution is collected, or leave unassigned.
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
                  Direct Cash / Hand-to-Hand (No Account)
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

        {/* Note */}
        <View style={[styles.card, { marginTop: Spacing.four }]}>
          <Text style={styles.cardHeaderTitle}>NOTE / DETAILS (OPTIONAL)</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={note}
            onChangeText={setNote}
            placeholder="Add note, receipt number, or reference..."
            placeholderTextColor={Palette.textSecondary}
            multiline
            numberOfLines={2}
            maxLength={500}
          />
        </View>
      </ScrollView>

      {/* Pinned Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            addContributionMutation.isPending && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={addContributionMutation.isPending}
          activeOpacity={0.85}
        >
          {addContributionMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>Record Contribution</Text>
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
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: Spacing.two,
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
  quickChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: Spacing.three,
  },
  chipButton: {
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  chipButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  contributorTypeSwitcher: {
    flexDirection: 'row',
    backgroundColor: Palette.warmCream,
    padding: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
  },
  typeSwitchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  typeSwitchBtnActive: {
    backgroundColor: Palette.forestGreen,
  },
  typeSwitchBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  typeSwitchBtnTextActive: {
    color: Palette.white,
    fontWeight: '700',
  },
  peoplePickerSection: {
    marginTop: 4,
  },
  emptyContactsNotice: {
    padding: Spacing.two,
    backgroundColor: Palette.warmCream,
    borderRadius: 8,
  },
  emptyContactsText: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontStyle: 'italic',
  },
  peoplePills: {
    flexDirection: 'row',
  },
  personPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.warmCream,
    marginRight: 8,
  },
  personPillSelected: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  personPillName: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  personPillNameSelected: {
    color: Palette.white,
  },
  temporaryNameSection: {
    marginTop: 4,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 6,
  },
  fieldHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 16,
    marginTop: 4,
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
    height: 70,
    textAlignVertical: 'top',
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
