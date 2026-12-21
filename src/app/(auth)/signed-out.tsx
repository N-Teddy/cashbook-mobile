import { router } from 'expo-router';
import { useEffect } from 'react';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { useI18n } from '@/i18n';
import { acknowledgeEnded } from '@/session';

/** Shown once after the API rejected the session (revoked or expired refresh token) (design "signedout"). */
export default function SignedOut() {
  const { t } = useI18n();
  useEffect(acknowledgeEnded, []);
  return (
    <Screen
      footer={
        <>
          <Button label={t('auth.signIn')} onPress={() => router.replace('/sign-in')} />
          <Button
            kind="link"
            label={t('auth.useAnotherEmail')}
            onPress={() => router.replace('/welcome')}
          />
        </>
      }
    >
      <TopBar back={() => router.replace('/welcome')} />
      <SpotArt name="lock" />
      <Heading title={t('auth.signedOutTitle')} lead={t('auth.signedOutLead')} />
    </Screen>
  );
}
