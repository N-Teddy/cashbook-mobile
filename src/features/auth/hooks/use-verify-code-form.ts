import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { authApi } from '@/features/auth/api/auth.api';
import { useVerifyEmail, useVerifyResetCode } from '@/features/auth/hooks/use-auth-mutations';
import { verifyEmailSchema, verifyResetCodeSchema } from '@/features/auth/validation/auth.schemas';

export function useVerifyEmailForm() {
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email || '';

  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const verifyEmailMutation = useVerifyEmail();

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = () => {
    const result = verifyEmailSchema.safeParse({ email, code });
    if (!result.success) return;

    verifyEmailMutation.mutate(
      { email, code },
      {
        onError: () => {
          setAttemptsRemaining((prev) => Math.max(0, prev - 1));
        },
      },
    );
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      setResendStatus('Sending code...');
      await authApi.resendOtp({ email });
      setCountdown(60);
      setAttemptsRemaining(5);
      setResendStatus('A new code has been dispatched to your email.');
    } catch {
      setResendStatus('Failed to resend code. Please try again.');
    }
  };

  return {
    email,
    code,
    setCode,
    countdown,
    attemptsRemaining,
    resendStatus,
    isPending: verifyEmailMutation.isPending,
    isError: verifyEmailMutation.isError,
    error: verifyEmailMutation.error,
    handleVerify,
    handleResend,
  };
}

export function useVerifyResetCodeForm() {
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email || '';

  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const verifyResetCodeMutation = useVerifyResetCode();

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = () => {
    const result = verifyResetCodeSchema.safeParse({ email, code });
    if (!result.success) return;

    verifyResetCodeMutation.mutate(
      { email, code },
      {
        onSuccess: (data) => {
          router.replace({
            pathname: '/(auth)/reset-password',
            params: { resetToken: data.resetToken },
          });
        },
        onError: () => {
          setAttemptsRemaining((prev) => Math.max(0, prev - 1));
        },
      },
    );
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      setResendStatus('Dispatching new reset code...');
      await authApi.forgotPassword({ email });
      setCountdown(60);
      setAttemptsRemaining(5);
      setResendStatus('A new 6-digit code has been sent to your email.');
    } catch {
      setResendStatus('Failed to resend reset code. Please try again.');
    }
  };

  return {
    email,
    code,
    setCode,
    countdown,
    attemptsRemaining,
    resendStatus,
    isPending: verifyResetCodeMutation.isPending,
    isError: verifyResetCodeMutation.isError,
    error: verifyResetCodeMutation.error,
    handleVerify,
    handleResend,
  };
}
