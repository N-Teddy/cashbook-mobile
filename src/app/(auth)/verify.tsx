import { useLocalSearchParams } from 'expo-router';
import { api } from '@/api';
import { finishSignIn } from '@/features/auth';
import { OtpScreen } from '@/features/auth/otp-screen';

/** Verify the email after sign-up or a sign-in with an unverified email (design "verify"). Signs in on success. */
export default function Verify() {
  const { email } = useLocalSearchParams<{ email: string }>();
  return (
    <OtpScreen
      email={email}
      title="auth.verifyTitle"
      lead="auth.verifyLead"
      action="auth.verifyEmail"
      verify={(code) => api.post('/auth/verify-email', { body: { email, code }, auth: false })}
      resend={() =>
        api.post('/auth/resend-otp', { body: { email, type: 'email_verification' }, auth: false })
      }
      onVerified={finishSignIn}
    />
  );
}
