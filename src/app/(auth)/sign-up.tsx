import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { PasswordCriteriaBadges } from '@/components/ui/password-criteria-badges';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useSignUpForm } from '@/features/auth/hooks/use-sign-up-form';

export default function SignUpScreen() {
  const {
    email,
    password,
    confirmPassword,
    agreedToTerms,
    setAgreedToTerms,
    formErrors,
    isPending,
    isError,
    error,
    handleEmailChange,
    handlePasswordChange,
    handleConfirmPasswordChange,
    handleSignUp,
  } = useSignUpForm();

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

        {isError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              {error?.message || 'Registration failed. Please check your details.'}
            </Text>
          </View>
        ) : null}

        <AppButton
          title="Create Account"
          onPress={handleSignUp}
          variant="primary"
          size="lg"
          disabled={!agreedToTerms || isPending}
          loading={isPending}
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
