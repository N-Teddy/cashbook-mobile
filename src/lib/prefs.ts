import * as SecureStore from 'expo-secure-store';

/** Small user preferences (language, appearance). Secrets live in auth storage, not here. */
export type Prefs = {
  language: 'system' | 'en' | 'fr';
  appearance: 'system' | 'light' | 'dark';
  /** The intro slides were seen (or skipped) once. */
  onboarded: boolean;
  /** Home: amounts shown as dots. */
  hideBalances: boolean;
  /** Home: the five Quick access shortcuts, in order. */
  shortcuts: string[];
  /** The tour and the first-visit tips already shown. */
  seen: string[];
  /** Last email that signed in here, to fill the Sign in form (the session itself is wiped at sign-out). */
  lastEmail: string;
};

const KEY = 'cashbook_prefs';
const DEFAULTS: Prefs = {
  language: 'system',
  appearance: 'system',
  onboarded: false,
  hideBalances: false,
  shortcuts: ['funds', 'collections', 'reports', 'templates', 'shared'],
  seen: [],
  lastEmail: '',
};

export function readPrefs(): Prefs {
  try {
    const raw = SecureStore.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    // Unreadable after a reinstall or restore: fall back rather than crash at startup.
    return DEFAULTS;
  }
}

export function writePrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...readPrefs(), ...patch };
  SecureStore.setItem(KEY, JSON.stringify(next));
  return next;
}
