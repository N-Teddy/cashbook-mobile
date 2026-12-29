import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('expo-secure-store', () => ({ getItem: () => null, setItem: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/profiles', () => ({ artFor: () => 'wallet' }));
const { daysLabel, exportRange, fileName, isCounted, reminderDates, shouldLock, toCsv, toHtml } =
  await import('@/features/settings');

describe('settings', () => {
  it('a profile locks again after the time away that was chosen', () => {
    expect(shouldLock('now', 0)).toBe(true);
    expect(shouldLock('1', 59_000)).toBe(false);
    expect(shouldLock('1', 60_000)).toBe(true);
    expect(shouldLock('5', 60_000)).toBe(false);
    expect(shouldLock('manual', 86_400_000)).toBe(false);
  });

  it('reminders start today, or tomorrow once the hour has passed or today has an entry', () => {
    const noon = new Date(2026, 11, 28, 12);
    expect(reminderDates(noon, 20, false, 2)).toEqual([
      new Date(2026, 11, 28, 20),
      new Date(2026, 11, 29, 20),
    ]);
    expect(reminderDates(noon, 20, true, 1)).toEqual([new Date(2026, 11, 29, 20)]);
    expect(reminderDates(noon, 8, false, 1)).toEqual([new Date(2026, 11, 29, 8)]);
    // Over the end of the month and the year.
    expect(reminderDates(new Date(2026, 11, 31, 21), 20, false, 1)).toEqual([
      new Date(2027, 0, 1, 20),
    ]);
  });

  it('the year starts on 1 January', () => {
    expect(exportRange('year', new Date(2026, 5, 9))).toEqual({ startDate: '2026-01-01' });
    expect(exportRange('all')).toEqual({});
  });

  it('a CSV quotes what would break a row and disarms formulas', () => {
    const csv = toCsv(['Date', 'Note', 'Amount'], [['2026-12-28', 'Rice, "5 kg"', -1250.5]], 'en');
    expect(csv).toBe('\uFEFFDate,Note,Amount\r\n2026-12-28,"Rice, ""5 kg""",-1250.5');
    expect(toCsv(['Note'], [['=SUM(A1)'], ['-5 off']], 'en')).toBe(
      "\uFEFFNote\r\n'=SUM(A1)\r\n'-5 off",
    );
  });

  it('a French CSV uses ; and a decimal comma', () => {
    expect(toCsv(['Note', 'Montant'], [['Riz; 5 kg', 1250.5]], 'fr')).toBe(
      '\uFEFFNote;Montant\r\n"Riz; 5 kg";1250,5',
    );
  });

  it('the PDF page escapes what was typed, in the page and in its foot', () => {
    const html = toHtml({
      made: 'Made on 29 December 2026',
      title: 'Tom & co',
      when: '1 to 29 December 2026',
      lead: '1 entry, amounts in XAF',
      totals: [['Money in', '0']],
      head: ['Date', 'Details', 'Account', 'Amount (XAF)'],
      rows: [
        {
          date: '28 Dec 2026',
          title: '<b>Rice</b>',
          under: 'Food',
          account: 'Cash',
          amount: '−5',
          tone: 'out',
        },
      ],
      note: '',
      foot: 'Tom "</style>", 2026',
      page: 'Page',
      of: 'of',
    });
    expect(html).toContain('<h1>Tom &#38; co</h1>');
    expect(html).toContain(
      '<tr class="out"><td>28 Dec 2026</td><td>&#60;b&#62;Rice&#60;/b&#62;<span>Food</span></td>',
    );
    expect(html).toContain('content:"Tom \\22 \\3c \\2f style\\3e \\22 \\2c  2026"');
    expect(html.match(/<\/style>/g)).toHaveLength(1);
  });

  it('only standing income and expenses count in the totals', () => {
    const tx = (over: object) => ({ type: 'expense', ...over }) as never;
    expect(isCounted(tx({}))).toBe(true);
    expect(isCounted(tx({ type: 'transfer' }))).toBe(false);
    expect(isCounted(tx({ isReversed: true }))).toBe(false);
    expect(isCounted(tx({ reversesTransactionId: 'a' }))).toBe(false);
    expect(isCounted(tx({ type: 'income', linkedTransactionId: 'a' }))).toBe(false);
  });

  it('the days of an export say the month once when both ends share it', () => {
    const t = (_: string, p?: Record<string, unknown>) => `${p?.from} to ${p?.to}`;
    const label = (a: Date, b: Date) => daysLabel(a, b, 'en', t as never);
    expect(label(new Date(2026, 11, 1), new Date(2026, 11, 29))).toBe('1 to 29 December 2026');
    expect(label(new Date(2026, 10, 30), new Date(2026, 11, 29))).toBe(
      '30 November 2026 to 29 December 2026',
    );
    expect(label(new Date(2026, 11, 29), new Date(2026, 11, 29))).toBe('29 December 2026');
  });

  it('a file name keeps letters of any language and drops the rest', () => {
    expect(fileName('CashBook Épicerie/Mère 2026-12-28', 'csv')).toBe(
      'CashBook Épicerie-Mère 2026-12-28.csv',
    );
  });
});
