import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { PasswordCriteriaBadges } from '@/components/ui/password-criteria-badges';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useRegister } from '@/features/auth/hooks/use-auth-mutations';
import { registerSchema } from '@/features/auth/validation/auth.schemas';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

  const registerMutation = useRegister();

  const handleSignUp = async () => {
    setFormErrors({});

    const result = registerSchema.safeParse({
      email: email.trim(),
      password,
      confirmPassword,
    });

    if (!result.success) {
      const fieldErrors: typeof formErrors = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'email') fieldErrors.email = issue.message;
        if (issue.path[0] === 'password') fieldErrors.password = issue.message;
        if (issue.path[0] === 'confirmPassword') fieldErrors.confirmPassword = issue.message;
      }
      setFormErrors(fieldErrors);
      return;
    }

    if (!agreedToTerms) {
      setFormErrors((prev) => ({
        ...prev,
        terms: 'Please accept the Terms of Service & Privacy Policy to continue.',
      }));
      return;
    }

    registerMutation.mutate(
      { email: email.trim(), password },
      {
        onSuccess: () => {
          router.push({
            pathname: '/(auth)/verify-email',
            params: { email: email.trim() },
          });
        },
      },
    );
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Start tracking your daily finances in seconds.</Text>
      </View>

      {registerMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {registerMutation.error.message || 'Registration failed. Please check your details.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.formArea}>
        <AppInput
          label="Email Address"
          placeholder="name@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          prefixIcon={<Text style={styles.inputIcon}>✉️</Text>}
          error={formErrors.email}
        />

        <AppInput
          label="Password"
          placeholder="Create a strong password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={true}
          prefixIcon={<Text style={styles.inputIcon}>🔒</Text>}
          error={formErrors.password}
        />

        <PasswordCriteriaBadges password={password} />

        <AppInput
          label="Confirm Password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={true}
          prefixIcon={<Text style={styles.inputIcon}>🔒</Text>}
          error={formErrors.confirmPassword}
        />

        <TouchableOpacity
          style={styles.consentRow}
          onPress={() => setAgreedToTerms(!agreedToTerms)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
            {agreedToTerms ? <Text style={styles.checkboxCheckmark}>✓</Text> : null}
          </View>
          <Text style={styles.consentText}>
            I agree to the <Text style={styles.consentLink}>Terms of Service</Text> and{' '}
            <Text style={styles.consentLink}>Privacy Policy</Text>.
          </Text>
        </TouchableOpacity>

        {formErrors.terms ? <Text style={styles.termsErrorText}>{formErrors.terms}</Text> : null}

        <AppButton
          title="Create Account"
          onPress={handleSignUp}
          variant="primary"
          size="lg"
          loading={registerMutation.isPending}
          style={styles.signUpButton}
        />
      </View>

      <View style={styles.footerArea}>
        <Text style={styles.footerPrompt}>
          Already have an account?{' '}
          <Text style={styles.footerLink} onPress={() => router.replace('/(auth)/sign-in')}>
            Sign In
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
  inputIcon: {
    fontSize: 16,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: Spacing.two,
    paddingHorizontal: 2,
    gap: Spacing.two,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  checkboxCheckmark: {
    fontSize: 12,
    fontWeight: '800',
    color: Palette.white,
  },
  consentText: {
    flex: 1,
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
  },
  consentLink: {
    fontWeight: '600',
    color: Palette.forestGreen,
    textDecorationLine: 'underline',
  },
  termsErrorText: {
    fontSize: 12,
    color: Palette.danger,
    marginTop: 2,
    marginBottom: Spacing.two,
  },
  signUpButton: {
    marginTop: Spacing.three,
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
