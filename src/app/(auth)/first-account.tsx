import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { SelectionCard } from '@/components/ui/selection-card';
import { Palette, Spacing } from '@/constants/theme';
import { useCreateAccount } from '@/features/accounts/hooks/use-accounts';
import { useProfile } from '@/features/profiles/hooks/use-profiles';
import { AccountType } from '@/types/enums';

interface AccountPreset {
  type: AccountType;
  defaultName: string;
  emoji: string;
  color: string;
  subtitle: string;
}

const PRESETS: AccountPreset[] = [
  {
    type: AccountType.CASH,
    defaultName: 'Cash Wallet',
    emoji: '💵',
    color: '#2E7D32',
    subtitle: 'Physical cash in pocket or drawer',
  },
  {
    type: AccountType.MOMO,
    defaultName: 'Mobile Money',
    emoji: '📱',
    color: '#E65100',
    subtitle: 'MTN MoMo, Orange Money, M-Pesa',
  },
  {
    type: AccountType.BANK,
    defaultName: 'Bank Account',
    emoji: '🏦',
    color: '#1565C0',
    subtitle: 'Savings or checking account',
  },
];

export default function FirstAccountScreen() {
  const params = useLocalSearchParams<{ profileId?: string }>();
  const profileId = params.profileId || '';

  const { data: profile } = useProfile(profileId);
  const currency = profile?.currency || 'XAF';

  const [selectedPreset, setSelectedPreset] = useState<AccountPreset>(PRESETS[0]);
  const [accountName, setAccountName] = useState(PRESETS[0].defaultName);
  const [nameError, setNameError] = useState<string | null>(null);

  const createAccountMutation = useCreateAccount();

  const handleSelectPreset = (preset: AccountPreset) => {
    setSelectedPreset(preset);
    setAccountName(preset.defaultName);
  };

  const handleCreate = () => {
    setNameError(null);
    if (!accountName.trim()) {
      setNameError('Account name is required');
      return;
    }

    createAccountMutation.mutate(
      {
        name: accountName.trim(),
        type: selectedPreset.type,
        currency,
        isDefault: true,
        icon: selectedPreset.emoji,
        color: selectedPreset.color,
      },
      {
        onSuccess: (newAccount) => {
          router.replace({
            pathname: '/(auth)/success',
            params: {
              accountName: newAccount.name,
              currency,
              profileName: profile?.name || 'Personal',
            },
          });
        },
      },
    );
  };

  return (
    <ScreenWrapper title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Create Your First Pocket</Text>
        <Text style={styles.subtitle}>Where do you keep your everyday spending money?</Text>
      </View>

      {createAccountMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {createAccountMutation.error.message || 'Failed to create account.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.presetsSection}>
        <Text style={styles.sectionLabel}>Select Pocket Type</Text>
        <View style={styles.cardsColumn}>
          {PRESETS.map((preset) => {
            const isSelected = preset.type === selectedPreset.type;
            return (
              <SelectionCard
                key={preset.type}
                title={preset.defaultName}
                subtitle={preset.subtitle}
                icon={<Text style={styles.cardEmoji}>{preset.emoji}</Text>}
                selected={isSelected}
                onPress={() => handleSelectPreset(preset)}
                style={styles.cardStyle}
              />
            );
          })}
        </View>
      </View>

      <View style={styles.formSection}>
        <AppInput
          label="Pocket Name"
          placeholder="e.g. Cash Wallet"
          value={accountName}
          onChangeText={setAccountName}
          error={nameError}
        />

        <View style={styles.currencyInfoRow}>
          <Text style={styles.currencyInfoLabel}>Currency locked to profile:</Text>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyBadgeText}>{currency}</Text>
          </View>
        </View>
      </View>

      <AppButton
        title="Create Pocket & Finish"
        onPress={handleCreate}
        variant="primary"
        size="lg"
        loading={createAccountMutation.isPending}
        style={styles.actionButton}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: Spacing.four,
    justifyContent: 'space-between',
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
  presetsSection: {
    marginBottom: Spacing.three,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.two,
  },
  cardsColumn: {
    gap: Spacing.two,
  },
  cardStyle: {
    marginBottom: 0,
  },
  cardEmoji: {
    fontSize: 20,
  },
  formSection: {
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  currencyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  currencyInfoLabel: {
    fontSize: 14,
    color: Palette.textSecondary,
    fontWeight: '500',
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
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  actionButton: {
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
    width: '100%',
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
  },
});
