import { describe, expect, it, vi } from 'vitest';
import type { Fund } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/accounts', () => ({
  TINTS: ['mint', 'gold', 'sky', 'rose', 'lilac', 'stone'],
}));
const { goalPercent, lookOf, matchesFund, moveOf, removeStep, targetMonths } = await import(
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

  it('target months are month ends from this month on', () => {
    const months = targetMonths(new Date(2026, 1, 10));
    expect(months[0]).toBe('2026-02-28');
    expect(months[1]).toBe('2026-03-31');
    expect(months).toHaveLength(36);
  });

  it('unknown movements fall back to allocate', () => {
    expect(moveOf('spend')).toBe('spend');
    expect(moveOf('steal')).toBe('allocate');
  });
});
