import { describe, expect, it, vi } from 'vitest';
import type { Category, Tag } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
const L = await import('@/features/labels');
const { filterNames, filterQuery, NO_FILTER } = await import('@/features/transactions');

const cat = (patch: Partial<Category> = {}): Category => ({
  slug: 'food',
  profileId: 'p',
  name: 'Food',
  purpose: 'expense',
  icon: 'cutlery',
  color: '#197654',
  archivedAt: null,
  ...patch,
});
const tag = (patch: Partial<Tag> = {}): Tag => ({
  slug: 'trip',
  profileId: 'p',
  name: 'Trip',
  color: null,
  archivedAt: null,
  ...patch,
});

describe('labels', () => {
  it('mixes two colours like CSS color-mix', () => {
    expect(L.mix('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(L.mix('#197654', '#ffffff', 1)).toBe('#197654');
    expect(L.mix('#197654', '#ffffff', 0)).toBe('#ffffff');
  });

  it('keeps a valid colour and gives a steady palette colour otherwise', () => {
    expect(L.colorOf(tag({ color: '#BB466A' }))).toBe('#BB466A');
    const picked = L.colorOf(tag({ color: 'red' }));
    expect(L.COLORS).toContain(picked);
    expect(L.colorOf(tag())).toBe(picked);
  });

  it('finds a colour of the spectrum back where it was picked', () => {
    for (const [x, y] of [
      [0, 0.5],
      [0.25, 0],
      [0.6, 1],
      [0.99, 0.3],
    ]) {
      const spot = L.spectrumSpot(L.spectrumColor(x, y));
      expect(spot.x).toBeCloseTo(x, 1);
      expect(spot.y).toBeCloseTo(y, 1);
    }
    expect(L.spectrumSpot('#ffffff')).toEqual({ x: 0, y: 0 });
  });

  it('maps the seeded icon names and falls back to the grid', () => {
    expect(L.iconOf({ icon: 'utensils' })).toBe('cutlery');
    expect(L.iconOf({ icon: 'basket' })).toBe('basket');
    expect(L.iconOf({ icon: 'no-such-icon' })).toBe('grid');
    expect(L.iconOf({ icon: null })).toBe('grid');
  });

  it('finds a label of the same name whatever its case or state', () => {
    const list = [cat(), cat({ slug: 'rent', name: 'Rent', archivedAt: '2026-12-01' })];
    expect(L.findDuplicate(list, '  food ')?.slug).toBe('food');
    expect(L.findDuplicate(list, 'RENT')?.slug).toBe('rent');
    expect(L.findDuplicate(list, 'Food', 'food')).toBeUndefined();
    expect(L.findDuplicate(list, 'Fuel')).toBeUndefined();
  });

  it('offers a category for its own direction, or both', () => {
    expect(L.offeredFor(cat(), 'expense')).toBe(true);
    expect(L.offeredFor(cat(), 'income')).toBe(false);
    expect(L.offeredFor(cat({ purpose: 'both' }), 'income')).toBe(true);
  });

  it('ranks by use and leaves unused labels out', () => {
    const list = [
      tag({ slug: 'a', transactionCount: 1 }),
      tag({ slug: 'b', transactionCount: 5 }),
      tag({ slug: 'c' }),
    ];
    expect(L.frequent(list).map((x) => x.slug)).toEqual(['b', 'a']);
  });

  it('puts the categories used last first', () => {
    const list = [
      cat({ slug: 'a', lastUsedAt: '2026-12-01T10:00:00Z' }),
      cat({ slug: 'b', lastUsedAt: '2026-12-17T10:00:00Z' }),
      cat({ slug: 'c' }),
    ];
    expect(L.recent(list).map((x) => x.slug)).toEqual(['b', 'a']);
  });

  it('gives the dates of a month, also across a year', () => {
    const now = new Date(2026, 0, 15);
    expect(L.monthRange(0, now)).toMatchObject({ startDate: '2026-01-01', endDate: '2026-01-31' });
    expect(L.monthRange(1, now)).toMatchObject({ startDate: '2025-12-01', endDate: '2025-12-31' });
    expect(L.monthRange(2, new Date(2028, 3, 30))).toMatchObject({
      startDate: '2028-02-01',
      endDate: '2028-02-29',
    });
  });

  it('tells defaults, hidden and archived labels apart', () => {
    expect(L.statusOf(cat())).toBe('custom');
    expect(L.statusOf(cat({ profileId: null }))).toBe('default');
    expect(L.statusOf(cat({ profileId: null, hidden: true }))).toBe('hidden');
    expect(L.statusOf(cat({ archivedAt: '2026-12-01' }))).toBe('archived');
    expect(L.isActive(cat({ hidden: true }))).toBe(false);
  });
});

describe('history filter', () => {
  const food = { slug: 'food', name: 'Food', icon: null, color: null };
  const trip = { slug: 'trip', name: 'Trip', color: null };

  it('sends nothing when no filter is set', () => {
    expect(filterQuery(NO_FILTER)).toEqual({});
    expect(filterNames(NO_FILTER, 'Uncategorized', 'No tags')).toEqual([]);
  });

  it('turns the filter into the list query and its names', () => {
    const f = { ...NO_FILTER, category: food, tags: [trip], noTags: true };
    expect(filterQuery(f)).toEqual({ categorySlug: 'food', tagSlugs: ['trip'], untagged: true });
    expect(filterNames(f, 'Uncategorized', 'No tags')).toEqual(['Food', '#Trip', 'No tags']);
  });
});
