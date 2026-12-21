import type { Lang } from '@/i18n/translate';

/**
 * Keeps what the user types in an amount field to a plain decimal string ("1250.5").
 * Accepts "," or "." as the separator, drops anything else, one separator, at most `decimals` places.
 */
export function sanitizeAmount(input: string, decimals = 2): string {
  const cleaned = input.replace(',', '.').replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  const int = whole.replace(/^0+(?=\d)/, '');
  if (decimals === 0 || rest.length === 0) return int;
  return `${int || '0'}.${rest.join('').slice(0, decimals)}`;
}

/** The same text as its amount field shows it: "15000.5" is "15,000.5", or "15 000,5" in French. */
export function groupDigits(value: string, lang: Lang): string {
  const [whole, ...rest] = value.split('.');
  const [thousands, point] = lang === 'fr' ? ['\u202f', ','] : [',', '.'];
  return [whole.replace(/\B(?=(\d{3})+(?!\d))/g, thousands), ...rest].join(point);
}

/** What is typed in such a field, for `sanitizeAmount`: a comma is a decimal separator in French only. */
export const ungroupDigits = (text: string, lang: Lang) =>
  lang === 'fr' ? text : text.replace(/,/g, '');
