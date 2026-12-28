import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('expo-secure-store', () => ({ getItem: () => null, setItem: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/profiles', () => ({ artFor: () => 'wallet' }));
const { exportRange, fileName, reminderDates, shouldLock, toCsv, toHtml } = await import(
  '@/features/settings'
);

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

  it('the PDF page escapes what was typed', () => {
    const html = toHtml(
      'Personal',
      'This month',
      ['Note', 'Amount'],
      [['<b>Tom & co</b>', -5]],
      (n) => `${n} XAF`,
    );
    expect(html).toContain('<td>&#60;b&#62;Tom &#38; co&#60;/b&#62;</td>');
    expect(html).toContain('<td class="n">-5 XAF</td>');
  });

  it('a file name keeps letters of any language and drops the rest', () => {
    expect(fileName('CashBook Épicerie/Mère 2026-12-28', 'csv')).toBe(
      'CashBook Épicerie-Mère 2026-12-28.csv',
    );
  });
});
