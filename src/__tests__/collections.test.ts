import { describe, expect, it, vi } from 'vitest';
import type { Collection } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/accounts', () => ({ periodRange: () => ({}) }));
const { arrange, datesText, focusUntil } = await import('@/features/collections');
const { filterNames, filterQuery, NO_FILTER } = await import('@/features/transactions');

const collection = (patch: Partial<Collection>): Collection => ({
  id: Math.random().toString(),
  name: 'Trip',
  description: null,
  image: null,
  color: null,
  cover: 'travel',
  status: 'active',
  isFocus: false,
  focusUntil: null,
  startDate: null,
  endDate: null,
  archivedAt: null,
  ...patch,
});
const t = (key: string, v: { date: string }) => `${key}:${v.date}`;

describe('collections', () => {
  it('arranges: activity filter, focus first, then by spending or name', () => {
    const a = collection({ name: 'A', transactionCount: 1, spent: 100 });
    const b = collection({ name: 'B', transactionCount: 2, spent: 900 });
    const f = collection({ name: 'Z', isFocus: true });
    const empty = collection({ name: 'C' });
    expect(arrange([a, b, f, empty], 'all', 'name').map((c) => c.name)).toEqual([
      'Z',
      'A',
      'B',
      'C',
    ]);
    expect(arrange([a, b, f, empty], 'used', 'spent').map((c) => c.name)).toEqual(['B', 'A']);
    expect(arrange([a, b, f, empty], 'unused', 'name').map((c) => c.name)).toEqual(['Z', 'C']);
    expect(arrange([a, b, f, empty], 'focus', 'name').map((c) => c.name)).toEqual(['Z']);
  });

  it('dates: a range, an open start or end, or none', () => {
    expect(datesText({ startDate: null, endDate: null }, 'en', t)).toBeNull();
    expect(datesText({ startDate: '2026-12-05', endDate: null }, 'en', t)).toMatch(
      /^collections\.from:/,
    );
    expect(datesText({ startDate: null, endDate: '2026-12-22' }, 'en', t)).toMatch(
      /^collections\.until:/,
    );
    expect(datesText({ startDate: '2026-12-11', endDate: '2026-12-22' }, 'en', t)).toContain(' – ');
  });

  it('focus lasts until the end of the chosen day, or has no end', () => {
    const now = new Date('2026-12-19T10:00:00');
    const endOf = (d: string) => new Date(`${d}T23:59:59`).toISOString();
    expect(focusUntil('off', null, '', now)).toBeUndefined();
    expect(focusUntil('today', null, '', now)).toBe(endOf('2026-12-19'));
    expect(focusUntil('end', '2026-12-24T00:00:00.000Z', '', now)).toBe(endOf('2026-12-24'));
    expect(focusUntil('end', null, '', now)).toBeUndefined();
    expect(focusUntil('date', null, '2026-12-31', now)).toBe(endOf('2026-12-31'));
  });

  it('filters the history by collection', () => {
    const f = { ...NO_FILTER, collection: collection({ id: 'c1', name: 'Wedding' }) };
    expect(filterQuery(f)).toEqual({ collectionId: 'c1' });
    expect(filterNames(f, 'Uncategorized', 'No tags')).toEqual(['Wedding']);
  });
});
