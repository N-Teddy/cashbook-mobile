import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useLogin } from '@/features/auth/hooks/use-auth-mutations';
import { navigateToPostAuthRoute } from '@/features/auth/utils/auth-routing';
import { loginSchema } from '@/features/auth/validation/auth.schemas';
import { appAlert } from '@/providers/alert-provider';

const emailSchema = z.string().email('Please enter a valid email address').toLowerCase().trim();

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  const loginMutation = useLogin();

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (!text.trim()) {
      setFormErrors((prev) => ({ ...prev, email: undefined }));
      return;
    }
    const res = emailSchema.safeParse(text.trim());
    setFormErrors((prev) => ({
      ...prev,
      email: res.success ? undefined : 'Please enter a valid email address',
    }));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, password: undefined }));
    } else {
      const res = loginSchema.shape.password.safeParse(text);
      setFormErrors((prev) => ({
        ...prev,
        password: res.success ? undefined : res.error.issues[0]?.message,
      }));
    }
  };

  const handleSignIn = () => {
    Keyboard.dismiss();
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'email') fieldErrors.email = issue.message;
        if (issue.path[0] === 'password') fieldErrors.password = issue.message;
      }
      setFormErrors(fieldErrors);
      return;
    }

    setFormErrors({});

    loginMutation.mutate(
      { email: email.trim(), password },
      {
        onSuccess: async (data) => {
          if (data.requiresOtp) {
            router.push({
              pathname: '/(auth)/verify-email',
              params: { email: email.trim() },
            });
            return;
          }

          if (!data.hasProfiles) {
            router.replace('/(auth)/profile-setup');
            return;
          }

          await navigateToPostAuthRoute(data.defaultProfileId);
        },
        onError: (error) => {
          appAlert({
            title: 'Sign In Failed',
            message: error.message || 'Invalid email or password. Please check your credentials.',
            type: 'error',
          });
        },
      },
    );
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to continue tracking your money.</Text>
      </View>

      {loginMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {loginMutation.error.message || 'Invalid email or password. Please try again.'}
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
          loading={loginMutation.isPending}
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
