import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useForgotPassword } from '@/features/auth/hooks/use-auth-mutations';
import { emailSchema, forgotPasswordSchema } from '@/features/auth/validation/auth.schemas';

export function useForgotPasswordForm() {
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

  return {
    email,
    emailError,
    isPending: forgotPasswordMutation.isPending,
    isError: forgotPasswordMutation.isError,
    error: forgotPasswordMutation.error,
    handleEmailChange,
    handleSendCode,
  };
}
