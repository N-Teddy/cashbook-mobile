import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AuthStorage } from '@/auth/auth-storage';
import {
  ACCOUNT_PRESETS,
  type AccountPreset,
} from '@/features/accounts/constants/account-presets.constants';
import { useCreateAccount } from '@/features/accounts/hooks/use-accounts';
import { useProfile } from '@/features/profiles/hooks/use-profiles';

export function useFirstAccountForm() {
  const params = useLocalSearchParams<{ profileId?: string }>();
  const profileId = params.profileId || '';

  const { data: profile } = useProfile(profileId);
  const currency = profile?.currency || 'XAF';

  const [selectedPreset, setSelectedPreset] = useState<AccountPreset>(ACCOUNT_PRESETS[0]);
  const [accountName, setAccountName] = useState(ACCOUNT_PRESETS[0].defaultName);
  const [startingAmount, setStartingAmount] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);

  const createAccountMutation = useCreateAccount();

  const handleSelectPreset = (preset: AccountPreset) => {
    setSelectedPreset(preset);
    const isCurrentDefault = ACCOUNT_PRESETS.some((p) => p.defaultName === accountName.trim());
    if (isCurrentDefault || !accountName.trim()) {
      setAccountName(preset.defaultName);
    }
  };

  const handleCreate = () => {
    setNameError(null);
    setAmountError(null);

    const trimmedName = accountName.trim();
    if (!trimmedName) {
      setNameError('Pocket name is required');
      return;
    }

    let parsedInitialBalance = 0;
    if (startingAmount.trim()) {
      const sanitized = startingAmount.replace(/,/g, '').trim();
      const num = Number(sanitized);
      if (Number.isNaN(num) || num < 0) {
        setAmountError('Please enter a valid non-negative starting amount');
        return;
      }
      parsedInitialBalance = num;
    }

    createAccountMutation.mutate(
      {
        name: trimmedName,
        type: selectedPreset.type,
        currency,
        isDefault: true,
        initialBalance: parsedInitialBalance > 0 ? parsedInitialBalance : undefined,
        icon: selectedPreset.iconName,
        color: selectedPreset.color,
      },
      {
        onSuccess: async (newAccount) => {
          if (profileId) {
            await AuthStorage.setProfileSetupStep(profileId, 'completed');
          }
          router.replace({
            pathname: '/(auth)/success',
            params: {
              accountName: newAccount.name,
              currency,
              profileName: profile?.name || 'Personal',
              initialBalance: parsedInitialBalance > 0 ? String(parsedInitialBalance) : undefined,
            },
          });
        },
      },
    );
  };

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (profileId) {
      router.replace({
        pathname: '/(auth)/security-setup',
        params: { profileId },
      });
    }
  };

  return {
    profileId,
    profile,
    currency,
    selectedPreset,
    accountName,
    setAccountName,
    startingAmount,
    setStartingAmount,
    nameError,
    amountError,
    isPending: createAccountMutation.isPending,
    isError: createAccountMutation.isError,
    error: createAccountMutation.error,
    handleSelectPreset,
    handleCreate,
    handleBackPress,
  };
}
