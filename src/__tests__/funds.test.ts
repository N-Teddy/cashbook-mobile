import { describe, expect, it, vi } from 'vitest';
import type { Fund } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/accounts', () => ({
  TINTS: ['mint', 'gold', 'sky', 'rose', 'lilac', 'stone'],
}));
const { splitState, spread } = await import('@/features/funds/split');
const { fundParts, goalPercent, lookOf, matchesFund, moveOf, removeStep } = await import(
  '@/features/funds'
);

const fund = (patch: Partial<Fund> = {}): Fund => ({
  id: 'f',
  name: 'Vacation',
  type: 'travel',
  icon: null,
  color: null,
  isDefault: false,
  notes: null,
  goalAmount: null,
  goalDate: null,
  archivedAt: null,
  currentBalance: 0,
  ...patch,
});

describe('funds', () => {
  it('looks fall back to the type, own choices win', () => {
    expect(lookOf(fund())).toEqual({ tint: 'sky', icon: 'plane' });
    expect(lookOf(fund({ color: 'rose', icon: 'book' }))).toEqual({ tint: 'rose', icon: 'book' });
    expect(lookOf(fund({ color: '#123456', icon: 'nope' }))).toEqual({
      tint: 'sky',
      icon: 'plane',
    });
  });

  it('lists the funds holding money, largest first, each keeping its colour', () => {
    const funds = ['a', 'b', 'c'].map((id) => fund({ id }));
    const held: Record<string, number> = { a: 10, b: 0, c: 30 };
    const both = fundParts(funds, (f) => held[f.id]);
    expect(both.map((p) => [p.id, p.amount])).toEqual([
      ['c', 30],
      ['a', 10],
    ]);
    // Same colour when another account only holds money of the third fund.
    expect(fundParts(funds, (f) => (f.id === 'c' ? 5 : 0))[0].color).toBe(both[0].color);
  });

  it('progress is floored and capped', () => {
    expect(goalPercent(124999, 500000)).toBe(24);
    expect(goalPercent(600000, 500000)).toBe(100);
    expect(goalPercent(-5, 500000)).toBe(0);
    expect(goalPercent(10, 0)).toBe(0);
  });

  it('search matches the name and type filter', () => {
    expect(matchesFund(fund(), ' vac')).toBe(true);
    expect(matchesFund(fund(), '', 'business')).toBe(false);
  });

  it('removal asks in the design order', () => {
    expect(removeStep(fund({ isDefault: true, currentBalance: 5 }), 2, 'delete', 3)).toBe(
      'replace',
    );
    expect(removeStep(fund({ isDefault: true }), 0, 'delete', 0)).toBe('delete');
    expect(removeStep(fund({ currentBalance: 5 }), 2, 'archive', 0)).toBe('remaining');
    expect(removeStep(fund(), 2, 'archive', 3)).toBe('archive');
    expect(removeStep(fund(), 2, 'delete', 3)).toBe('used');
  });

  it('a split payment starts from the chosen account and must add up', () => {
    const accounts = [
      { id: 'cash', available: 20 },
      { id: 'momo', available: 50 },
      { id: 'bank', available: 250 },
      { id: 'empty', available: 0 },
    ];
    expect(spread(75, accounts, 'momo')).toEqual([
      { accountId: 'momo', amount: '50' },
      { accountId: 'bank', amount: '25' },
    ]);
    // One account is enough to pay, yet a split has two.
    expect(spread(10, accounts, 'cash')).toEqual([
      { accountId: 'cash', amount: '10' },
      { accountId: 'bank', amount: '' },
    ]);
    expect(
      splitState(0.3, [
        { amount: 0.1, available: 1 },
        { amount: 0.2, available: 0.1 },
      ]),
    ).toEqual({ given: 0.3, left: 0, over: [false, true] });
    expect(splitState(5, [{ amount: 7, available: 9 }]).left).toBe(-2);
  });

  it('unknown movements fall back to allocate', () => {
    expect(moveOf('spend')).toBe('spend');
    expect(moveOf('steal')).toBe('allocate');
  });
});
