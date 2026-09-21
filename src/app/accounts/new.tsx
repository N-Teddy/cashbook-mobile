import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import {
  type AccountPreset,
  PRESETS,
} from '@/features/accounts/constants/account-presets.constants';
import { useCreateAccount } from '@/features/accounts/hooks/use-accounts';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function NewAccountScreen() {
  const router = useRouter();
  const { activeProfileId } = useAuth();
  const { data: profiles = [] } = useProfiles();
  const createAccountMutation = useCreateAccount();

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currency = currentProfile?.currency?.toUpperCase() || 'XAF';

  const [selectedPreset, setSelectedPreset] = useState<AccountPreset>(PRESETS[0]);
  const [accountName, setAccountName] = useState(PRESETS[0].defaultName);
  const [startingAmount, setStartingAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [nameError, setNameError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);

  const handleSelectPreset = (preset: AccountPreset) => {
    setSelectedPreset(preset);
    setAccountName(preset.defaultName);
    setNameError(undefined);
  };

  const handleCreate = async () => {
    if (!accountName.trim()) {
      setNameError('Account name is required');
      return;
    }

    setError(null);
    const balanceNum = startingAmount ? Number.parseFloat(startingAmount) : 0;

    try {
      await createAccountMutation.mutateAsync({
        name: accountName.trim(),
        type: selectedPreset.type,
        currency,
        initialBalance: Number.isNaN(balanceNum) ? 0 : balanceNum,
        notes: notes.trim() || undefined,
        isDefault,
      });

      appAlert({
        title: 'Account Created',
        message: `"${accountName.trim()}" has been added to your pockets.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create account. Please check your connection.');
      }
    }
  };

  return (
    <ScreenWrapper
      showBackButton={true}
      onBackPress={() => router.back()}
      title=""
      contentContainerStyle={styles.content}
    >
      {/* Header Area */}
      <View style={styles.headerArea}>
        <Text style={styles.title}>Create a Pocket</Text>
        <Text style={styles.subtitle}>
          Pockets are where your money lives. Choose where you keep your everyday funds.
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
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

      {/* Form Fields: Pocket Name, Starting Amount, Provider, Account #, Notes */}
      <View style={styles.formSection}>
        <AppInput
          label="Pocket Name"
          placeholder="e.g. Cash Wallet, MTN MoMo"
          value={accountName}
          onChangeText={(text) => {
            setAccountName(text);
            if (nameError) setNameError(undefined);
          }}
          error={nameError}
          prefixIcon={<Ionicons name="pricetag-outline" size={18} color={Palette.forestGreen} />}
        />

        <AppInput
          label="Starting Amount (Optional)"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={startingAmount}
          onChangeText={setStartingAmount}
          hint="Opening balance on this pocket. Automatically generates an opening transaction if > 0."
          prefixIcon={
            <View style={styles.currencyPrefixBadge}>
              <Text style={styles.currencyPrefixText}>{currency}</Text>
            </View>
          }
        />

        <AppInput
          label="Notes (Optional)"
          placeholder="Storage location or notes..."
          value={notes}
          onChangeText={setNotes}
          prefixIcon={<Ionicons name="reader-outline" size={18} color={Palette.forestGreen} />}
        />

        {/* Currency Info Row */}
        <View style={styles.currencyInfoRow}>
          <View style={styles.currencyInfoLeft}>
            <Ionicons name="lock-closed-outline" size={16} color={Palette.textSecondary} />
            <Text style={styles.currencyInfoLabel}>Space Base Currency</Text>
          </View>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyBadgeText}>{currency}</Text>
          </View>
        </View>

        {/* Default Account Switch Card */}
        <View style={styles.switchCard}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchTitle}>Set as Default Pocket</Text>
            <Text style={styles.switchSubtitle}>
              Automatically selected when recording daily expenses and incomes
            </Text>
          </View>
          <Switch
            value={isDefault}
            onValueChange={setIsDefault}
            trackColor={{ false: Palette.cardBorder, true: Palette.forestGreen }}
            thumbColor={Palette.white}
          />
        </View>
      </View>

      {/* Action Button */}
      <AppButton
        title="Create Pocket"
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
    paddingBottom: Spacing.six,
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: Spacing.four,
    marginTop: Spacing.one,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
    textAlign: 'center',
    marginBottom: Spacing.one,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: Spacing.two,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: '#FACDCD',
    borderRadius: 12,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    marginBottom: Spacing.four,
  },
  errorBannerText: {
    color: '#C62828',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  presetsSection: {
    marginBottom: Spacing.five,
  },
  presetsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
    letterSpacing: -0.1,
  },
  sectionCounter: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forestGreen,
    backgroundColor: `${Palette.forestGreen}15`,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 10,
  },
  horizontalScrollContent: {
    paddingVertical: Spacing.one,
    gap: Spacing.three,
  },
  horizontalCard: {
    width: 148,
    padding: Spacing.three,
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative',
  },
  horizontalCardSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: '#F7FAF9',
    shadowOpacity: 0.12,
    elevation: 4,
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
    zIndex: 1,
  },
  cardIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  cardCategoryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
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
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 3,
  },
  cardSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    lineHeight: 14,
  },
  formSection: {
    gap: Spacing.four,
    marginBottom: Spacing.six,
  },
  currencyPrefixBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: Palette.amberLight,
    borderRadius: 6,
  },
  currencyPrefixText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  currencyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    backgroundColor: Palette.amberLight,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  currencyInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  currencyInfoLabel: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  currencyBadge: {
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: 8,
  },
  currencyBadgeText: {
    color: Palette.white,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  switchInfo: {
    flex: 1,
    marginRight: Spacing.three,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  switchSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  actionButton: {
    marginTop: Spacing.two,
  },
});
