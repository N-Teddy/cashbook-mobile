import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useSignInForm } from '@/features/auth/hooks/use-sign-in-form';

export default function SignInScreen() {
  const {
    email,
    password,
    formErrors,
    isPending,
    isError,
    error,
    handleEmailChange,
    handlePasswordChange,
    handleSignIn,
  } = useSignInForm();

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to continue tracking your money.</Text>
      </View>

      {isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {error?.message || 'Invalid email or password. Please try again.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.formArea}>
        <AppInput
          label="Email Address"
          placeholder="name@example.com"
          value={email}
          onChangeText={handleEmailChange}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          prefixIcon={<Ionicons name="mail-outline" size={18} color={Palette.forestGreen} />}
          error={formErrors.email}
        />

        <AppInput
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={handlePasswordChange}
          secureTextEntry={true}
          prefixIcon={<Ionicons name="lock-closed-outline" size={18} color={Palette.forestGreen} />}
          error={formErrors.password}
        />

        <TouchableOpacity
          onPress={() => router.push({ pathname: '/(auth)/forgot-password', params: { email } })}
          style={styles.forgotPasswordButton}
          accessibilityRole="button"
          accessibilityLabel="Forgot Password?"
        >
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>

        <AppButton
          title="Sign In"
          onPress={handleSignIn}
          variant="primary"
          size="lg"
          disabled={!email.trim() || !password || Boolean(formErrors.email)}
          loading={isPending}
          style={styles.signInButton}
        />
      </View>

      <View style={styles.footerArea}>
        <Text style={styles.footerPrompt}>
          Don't have an account?{' '}
          <Text style={styles.footerLink} onPress={() => router.replace('/(auth)/sign-up')}>
            Sign Up
          </Text>
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  headerArea: {
    marginBottom: Spacing.four,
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
  formArea: {
    flex: 1,
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.one,
    marginBottom: Spacing.four,
    paddingVertical: Spacing.one,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  signInButton: {
    marginTop: Spacing.two,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
  },
  footerArea: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
  footerPrompt: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
  footerLink: {
    fontWeight: '700',
    color: Palette.forestGreen,
  },
});
