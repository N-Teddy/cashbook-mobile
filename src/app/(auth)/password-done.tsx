import { router } from 'expo-router';
import { View } from 'react-native';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { useI18n } from '@/i18n';

/** Password reset finished (design "passdone"). */
export default function PasswordDone() {
  const { t } = useI18n();
  const toSignIn = () => router.replace('/sign-in');
  return (
    <Screen footer={<Button label={t('auth.backToSignIn')} onPress={toSignIn} />}>
      <TopBar back={toSignIn} />
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <SpotArt name="check" size="center" />
        <Heading center title={t('auth.doneTitle')} lead={t('auth.doneLead')} />
      </View>
    </Screen>
  );
}
