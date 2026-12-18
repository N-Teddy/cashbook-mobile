import { router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { SceneArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { clearProfile } from '@/session';

/** A profile without an account yet (design "resume"): add one, or pick another profile. */
export default function Resume() {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const { profile } = useActiveProfile();
  const switchProfile = () => {
    clearProfile();
    router.replace('/profiles');
  };
  return (
    <Screen
      footer={
        <>
          <Button label={t('setup.addAccount')} onPress={() => router.push('/account-type')} />
          <Button kind="link" label={t('setup.switchProfile')} onPress={switchProfile} />
        </>
      }
    >
      <TopBar back={switchProfile} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <SceneArt scene={0} width={Math.min(width - 60, 320)} />
        <Heading
          center
          title={t('setup.resumeTitle', { name: profile?.name ?? '' })}
          lead={t('setup.resumeLead')}
        />
      </View>
    </Screen>
  );
}
