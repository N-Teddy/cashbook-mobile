import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Animated, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError, type ApiResult } from '@/api/client';
import { Notice } from '@/components/ui';
import { currentLang, useI18n } from '@/i18n';
import { translate } from '@/i18n/translate';

export type Toast = { id: number; text: string; kind: 'info' | 'error' };

const TOAST_MS = 3500;
let toast: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

function setToast(next: Toast | null) {
  toast = next;
  for (const l of listeners) l();
}

/** The message on screen, if any. */
export const currentToast = () => toast;

/** Show one message at the top of the screen; a new one replaces the current one. */
export function showToast(text: string, kind: Toast['kind'] = 'info') {
  setToast({ id: nextId++, text, kind });
}

/** After a successful call: show the API's translated message unless it is silent. */
export function notify(result: ApiResult<unknown>) {
  if (!result.silent && result.message) showToast(result.message);
}

/**
 * After a failed call: show what went wrong and return the field errors for the form.
 * A locked profile shows nothing: the guard already moves to the PIN screen.
 */
export function report(error: unknown): Record<string, string[]> {
  if (error instanceof ApiError) {
    if (error.code !== 'ERR_PROFILE_LOCKED') showToast(error.message, 'error');
    return error.fields;
  }
  if (__DEV__) console.error(error);
  showToast(translate(currentLang(), 'errors.unknown'), 'error');
  return {};
}

export type SubmitOptions = {
  /** API error codes the screen handles itself, without a toast. */
  inline?: string[];
  /** Skip the success toast (the next screen already says what happened). */
  quiet?: boolean;
};

/** The API error code of a failed submit, if it was an API error. */
export const errorCode = (error: unknown) => (error instanceof ApiError ? error.code : undefined);

/**
 * Form submission: busy flag for the button, toast on success or failure, and field errors.
 *   const { submit, busy, fieldError } = useSubmit();
 *   const r = await submit(() => api.post('/accounts', { body }));
 *   if (r.ok) router.back();
 *   <TextField error={fieldError('name')} />
 */
export function useSubmit() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<string, string[]>>({});

  const submit = useCallback(
    async <T,>(
      call: () => Promise<ApiResult<T>>,
      options: SubmitOptions = {},
    ): Promise<{ ok: true; data: T } | { ok: false; error: unknown }> => {
      setBusy(true);
      setFields({});
      try {
        const result = await call();
        if (!options.quiet) notify(result);
        return { ok: true, data: result.data };
      } catch (e) {
        // The screen shows these errors itself (inline message or another screen): no toast.
        if (e instanceof ApiError && options.inline?.includes(e.code)) setFields(e.fields);
        else setFields(report(e));
        return { ok: false, error: e };
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  // The API's per-field text is English (class-validator); the toast carries the translated headline.
  const fieldError = (name: string) => (fields[name] ? t('errors.field') : undefined);
  return { submit, busy, fieldError, fields };
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Rendered once in the root layout, above every screen. */
export function ToastHost() {
  const current = useSyncExternalStore(subscribe, currentToast);
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  const shown = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!current) return;
    shown.setValue(0);
    Animated.timing(shown, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [current, shown]);

  if (!current) return null;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top,
        left: 18,
        right: 18,
        opacity: shown,
        transform: [
          { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) },
        ],
      }}
    >
      <Pressable
        onPress={() => setToast(null)}
        accessibilityRole="button"
        accessibilityLabel={`${current.text}. ${t('common.close')}`}
        accessibilityLiveRegion="polite"
      >
        <Notice
          text={current.text}
          kind={current.kind}
          icon={current.kind === 'info' ? 'check' : undefined}
        />
      </Pressable>
    </Animated.View>
  );
}
