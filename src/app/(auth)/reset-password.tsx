import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { OtpInput } from '@/components/ui/otp-input';
import { PasswordCriteriaBadges } from '@/components/ui/password-criteria-badges';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useResetPassword } from '@/features/auth/hooks/use-auth-mutations';
import { resetPasswordSchema } from '@/features/auth/validation/auth.schemas';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email] = useState(params.email || '');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formErrors, setFormErrors] = useState<{
    code?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const resetPasswordMutation = useResetPassword();

  const handleResetPassword = () => {
    setFormErrors({});

    const result = resetPasswordSchema.safeParse({
      email,
      code,
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      const fieldErrors: typeof formErrors = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'code') fieldErrors.code = issue.message;
        if (issue.path[0] === 'newPassword') fieldErrors.newPassword = issue.message;
        if (issue.path[0] === 'confirmPassword') fieldErrors.confirmPassword = issue.message;
      }
      setFormErrors(fieldErrors);
      return;
    }

    resetPasswordMutation.mutate(
      { email, code, newPassword },
      {
        onSuccess: () => {
          Alert.alert(
            'Password Reset Successful',
            'Your password has been updated. You can now sign in with your new password.',
            [
              {
                text: 'Sign In',
                onPress: () => router.replace('/(auth)/sign-in'),
              },
            ],
          );
        },
      },
    );
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit code sent to <Text style={styles.emailText}>{email}</Text> and your new
          password.
        </Text>
      </View>

      {resetPasswordMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {resetPasswordMutation.error.message ||
              'Failed to reset password. Please check your code.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.formArea}>
        <Text style={styles.otpLabel}>6-Digit Verification Code</Text>
        <OtpInput
          length={6}
          value={code}
          onChange={setCode}
          disabled={resetPasswordMutation.isPending}
        />
        {formErrors.code ? <Text style={styles.fieldErrorText}>{formErrors.code}</Text> : null}

        <AppInput
          label="New Password"
          placeholder="Create new password"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry={true}
          prefixIcon={<Text style={styles.inputIcon}>🔒</Text>}
          error={formErrors.newPassword}
        />

        <PasswordCriteriaBadges password={newPassword} />

        <AppInput
          label="Confirm New Password"
          placeholder="Repeat new password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={true}
          prefixIcon={<Text style={styles.inputIcon}>🔒</Text>}
          error={formErrors.confirmPassword}
        />

        <AppButton
          title="Reset Password"
          onPress={handleResetPassword}
          variant="primary"
          size="lg"
          loading={resetPasswordMutation.isPending}
          disabled={code.length !== 6}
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
    marginBottom: Spacing.three,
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
  emailText: {
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  formArea: {
    width: '100%',
  },
  otpLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreen,
    marginBottom: Spacing.one,
    marginLeft: 2,
  },
  fieldErrorText: {
    fontSize: 12,
    color: Palette.danger,
    marginTop: -Spacing.two,
    marginBottom: Spacing.two,
    marginLeft: 4,
  },
  inputIcon: {
    fontSize: 16,
  },
  actionButton: {
    marginTop: Spacing.three,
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
