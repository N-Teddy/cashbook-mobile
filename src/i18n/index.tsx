import { getLocales, useCalendars, useLocales } from 'expo-localization';
import { createContext, type ReactNode, useContext, useState } from 'react';
import { setClock } from '@/lib/format';
import { type Prefs, readPrefs, writePrefs } from '@/lib/prefs';
import { type Lang, type TKey, type TParams, toLang, translate } from './translate';

export type { Lang, TKey } from './translate';

type Ctx = {
  lang: Lang;
  preference: Prefs['language'];
  setPreference: (p: Prefs['language']) => void;
  t: (key: TKey, params?: TParams) => string;
};

const I18nContext = createContext<Ctx | null>(null);
let active: Lang = toLang(getLocales()[0]?.languageCode);

/** Language for code outside React (the API client's Accept-Language header). */
export const currentLang = () => active;

export function I18nProvider({ children }: { children: ReactNode }) {
  const [preference, setPref] = useState(() => readPrefs().language);
  const device = toLang(useLocales()[0]?.languageCode);
  const lang = preference === 'system' ? device : preference;
  active = lang;
  // Times follow the phone's 12 or 24-hour setting.
  setClock(useCalendars()[0]?.uses24hourClock);

  const setPreference = (p: Prefs['language']) => {
    writePrefs({ language: p });
    setPref(p);
  };
  const t = (key: TKey, params?: TParams) => translate(lang, key, params);

  return (
    <I18nContext.Provider value={{ lang, preference, setPreference, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
