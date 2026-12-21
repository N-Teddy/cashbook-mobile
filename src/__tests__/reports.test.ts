import { describe, expect, it, vi } from 'vitest';
import type { ReportSummary } from '@/api';

vi.mock('expo-router', () => ({ useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
const { accountsOf, percent, ringParts, spendingOf } = await import('@/features/reports');

const report = {
  categories: [
    { slug: 'food', name: 'Food', totalAmount: 30, percentage: 30, count: 2 },
    { slug: 'rent', name: 'Rent', totalAmount: 60, percentage: 60, count: 1 },
  ],
  uncategorized: { totalAmount: 40, count: 3 },
  accounts: [
    { accountId: 'a', income: 0, expense: 10 },
    { accountId: 'b', income: 50, expense: 5 },
  ],
} as ReportSummary;

describe('reports', () => {
  it('lists spending with what has no category among it, largest first', () => {
    expect(spendingOf(report).map((c) => c.slug)).toEqual(['rent', null, 'food']);
    expect(percent(1, 3)).toBe(33);
    expect(percent(1, 0)).toBe(0);
  });

  it('puts the busiest account first', () => {
    expect(accountsOf(report).map((a) => a.accountId)).toEqual(['b', 'a']);
  });

  it('keeps a small side of the ring visible, and a lone side whole', () => {
    expect(ringParts(1, 999)).toEqual({ size: 5, from: 5, gap: 2 });
    expect(ringParts(999, 1).size).toBe(95);
    expect(ringParts(5, 0)).toEqual({ size: 100, from: 100, gap: 0 });
    expect(ringParts(0, 5)).toEqual({ size: 0, from: 0, gap: 0 });
  });
});
