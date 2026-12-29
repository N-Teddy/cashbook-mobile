import type { Lang } from '@/i18n/translate';

const LOCALE: Record<Lang, string> = { en: 'en-GB', fr: 'fr-FR' };

/** API amounts are Postgres decimals, so they arrive as strings ("25000.000") or numbers. */
export function toAmount(value: number | string | null | undefined): number {
  const n = typeof value === 'number' ? value : Number.parseFloat(value ?? '');
  return Number.isFinite(n) ? n : 0;
}

/** Minor units of a currency (XAF 0, USD 2, TND 3). Prefer the API's reference `decimals` when you have it. */
export function currencyDecimals(currency: string): number {
  try {
    return (
      new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

export type MoneyOptions = {
  /** Override the currency's minor units (from the API's currency reference). */
  decimals?: number;
  /** Privacy mode: the design replaces every amount with dots. */
  hidden?: boolean;
  /** Prefix + or − (the design usually shows the sign through colour instead). */
  signed?: boolean;
};

/** "25,000 XAF" / "25 000 XAF", absolute by default, as in the design. */
export function formatMoney(
  value: number | string | null | undefined,
  currency: string,
  lang: Lang,
  { decimals = currencyDecimals(currency), hidden, signed }: MoneyOptions = {},
): string {
  if (hidden) return '••••••';
  const n = toAmount(value);
  const digits = new Intl.NumberFormat(LOCALE[lang], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(n));
  const sign = signed && n !== 0 ? (n > 0 ? '+' : '−') : '';
  return `${sign}${digits} ${currency}`;
}

const DATE_STYLES = {
  /** Thu, 17 Dec · jeu. 17 déc. */
  day: { weekday: 'short', day: 'numeric', month: 'short' },
  /** 17 Dec · 17 déc. */
  short: { day: 'numeric', month: 'short' },
  /** 17 Dec 2026 · 17 déc. 2026 */
  medium: { day: 'numeric', month: 'short', year: 'numeric' },
  /** 17 December 2026 · 17 décembre 2026 */
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  /** Thursday 17 December · jeudi 17 décembre */
  full: { weekday: 'long', day: 'numeric', month: 'long' },
  /** 14:05 */
  time: { hour: '2-digit', minute: '2-digit' },
  /** December 2026 · décembre 2026 */
  month: { month: 'long', year: 'numeric' },
  /** December · décembre */
  monthName: { month: 'long' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof DATE_STYLES;

/** Date-only strings ("2026-12-17") are read at local noon so no time zone shifts the day. */
export function toDate(value: string | number | Date): Date {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value))
    return new Date(`${value}T12:00:00`);
  return new Date(value);
}

export function formatDate(
  value: string | number | Date,
  lang: Lang,
  style: DateStyle = 'medium',
): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return '';
  const options =
    // French reads the 24-hour clock whatever the phone is set to ("8:41 PM" is not French).
    style === 'time' && twelveHours && lang !== 'fr'
      ? ({ hour: 'numeric', minute: '2-digit', hour12: true } as const)
      : DATE_STYLES[style];
  return new Intl.DateTimeFormat(LOCALE[lang], options).format(date);
}

let twelveHours = false;
/** The phone's 12 or 24-hour setting, which a locale does not tell: set by the i18n provider. */
export function setClock(uses24hours: boolean | null | undefined) {
  twelveHours = uses24hours === false;
}

/**
 * The moment to store for an entry dated `day` ("2026-12-17"): that day at the current local time.
 * A bare day is read as midnight UTC by the API, which showed back-dated entries at 01:00 in UTC+1.
 */
export function toEntryDate(day: string, now = new Date()): string {
  const at = toDate(day);
  at.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
  return at.toISOString();
}

/** "2026-12-17" in local time, the shape the API takes for date-only fields. */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
