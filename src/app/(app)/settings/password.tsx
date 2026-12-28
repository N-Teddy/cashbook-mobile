import { router } from 'expo-router';
import { useState } from 'react';
import { api } from '@/api';
import { AppText, Button, Notice, TextField } from '@/components/ui';
import { isValidPassword } from '@/features/auth';
import { Desk } from '@/features/home/desk';
import { showToast, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { signOut } from '@/session';

/** Change the account's password (design stPassword). */
export default function PasswordSettings() {
  const { t } = useI18n();
  const { submit, busy, fieldError } = useSubmit();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [checked, setChecked] = useState(false);
  const nextOk = isValidPassword(next);
  const save = async () => {
    setChecked(true);
    if (!current || !nextOk) return;
    const r = await submit(
      () =>
        api.post('/auth/change-password', {
          body: { currentPassword: current, newPassword: next },
        }),
      { quiet: true },
    );
    if (!r.ok) return;
    // The API ends every session when the password changes, this one included.
    showToast(t('settings.passwordChanged'));
    signOut(false);
  };
  return (
    <Desk
      title={t('settings.password')}
      onBack={() => router.back()}
      float
      footer={<Button label={t('settings.password')} loading={busy} onPress={save} />}
    >
      <TextField
        label={t('settings.currentPassword')}
        icon="lock"
        password
        value={current}
        onChangeText={setCurrent}
        autoComplete="current-password"
        error={checked && !current ? t('auth.passwordRequired') : fieldError('currentPassword')}
      />
      <TextField
        label={t('settings.newPassword')}
        icon="lock"
        password
        value={next}
        onChangeText={setNext}
        autoComplete="new-password"
        invalid={checked && !nextOk}
        error={fieldError('newPassword')}
        onSubmitEditing={save}
      />
      <AppText
        variant="small"
        tone={checked && !nextOk ? 'warn' : undefined}
        style={{ marginTop: 9 }}
      >
        {t('auth.passwordRules')}
      </AppText>
      <Notice text={t('settings.passwordNotice')} />
    </Desk>
  );
}
