import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/api';
import { OtpScreen } from '@/features/auth/otp-screen';
import { getSession, useSession } from '@/session';

/**
 * PIN reset code (design "pincode"). The API checks the code together with the new PIN (reset-pin),
 * so this screen only collects it and passes it on.
 */
export default function PinCode() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { session } = useSession();
  return (
    <OtpScreen
      email={session.email ?? ''}
      title="auth.verifyTitle"
      lead="profiles.pinCodeLead"
      vars={{ name }}
      action="common.continue"
      backLabel="common.cancel"
      verify={async (code) => ({ data: code, silent: true })}
      resend={() =>
        api.post('/profiles/{id}/forgot-pin', { params: { id: getSession().profileId ?? '' } })
      }
      onVerified={(code) => router.push({ pathname: '/new-pin', params: { code, name } })}
    />
  );
}
