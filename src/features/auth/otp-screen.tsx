import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import type { ApiResult } from '@/api';
import { SpotArt } from '@/art';
import { AppText, Button, CodeInput, Heading, Screen, TopBar } from '@/components/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { useKeyboardHeight } from '@/lib/keyboard';
import { CODE_ERRORS, CodeHint, WithEmail } from './index';

/**
 * PIN reset checks its code one screen later, with the new PIN: that screen hands the refusal back
 * here, so the code screen empties its boxes and shows why when it is in front again.
 */
let rejected: string | undefined;
export function rejectCode(message: string) {
  rejected = message;
}

/**
 * Six-digit code screen shared by email verification and password reset (design "verify", "resetcode",
 * "wrongcode"): illustration, title, code boxes, expiry + resend, main action and a way back.
 */
export function OtpScreen<T>({
  email,
  title,
  lead,
  action,
  verify,
  resend,
  onVerified,
  onExpired,
  vars,
  backLabel = 'auth.changeEmail',
}: {
  email: string;
  title: TKey;
  lead: TKey;
  action: TKey;
  verify: (code: string) => Promise<ApiResult<T>>;
  resend: () => Promise<ApiResult<unknown>>;
  onVerified: (data: T) => void;
  /** Called instead of showing the inline error when the code expired. */
  onExpired?: () => void;
  /** Extra values for `lead`, besides the email. */
  vars?: Record<string, string>;
  backLabel?: TKey;
}) {
  const { t } = useI18n();
  const { submit, busy } = useSubmit();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const keyboard = useKeyboardHeight();

  useFocusEffect(
    useCallback(() => {
      if (!rejected) return;
      setError(rejected);
      setCode('');
      rejected = undefined;
    }, []),
  );

  const check = async (value = code) => {
    if (value.length !== 6) return;
    setError(undefined);
    const r = await submit(() => verify(value), { inline: CODE_ERRORS });
    if (r.ok) return onVerified(r.data);
    const failure = errorCode(r.error);
    if (failure === 'ERR_AUTH_OTP_EXPIRED' && onExpired) return onExpired();
    if (failure && CODE_ERRORS.includes(failure)) {
      setError((r.error as Error).message);
      setCode('');
    }
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label={t(action)}
            loading={busy}
            disabled={code.length !== 6}
            onPress={() => check()}
          />
          <Button kind="link" label={t(backLabel)} onPress={() => router.back()} />
        </>
      }
    >
      <TopBar back />
      {/* The keyboard leaves no room for the picture: the code, its error and Resend must stay in view. */}
      {!keyboard && <SpotArt name="mail" />}
      <Heading title={t(title)} lead={<WithEmail k={lead} email={email} vars={vars} />} />
      <CodeInput
        label={t('auth.code')}
        value={code}
        error={!!error}
        onChange={(v) => {
          setCode(v);
          setError(undefined);
          if (v.length === 6) check(v);
        }}
      />
      {error && (
        <AppText variant="small" tone="warn" style={{ marginTop: 9 }} accessibilityRole="alert">
          {error}
        </AppText>
      )}
      <CodeHint onResend={async () => (await submit(resend)).ok} />
    </Screen>
  );
}
