import { describe, expect, it, vi } from 'vitest';
import type { Place } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
vi.mock('@/features/accounts', () => ({ periodRange: () => ({}) }));
const { matchesPlace, recentPlaces } = await import('@/features/places');
const { filterNames, filterQuery, NO_FILTER } = await import('@/features/transactions');

const place = (patch: Partial<Place>): Place => ({
  id: Math.random().toString(),
  name: 'Market',
  type: 'custom',
  description: null,
  image: null,
  color: null,
  archivedAt: null,
  ...patch,
});

describe('places', () => {
  it('matches the name or the note, within a type', () => {
    const office = place({ name: 'Akwa office', type: 'work', description: 'Boulevard' });
    expect(matchesPlace(office, 'akwa')).toBe(true);
    expect(matchesPlace(office, 'boulev')).toBe(true);
    expect(matchesPlace(office, 'akwa', 'home')).toBe(false);
    // A place saved without a type counts as Custom.
    expect(matchesPlace(place({ type: null }), '', 'custom')).toBe(true);
  });

  it('recently used: the two latest active places that have entries', () => {
    const a = place({ name: 'A', lastUsedAt: '2026-12-01' });
    const b = place({ name: 'B', lastUsedAt: '2026-12-10' });
    const c = place({ name: 'C', lastUsedAt: '2026-11-01' });
    const gone = place({ name: 'Gone', lastUsedAt: '2026-12-18', archivedAt: '2026-12-18' });
    const unused = place({ name: 'Unused' });
    expect(recentPlaces([a, b, c, gone, unused]).map((p) => p.name)).toEqual(['B', 'A']);
  });

  it('filters the history by place', () => {
    const f = { ...NO_FILTER, place: place({ id: 'p1', name: 'Market' }) };
    expect(filterQuery(f)).toEqual({ placeId: 'p1' });
    expect(filterNames(f, 'Uncategorized', 'No tags')).toEqual(['Market']);
  });
});
