import type { Profile, Transaction } from '@/api';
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
export function exportRange(
  period: ExportPeriod,
  now = new Date(),
): { startDate?: string; endDate?: string } {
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

/** Counted in money in and money out: the rule GET /transactions/summary applies. */
export const isCounted = (tx: Transaction) =>
  (tx.type === 'income' || tx.type === 'expense') &&
  !tx.isReversed &&
  !tx.reversesTransactionId &&
  !tx.linkedTransactionId;

/** "1 to 29 December 2026": the days an export covers, the month said once when both ends share it. */
export function daysLabel(
  from: Date,
  to: Date,
  lang: Lang,
  t: (k: TKey, params?: TParams) => string,
) {
  const end = formatDate(to, lang, 'long');
  if (toIsoDate(from) === toIsoDate(to)) return end;
  const sameMonth = from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear();
  return t('settings.export.span', {
    from: sameMonth ? from.getDate() : formatDate(from, lang, 'long'),
    to: end,
  });
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** Typed text inside a CSS string: all but letters, digits and spaces is written as an escape. */
const cssText = (text: string) =>
  text.replace(/[^\p{L}\p{N} ]/gu, (c) => `\\${c.codePointAt(0)?.toString(16)} `);

/** One entry of the PDF. `tone` is how its amount reads: money in, money out, or not counted. */
export type PdfRow = {
  date: string;
  title: string;
  under: string;
  account: string;
  amount: string;
  tone: 'in' | 'out' | 'off';
};

export type PdfPage = {
  made: string;
  title: string;
  when: string;
  lead: string;
  /** Label and figure of each total; the last one is the net amount. */
  totals: [string, string][];
  head: string[];
  rows: PdfRow[];
  note: string;
  /** Foot of every page: its text, then the words around "Page 1 of 2". */
  foot: string;
  page: string;
  of: string;
};

// The app's mark, drawn in the page so no image has to load.
const MARK =
  '<svg viewBox="0 0 40 40"><path fill="#174b3b" d="M2 9Q12 8 19 15V36Q12 30 2 30Z"/>' +
  '<path fill="#348261" d="M22 15Q29 9 38 9V30Q30 30 22 36Z"/>' +
  '<path fill="#e69942" d="M19 11Q10 10 9 1Q18 1 19 11"/>' +
  '<path fill="#174b3b" d="M21 12Q21 2 33 1Q31 10 21 12"/></svg>';

// The sign carries the meaning and colour only helps, so a black and white print loses nothing.
const PDF_CSS =
  'body{margin:0;font:9.5px/1.35 sans-serif;color:#14332b;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  '.b{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700}.b svg{width:20px;height:20px}' +
  '.b i{margin-left:auto;font-style:normal;font-weight:400;font-size:9px;color:#5d6b64}' +
  'h1{margin:26px 0 0;font-size:26px;line-height:1.15;letter-spacing:-.4px}' +
  '.w{margin-top:5px;font-size:12px;font-weight:600}.l{margin-top:2px;color:#5d6b64}' +
  '.s{display:flex;margin:18px 0 20px;border-radius:8px;overflow:hidden;background:#f1f5ee}' +
  '.s div{flex:1;padding:11px 16px 12px;border-left:1px solid #d6dfd2}.s div:first-child{border:0}' +
  '.s span{display:block;font-size:8.5px;color:#5d6b64}.s b{display:block;margin-top:2px;font-size:17px;line-height:1.2}' +
  '.s div:last-child{flex:1.15;border:0;background:#174c3c;color:#fff}.s div:last-child span{color:#cfe3d6}' +
  'table{width:100%;border-spacing:0}tr{break-inside:avoid}' +
  'th{padding:0 0 6px;border-bottom:1px solid #14332b;font-size:8.5px;font-weight:600;color:#5d6b64;text-align:left}' +
  'td{padding:6px 0;border-bottom:1px solid #dfe4da;vertical-align:top}' +
  'th:first-child,td:first-child{width:74px;white-space:nowrap}td:first-child{color:#5d6b64}' +
  'td:nth-child(2){padding-right:14px;font-weight:600}td span{display:block;font-size:8.5px;font-weight:400;color:#5d6b64}' +
  'th:nth-child(3),td:nth-child(3){width:92px}th:last-child,td:last-child{width:84px;text-align:right;white-space:nowrap}' +
  'td:last-child{font-size:10px;font-weight:600;font-variant-numeric:tabular-nums}' +
  '.in td:last-child{color:#17694d}.off td:nth-child(n+2){color:#838f89;font-weight:400}' +
  '.f{margin-top:12px;max-width:400px;font-size:8.5px;color:#5d6b64}';

/**
 * A page to print to PDF (design pfFirst): heading, totals, the entries, then the note. Sizes are
 * points on A4; `zoom` makes up for a phone that prints a pixel smaller than a point.
 */
export function toHtml(p: PdfPage, zoom = 1): string {
  const e = escapeHtml;
  const foot = 'font:8.5px sans-serif;color:#5d6b64';
  return (
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    // Page numbers need a recent web view; an older one prints the same page without its foot.
    // The zoom reaches the margins and the foot too (seen in a PDF from the phone), so they are in px.
    `@page{margin:36px 40px 46px;@bottom-left{content:"${cssText(p.foot)}";${foot}}` +
    `@bottom-right{content:"${cssText(p.page)} " counter(page) " ${cssText(p.of)} " counter(pages);${foot}}}` +
    `html{zoom:${zoom}}${PDF_CSS}</style></head><body>` +
    `<div class="b">${MARK}CashBook<i>${e(p.made)}</i></div><h1>${e(p.title)}</h1>` +
    `<div class="w">${e(p.when)}</div><div class="l">${e(p.lead)}</div><div class="s">` +
    p.totals.map(([label, sum]) => `<div><span>${e(label)}</span><b>${e(sum)}</b></div>`).join('') +
    `</div><table><thead><tr>${p.head.map((h) => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>` +
    p.rows
      .map(
        (r) =>
          `<tr class="${r.tone}"><td>${e(r.date)}</td><td>${e(r.title)}` +
          `${r.under ? `<span>${e(r.under)}</span>` : ''}</td><td>${e(r.account)}</td><td>${e(r.amount)}</td></tr>`,
      )
      .join('') +
    `</tbody></table><div class="f">${e(p.note)}</div></body></html>`
  );
}

/** A file name any phone and chat app accepts. */
export const fileName = (name: string, extension: string) =>
  `${name.replace(/[^\p{L}\p{N} _-]+/gu, '-').trim()}.${extension}`;
