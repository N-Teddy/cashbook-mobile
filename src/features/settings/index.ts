import type { Profile } from '@/api';
import { periodRange } from '@/features/accounts';
import type { Lang, TKey } from '@/i18n';
import type { TParams } from '@/i18n/translate';
import { formatDate, toIsoDate } from '@/lib/format';
import type { Prefs } from '@/lib/prefs';

/** shortcut: no address until the policy and the terms are published; their rows stay hidden. */
export const LEGAL = { privacy: '', terms: '' };

/** "2 accounts" and "96 entries" of a profile; null when the API did not say. */
export function holds(p: Profile, t: (k: TKey, params?: TParams) => string) {
  if (p.accountCount === undefined || p.entryCount === undefined) return null;
  return {
    accounts:
      p.accountCount === 1
        ? t('settings.oneAccount')
        : t('settings.manyAccounts', { count: p.accountCount }),
    entries:
      p.entryCount === 1
        ? t('settings.oneEntry')
        : t('settings.manyEntries', { count: p.entryCount }),
  };
}

/* ---------- Lock again ---------- */

export type Relock = Prefs['relock'];
export const RELOCKS: readonly Relock[] = ['now', '1', '5', 'manual'];

/** Does a locked profile ask for its PIN again after `awayMs` out of the app? */
export function shouldLock(relock: Relock, awayMs: number): boolean {
  if (relock === 'manual') return false;
  return relock === 'now' || awayMs >= Number(relock) * 60_000;
}

/* ---------- Daily reminder ---------- */

/** shortcut: whole hours from 6 am to 11 pm, until someone asks for 7:30. */
export const REMIND_HOURS = Array.from({ length: 18 }, (_, i) => i + 6);

/** "8:00 pm" or "20:00", as the phone's clock reads. */
export const hourLabel = (hour: number, lang: Lang) =>
  formatDate(new Date(2000, 0, 1, hour), lang, 'time');

/**
 * The next reminders, one a day at `hour`: from today, or from tomorrow once today's hour has
 * passed or today already has an entry.
 */
export function reminderDates(now: Date, hour: number, recordedToday: boolean, days = 14): Date[] {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const skip = recordedToday || new Date(y, m, d, hour) <= now ? 1 : 0;
  return Array.from({ length: days }, (_, i) => new Date(y, m, d + skip + i, hour));
}

/* ---------- Export ---------- */

export const EXPORT_PERIODS = ['month', 'lastMonth', 'year', 'all'] as const;
export type ExportPeriod = (typeof EXPORT_PERIODS)[number];

/** Date filter of a period, the shape GET /transactions takes. */
export function exportRange(period: ExportPeriod, now = new Date()) {
  return period === 'year'
    ? { startDate: toIsoDate(new Date(now.getFullYear(), 0, 1)) }
    : periodRange(period, now);
}

/** A number is an amount: written so the spreadsheet can add it up. */
export type Cell = string | number;

function csvCell(value: Cell, lang: Lang): string {
  if (typeof value === 'number')
    return lang === 'fr' ? String(value).replace('.', ',') : `${value}`;
  // A note that starts like a formula would be run by the spreadsheet.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",;\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Rows as a CSV file. Excel in French reads `;` between cells and a decimal comma; the mark in
 * front tells it the accents are UTF-8.
 */
export function toCsv(head: string[], rows: Cell[][], lang: Lang): string {
  const sep = lang === 'fr' ? ';' : ',';
  const line = (cells: Cell[]) => cells.map((c) => csvCell(c, lang)).join(sep);
  return `\uFEFF${[head, ...rows].map(line).join('\r\n')}`;
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Rows as a page to print to PDF: a title, a line under it, then the table. `money` writes an amount. */
export function toHtml(
  title: string,
  lead: string,
  head: string[],
  rows: Cell[][],
  money: (amount: number) => string,
): string {
  const row = (cells: Cell[], tag: 'th' | 'td') =>
    `<tr>${cells
      .map((c) =>
        typeof c === 'number'
          ? `<${tag} class="n">${escapeHtml(money(c))}</${tag}>`
          : `<${tag}>${escapeHtml(c)}</${tag}>`,
      )
      .join('')}</tr>`;
  return (
    '<html><head><meta charset="utf-8"><style>' +
    'body{font:12px sans-serif;color:#17332b;margin:28px}h1{font-size:20px;margin:0}' +
    'p{color:#6b7c75;margin:4px 0 18px}table{width:100%;border-collapse:collapse}' +
    'th,td{padding:6px 8px;border-bottom:1px solid #e4e0d4;text-align:left;vertical-align:top}' +
    'th{font-size:11px;color:#6b7c75}.n,td:first-child{white-space:nowrap}.n{text-align:right}' +
    `</style></head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(lead)}</p>` +
    `<table>${row(head, 'th')}${rows.map((r) => row(r, 'td')).join('')}</table></body></html>`
  );
}

/** A file name any phone and chat app accepts. */
export const fileName = (name: string, extension: string) =>
  `${name.replace(/[^\p{L}\p{N} _-]+/gu, '-').trim()}.${extension}`;
