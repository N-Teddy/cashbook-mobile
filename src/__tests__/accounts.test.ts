import { describe, expect, it, vi } from 'vitest';
import type { Account, Transaction } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('expo-secure-store', () => ({ getItem: () => null, setItem: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/profiles', () => ({
  artFor: (t: string) => (t === 'momo' ? 'mobile' : 'wallet'),
}));
const { blockedReason, entryType, kindLine, lookOf, matches, periodRange } = await import(
  '@/features/accounts'
);

const account = (patch: Partial<Account> = {}): Account => ({
  id: 'a',
  name: 'Everyday',
  type: 'momo',
  currency: 'XAF',
  accountNumber: null,
  institutionName: null,
  isDefault: false,
  icon: null,
  color: null,
  notes: null,
  archivedAt: null,
  currentBalance: 0,
  ...patch,
});

describe('accounts', () => {
  it('uses the chosen tint and icon, else the type defaults', () => {
    expect(lookOf(account())).toEqual({ tint: 'gold', icon: 'mobile' });
    expect(lookOf(account({ color: 'sky', icon: 'coin' }))).toEqual({ tint: 'sky', icon: 'coin' });
    expect(lookOf(account({ color: 'neon', icon: 'nope' }))).toEqual({
      tint: 'gold',
      icon: 'mobile',
    });
  });

  it('shows only the last four digits', () => {
    const t = (k: string) => k;
    expect(kindLine(account({ accountNumber: '+237 6 99 12 48 21' }), t)).toBe(
      'accountTypes.momo · •••• 4821',
    );
    expect(kindLine(account(), t)).toBe('accountTypes.momo');
  });

  it('says what an entry is, unless its title already does', () => {
    const t = (k: string) => k;
    const tx = (patch: Partial<Transaction>) =>
      entryType({ amount: '5', description: 'Lunch', ...patch } as Transaction, t);
    expect(tx({ type: 'expense' })).toBe('quickAdd.expense');
    expect(tx({ type: 'income', linkedTransactionId: 'x' })).toBe('tx.transfer');
    expect(tx({ type: 'income', description: null })).toBe('');
    expect(tx({ type: 'debt' })).toBe('');
  });

  it('blocks archive and delete like the API does', () => {
    expect(blockedReason(account({ isDefault: true, currentBalance: 0 }))).toBe('default');
    expect(blockedReason(account({ currentBalance: -1 }))).toBe('balance');
    expect(blockedReason(account())).toBeNull();
  });

  it('finds accounts by name, provider or digits', () => {
    const a = account({ institutionName: 'MTN', accountNumber: '4821' });
    expect(matches(a, ' mtn ')).toBe(true);
    expect(matches(a, '482')).toBe(true);
    expect(matches(a, 'every')).toBe(true);
    expect(matches(a, 'orange')).toBe(false);
  });

  it('turns a period into inclusive dates', () => {
    const now = new Date(2026, 0, 15); // 15 January 2026
    expect(periodRange('all', now)).toEqual({});
    expect(periodRange('month', now)).toEqual({ startDate: '2026-01-01' });
    expect(periodRange('lastMonth', now)).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    });
    expect(periodRange('quarter', now)).toEqual({ startDate: '2025-11-01' });
  });
});
