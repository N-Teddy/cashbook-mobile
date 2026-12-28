import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, type TextInput, View } from 'react-native';
import { api } from '@/api';
import { AppText, Button, Heading, PromptLink, Screen, TextField, TopBar } from '@/components/ui';
import { cleanEmail, isValidEmail, isValidPassword } from '@/features/auth';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { useKeyboardHeight } from '@/lib/keyboard';

/** Sign up with email (design "signup"). Next: verify the email, or link a password to a Google account. */
export default function SignUp() {
  const { t } = useI18n();
  // The sign-in prompt took the room above the keyboard and cut the primary button off.
  const typing = useKeyboardHeight() > 0;
  const { submit, busy, fieldError } = useSubmit();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const passwordField = useRef<TextInput>(null);

  const emailOk = isValidEmail(email);
  const passwordOk = isValidPassword(password);

  const signUp = async () => {
    Keyboard.dismiss(); // so the errors and the button are all in view
    setChecked(true);
    if (!emailOk || !passwordOk) return;
    const address = cleanEmail(email);
    const r = await submit(
      () => api.post('/auth/register', { body: { email: address, password }, auth: false }),
      {
        inline: ['ERR_AUTH_USER_ALREADY_EXISTS'],
      },
    );
    if (r.ok) {
      // An existing Google account gets an account-linking code instead of a new account.
      const google = r.data.user.providers.includes('google');
      router.push({ pathname: google ? '/link' : '/verify', params: { email: address } });
    } else if (errorCode(r.error) === 'ERR_AUTH_USER_ALREADY_EXISTS') {
      router.replace({ pathname: '/exists', params: { email: address } });
    }
  };

  return (
    <Screen
      corner
      footer={
        typing ? undefined : (
          <PromptLink
            text={t('auth.alreadyRegistered')}
            link={t('auth.signIn')}
            onPress={() => router.replace('/sign-in')}
          />
        )
      }
    >
      <TopBar back />
      <Heading title={t('auth.signUpTitle')} lead={t('auth.signUpLead')} />
      <TextField
        label={t('auth.email')}
        icon="mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        error={
          (checked && !emailOk
            ? t(email.trim() ? 'auth.invalidEmail' : 'auth.emailRequired')
            : undefined) ?? fieldError('email')
        }
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordField.current?.focus()}
      />
      <TextField
        ref={passwordField}
        invalid={checked && !passwordOk}
        label={t('auth.password')}
        icon="lock"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        error={fieldError('password')}
        onSubmitEditing={signUp}
      />
      <AppText
        variant="small"
        tone={checked && !passwordOk ? 'warn' : undefined}
        style={{ marginTop: 9 }}
      >
        {t('auth.passwordRules')}
      </AppText>
      <View style={{ marginTop: 27 }}>
        <Button label={t('auth.signUp')} icon="arrow" iconAfter loading={busy} onPress={signUp} />
      </View>
    </Screen>
  );
}
