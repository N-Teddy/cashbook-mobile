import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { api } from '@/api';
import { AppText, Button, Heading, Screen, TextField, TopBar } from '@/components/ui';
import { isValidPassword } from '@/features/auth';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

/** Choose the new password with the reset token from the verified code (design "newpass"). */
export default function NewPassword() {
  const { t } = useI18n();
  const { resetToken } = useLocalSearchParams<{ resetToken: string }>();
  const { submit, busy, fieldError } = useSubmit();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [checked, setChecked] = useState(false);
  const passwordOk = isValidPassword(password);
  const same = password === confirm;

  const reset = async () => {
    setChecked(true);
    if (!passwordOk || !same) return;
    const r = await submit(() =>
      api.post('/auth/reset-password', {
        body: { resetToken, newPassword: password },
        auth: false,
      }),
    );
    if (r.ok) router.replace('/password-done');
    // The reset window closed (token expired or already used): start over.
    else if (errorCode(r.error) === 'ERR_AUTH_RESET_SESSION_INVALID') router.replace('/forgot');
  };

  return (
    <Screen
      corner
      footer={<Button label={t('auth.resetPassword')} loading={busy} onPress={reset} />}
    >
      <TopBar back />
      <Heading title={t('auth.newPassTitle')} lead={t('auth.newPassLead')} />
      <TextField
        label={t('auth.newPassword')}
        icon="lock"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        error={fieldError('newPassword')}
      />
      <AppText
        variant="small"
        tone={checked && !passwordOk ? 'warn' : undefined}
        style={{ marginTop: 9 }}
      >
        {t('auth.passwordRules')}
      </AppText>
      <TextField
        label={t('auth.confirmPassword')}
        icon="lock"
        password
        value={confirm}
        onChangeText={setConfirm}
        autoComplete="new-password"
        textContentType="newPassword"
        error={checked && !same ? t('auth.passwordsDiffer') : undefined}
        onSubmitEditing={reset}
      />
    </Screen>
  );
}
