import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-router', () => ({ router: {} }));
vi.mock('expo-secure-store', () => ({ getItem: () => null, setItem: () => {} }));
const { dayTotal, groupByDay, noteOf, txLook } = await import('@/features/home');

const t = (k: string) => k;
const tx = (type: string, description: string | null = null) =>
  ({ type, description, category: null }) as never;

describe('home', () => {
  it('groups entries by local day with today and yesterday first', () => {
    const now = new Date(2026, 11, 17, 15);
    const days = groupByDay(
      [
        { date: new Date(2026, 11, 17, 9).toISOString() },
        { date: new Date(2026, 11, 17, 8).toISOString() },
        { date: new Date(2026, 11, 16, 20).toISOString() },
        { date: '2026-12-01' },
      ],
      now,
    );
    expect(days.map((d) => (d.when instanceof Date ? 'date' : d.when))).toEqual([
      'today',
      'yesterday',
      'date',
    ]);
    expect(days[0].items).toHaveLength(2);
  });

  it('totals a day, but not an unknown one or mixed currencies', () => {
    const entry = (type: string, amount: string, currency = 'XAF') =>
      ({ type, amount, currency, description: null, category: null }) as never;
    expect(dayTotal([entry('income', '5000'), entry('expense', '1500')])).toBe(3500);
    // Lent money is a positive debt (out); a write-off moves nothing.
    expect(dayTotal([entry('debt', '200'), entry('write_off', '900')])).toBe(-200);
    expect(dayTotal([entry('income', '5000')])).toBe(5000);
    expect(dayTotal([])).toBeNull();
    expect(dayTotal([entry('income', '5'), entry('expense', '5', 'USD')])).toBeNull();
    // An opening balance, an undone entry and the entry that undid it moved nothing that day.
    const also = (patch: object) => ({ ...(entry('expense', '700') as object), ...patch }) as never;
    expect(
      dayTotal([
        entry('expense', '1500'),
        also({ type: 'adjustment', description: 'Starting Balance' }),
        also({ isReversed: true }),
        also({ type: 'adjustment', reversesTransactionId: 'x' }),
      ]),
    ).toBe(-1500);
    expect(dayTotal([also({ isReversed: true })])).toBeNull();
  });

  it('signs income and expenses and names the opening balance', () => {
    expect(txLook(tx('income'), t)).toMatchObject({ sign: 1, title: 'quickAdd.income' });
    expect(txLook(tx('expense', 'Rent'), t)).toMatchObject({ sign: -1, title: 'Rent' });
    // The arriving half of a transfer is stored as income: it must not look like money earned.
    const arriving = { ...(tx('income') as object), linkedTransactionId: 'out' } as never;
    expect(txLook(arriving, t)).toMatchObject({ icon: 'swap', sign: 1, title: 'tx.transfer' });
    expect(txLook(tx('adjustment', 'Starting Balance'), t).title).toBe('tx.openingBalance');
    expect(txLook(tx('transfer', "Initial capital allocation for fund 'Rent'"), t).title).toBe(
      'funds.startingMoney',
    );
    // Entries without a note are named by the API, in English: the app says it in its own words.
    const said = (text: string) =>
      txLook(tx('debt', text), (k, p) => `${k} ${p?.a ?? ''}/${p?.b ?? ''}`).title;
    expect(said('Lent money to Awa')).toBe('tx.written.lent Awa/');
    expect(said("Purpose transfer from fund 'Rent' to 'School'")).toBe(
      'tx.written.fundToFund Rent/School',
    );
    expect(said("Fund 'Rent' moved from 'Cash' to 'Bank'")).toBe('tx.written.fundMoved Rent/Bank');
    expect(said('Lunch with Awa')).toBe('Lunch with Awa');
    expect(noteOf(tx('debt', 'Lent money to Awa'))).toBe('');
    expect(noteOf(tx('expense', 'Lunch with Awa'))).toBe('Lunch with Awa');
    expect(txLook(tx('transfer'), t).sign).toBe(-1);
    const shortfall = {
      type: 'adjustment',
      description: 'Balance Reconciliation (-500.00)',
      amount: '-500',
      category: null,
    } as never;
    expect(txLook(shortfall, t)).toMatchObject({ sign: -1, title: 'tx.adjustment' });
  });
});
