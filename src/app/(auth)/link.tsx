import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { AppText, Button, CodeInput, Heading, Screen, TextField, TopBar } from '@/components/ui';
import { CODE_ERRORS, CodeHint, finishSignIn, isValidPassword, WithEmail } from '@/features/auth';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

/** Add a password to a Google account with the emailed code, then sign in (design "link"). */
export default function LinkPassword() {
  const { t } = useI18n();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { submit, busy, fieldError } = useSubmit();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const [codeError, setCodeError] = useState<string>();
  const passwordOk = isValidPassword(password);

  const link = async () => {
    setChecked(true);
    setCodeError(undefined);
    if (code.length !== 6 || !passwordOk) return;
    const r = await submit(
      () => api.post('/auth/link-account', { body: { email, code, password }, auth: false }),
      {
        inline: CODE_ERRORS,
      },
    );
    if (r.ok) finishSignIn(r.data);
    else if (CODE_ERRORS.includes(errorCode(r.error) ?? '')) {
      setCodeError((r.error as Error).message);
      setCode('');
    }
  };

  return (
    <Screen
      corner
      footer={<Button label={t('auth.linkAndSignIn')} loading={busy} onPress={link} />}
    >
      <TopBar back />
      <Heading title={t('auth.linkTitle')} lead={<WithEmail k="auth.linkLead" email={email} />} />
      <CodeInput label={t('auth.code')} value={code} onChange={setCode} error={!!codeError} />
      {codeError && (
        <AppText variant="small" tone="warn" style={{ marginTop: 9 }} accessibilityRole="alert">
          {codeError}
        </AppText>
      )}
      <CodeHint
        onResend={async () =>
          (
            await submit(() =>
              api.post('/auth/resend-otp', {
                body: { email, type: 'account_linking' },
                auth: false,
              }),
            )
          ).ok
        }
      />
      <View>
        <TextField
          label={t('auth.newPassword')}
          icon="lock"
          password
          value={password}
          onChangeText={setPassword}
          autoComplete="new-password"
          textContentType="newPassword"
          error={fieldError('password')}
        />
        <AppText
          variant="small"
          tone={checked && !passwordOk ? 'warn' : undefined}
          style={{ marginTop: 9 }}
        >
          {t('auth.passwordRules')}
        </AppText>
      </View>
    </Screen>
  );
}
