import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { useResetPassword } from '@/features/auth/hooks/use-auth-mutations';
import { resetPasswordSchema } from '@/features/auth/validation/auth.schemas';
import { appAlert } from '@/providers/alert-provider';

export function useResetPasswordForm() {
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
                onPress: () => {
                  router.replace('/(auth)/sign-in');
                },
              },
            ],
          });
        },
        onError: (error) => {
          appAlert({
            title: 'Reset Failed',
            message: error.message || 'Unable to update password. Please try again.',
            type: 'error',
          });
        },
      },
    );
  };

  return {
    resetToken,
    newPassword,
    confirmPassword,
    formErrors,
    isFormValid,
    isPending: resetPasswordMutation.isPending,
    isError: resetPasswordMutation.isError,
    error: resetPasswordMutation.error,
    handlePasswordChange,
    handleConfirmPasswordChange,
    handleResetPassword,
  };
}
