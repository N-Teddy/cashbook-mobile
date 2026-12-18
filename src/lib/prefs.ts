import * as SecureStore from 'expo-secure-store';

/** Small user preferences (language, appearance). Secrets live in auth storage, not here. */
export type Prefs = {
  language: 'system' | 'en' | 'fr';
  appearance: 'system' | 'light' | 'dark';
};

const KEY = 'cashbook_prefs';
const DEFAULTS: Prefs = { language: 'system', appearance: 'system' };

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
