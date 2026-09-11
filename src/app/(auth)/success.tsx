import { router, useLocalSearchParams } from 'expo-router';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';

export default function SetupSuccessScreen() {
  const params = useLocalSearchParams<{
    accountName?: string;
    currency?: string;
    profileName?: string;
    initialBalance?: string;
  }>();

  const accountName = params.accountName || 'Cash Wallet';
  const currency = params.currency || 'XAF';
  const profileName = params.profileName || 'Personal';
  const initialBalance = params.initialBalance;

  const handleEnterCashbook = () => {
    router.replace('/(tabs)');
  };

  return (
    <ScreenWrapper scrollable={true} contentContainerStyle={styles.content}>
      <View style={styles.heroSection}>
        <View style={styles.imageWrapper}>
          <Image
            source={require('@/assets/images/setup_celebration.jpg')}
            style={styles.celebrationImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>You're All Set!</Text>
        <Text style={styles.subtitle}>Your cashbook is ready for your first daily entry.</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.cardHeader}>Setup Summary</Text>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Active Profile</Text>
          <Text style={styles.summaryValue}>{profileName}</Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Base Currency</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{currency}</Text>
          </View>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Primary Pocket</Text>
          <Text style={styles.summaryValue}>{accountName}</Text>
        </View>

        {Boolean(initialBalance && Number(initialBalance) > 0) && (
          <>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Starting Balance</Text>
              <Text
                style={[styles.summaryValue, { color: Palette.forestGreen, fontWeight: '700' }]}
              >
                {Number(initialBalance).toLocaleString()} {currency}
              </Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.tipChip}>
        <Text style={styles.tipIcon}>💡</Text>
        <Text style={styles.tipText}>
          Tap '+' on your dashboard anytime to record an expense or cash income in seconds.
        </Text>
      </View>

      <View style={styles.footer}>
        <AppButton
          title="Enter Cashbook"
          onPress={handleEnterCashbook}
          variant="primary"
          size="lg"
        />
      </View>
    </ScreenWrapper>
  );
}

const { width } = Dimensions.get('window');
const imageSize = Math.min(width - 64, 260);

const styles = StyleSheet.create({
  content: {
    justifyContent: 'space-between',
    paddingVertical: Spacing.four,
    alignItems: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  imageWrapper: {
    width: imageSize,
    height: imageSize,
    borderRadius: 24,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.two,
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  celebrationImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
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
    textAlign: 'center',
  },
  summaryCard: {
    width: '100%',
    backgroundColor: Palette.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.three,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.one,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Palette.cardBorder,
    marginVertical: Spacing.one,
  },
  summaryLabel: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  badge: {
    backgroundColor: Palette.amberLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  tipChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.amberLight,
    borderWidth: 1,
    borderColor: Palette.amber,
    borderRadius: 14,
    padding: Spacing.three,
    marginBottom: Spacing.four,
    width: '100%',
  },
  tipIcon: {
    fontSize: 20,
    marginRight: Spacing.two,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: Palette.forestGreenDark,
    lineHeight: 18,
    fontWeight: '500',
  },
  footer: {
    width: '100%',
    marginBottom: Spacing.two,
  },
});
