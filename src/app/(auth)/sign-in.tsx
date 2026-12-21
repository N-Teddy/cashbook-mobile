import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { Button, Heading, PromptLink, Screen, TextField, TopBar } from '@/components/ui';
import { cleanEmail, finishSignIn, isValidEmail } from '@/features/auth';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

/** Sign in (design "login" / "loginError"). Unverified emails go to the code screen, Google-only logins to "google". */
export default function SignIn() {
  const { t } = useI18n();
  const { submit, busy, fieldError } = useSubmit();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const [wrong, setWrong] = useState<string>();

  const emailOk = isValidEmail(email);

  const signIn = async () => {
    setChecked(true);
    setWrong(undefined);
    if (!emailOk || !password) return;
    const address = cleanEmail(email);
    const r = await submit(
      () => api.post('/auth/login', { body: { email: address, password }, auth: false }),
      {
        inline: ['ERR_AUTH_INVALID_CREDENTIALS', 'ERR_AUTH_OAUTH_PASSWORD_MISSING'],
      },
    );
    if (r.ok) {
      // No tokens = email not verified yet; the API just emailed a code.
      if (!finishSignIn(r.data)) router.push({ pathname: '/verify', params: { email: address } });
      return;
    }
    const code = errorCode(r.error);
    if (code === 'ERR_AUTH_OAUTH_PASSWORD_MISSING')
      router.push({ pathname: '/google', params: { email: address } });
    else if (code === 'ERR_AUTH_INVALID_CREDENTIALS') setWrong((r.error as Error).message);
  };

  return (
    <Screen
      corner
      footer={
        <PromptLink
          text={t('auth.newHere')}
          link={t('auth.signUp')}
          onPress={() => router.replace('/sign-up')}
        />
      }
    >
      <TopBar back />
      <Heading title={t('auth.signInTitle')} lead={t('auth.signInLead')} />
      <TextField
        label={t('auth.email')}
        icon="mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        error={(checked && !emailOk ? t('auth.invalidEmail') : undefined) ?? fieldError('email')}
      />
      <TextField
        label={t('auth.password')}
        icon="lock"
        password
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          setWrong(undefined);
        }}
        autoComplete="current-password"
        textContentType="password"
        error={wrong ?? fieldError('password')}
        onSubmitEditing={signIn}
      />
      <View style={{ alignItems: 'flex-end', marginTop: 6 }}>
        <Button
          kind="link"
          label={t('auth.forgotPassword')}
          onPress={() => router.push('/forgot')}
        />
      </View>
      <View style={{ marginTop: 27 }}>
        <Button
          label={t('auth.signIn')}
          loading={busy}
          disabled={!email || !password}
          onPress={signIn}
        />
      </View>
    </Screen>
  );
}
