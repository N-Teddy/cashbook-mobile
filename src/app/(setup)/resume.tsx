import { router } from 'expo-router';
import { View } from 'react-native';
import { SceneArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { clearProfile } from '@/session';

/** A profile without an account yet (design "resume"): add one, or pick another profile. */
export default function Resume() {
  const { t } = useI18n();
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
      <View style={{ alignItems: 'center' }}>
        <View style={{ marginTop: 8, marginBottom: 25 }}>
          <SceneArt scene={0} width={268} />
        </View>
        <Heading
          center
          title={t('setup.resumeTitle', { name: profile?.name ?? '' })}
          lead={t('setup.resumeLead')}
        />
      </View>
    </Screen>
  );
}
