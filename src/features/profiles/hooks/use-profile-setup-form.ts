import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { AuthStorage } from '@/auth/auth-storage';
import { useCreateProfile } from '@/features/profiles/hooks/use-profiles';
import { createProfileSchema } from '@/features/profiles/validation/profiles.schemas';
import {
  DEFAULT_PRESET_COUNTRIES,
  SUPPORTED_COUNTRIES,
  type SupportedCountry,
} from '@/features/reference/constants/countries.data';
import { useAuth } from '@/providers/auth-provider';

export function useProfileSetupForm() {
  const [profileName, setProfileName] = useState('Personal');
  const [presetList, setPresetList] = useState<SupportedCountry[]>(DEFAULT_PRESET_COUNTRIES);
  const [selectedCountry, setSelectedCountry] = useState<SupportedCountry>(
    DEFAULT_PRESET_COUNTRIES[0],
  );
  const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const createProfileMutation = useCreateProfile();
  const { switchProfile } = useAuth();

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return SUPPORTED_COUNTRIES;
    const query = searchQuery.toLowerCase().trim();
    return SUPPORTED_COUNTRIES.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.defaultCurrency.toLowerCase().includes(query) ||
        item.callingCode.includes(query),
    );
  }, [searchQuery]);

  const handleCloseModal = () => {
    setIsSearchModalVisible(false);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleSelectCustomCountry = (item: SupportedCountry) => {
    setSelectedCountry(item);
    setPresetList((prev) => {
      const remaining = prev.filter((c) => c.code !== item.code);
      return [item, ...remaining].slice(0, 4);
    });
    handleCloseModal();
  };

  const handleContinue = () => {
    setNameError(null);
    const result = createProfileSchema.safeParse({
      name: profileName.trim(),
      country: selectedCountry.code,
      currency: selectedCountry.defaultCurrency,
    });

    if (!result.success) {
      setNameError(result.error.issues[0]?.message || 'Invalid profile name');
      return;
    }

    createProfileMutation.mutate(
      {
        name: profileName.trim(),
        country: selectedCountry.code,
        currency: selectedCountry.defaultCurrency,
      },
      {
        onSuccess: async (createdProfile) => {
          await switchProfile(createdProfile.id);
          await AuthStorage.setProfileSetupStep(createdProfile.id, 'security');
          router.push({
            pathname: '/(auth)/security-setup',
            params: { profileId: createdProfile.id },
          });
        },
      },
    );
  };

  const isCustomSelected = !DEFAULT_PRESET_COUNTRIES.some((c) => c.code === selectedCountry.code);

  return {
    profileName,
    setProfileName,
    presetList,
    selectedCountry,
    setSelectedCountry,
    isSearchModalVisible,
    setIsSearchModalVisible,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    nameError,
    filteredCountries,
    isCustomSelected,
    isPending: createProfileMutation.isPending,
    isError: createProfileMutation.isError,
    error: createProfileMutation.error,
    handleCloseModal,
    handleSelectCustomCountry,
    handleContinue,
  };
}
