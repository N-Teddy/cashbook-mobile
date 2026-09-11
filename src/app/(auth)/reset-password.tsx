import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { PasswordCriteriaBadges } from '@/components/ui/password-criteria-badges';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useResetPassword } from '@/features/auth/hooks/use-auth-mutations';
import { resetPasswordSchema } from '@/features/auth/validation/auth.schemas';
import { appAlert } from '@/providers/alert-provider';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ resetToken?: string }>();
  const resetToken = params.resetToken || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formErrors, setFormErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
    general?: string;
  }>({});

  const resetPasswordMutation = useResetPassword();

  const handlePasswordChange = (text: string) => {
    setNewPassword(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, newPassword: undefined }));
    } else {
      const res = resetPasswordSchema.shape.newPassword.safeParse(text);
      setFormErrors((prev) => ({
        ...prev,
        newPassword: res.success ? undefined : res.error.issues[0]?.message,
      }));
    }

    if (confirmPassword) {
      setFormErrors((prev) => ({
        ...prev,
        confirmPassword: text === confirmPassword ? undefined : 'Passwords do not match',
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
      confirmPassword: text === newPassword ? undefined : 'Passwords do not match',
    }));
  };

  const isFormValid = useMemo(() => {
    if (!resetToken || !newPassword || !confirmPassword) return false;
    if (newPassword !== confirmPassword) return false;
    const res = resetPasswordSchema.safeParse({ resetToken, newPassword, confirmPassword });
    return res.success;
  }, [resetToken, newPassword, confirmPassword]);

  const handleResetPassword = () => {
    setFormErrors({});

    if (!resetToken) {
      setFormErrors({
        general: 'Reset session expired or missing. Please request a new verification code.',
      });
      return;
    }

    const result = resetPasswordSchema.safeParse({
      resetToken,
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      const fieldErrors: typeof formErrors = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'newPassword') fieldErrors.newPassword = issue.message;
        if (issue.path[0] === 'confirmPassword') fieldErrors.confirmPassword = issue.message;
        if (issue.path[0] === 'resetToken') fieldErrors.general = issue.message;
      }
      setFormErrors(fieldErrors);
      return;
    }

    resetPasswordMutation.mutate(
      { resetToken, newPassword },
      {
        onSuccess: () => {
          appAlert({
            title: 'Password Reset Successful',
            message: 'Your password has been updated. You can now sign in with your new password.',
            type: 'success',
            buttons: [
              {
                text: 'Sign In',
                onPress: () => router.replace('/(auth)/sign-in'),
              },
            ],
          });
        },
      },
    );
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed-outline" size={32} color={Palette.forestGreen} />
        </View>

        <Text style={styles.title}>New Password</Text>
        <Text style={styles.subtitle}>
          Set a secure new password for your account. You will use this to sign in.
        </Text>
      </View>

      {formErrors.general || resetPasswordMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {formErrors.general ||
              resetPasswordMutation.error?.message ||
              'Failed to reset password. Please request a new code.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.formArea}>
        <AppInput
          label="New Password"
          placeholder="Create new password"
          value={newPassword}
          onChangeText={handlePasswordChange}
          secureTextEntry={true}
          prefixIcon={<Ionicons name="lock-closed-outline" size={18} color={Palette.forestGreen} />}
          error={formErrors.newPassword}
        />

        <PasswordCriteriaBadges password={newPassword} />

        <AppInput
          label="Confirm New Password"
          placeholder="Repeat new password"
          value={confirmPassword}
          onChangeText={handleConfirmPasswordChange}
          secureTextEntry={true}
          prefixIcon={<Ionicons name="lock-closed-outline" size={18} color={Palette.forestGreen} />}
          error={formErrors.confirmPassword}
        />

        <AppButton
          title="Reset Password"
          onPress={handleResetPassword}
          variant="primary"
          size="lg"
          loading={resetPasswordMutation.isPending}
          disabled={!isFormValid || resetPasswordMutation.isPending}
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
    backgroundColor: Palette.forestGreenLight,
    borderWidth: 1.5,
    borderColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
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
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.two,
  },
  formArea: {
    width: '100%',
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
