import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-router', () => ({ router: {} }));
vi.mock('expo-secure-store', () => ({ getItem: () => null, setItem: () => {} }));
const { groupByDay, txLook } = await import('@/features/home');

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

  it('signs income and expenses and names the opening balance', () => {
    expect(txLook(tx('income'), t)).toMatchObject({ sign: 1, title: 'quickAdd.income' });
    expect(txLook(tx('expense', 'Rent'), t)).toMatchObject({ sign: -1, title: 'Rent' });
    expect(txLook(tx('adjustment', 'Starting Balance'), t).title).toBe('tx.openingBalance');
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
