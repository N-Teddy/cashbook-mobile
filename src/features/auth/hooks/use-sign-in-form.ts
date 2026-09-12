import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard } from 'react-native';
import { useLogin } from '@/features/auth/hooks/use-auth-mutations';
import { emailSchema, loginSchema } from '@/features/auth/validation/auth.schemas';
import { appAlert } from '@/providers/alert-provider';

export function useSignInForm() {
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
        onSuccess: (data) => {
          if (data.requiresOtp) {
            router.push({
              pathname: '/(auth)/verify-email',
              params: { email: email.trim() },
            });
          }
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

  return {
    email,
    password,
    formErrors,
    isPending: loginMutation.isPending,
    isError: loginMutation.isError,
    error: loginMutation.error,
    handleEmailChange,
    handlePasswordChange,
    handleSignIn,
  };
}
