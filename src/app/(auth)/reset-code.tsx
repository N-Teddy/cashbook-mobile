import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/api';
import { OtpScreen } from '@/features/auth/otp-screen';

/** Enter the password reset code (design "resetcode"); an expired code opens "expired". */
export default function ResetCode() {
  const { email } = useLocalSearchParams<{ email: string }>();
  return (
    <OtpScreen
      email={email}
      title="auth.resetTitle"
      lead="auth.resetLead"
      action="auth.verifyCode"
      verify={(code) => api.post('/auth/verify-reset-code', { body: { email, code }, auth: false })}
      resend={() =>
        api.post('/auth/resend-otp', { body: { email, type: 'password_reset' }, auth: false })
      }
      onVerified={({ resetToken }) =>
        router.replace({ pathname: '/new-password', params: { resetToken } })
      }
      onExpired={() => router.replace({ pathname: '/expired', params: { email } })}
    />
  );
}
