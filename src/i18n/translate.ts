import { type Dictionary, en } from './en';
import { fr } from './fr';

export type Lang = 'en' | 'fr';
export const LANGS: Lang[] = ['en', 'fr'];
const DICTIONARIES: Record<Lang, Dictionary> = { en, fr };

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];
export type TKey = Leaves<Dictionary>;
export type TParams = Record<string, string | number>;

/** Device language codes we support, else English. */
export const toLang = (code?: string | null): Lang =>
  LANGS.includes(code as Lang) ? (code as Lang) : 'en';

export function translate(lang: Lang, key: TKey, params?: TParams): string {
  const pick = (d: Dictionary) =>
    key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], d);
  const text = (pick(DICTIONARIES[lang]) ?? pick(en) ?? key) as string;
  return params ? text.replace(/\{\{(\w+)\}\}/g, (m, name) => String(params[name] ?? m)) : text;
}
