import { router, useLocalSearchParams } from 'expo-router';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
  const formattedBalance =
    initialBalance && Number(initialBalance) > 0
      ? Number(initialBalance).toLocaleString()
      : '50,000';

  const handleEnterCashbook = () => {
    router.replace('/(tabs)');
  };

  return (
    <ScreenWrapper scrollable={true} contentContainerStyle={styles.content}>
      {/* Hero 3D Illustration & Headlines */}
      <View style={styles.heroSection}>
        <Image
          source={require('@/assets/images/success_character.jpg')}
          style={styles.heroImage}
          resizeMode="contain"
        />

        <Text style={styles.title}>You're All Set!</Text>
        <Text style={styles.subtitle}>Your cashbook is ready for your first daily entry.</Text>
      </View>

      {/* Main Details Card */}
      <View style={styles.card}>
        {/* Active Profile Row */}
        <View style={styles.profileRow}>
          <Image
            source={require('@/assets/images/success_profile_book.jpg')}
            style={styles.profileIcon}
            resizeMode="cover"
          />
          <Text style={styles.profileText}>
            Active Profile: <Text style={styles.profileName}>{profileName}</Text>
          </Text>
        </View>

        {/* Pocket Details Container */}
        <View style={styles.pocketContainer}>
          <Image
            source={require('@/assets/images/success_wallet.jpg')}
            style={styles.walletIcon}
            resizeMode="cover"
          />
          <View style={styles.pocketDetails}>
            <Text style={styles.pocketName}>{accountName}</Text>
            <Text style={styles.balanceLabel}>Starting Balance</Text>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceAmount}>{formattedBalance}</Text>
              <View style={styles.currencyBadge}>
                <Text style={styles.currencyBadgeText}>{currency}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Tip Banner */}
      <View style={styles.tipBanner}>
        <Text style={styles.tipIcon}>💡</Text>
        <Text style={styles.tipText}>
          Tap '+' on your dashboard anytime to record an expense or cash income in seconds.
        </Text>
      </View>

      {/* Primary Action Button */}
      <TouchableOpacity
        style={styles.enterButton}
        onPress={handleEnterCashbook}
        activeOpacity={0.88}
      >
        <Text style={styles.enterButtonText}>Enter Cashbook</Text>
      </TouchableOpacity>
    </ScreenWrapper>
  );
}

const { width } = Dimensions.get('window');
const heroImageSize = Math.min(width * 0.62, 240);

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.five,
    alignItems: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  heroImage: {
    width: heroImageSize,
    height: heroImageSize,
    borderRadius: 28,
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.4,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#4A5E5B',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  card: {
    width: '100%',
    backgroundColor: Palette.white,
    borderRadius: 22,
    padding: Spacing.four,
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0E7DE',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.three,
    paddingHorizontal: 2,
  },
  profileIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    marginRight: Spacing.two,
  },
  profileText: {
    fontSize: 14,
    color: '#4A5E5B',
    fontWeight: '500',
  },
  profileName: {
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  pocketContainer: {
    backgroundColor: '#FAF5EF',
    borderRadius: 16,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFE6DC',
  },
  walletIcon: {
    width: 54,
    height: 54,
    borderRadius: 14,
    marginRight: Spacing.three,
  },
  pocketDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  pocketName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  balanceLabel: {
    fontSize: 11,
    color: '#7C8F8B',
    fontWeight: '500',
    marginBottom: 2,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  balanceAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  currencyBadge: {
    backgroundColor: '#F5ECE0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E6DACB',
  },
  currencyBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#655444',
  },
  tipBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5EDE1',
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    marginBottom: Spacing.four,
  },
  tipIcon: {
    fontSize: 14,
    marginRight: Spacing.one,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
    color: '#3E4E4B',
    lineHeight: 17,
  },
  enterButton: {
    width: '100%',
    backgroundColor: '#0C3832',
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  enterButtonText: {
    color: Palette.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
