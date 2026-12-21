import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { SceneArt } from '@/art';
import { Logo } from '@/components/logo';
import { AppText, Button, PromptLink, Screen, Title } from '@/components/ui';
import { useI18n } from '@/i18n';
import { readPrefs } from '@/lib/prefs';
import { useSession } from '@/session';
import { fontFamily } from '@/theme';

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
          <View style={{ marginTop: -10 }}>
            <Button
              kind="link"
              label={t('auth.forgotPassword')}
              onPress={() => router.push('/forgot')}
            >
              <AppText
                variant="link"
                tone="link"
                style={{ fontSize: 14, fontFamily: fontFamily(600) }}
              >
                {t('auth.forgotPassword')}
              </AppText>
            </Button>
          </View>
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
      <Title center text={t('auth.welcomeTitle')} style={{ fontSize: 29, lineHeight: 35 }} />
      <AppText center style={{ marginTop: 12 }}>
        {t('auth.welcomeLead')}
      </AppText>
    </Screen>
  );
}
