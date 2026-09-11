import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { appAlert } from '@/providers/alert-provider';

export default function WelcomeScreen() {
  const handleGoogleSignIn = () => {
    appAlert({
      title: 'Google Sign-In',
      message:
        'Google OAuth integration connects with /auth/google in production. For now, please continue with email authentication.',
      type: 'info',
    });
  };

  return (
    <ScreenWrapper scrollable={true} contentContainerStyle={styles.content}>
      <View style={styles.brandingArea}>
        <View style={styles.logoWrapper}>
          <Image
            source={require('@/assets/images/cashbook_logo.jpg')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Welcome to Cashbook</Text>
        <Text style={styles.subtitle}>Your personal companion for everyday money.</Text>
      </View>

      <View style={styles.actionStack}>
        <AppButton
          title="Continue with Google"
          onPress={handleGoogleSignIn}
          variant="secondary"
          size="lg"
          icon={<Text style={styles.googleIconText}>G</Text>}
          style={styles.googleButton}
          textStyle={styles.googleButtonText}
        />

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or with email</Text>
          <View style={styles.dividerLine} />
        </View>

        <AppButton
          title="Sign In with Email"
          onPress={() => router.push('/(auth)/sign-in')}
          variant="primary"
          size="lg"
        />

        <AppButton
          title="Create an Account"
          onPress={() => router.push('/(auth)/sign-up')}
          variant="secondary"
          size="lg"
        />
      </View>

      <View style={styles.footerArea}>
        <Text style={styles.disclaimerText}>
          By continuing, you agree to our{' '}
          <Text style={styles.disclaimerLink}>Terms of Service</Text> &{' '}
          <Text style={styles.disclaimerLink}>Privacy Policy</Text>.
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'space-between',
    paddingVertical: Spacing.four,
  },
  brandingArea: {
    alignItems: 'center',
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  logoWrapper: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  logoImage: {
    width: 90,
    height: 90,
    borderRadius: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.forestGreen,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: Spacing.one,
  },
  subtitle: {
    fontSize: 15,
    color: Palette.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 22,
  },
  actionStack: {
    width: '100%',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
  },
  googleButton: {
    backgroundColor: Palette.white,
    borderColor: Palette.cardBorder,
  },
  googleButtonText: {
    color: Palette.forestGreen,
    fontWeight: '600',
  },
  googleIconText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#4285F4',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.two,
    gap: Spacing.two,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Palette.cardBorder,
  },
  dividerText: {
    fontSize: 13,
    color: Palette.textMuted,
    fontWeight: '500',
  },
  footerArea: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  disclaimerText: {
    fontSize: 12,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  disclaimerLink: {
    fontWeight: '600',
    color: Palette.forestGreen,
    textDecorationLine: 'underline',
  },
});
