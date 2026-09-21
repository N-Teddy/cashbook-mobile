import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { OtpInput } from '@/components/ui/otp-input';
import { Palette, Spacing } from '@/constants/theme';
import { accountsApi } from '@/features/accounts/api/accounts.api';
import {
  ACCOUNT_PRESETS,
  type AccountPreset,
} from '@/features/accounts/constants/account-presets.constants';
import { profilesApi } from '@/features/profiles/api/profiles.api';
import { AvatarPresetPicker } from '@/features/profiles/components/avatar-preset-picker';
import {
  AVATAR_PRESETS,
  type AvatarPreset,
} from '@/features/profiles/constants/avatar-presets.constants';
import {
  DEFAULT_PRESET_COUNTRIES,
  type SupportedCountry,
} from '@/features/reference/constants/countries.data';
import { useAuth } from '@/providers/auth-provider';

type WizardStep = 1 | 2 | 3 | 4 | 5;
type SpaceOwnership = 'myself' | 'family_someone';

export function SpaceCreationWizard() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { switchProfile } = useAuth();

  const [step, setStep] = useState<WizardStep>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1: Ownership
  const [ownership, setOwnership] = useState<SpaceOwnership>('myself');

  // Step 2: Details & Region
  const [spaceName, setSpaceName] = useState('Personal Space');
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarPreset>(AVATAR_PRESETS[0]);
  const [selectedCountry, setSelectedCountry] = useState<SupportedCountry>(
    DEFAULT_PRESET_COUNTRIES[0],
  );
  const [isCountryModalVisible, setIsCountryModalVisible] = useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState('');

  // Step 3: Security
  const [isSecurityEnabled, setIsSecurityEnabled] = useState(false);
  const [pin, setPin] = useState('');

  // Step 4: First Cash Pocket
  const [selectedPocketPreset, setSelectedPocketPreset] = useState<AccountPreset>(
    ACCOUNT_PRESETS[0],
  );
  const [pocketName, setPocketName] = useState(ACCOUNT_PRESETS[0].defaultName);
  const [openingBalance, setOpeningBalance] = useState('0');

  // Result from Step 5
  const [createdProfileId, setCreatedProfileId] = useState<string | null>(null);

  const filteredCountries = DEFAULT_PRESET_COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
      c.defaultCurrency.toLowerCase().includes(countrySearchQuery.toLowerCase()),
  );

  const handleSelectOwnership = (type: SpaceOwnership) => {
    setOwnership(type);
    if (type === 'myself') {
      setSpaceName('Personal Space');
      setSelectedAvatar(AVATAR_PRESETS[0]);
    } else {
      setSpaceName('Family & Household');
      setSelectedAvatar(AVATAR_PRESETS[1]);
    }
  };

  const handleSelectPocketPreset = (preset: AccountPreset) => {
    setSelectedPocketPreset(preset);
    setPocketName(preset.defaultName);
  };

  const handleNext = async () => {
    setErrorMsg(null);

    // Validate Step 2
    if (step === 2) {
      if (!spaceName.trim()) {
        setErrorMsg('Please enter a name for your space.');
        return;
      }
      setStep(3);
      return;
    }

    // Validate Step 3
    if (step === 3) {
      if (isSecurityEnabled && pin.length !== 4) {
        setErrorMsg('Please enter a 4-digit PIN code.');
        return;
      }
      setStep(4);
      return;
    }

    // Process & Create on Step 4
    if (step === 4) {
      if (!pocketName.trim()) {
        setErrorMsg('Please enter a name for your first cash pocket.');
        return;
      }

      setIsSubmitting(true);
      try {
        // 1. Create Profile
        const newProfile = await profilesApi.createProfile({
          name: spaceName.trim(),
          country: selectedCountry.code,
          currency: selectedCountry.defaultCurrency,
          isLockEnabled: isSecurityEnabled,
          pin: isSecurityEnabled ? pin : undefined,
        });

        // 2. Create Initial Account (First Pocket) for this space
        const initialBal = parseFloat(openingBalance) || 0;
        await accountsApi.createAccount({
          name: pocketName.trim(),
          type: selectedPocketPreset.type,
          currency: selectedCountry.defaultCurrency,
          initialBalance: initialBal,
          isDefault: true,
          color: selectedPocketPreset.color,
          icon: selectedPocketPreset.iconName,
        });

        setCreatedProfileId(newProfile.id);
        setStep(5);
      } catch (err: unknown) {
        const msg =
          err && typeof err === 'object' && 'message' in err
            ? String(err.message)
            : 'Failed to create space. Please try again.';
        setErrorMsg(msg);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Step 5: Enter Space
    if (step === 5) {
      if (createdProfileId) {
        await switchProfile(createdProfileId);
        await queryClient.resetQueries();
      }
      router.replace('/(tabs)');
      return;
    }

    setStep((prev) => (prev + 1) as WizardStep);
  };

  const handleBack = () => {
    if (step > 1 && step < 5) {
      setStep((prev) => (prev - 1) as WizardStep);
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Wizard Navigation */}
      <View style={styles.topNav}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.navButton}
          activeOpacity={0.7}
          disabled={isSubmitting}
        >
          <Ionicons name="chevron-back" size={22} color={Palette.forestGreen} />
        </TouchableOpacity>

        <Text style={styles.stepIndicatorText}>Step {step} of 5</Text>

        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.navButton}
          activeOpacity={0.7}
          disabled={isSubmitting}
        >
          <Ionicons name="close" size={20} color={Palette.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
      >
        {errorMsg ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorCardText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* STEP 1: OWNERSHIP (Myself vs Family / Someone Else) */}
        {step === 1 && (
          <View>
            <Text style={styles.title}>Who is this space for?</Text>
            <Text style={styles.subtitle}>
              Cashbook partitions finances into isolated spaces. Choose who owns this space.
            </Text>

            <View style={styles.archetypeStack}>
              <TouchableOpacity
                style={[
                  styles.archetypeCard,
                  ownership === 'myself' && styles.archetypeCardSelected,
                ]}
                onPress={() => handleSelectOwnership('myself')}
                activeOpacity={0.8}
              >
                <View
                  style={[styles.archetypeIconWrap, { backgroundColor: Palette.forestGreenLight }]}
                >
                  <Ionicons name="person" size={24} color={Palette.forestGreen} />
                </View>
                <View style={styles.archetypeTextWrap}>
                  <Text style={styles.archetypeTitle}>For Myself (Personal Space)</Text>
                  <Text style={styles.archetypeDesc}>
                    My daily spending, salary income, personal loans, and net worth.
                  </Text>
                </View>
                {ownership === 'myself' ? (
                  <Ionicons name="checkmark-circle" size={22} color={Palette.forestGreen} />
                ) : null}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.archetypeCard,
                  ownership === 'family_someone' && styles.archetypeCardSelected,
                ]}
                onPress={() => handleSelectOwnership('family_someone')}
                activeOpacity={0.8}
              >
                <View style={[styles.archetypeIconWrap, { backgroundColor: Palette.amberLight }]}>
                  <Ionicons name="home" size={24} color={Palette.amberDark} />
                </View>
                <View style={styles.archetypeTextWrap}>
                  <Text style={styles.archetypeTitle}>For Family or Someone Else</Text>
                  <Text style={styles.archetypeDesc}>
                    Household expenses, spouse/child allowance, or family projects.
                  </Text>
                </View>
                {ownership === 'family_someone' ? (
                  <Ionicons name="checkmark-circle" size={22} color={Palette.forestGreen} />
                ) : null}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 2: SPACE IDENTITY & REGION */}
        {step === 2 && (
          <View>
            <Text style={styles.title}>Space Identity</Text>
            <Text style={styles.subtitle}>
              Name your space and choose your locked base currency.
            </Text>

            <AppInput
              label="Space Name"
              placeholder="e.g. Personal, Family Household"
              value={spaceName}
              onChangeText={setSpaceName}
            />

            {/* Avatar Icon Presets */}
            <AvatarPresetPicker
              selectedPreset={selectedAvatar}
              onSelectPreset={setSelectedAvatar}
            />

            {/* Country & Currency Selector Card */}
            <Text style={styles.fieldLabel}>Region & Currency (Locked)</Text>
            <TouchableOpacity
              style={styles.countryCard}
              onPress={() => setIsCountryModalVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.flagEmoji}>{selectedCountry.flagEmoji}</Text>
              <View style={styles.countryInfo}>
                <Text style={styles.countryName}>{selectedCountry.name}</Text>
                <Text style={styles.currencyName}>
                  {selectedCountry.defaultCurrency} ({selectedCountry.currencySymbol})
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3: SECURITY SETUP */}
        {step === 3 && (
          <View>
            <Text style={styles.title}>Protect this Space</Text>
            <Text style={styles.subtitle}>
              Require a private 4-digit PIN or biometrics before opening this ledger.
            </Text>

            <View style={styles.archetypeStack}>
              <TouchableOpacity
                style={[styles.archetypeCard, isSecurityEnabled && styles.archetypeCardSelected]}
                onPress={() => setIsSecurityEnabled(true)}
                activeOpacity={0.8}
              >
                <View
                  style={[styles.archetypeIconWrap, { backgroundColor: Palette.forestGreenLight }]}
                >
                  <Ionicons name="lock-closed" size={22} color={Palette.forestGreen} />
                </View>
                <View style={styles.archetypeTextWrap}>
                  <Text style={styles.archetypeTitle}>Require PIN / Biometric Lock</Text>
                  <Text style={styles.archetypeDesc}>
                    Keep this financial space secure when switching profiles.
                  </Text>
                </View>
                {isSecurityEnabled ? (
                  <Ionicons name="checkmark-circle" size={22} color={Palette.forestGreen} />
                ) : null}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.archetypeCard, !isSecurityEnabled && styles.archetypeCardSelected]}
                onPress={() => {
                  setIsSecurityEnabled(false);
                  setPin('');
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.archetypeIconWrap, { backgroundColor: Palette.warmCream }]}>
                  <Ionicons name="lock-open-outline" size={22} color={Palette.textSecondary} />
                </View>
                <View style={styles.archetypeTextWrap}>
                  <Text style={styles.archetypeTitle}>No Lock (Instant Access)</Text>
                  <Text style={styles.archetypeDesc}>
                    Open and switch into this space without typing any passcode.
                  </Text>
                </View>
                {!isSecurityEnabled ? (
                  <Ionicons name="checkmark-circle" size={22} color={Palette.forestGreen} />
                ) : null}
              </TouchableOpacity>
            </View>

            {isSecurityEnabled && (
              <View style={styles.pinSection}>
                <Text style={styles.fieldLabel}>Create 4-Digit Space PIN</Text>
                <OtpInput length={4} value={pin} onChange={setPin} />
              </View>
            )}
          </View>
        )}

        {/* STEP 4: FIRST CASH POCKET (Using ACCOUNT_PRESETS) */}
        {step === 4 && (
          <View>
            <Text style={styles.title}>First Cash Pocket</Text>
            <Text style={styles.subtitle}>
              Every transaction belongs to an account. Where is this space's money stored?
            </Text>

            {/* Presets Grid */}
            <Text style={styles.fieldLabel}>Choose Account Type</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.presetsGrid}
            >
              {ACCOUNT_PRESETS.map((preset) => {
                const isSelected = preset.type === selectedPocketPreset.type;
                return (
                  <TouchableOpacity
                    key={preset.type}
                    style={[styles.presetCard, isSelected && styles.presetCardSelected]}
                    onPress={() => handleSelectPocketPreset(preset)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.presetIconWrap, { backgroundColor: `${preset.color}15` }]}>
                      <Ionicons name={preset.iconName} size={20} color={preset.color} />
                    </View>
                    <Text style={styles.presetName} numberOfLines={1}>
                      {preset.defaultName}
                    </Text>
                    <Text style={styles.presetCategory}>{preset.category}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <AppInput
              label="Pocket Name"
              value={pocketName}
              onChangeText={setPocketName}
              placeholder="e.g. Cash Wallet"
            />

            <AppInput
              label={`Opening Balance (${selectedCountry.defaultCurrency})`}
              value={openingBalance}
              onChangeText={setOpeningBalance}
              placeholder="0"
              keyboardType="numeric"
            />
          </View>
        )}

        {/* STEP 5: SUCCESS & DIRECT ENTRY */}
        {step === 5 && (
          <View style={styles.successContainer}>
            <View style={styles.successIconCircle}>
              <Ionicons name="sparkles" size={40} color={Palette.amberDark} />
            </View>

            <Text style={styles.successTitle}>Space Created!</Text>
            <Text style={styles.successSubtitle}>
              "{spaceName}" is configured with its own isolated ledger and initial cash pocket.
            </Text>

            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Space Name</Text>
                <Text style={styles.summaryVal}>{spaceName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Base Currency</Text>
                <Text style={styles.summaryVal}>{selectedCountry.defaultCurrency}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>First Pocket</Text>
                <Text style={styles.summaryVal}>{pocketName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Opening Balance</Text>
                <Text style={[styles.summaryVal, { color: Palette.success }]}>
                  {openingBalance} {selectedCountry.defaultCurrency}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Security Lock</Text>
                <Text style={styles.summaryVal}>
                  {isSecurityEnabled ? '🔒 PIN Protected' : '🔓 Unlocked'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Bottom Next Button */}
        <AppButton
          title={isSubmitting ? 'Creating Space...' : step === 5 ? 'Enter Space' : 'Continue'}
          onPress={handleNext}
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          loading={isSubmitting}
          style={styles.nextButton}
        />
      </ScrollView>

      {/* Country Selection Modal */}
      <Modal
        visible={isCountryModalVisible}
        animationType="slide"
        onRequestClose={() => setIsCountryModalVisible(false)}
      >
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Region & Currency</Text>
            <TouchableOpacity
              onPress={() => setIsCountryModalVisible(false)}
              style={styles.modalCloseBtn}
            >
              <Ionicons name="close" size={20} color={Palette.forestGreen} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={Palette.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search country or currency..."
              value={countrySearchQuery}
              onChangeText={setCountrySearchQuery}
            />
          </View>

          <ScrollView contentContainerStyle={styles.modalList}>
            {filteredCountries.map((c) => (
              <TouchableOpacity
                key={c.code}
                style={styles.countryRow}
                onPress={() => {
                  setSelectedCountry(c);
                  setIsCountryModalVisible(false);
                }}
              >
                <Text style={styles.flagEmoji}>{c.flagEmoji}</Text>
                <View style={styles.countryInfo}>
                  <Text style={styles.countryName}>{c.name}</Text>
                  <Text style={styles.currencyName}>
                    {c.defaultCurrency} ({c.currencySymbol})
                  </Text>
                </View>
                {c.code === selectedCountry.code ? (
                  <Ionicons name="checkmark" size={20} color={Palette.forestGreen} />
                ) : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  stepIndicatorText: {
    fontSize: 12,
    fontWeight: '800',
    color: Palette.amberDark,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.three,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 8,
    marginTop: Spacing.one,
  },
  errorCard: {
    backgroundColor: '#FDECEA',
    padding: 12,
    borderRadius: 14,
    marginBottom: Spacing.two,
  },
  errorCardText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.danger,
    textAlign: 'center',
  },
  archetypeStack: {
    gap: 12,
    marginBottom: Spacing.three,
  },
  archetypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  archetypeCardSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreenLight,
  },
  archetypeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  archetypeTextWrap: {
    flex: 1,
    marginRight: 8,
  },
  archetypeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  archetypeDesc: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  countryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    padding: 14,
    borderRadius: 16,
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  flagEmoji: {
    fontSize: 26,
    marginRight: 12,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  currencyName: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  pinSection: {
    marginTop: Spacing.two,
    alignItems: 'center',
  },
  presetsGrid: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
    marginBottom: Spacing.three,
  },
  presetCard: {
    width: 120,
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  presetCardSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreenLight,
  },
  presetIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  presetName: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  presetCategory: {
    fontSize: 10,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
  successIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: Palette.amberLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreen,
    marginBottom: 6,
  },
  successSubtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.three,
    marginTop: Spacing.three,
    gap: 10,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  nextButton: {
    marginTop: Spacing.three,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Palette.warmCream,
    paddingHorizontal: Spacing.four,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.white,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 14,
    marginVertical: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreen,
  },
  modalList: {
    paddingBottom: Spacing.four,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
  },
});
