import { Redirect, router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { SceneArt } from '@/art';
import { Logo } from '@/components/logo';
import { AppText, Button, Screen, Title } from '@/components/ui';
import { useI18n } from '@/i18n';
import { readPrefs } from '@/lib/prefs';
import { useSession } from '@/session';

/** Signed-out landing (design "welcome"). Forwards to the intro once, and to "Sign in again" after a revoked session. */
export default function Welcome() {
  const { t } = useI18n();
  const { session } = useSession();
  // A short phone (16:9, iPhone SE): a smaller picture keeps the tagline on screen.
  const short = useWindowDimensions().height < 700;
  if (!readPrefs().onboarded) return <Redirect href="/intro" />;
  if (session.ended) return <Redirect href="/signed-out" />;

  return (
    <Screen
      footer={
        <>
          <Button label={t('auth.signUpEmail')} onPress={() => router.push('/sign-up')} />
          {/* A full button: someone coming back must not hunt for a small link. Forgot password is on Sign in. */}
          <Button
            kind="secondary"
            label={t('auth.signIn')}
            onPress={() => router.push('/sign-in')}
          />
        </>
      }
    >
      <View style={{ alignItems: 'center', marginTop: 18, marginBottom: 35 }}>
        <Logo size={26} />
      </View>
      {/* Centred between the logo and the buttons: a tall phone shares the room instead of leaving a hole. */}
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <SceneArt scene={1} width={short ? 220 : 300} />
        </View>
        <Title center text={t('auth.welcomeTitle')} style={{ fontSize: 29, lineHeight: 35 }} />
        <AppText center style={{ marginTop: 12 }}>
          {t('auth.welcomeLead')}
        </AppText>
      </View>
    </Screen>
  );
}
