import { router } from 'expo-router';
import { useState } from 'react';
import { api } from '@/api';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TextField, TopBar } from '@/components/ui';
import { cleanEmail, isValidEmail } from '@/features/auth';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

/** Ask for a password reset code (design "forgot"). */
export default function ForgotPassword() {
  const { t } = useI18n();
  const { submit, busy, fieldError } = useSubmit();
  const [email, setEmail] = useState('');
  const [checked, setChecked] = useState(false);
  const emailOk = isValidEmail(email);

  const send = async () => {
    setChecked(true);
    if (!emailOk) return;
    const address = cleanEmail(email);
    const r = await submit(
      () => api.post('/auth/forgot-password', { body: { email: address }, auth: false }),
      {
        quiet: true,
      },
    );
    if (r.ok) router.push({ pathname: '/reset-code', params: { email: address } });
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label={t('auth.sendResetCode')}
            icon="arrow"
            iconAfter
            loading={busy}
            onPress={send}
          />
          <Button
            kind="link"
            label={t('auth.backToSignIn')}
            onPress={() => router.replace('/sign-in')}
          />
        </>
      }
    >
      <TopBar back />
      <SpotArt name="key" />
      <Heading title={t('auth.forgotTitle')} lead={t('auth.forgotLead')} />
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
        onSubmitEditing={send}
      />
    </Screen>
  );
}
