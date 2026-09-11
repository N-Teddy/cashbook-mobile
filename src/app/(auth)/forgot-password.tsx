import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useForgotPassword } from '@/features/auth/hooks/use-auth-mutations';
import { forgotPasswordSchema } from '@/features/auth/validation/auth.schemas';

const emailSchema = z.string().email('Please enter a valid email address').toLowerCase().trim();

export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email || '');
  const [emailError, setEmailError] = useState<string | null>(null);

  const forgotPasswordMutation = useForgotPassword();

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (!text.trim()) {
      setEmailError(null);
      return;
    }
    const res = emailSchema.safeParse(text.trim());
    setEmailError(res.success ? null : 'Please enter a valid email address');
  };

  const handleSendCode = () => {
    setEmailError(null);
    const result = forgotPasswordSchema.safeParse({ email: email.trim() });
    if (!result.success) {
      setEmailError(result.error.issues[0]?.message || 'Invalid email');
      return;
    }

    forgotPasswordMutation.mutate(
      { email: email.trim() },
      {
        onSuccess: () => {
          router.push({
            pathname: '/(auth)/verify-reset-code',
            params: { email: email.trim() },
          });
        },
      },
    );
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <View style={styles.iconCircle}>
          <Ionicons name="key-outline" size={32} color={Palette.forestGreen} />
        </View>

        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>
          Enter your registered email address and we will dispatch a 6-digit password reset code.
        </Text>
      </View>

      {forgotPasswordMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {forgotPasswordMutation.error.message ||
              'Failed to dispatch reset code. Please check your email.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.formArea}>
        <AppInput
          label="Registered Email"
          placeholder="name@example.com"
          value={email}
          onChangeText={handleEmailChange}
          keyboardType="email-address"
          autoCapitalize="none"
          prefixIcon={<Ionicons name="mail-outline" size={18} color={Palette.forestGreen} />}
          error={emailError}
        />

        <AppButton
          title="Send Reset Code"
          onPress={handleSendCode}
          variant="primary"
          size="lg"
          disabled={!email.trim() || Boolean(emailError)}
          loading={forgotPasswordMutation.isPending}
          style={styles.actionButton}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: Spacing.four,
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.amberLight,
    borderWidth: 1.5,
    borderColor: Palette.amber,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.4,
    marginBottom: Spacing.one,
  },
  subtitle: {
    fontSize: 15,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.two,
  },
  formArea: {
    width: '100%',
  },
  actionButton: {
    marginTop: Spacing.two,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    width: '100%',
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
    textAlign: 'center',
  },
});
