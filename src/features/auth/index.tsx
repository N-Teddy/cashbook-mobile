import { Fragment, useEffect, useState } from 'react';
import { View } from 'react-native';
import type { AuthResponse } from '@/api';
import { AppText, Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { writePrefs } from '@/lib/prefs';
import { signIn } from '@/session';

export { cleanEmail, isValidEmail, isValidPassword } from './rules';

/** API error codes for one-time codes, shown under the code boxes instead of as toasts. */
export const CODE_ERRORS = [
  'ERR_AUTH_OTP_INVALID',
  'ERR_AUTH_OTP_EXPIRED',
  'ERR_AUTH_OTP_TOO_MANY_ATTEMPTS',
  'ERR_AUTH_OTP_SESSION_NOT_FOUND',
];

/** Store the session from an auth response; the route guard then leaves the auth screens. */
export function finishSignIn(data: AuthResponse): boolean {
  if (!data.tokens) return false;
  writePrefs({ lastEmail: data.user.email });
  signIn(data.tokens, data.user.email);
  return true;
}

/** A translated sentence with the email in bold (the design's <b>alex@example.com</b>). */
export function WithEmail({
  k,
  email,
  vars,
}: {
  k: TKey;
  email: string;
  vars?: Record<string, string>;
}) {
  const { t } = useI18n();
  const [before, after] = t(k, { ...vars, email: '\u0000' }).split('\u0000');
  return (
    <Fragment>
      {before}
      <AppText variant="bodyStrong">{email}</AppText>
      {/* Word joiner: keep the full stop on the email's line. */}
      {after ? `\u2060${after}` : null}
    </Fragment>
  );
}

const RESEND_SECONDS = 60; // API cooldown between codes

/**
 * "Code expires in 15 minutes · Resend in 0:42", then a Resend link once the API cooldown is over.
 * The countdown starts on mount because every screen using it opens right after a code was sent.
 */
export function CodeHint({ onResend }: { onResend: () => Promise<boolean> }) {
  const { t } = useI18n();
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return (
    <View
      style={{
        marginTop: 15,
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <AppText variant="small">{t('auth.codeExpires')} ·</AppText>
      {left > 0 ? (
        <AppText variant="small">{t('auth.resendIn', { time })}</AppText>
      ) : (
        <Button
          kind="link"
          label={t('auth.resend')}
          loading={busy}
          onPress={async () => {
            setBusy(true);
            if (await onResend()) setLeft(RESEND_SECONDS);
            setBusy(false);
          }}
        />
      )}
    </View>
  );
}
