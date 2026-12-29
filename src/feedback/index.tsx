import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Animated, Pressable, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ApiError,
  type ApiResult,
  isLoading,
  isReachable,
  isStale,
  request,
  watchLoading,
  watchReachable,
} from '@/api/client';
import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { currentLang, useI18n } from '@/i18n';
import { translate } from '@/i18n/translate';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';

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
    // A screen that could not load offline already has the pill and its own "couldn't load".
    if (error.code !== 'ERR_PROFILE_LOCKED' && !error.read) showToast(error.message, 'error');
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
        feel('done');
        if (!options.quiet) notify(result);
        return { ok: true, data: result.data };
      } catch (e) {
        feel('failed');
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

/** False while the API is out of reach (the last request got no answer). */
export const useOnline = () => useSyncExternalStore(watchReachable, isReachable);

/** Load again as soon as the API answers: meanwhile the screen showed an error or a saved answer. */
export function useRetryOnline(retry: () => void) {
  const online = useOnline();
  const was = useRef(online);
  useEffect(() => {
    if (online && !was.current) retry();
    was.current = online;
  }, [online, retry]);
}

/** Room the "No connection" pill takes (6 above it, its 24 of height). */
const OFFLINE_ROW = 30;

/**
 * While the API is out of reach, the screens inside read a taller top inset: the pill gets a row of
 * its own instead of lying on long titles. Always the same provider, so going offline remounts nothing.
 */
export function OfflineRoom({ children }: { children: ReactNode }) {
  const online = useOnline();
  const insets = useSafeAreaInsets();
  const value = useMemo(
    () => (online ? insets : { ...insets, top: insets.top + OFFLINE_ROW }),
    [online, insets],
  );
  return <SafeAreaInsetsContext.Provider value={value}>{children}</SafeAreaInsetsContext.Provider>;
}

/**
 * A thin line under the status bar while an answer is on its way (design .ldSync): what is on
 * screen may be the saved copy, and the fresh one is coming. It takes no room.
 */
export function SyncLine() {
  const loading = useSyncExternalStore(watchLoading, isLoading);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const { t } = useI18n();
  const still = useReducedMotion();
  const [shown, setShown] = useState(false);
  const slide = useRef(new Animated.Value(0)).current;

  // Not for an answer that comes in a blink.
  useEffect(() => {
    if (!loading) return setShown(false);
    const timer = setTimeout(() => setShown(true), 300);
    return () => clearTimeout(timer);
  }, [loading]);
  useEffect(() => {
    if (!shown || still) return;
    slide.setValue(0);
    const run = Animated.loop(
      Animated.timing(slide, { toValue: 1, duration: 1100, useNativeDriver: true }),
    );
    run.start();
    return () => run.stop();
  }, [shown, still, slide]);

  if (!shown) return null;
  const piece = width * 0.38;
  return (
    <View
      pointerEvents="none"
      accessibilityRole="progressbar"
      accessibilityLabel={t('common.updating')}
      style={{ position: 'absolute', top: insets.top, left: 0, right: 0, height: 3 }}
    >
      <Animated.View
        style={{
          width: piece,
          height: 3,
          borderRadius: 3,
          backgroundColor: colors.link,
          transform: [
            {
              translateX: still
                ? (width - piece) / 2
                : slide.interpolate({ inputRange: [0, 1], outputRange: [-piece, width] }),
            },
          ],
        }}
      />
    </View>
  );
}

/** "No connection" over every screen while the API is out of reach; it asks again every few seconds. */
export function OfflineBar() {
  const online = useOnline();
  // A saved answer is on screen: say the numbers may be old.
  const stale = useSyncExternalStore(watchReachable, isStale);
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t } = useI18n();

  useEffect(() => {
    if (online) return;
    // Any answer, even a refusal, shows the API is back.
    const timer = setInterval(() => request('/profiles').catch(() => undefined), 5000);
    return () => clearInterval(timer);
  }, [online]);

  if (online) return null;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: insets.top + 6, left: 0, right: 0, alignItems: 'center' }}
    >
      <View
        accessibilityRole="alert"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 7,
          paddingVertical: 6,
          paddingHorizontal: 13,
          borderRadius: 16,
          backgroundColor: colors.toastError.bg,
        }}
      >
        <Icon name="warn" color={colors.toastError.fg} size={14} />
        <AppText variant="label" style={{ color: colors.toastError.fg, fontSize: 12.5 }}>
          {t(stale ? 'errors.offlineSaved' : 'errors.offline')}
        </AppText>
      </View>
    </View>
  );
}

/** Rendered once in the root layout, above every screen. */
export function ToastHost() {
  const current = useSyncExternalStore(subscribe, currentToast);
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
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
  const c = current.kind === 'error' ? colors.toastError : colors.toast;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        // Under the header (screenTop 9 + its 44 buttons): at the bottom it covered the main button,
        // the tab bar or the keyboard's field, and higher up it covered the title and Back.
        top: insets.top + 60,
        left: 20,
        right: 20,
        alignItems: 'center',
        opacity: shown,
        transform: [
          { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] }) },
          { scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
        ],
      }}
    >
      <Pressable
        onPress={() => setToast(null)}
        accessibilityRole="button"
        accessibilityLabel={`${current.text}. ${t('common.close')}`}
        accessibilityLiveRegion="polite"
        style={{
          maxWidth: 420,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: 11,
          paddingLeft: 11,
          paddingRight: 18,
          borderRadius: 22,
          backgroundColor: c.bg,
          shadowColor: '#06140f',
          shadowOpacity: 0.28,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 10 },
          elevation: 10,
        }}
      >
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: c.iconBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={current.kind === 'error' ? 'warn' : 'check'} color={c.iconFg} size={17} />
        </View>
        <AppText variant="bodyStrong" style={{ color: c.fg, flexShrink: 1 }}>
          {current.text}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}
