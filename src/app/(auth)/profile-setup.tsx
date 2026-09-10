import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { SelectionCard } from '@/components/ui/selection-card';
import { Palette, Spacing } from '@/constants/theme';
import { useCreateProfile } from '@/features/profiles/hooks/use-profiles';
import { createProfileSchema } from '@/features/profiles/validation/profiles.schemas';
import { useCountries } from '@/features/reference/hooks/use-reference';
import type { CountryDefinition } from '@/features/reference/types/reference.types';
import { useAuth } from '@/providers/auth-provider';

interface PresetCountry {
  countryCode: string;
  currencyCode: string;
  countryName: string;
  flag: string;
  currencySymbol: string;
}

const PRESET_COUNTRIES: PresetCountry[] = [
  {
    countryCode: 'CM',
    currencyCode: 'XAF',
    countryName: 'Cameroon',
    flag: '🇨🇲',
    currencySymbol: 'FCFA',
  },
  {
    countryCode: 'NG',
    currencyCode: 'NGN',
    countryName: 'Nigeria',
    flag: '🇳🇬',
    currencySymbol: '₦',
  },
  {
    countryCode: 'FR',
    currencyCode: 'EUR',
    countryName: 'France / EU',
    flag: '🇫🇷',
    currencySymbol: '€',
  },
  {
    countryCode: 'US',
    currencyCode: 'USD',
    countryName: 'United States',
    flag: '🇺🇸',
    currencySymbol: '$',
  },
];

export default function ProfileSetupScreen() {
  const [profileName, setProfileName] = useState('Personal');
  const [selectedCountry, setSelectedCountry] = useState<PresetCountry>(PRESET_COUNTRIES[0]);
  const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const createProfileMutation = useCreateProfile();
  const { switchProfile } = useAuth();
  const { data: allCountries } = useCountries(true);

  const filteredCountries = (allCountries || []).filter((item: CountryDefinition) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase().trim();
    return (
      item.name.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query) ||
      item.defaultCurrency.toLowerCase().includes(query)
    );
  });

  const handleSelectCustomCountry = (item: CountryDefinition) => {
    setSelectedCountry({
      countryCode: item.code,
      currencyCode: item.defaultCurrency,
      countryName: item.name,
      flag: item.flagEmoji || '🏳️',
      currencySymbol: item.defaultCurrency,
    });
    setIsSearchModalVisible(false);
    setSearchQuery('');
  };

  const handleContinue = () => {
    setNameError(null);
    const result = createProfileSchema.safeParse({
      name: profileName.trim(),
      country: selectedCountry.countryCode,
      currency: selectedCountry.currencyCode,
    });

    if (!result.success) {
      setNameError(result.error.issues[0]?.message || 'Invalid profile name');
      return;
    }

    createProfileMutation.mutate(
      {
        name: profileName.trim(),
        country: selectedCountry.countryCode,
        currency: selectedCountry.currencyCode,
      },
      {
        onSuccess: async (createdProfile) => {
          await switchProfile(createdProfile.id);
          router.push({
            pathname: '/(auth)/security-setup',
            params: { profileId: createdProfile.id },
          });
        },
      },
    );
  };

  return (
    <ScreenWrapper title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Set Up Your Profile</Text>
        <Text style={styles.subtitle}>Name your space and choose your locked base currency.</Text>
      </View>

      {createProfileMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {createProfileMutation.error.message || 'Failed to create profile.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>
            {profileName.trim().charAt(0).toUpperCase() || 'P'}
          </Text>
          <View style={styles.cameraBadge}>
            <Text style={styles.cameraIconText}>📷</Text>
          </View>
        </View>
      </View>

      <AppInput
        label="Profile Name"
        placeholder="e.g. Personal or Business"
        value={profileName}
        onChangeText={setProfileName}
        error={nameError}
      />

      <View style={styles.gridSection}>
        <Text style={styles.sectionLabel}>Select Your Region & Currency</Text>
        <Text style={styles.sectionHint}>
          Base currency is locked to your profile once created.
        </Text>

        <View style={styles.gridContainer}>
          {PRESET_COUNTRIES.map((item) => {
            const isSelected = item.countryCode === selectedCountry.countryCode;
            return (
              <View key={item.countryCode} style={styles.gridItem}>
                <SelectionCard
                  title={item.countryName}
                  subtitle={`${item.currencyCode} (${item.currencySymbol})`}
                  icon={<Text style={styles.flagEmoji}>{item.flag}</Text>}
                  selected={isSelected}
                  onPress={() => setSelectedCountry(item)}
                />
              </View>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.chooseOtherButton}
          onPress={() => setIsSearchModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.chooseOtherText}>🌐 Choose Other Country / Currency →</Text>
        </TouchableOpacity>
      </View>

      <AppButton
        title="Continue to Security"
        onPress={handleContinue}
        variant="primary"
        size="lg"
        loading={createProfileMutation.isPending}
        style={styles.continueButton}
      />

      {/* Country Search Modal (SCR-11B) */}
      <Modal
        visible={isSearchModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsSearchModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Country</Text>
            <TouchableOpacity
              onPress={() => setIsSearchModalVisible(false)}
              style={styles.modalCloseButton}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchBarContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by country or currency code..."
              placeholderTextColor={Palette.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>

          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.countryRow}
                onPress={() => handleSelectCustomCountry(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.rowFlag}>{item.flagEmoji || '🏳️'}</Text>
                <View style={styles.rowDetails}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <Text style={styles.rowCurrencyName}>{item.code}</Text>
                </View>
                <View style={styles.currencyBadge}>
                  <Text style={styles.currencyBadgeText}>{item.defaultCurrency}</Text>
                </View>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.rowSeparator} />}
            contentContainerStyle={styles.listContent}
          />
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: Spacing.three,
  },
  headerArea: {
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.5,
    marginBottom: Spacing.one,
  },
  subtitle: {
    fontSize: 15,
    color: Palette.textSecondary,
    lineHeight: 22,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: Spacing.three,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Palette.amberLight,
    borderWidth: 2,
    borderColor: Palette.amberDark,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarInitial: {
    fontSize: 34,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.white,
  },
  cameraIconText: {
    fontSize: 12,
  },
  gridSection: {
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  sectionHint: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginBottom: Spacing.three,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: Spacing.two,
  },
  flagEmoji: {
    fontSize: 20,
  },
  chooseOtherButton: {
    marginTop: Spacing.two,
    paddingVertical: Spacing.two,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chooseOtherText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  continueButton: {
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Palette.cardBorder,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  searchBarContainer: {
    padding: Spacing.three,
  },
  searchInput: {
    backgroundColor: Palette.white,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    height: 48,
    paddingHorizontal: Spacing.three,
    fontSize: 15,
    color: Palette.forestGreen,
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
  rowFlag: {
    fontSize: 26,
    marginRight: Spacing.three,
  },
  rowDetails: {
    flex: 1,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  rowCurrencyName: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  currencyBadge: {
    backgroundColor: Palette.amberLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  currencyBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  rowSeparator: {
    height: 1,
    backgroundColor: Palette.cardBorder,
  },
});
