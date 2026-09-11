import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { AuthStorage } from '@/auth/auth-storage';
import { Palette, Spacing } from '@/constants/theme';
import { navigateToPostAuthRoute } from '@/features/auth/utils/auth-routing';
import { useAuth } from '@/providers/auth-provider';

export default function SplashScreenRouter() {
  const { isAuthenticated, activeProfileId, isLoading } = useAuth();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function checkNavigation() {
      if (isLoading || hasNavigatedRef.current) return;

      try {
        await SplashScreen.hideAsync();
      } catch {
        // Ignore if splash screen already hidden
      }

      // 1. If user is authenticated
      if (isAuthenticated) {
        hasNavigatedRef.current = true;
        await navigateToPostAuthRoute(activeProfileId);
        return;
      }

      // 2. If user is not authenticated, check if onboarding was seen
      const hasOnboarded = await AuthStorage.hasCompletedOnboarding();
      if (!isMounted || hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;

      if (hasOnboarded) {
        router.replace('/(auth)/welcome');
      } else {
        router.replace('/(auth)/onboarding');
      }
    }

    checkNavigation();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeProfileId, isLoading]);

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
