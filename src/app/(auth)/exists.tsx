import { router, useLocalSearchParams } from 'expo-router';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { WithEmail } from '@/features/auth';
import { useI18n } from '@/i18n';

/** Sign-up with an email that already has a login (design "exists"). */
export default function AlreadyRegistered() {
  const { t } = useI18n();
  const { email } = useLocalSearchParams<{ email: string }>();
  return (
    <Screen
      footer={
        <>
          <Button label={t('auth.signIn')} onPress={() => router.replace('/sign-in')} />
          <Button
            kind="link"
            label={t('auth.forgotPassword')}
            onPress={() => router.replace('/forgot')}
          />
        </>
      }
    >
      <TopBar back />
      <SpotArt name="user" />
      <Heading
        title={t('auth.existsTitle')}
        lead={<WithEmail k="auth.existsLead" email={email} />}
      />
    </Screen>
  );
}
