import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { SceneArt } from '@/art';
import { Logo } from '@/components/logo';
import { Button, Heading, PromptLink, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { readPrefs } from '@/lib/prefs';
import { useSession } from '@/session';

/** Signed-out landing (design "welcome"). Forwards to the intro once, and to "Sign in again" after a revoked session. */
export default function Welcome() {
  const { t } = useI18n();
  const { session } = useSession();
  if (!readPrefs().onboarded) return <Redirect href="/intro" />;
  if (session.ended) return <Redirect href="/signed-out" />;

  return (
    <Screen
      footer={
        <>
          <Button label={t('auth.signUpEmail')} onPress={() => router.push('/sign-up')} />
          <PromptLink
            text={t('auth.alreadyRegistered')}
            link={t('auth.signIn')}
            onPress={() => router.push('/sign-in')}
          />
          <Button
            kind="link"
            label={t('auth.forgotPassword')}
            onPress={() => router.push('/forgot')}
          />
        </>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <View style={{ marginTop: 18, marginBottom: 35 }}>
          <Logo size={26} />
        </View>
        <View style={{ marginBottom: 30 }}>
          <SceneArt scene={1} width={300} />
        </View>
      </View>
      <Heading center title={t('auth.welcomeTitle')} lead={t('auth.welcomeLead')} />
    </Screen>
  );
}
