import { describe, expect, it } from 'vitest';
import { en } from '@/i18n/en';
import { fr } from '@/i18n/fr';
import { type TKey, toLang, translate } from '@/i18n/translate';

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'string' ? [`${p}${k}`] : keys(v as object, `${p}${k}.`),
  );

const text = (o: object, k: string) => translate(o === fr ? 'fr' : 'en', k as TKey);

describe('i18n', () => {
  it('French has exactly the English keys, none empty', () => {
    expect(keys(fr).sort()).toEqual(keys(en).sort());
    expect(keys(fr).every((k) => translate('fr', k as TKey).trim() !== '')).toBe(true);
  });

  it('marks underlined words at the end of the same titles in both languages', () => {
    const marked = (o: object) => keys(o).filter((k) => /\*/.test(text(o, k)));
    expect(marked(en).length).toBeGreaterThan(0);
    expect(marked(fr)).toEqual(marked(en));
    for (const o of [en, fr])
      for (const k of marked(o)) expect(text(o, k)).toMatch(/^[^*]*\*[^*]+\*$/);
  });

  it('translates, interpolates and falls back to the key', () => {
    expect(translate('fr', 'common.save')).toBe('Enregistrer');
    expect(translate('en', 'common.save')).toBe('Save');
    expect(translate('en', 'missing.key' as TKey)).toBe('missing.key');
    expect(translate('en', 'Hi {{name}}, {{n}} left {{x}}' as TKey, { name: 'Ada', n: 2 })).toBe(
      'Hi Ada, 2 left {{x}}',
    );
  });

  it('maps device languages to supported ones', () => {
    expect(toLang('fr')).toBe('fr');
    expect(toLang('de')).toBe('en');
    expect(toLang(undefined)).toBe('en');
  });
});
