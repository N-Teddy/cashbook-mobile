import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { PasswordCriteriaBadges } from '@/components/ui/password-criteria-badges';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useRegister } from '@/features/auth/hooks/use-auth-mutations';
import { registerSchema } from '@/features/auth/validation/auth.schemas';
import { appAlert } from '@/providers/alert-provider';

const emailSchema = z.string().email('Please enter a valid email address').toLowerCase().trim();

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const registerMutation = useRegister();

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, email: undefined }));
      return;
    }
    const result = emailSchema.safeParse(text);
    setFormErrors((prev) => ({
      ...prev,
      email: result.success ? undefined : 'Please enter a valid email address',
    }));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, password: undefined }));
      return;
    }
    const result = registerSchema.shape.password.safeParse(text);
    setFormErrors((prev) => ({
      ...prev,
      password: result.success ? undefined : result.error.issues[0]?.message,
    }));
    if (confirmPassword) {
      setFormErrors((prev) => ({
        ...prev,
        confirmPassword: confirmPassword === text ? undefined : 'Passwords do not match',
      }));
    }
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: undefined }));
      return;
    }
    setFormErrors((prev) => ({
      ...prev,
      confirmPassword: text === password ? undefined : 'Passwords do not match',
    }));
  };

  const handleSignUp = async () => {
    Keyboard.dismiss();

    if (!agreedToTerms) {
      appAlert({
        title: 'Terms of Service Required',
        message:
          'Please check the box to agree to the Terms of Service and Privacy Policy before creating your account.',
        type: 'warning',
      });
      return;
    }

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setFormErrors((prev) => ({ ...prev, email: 'Email address is required' }));
      appAlert({
        title: 'Email Required',
        message: 'Please enter your email address.',
        type: 'warning',
      });
      return;
    }

    const emailRes = emailSchema.safeParse(cleanEmail);
    if (!emailRes.success) {
      setFormErrors((prev) => ({ ...prev, email: 'Please enter a valid email address' }));
      appAlert({
        title: 'Invalid Email',
        message: 'Please enter a valid email address.',
        type: 'warning',
      });
      return;
    }

    if (!password) {
      setFormErrors((prev) => ({ ...prev, password: 'Password is required' }));
      appAlert({
        title: 'Password Required',
        message: 'Please create a password.',
        type: 'warning',
      });
      return;
    }

    const passRes = registerSchema.shape.password.safeParse(password);
    if (!passRes.success) {
      const passMsg = passRes.error.issues[0]?.message || 'Password is required';
      setFormErrors((prev) => ({ ...prev, password: passMsg }));
      appAlert({
        title: 'Password Required',
        message: passMsg,
        type: 'warning',
      });
      return;
    }

    if (!confirmPassword) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: 'Please repeat your password' }));
      appAlert({
        title: 'Confirm Password',
        message: 'Please repeat your password.',
        type: 'warning',
      });
      return;
    }

    if (password !== confirmPassword) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      appAlert({
        title: 'Password Mismatch',
        message: 'The passwords you entered do not match. Please verify.',
        type: 'warning',
      });
      return;
    }

    setFormErrors({});

    registerMutation.mutate(
      { email: cleanEmail, password },
      {
        onSuccess: () => {
          router.push({
            pathname: '/(auth)/verify-email',
            params: { email: cleanEmail },
          });
        },
        onError: (error) => {
          appAlert({
            title: 'Registration Failed',
            message: error.message || 'Unable to create your account. Please check your details.',
            type: 'error',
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
          placeholder="Create a strong password"
          value={password}
          onChangeText={handlePasswordChange}
          secureTextEntry={true}
          prefixIcon={<Ionicons name="lock-closed-outline" size={18} color={Palette.forestGreen} />}
          error={formErrors.password}
        />

        <PasswordCriteriaBadges password={password} />

        <AppInput
          label="Confirm Password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChangeText={handleConfirmPasswordChange}
          secureTextEntry={true}
          prefixIcon={<Ionicons name="lock-closed-outline" size={18} color={Palette.forestGreen} />}
          error={formErrors.confirmPassword}
        />

        <TouchableOpacity
          style={styles.consentRow}
          onPress={() => setAgreedToTerms(!agreedToTerms)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
            {agreedToTerms ? <Ionicons name="checkmark" size={14} color={Palette.white} /> : null}
          </View>
          <Text style={styles.consentText}>
            I agree to the <Text style={styles.consentLink}>Terms of Service</Text> and{' '}
            <Text style={styles.consentLink}>Privacy Policy</Text>.
          </Text>
        </TouchableOpacity>

        {registerMutation.isError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              {registerMutation.error.message || 'Registration failed. Please check your details.'}
            </Text>
          </View>
        ) : null}

        <AppButton
          title="Create Account"
          onPress={handleSignUp}
          variant="primary"
          size="lg"
          disabled={!agreedToTerms || registerMutation.isPending}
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
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.two,
    paddingHorizontal: 2,
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  consentText: {
    flex: 1,
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  consentLink: {
    fontWeight: '600',
    color: Palette.forestGreen,
    textDecorationLine: 'underline',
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
