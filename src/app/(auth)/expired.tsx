import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/api';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { WithEmail } from '@/features/auth';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

/** The reset code expired (design "expired"). */
export default function CodeExpired() {
  const { t } = useI18n();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { submit, busy } = useSubmit();

  const sendNew = async () => {
    const r = await submit(
      () => api.post('/auth/resend-otp', { body: { email, type: 'password_reset' }, auth: false }),
      { quiet: true },
    );
    if (r.ok) router.replace({ pathname: '/reset-code', params: { email } });
  };

  return (
    <Screen
      footer={
        <>
          <Button label={t('auth.sendNewCode')} loading={busy} onPress={sendNew} />
          <Button
            kind="link"
            label={t('auth.changeEmail')}
            onPress={() => router.replace('/forgot')}
          />
        </>
      }
    >
      <TopBar back />
      <SpotArt name="clock" sun />
      <Heading
        title={t('auth.expiredTitle')}
        lead={<WithEmail k="auth.expiredLead" email={email} />}
      />
    </Screen>
  );
}
