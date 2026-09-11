import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthStorage } from '@/auth/auth-storage';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useCreateAccount } from '@/features/accounts/hooks/use-accounts';
import { useProfile } from '@/features/profiles/hooks/use-profiles';
import { AccountType } from '@/types/enums';

interface AccountPreset {
  type: AccountType;
  defaultName: string;
  category: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
  subtitle: string;
}

const PRESETS: AccountPreset[] = [
  {
    type: AccountType.CASH,
    defaultName: 'Cash Wallet',
    category: 'Cash',
    iconName: 'cash-outline',
    color: '#13423D',
    subtitle: 'Cash in wallet, pocket or drawer',
  },
  {
    type: AccountType.MOMO,
    defaultName: 'Mobile Money',
    category: 'Mobile',
    iconName: 'phone-portrait-outline',
    color: '#E65100',
    subtitle: 'MTN, Orange, M-Pesa, Wave',
  },
  {
    type: AccountType.BANK,
    defaultName: 'Bank Account',
    category: 'Banking',
    iconName: 'business-outline',
    color: '#1565C0',
    subtitle: 'Checking or current bank account',
  },
  {
    type: AccountType.SAVINGS,
    defaultName: 'Savings Fund',
    category: 'Savings',
    iconName: 'shield-checkmark-outline',
    color: '#6A1B9A',
    subtitle: 'Target savings & emergency fund',
  },
  {
    type: AccountType.WALLET,
    defaultName: 'Digital Wallet',
    category: 'E-Wallet',
    iconName: 'wallet-outline',
    color: '#00838F',
    subtitle: 'PayPal, Revolut, Chipper, Wise',
  },
  {
    type: AccountType.CREDIT_CARD,
    defaultName: 'Credit Card',
    category: 'Card',
    iconName: 'card-outline',
    color: '#C2185B',
    subtitle: 'Visa, Mastercard or credit line',
  },
  {
    type: AccountType.INVESTMENT,
    defaultName: 'Investments',
    category: 'Growth',
    iconName: 'trending-up-outline',
    color: '#D99B5F',
    subtitle: 'Stocks, assets, crypto, treasury',
  },
];

export default function FirstAccountScreen() {
  const params = useLocalSearchParams<{ profileId?: string }>();
  const profileId = params.profileId || '';

  const { data: profile } = useProfile(profileId);
  const currency = profile?.currency || 'XAF';

  const [selectedPreset, setSelectedPreset] = useState<AccountPreset>(PRESETS[0]);
  const [accountName, setAccountName] = useState(PRESETS[0].defaultName);
  const [startingAmount, setStartingAmount] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);

  const createAccountMutation = useCreateAccount();

  const handleSelectPreset = (preset: AccountPreset) => {
    setSelectedPreset(preset);
    // If the user hasn't typed a custom name yet or it matched a default name, update it
    const isCurrentDefault = PRESETS.some((p) => p.defaultName === accountName.trim());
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

  return (
    <ScreenWrapper
      showBackButton={true}
      onBackPress={handleBackPress}
      title=""
      contentContainerStyle={styles.content}
    >
      {/* Top Hero Section with 3D Illustration */}
      <View style={styles.headerArea}>
        <View style={styles.heroWrapper}>
          <Image
            source={require('@/assets/images/first_pocket_hero.jpg')}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Create Your First Pocket</Text>
        <Text style={styles.subtitle}>
          Pockets are where your money lives. Choose where you keep your everyday funds.
        </Text>
      </View>

      {createAccountMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {createAccountMutation.error.message || 'Failed to create pocket.'}
          </Text>
        </View>
      ) : null}

      {/* Horizontal Pocket Type Cards */}
      <View style={styles.presetsSection}>
        <View style={styles.presetsHeaderRow}>
          <Text style={styles.sectionLabel}>Select Pocket Type</Text>
          <Text style={styles.sectionCounter}>{PRESETS.length} Types</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          {PRESETS.map((preset) => {
            const isSelected = preset.type === selectedPreset.type;
            return (
              <TouchableOpacity
                key={preset.type}
                style={[styles.horizontalCard, isSelected && styles.horizontalCardSelected]}
                onPress={() => handleSelectPreset(preset)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${preset.defaultName}, ${preset.category}`}
              >
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Ionicons name="checkmark" size={11} color={Palette.white} />
                  </View>
                )}

                <View style={[styles.cardIconCircle, { backgroundColor: `${preset.color}15` }]}>
                  <Ionicons name={preset.iconName} size={24} color={preset.color} />
                </View>

                <View style={[styles.cardCategoryPill, { backgroundColor: `${preset.color}12` }]}>
                  <Text style={[styles.cardCategoryText, { color: preset.color }]}>
                    {preset.category}
                  </Text>
                </View>

                <Text style={styles.cardTitle} numberOfLines={1}>
                  {preset.defaultName}
                </Text>
                <Text style={styles.cardSubtitle} numberOfLines={2}>
                  {preset.subtitle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Form Fields: Pocket Name & Starting Amount */}
      <View style={styles.formSection}>
        <AppInput
          label="Pocket Name"
          placeholder="e.g. Cash Wallet"
          value={accountName}
          onChangeText={setAccountName}
          error={nameError}
          prefixIcon={<Ionicons name="pricetag-outline" size={18} color={Palette.forestGreen} />}
        />

        <AppInput
          label="Starting Amount (Optional)"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={startingAmount}
          onChangeText={setStartingAmount}
          error={amountError}
          hint="Opening balance on this pocket. Leave empty or 0 if starting fresh."
          prefixIcon={
            <View style={styles.currencyPrefixBadge}>
              <Text style={styles.currencyPrefixText}>{currency}</Text>
            </View>
          }
        />

        <View style={styles.currencyInfoRow}>
          <View style={styles.currencyInfoLeft}>
            <Ionicons name="lock-closed-outline" size={16} color={Palette.textSecondary} />
            <Text style={styles.currencyInfoLabel}>Profile Base Currency</Text>
          </View>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyBadgeText}>{currency}</Text>
          </View>
        </View>
      </View>

      {/* Action Button */}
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
    paddingTop: Spacing.one,
    paddingBottom: Spacing.four,
    justifyContent: 'flex-start',
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  heroWrapper: {
    width: 104,
    height: 104,
    borderRadius: 24,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  heroImage: {
    width: 96,
    height: 96,
    borderRadius: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.5,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
  },
  presetsSection: {
    marginBottom: Spacing.three,
  },
  presetsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  sectionCounter: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
    backgroundColor: Palette.amberLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  horizontalScrollContent: {
    paddingRight: Spacing.two,
    paddingBottom: Spacing.one,
    gap: 12,
  },
  horizontalCard: {
    width: 150,
    minHeight: 160,
    backgroundColor: Palette.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.two + 2,
    position: 'relative',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    justifyContent: 'space-between',
  },
  horizontalCardSelected: {
    borderColor: Palette.forestGreen,
    borderWidth: 2,
    backgroundColor: '#F8FBFA',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  cardIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cardCategoryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  cardCategoryText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    lineHeight: 15,
  },
  formSection: {
    marginTop: Spacing.one,
    marginBottom: Spacing.three,
    gap: Spacing.two,
  },
  currencyPrefixBadge: {
    backgroundColor: Palette.amberLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  currencyPrefixText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  currencyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.two + 4,
    paddingVertical: Spacing.two,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  currencyInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencyInfoLabel: {
    fontSize: 13,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  currencyBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7DFDA',
  },
  currencyBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  actionButton: {
    marginTop: Spacing.one,
    marginBottom: Spacing.four,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.two + 2,
    marginBottom: Spacing.two,
    width: '100%',
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
    textAlign: 'center',
  },
});
