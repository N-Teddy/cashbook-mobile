import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { api } from '@/api';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { WithEmail } from '@/features/auth';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

/**
 * The email belongs to a Google sign-up without a password (design "google"). Google sign-in is postponed
 * (docs/decisions.md), so the way in is adding a password via an emailed code.
 */
export default function GoogleAccount() {
  const { t } = useI18n();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { submit, busy } = useSubmit();

  const addPassword = async () => {
    const r = await submit(
      () => api.post('/auth/resend-otp', { body: { email, type: 'account_linking' }, auth: false }),
      { quiet: true },
    );
    if (r.ok) router.push({ pathname: '/link', params: { email } });
  };

  return (
    <Screen
      footer={
        <Button kind="link" label={t('auth.useAnotherEmail')} onPress={() => router.back()} />
      }
    >
      <TopBar back />
      <SpotArt name="user" />
      <Heading
        title={t('auth.googleTitle')}
        lead={<WithEmail k="auth.googleLead" email={email} />}
      />
      <View style={{ marginTop: 31 }}>
        <Button
          kind="secondary"
          label={t('auth.addPassword')}
          loading={busy}
          onPress={addPassword}
        />
      </View>
    </Screen>
  );
}
