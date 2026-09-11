import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';

export default function SplashScreenRouter() {
  const { isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isLoading]);

  return (
    <View style={styles.container}>
      <View style={styles.brandingContainer}>
        <View style={styles.logoWrapper}>
          <Image
            source={require('@/assets/images/cashbook_logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Cashbook</Text>
        <Text style={styles.tagline}>Every coin has a story.</Text>
      </View>

      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={Palette.amberDark} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.six,
  },
  brandingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 22,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.5,
    marginBottom: Spacing.one,
  },
  tagline: {
    fontSize: 15,
    color: Palette.textSecondary,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  loaderContainer: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
