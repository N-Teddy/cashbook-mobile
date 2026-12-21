import { describe, expect, it, vi } from 'vitest';
import type { Transaction } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
const { canEdit, canReverse, entryKind, monthOf, monthRange, shiftMonth } = await import(
  '@/features/transactions'
);

const tx = (patch: Partial<Transaction> = {}): Transaction => ({
  id: 't',
  type: 'expense',
  amount: '2500',
  currency: 'XAF',
  date: '2026-12-17',
  description: 'Dinner',
  accountId: 'a',
  account: null,
  category: null,
  ...patch,
});

describe('transactions', () => {
  it('anything that is not income records an expense', () => {
    expect(entryKind('income')).toBe('income');
    expect(entryKind('expense')).toBe('expense');
    expect(entryKind(undefined)).toBe('expense');
    expect(entryKind('transfer')).toBe('expense');
  });

  it('steps through months and gives their first and last day', () => {
    expect(monthOf(new Date(2026, 11, 21))).toBe('2026-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -2)).toBe('2025-11');
    expect(monthRange('2028-02')).toEqual({ startDate: '2028-02-01', endDate: '2028-02-29' });
    expect(monthRange('all')).toEqual({});
  });

  it('details change only on plain income and expenses', () => {
    expect(canEdit(tx())).toBe(true);
    expect(canEdit(tx({ type: 'income' }))).toBe(true);
    expect(canEdit(tx({ isReversed: true }))).toBe(false);
    expect(canEdit(tx({ reversesTransactionId: 'x' }))).toBe(false);
    // The incoming half of a transfer is an income linked to the outgoing half.
    expect(canEdit(tx({ type: 'income', linkedTransactionId: 'x' }))).toBe(false);
    expect(canEdit(tx({ description: 'Transfer fee' }))).toBe(false);
    expect(canEdit(tx({ type: 'debt' }))).toBe(false);
    expect(canEdit(tx({ type: 'adjustment' }))).toBe(false);
  });

  it('income, expenses and both halves of a transfer can be reversed once', () => {
    expect(canReverse(tx())).toBe(true);
    expect(canReverse(tx({ type: 'transfer' }))).toBe(true);
    expect(canReverse(tx({ type: 'income', linkedTransactionId: 'x' }))).toBe(true);
    expect(canReverse(tx({ isReversed: true }))).toBe(false);
    expect(canReverse(tx({ reversesTransactionId: 'x' }))).toBe(false);
    expect(canReverse(tx({ type: 'debt' }))).toBe(false);
    expect(canReverse(tx({ type: 'adjustment' }))).toBe(false);
  });
});
