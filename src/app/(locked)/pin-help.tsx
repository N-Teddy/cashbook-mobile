import { router } from 'expo-router';
import { api } from '@/api';
import { Badge, Button, Heading, Screen, TopBar } from '@/components/ui';
import { WithEmail } from '@/features/auth';
import { useActiveProfile } from '@/features/profiles';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { getSession, useSession } from '@/session';

/** Forgot profile PIN (design "pinhelp"): email a reset code. */
export default function PinHelp() {
  const { t } = useI18n();
  const { session } = useSession();
  const { profile } = useActiveProfile();
  const { submit, busy } = useSubmit();
  const name = profile?.name ?? '';

  const send = async () => {
    const id = getSession().profileId ?? '';
    const r = await submit(() => api.post('/profiles/{id}/forgot-pin', { params: { id } }));
    if (r.ok) router.push({ pathname: '/pin-code', params: { name } });
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label={t('profiles.sendCode')}
            icon="arrow"
            iconAfter
            loading={busy}
            onPress={send}
          />
          <Button kind="link" label={t('common.cancel')} onPress={() => router.back()} />
        </>
      }
    >
      <TopBar back />
      <Badge icon="mail" />
      <Heading
        title={t('profiles.pinHelpTitle')}
        lead={<WithEmail k="profiles.pinHelpLead" email={session.email ?? ''} vars={{ name }} />}
      />
    </Screen>
  );
}
