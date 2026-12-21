import { describe, expect, it, vi } from 'vitest';
import type { Account, Template } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/accounts', () => ({ periodRange: () => ({}) }));
vi.mock('@/features/labels/fields', () => ({
  NO_LABELS: { category: null, tags: [], place: null, collection: null },
}));
type Draft = import('@/features/templates').Draft;
const T = await import('@/features/templates');

const tpl = (patch: Partial<Template>) =>
  ({
    id: patch.name ?? 'x',
    name: 'x',
    type: 'expense',
    favorite: false,
    useCount: 0,
    archivedAt: null,
    accountId: null,
    categorySlug: null,
    ...patch,
  }) as Template;
const acc = (id: string, patch: Partial<Account> = {}) =>
  ({ id, name: id, currentBalance: '1000', archivedAt: null, ...patch }) as Account;

describe('templates', () => {
  it('arranges by type, favorite, search and sort', () => {
    const list = [
      tpl({ name: 'Rent', useCount: 1 }),
      tpl({ name: 'Bus', useCount: 5, favorite: true }),
      tpl({ name: 'Pay', type: 'income' }),
    ];
    const f = T.NO_FILTERS;
    expect(T.arrange(list, { ...f, type: 'expense', sort: 'name' }).map((t) => t.name)).toEqual([
      'Bus',
      'Rent',
    ]);
    expect(T.arrange(list, { ...f, sort: 'used' })[0].name).toBe('Bus');
    expect(T.arrange(list, { ...f, favorite: true }).map((t) => t.name)).toEqual(['Bus']);
    expect(T.arrange(list, f, ' pa ').map((t) => t.name)).toEqual(['Pay']);
  });

  it('finds and filters by tag, and by category name', () => {
    const list = [
      tpl({ name: 'Bus', tagSlugs: ['t1'] }),
      tpl({ name: 'Rent', category: { slug: 'h', name: 'Housing' } as Template['category'] }),
    ];
    const tags = [{ slug: 't1', name: 'Business' }];
    const f = T.NO_FILTERS;
    expect(T.arrange(list, f, '#busin', tags).map((t) => t.name)).toEqual(['Bus']);
    expect(T.arrange(list, f, 'housing', tags).map((t) => t.name)).toEqual(['Rent']);
    expect(T.arrange(list, { ...f, tagSlug: 't1' }, '', tags).map((t) => t.name)).toEqual(['Bus']);
  });

  it('is short of what the fund holds in the account, not of the whole balance', () => {
    const d = { ...T.freshDraft(), amount: '500', account: acc('a') };
    expect(T.short(d, {})).toBe(0);
    const fund = { ...d, fund: { id: 'f', name: 'Rent' } as Draft['fund'] };
    expect(T.short(fund, { f: { a: 200 } })).toBe(300);
    expect(T.short(fund, {})).toBe(500);
    expect(T.short({ ...fund, kind: 'income' }, {})).toBe(0);
  });

  it('frequent: favorites first, then most used, never unused or archived', () => {
    const list = [
      tpl({ name: 'A', useCount: 9 }),
      tpl({ name: 'B', favorite: true }),
      tpl({ name: 'C' }),
      tpl({ name: 'D', useCount: 20, archivedAt: '2026-01-01' }),
    ];
    expect(T.frequent(list).map((t) => t.name)).toEqual(['B', 'A']);
  });

  it('ready needs an amount, an account, a different destination and a person for gifts', () => {
    const d = { ...T.freshDraft(), amount: '500', account: acc('a') };
    expect(T.ready(d)).toBe(true);
    expect(T.ready({ ...d, amount: '' })).toBe(false);
    const tr = { ...d, kind: 'transfer' as const };
    expect(T.ready({ ...tr, to: acc('a') })).toBe(false);
    expect(T.ready({ ...tr, to: acc('b') })).toBe(true);
    expect(T.ready({ ...d, kind: 'gift' })).toBe(false);
  });

  it('flags archived details and drops them one at a time', () => {
    const d = {
      ...T.freshDraft(),
      account: acc('a', { archivedAt: '2026-01-01' }),
      labels: { ...T.freshDraft().labels, tags: [{ slug: 'old', name: 'Old', color: null }] },
    };
    const found = T.problems(d, [], []);
    expect(found.map((p) => p.key)).toEqual(['account', 'tag']);
    const clean = found.reduce(T.without, d);
    expect(T.problems(clean, [], [])).toEqual([]);
  });

  it('saves "specific" without a collection as no collection, and transfers without labels', () => {
    expect(T.templateBody({ ...T.freshDraft(), policy: 'specific' }).collectionPolicy).toBe('none');
    const b = T.templateBody({
      ...T.freshDraft('transfer'),
      fund: { id: 'f' } as never,
      to: acc('b'),
    });
    expect([b.fundId, b.toAccountId, b.amount]).toEqual([null, 'b', null]);
  });

  it('repeated: same template, amount, account and day within two minutes', () => {
    const d = { ...T.freshDraft(), amount: '500', account: acc('a') };
    T.remember('t1', d, '2026-12-19', 'tx1', 0);
    expect(T.repeated('t1', d, '2026-12-19', 60_000)).toBe('tx1');
    expect(T.repeated('t1', d, '2026-12-19', 130_000)).toBeUndefined();
    expect(T.repeated('t1', { ...d, amount: '600' }, '2026-12-19', 1)).toBeUndefined();
    expect(T.repeated('t2', d, '2026-12-19', 1)).toBeUndefined();
  });
});
