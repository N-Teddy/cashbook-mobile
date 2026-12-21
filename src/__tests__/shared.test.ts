import { describe, expect, it, vi } from 'vitest';
import type { SharedEntry, SharedFund } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
const { fitsLabels, membersOf, whoBody, whoOf } = await import('@/features/shared');

const entry = (patch: Partial<SharedEntry>): SharedEntry => ({
  id: Math.random().toString(),
  type: 'contribution',
  amount: '0',
  currency: 'XAF',
  note: null,
  purpose: null,
  handoff: false,
  personId: null,
  person: null,
  contributorProfileId: null,
  contributorProfile: null,
  tempContributorName: null,
  accountId: null,
  account: null,
  category: null,
  tags: [],
  place: null,
  collection: null,
  createdAt: '2026-12-19T10:00:00Z',
  ...patch,
});
const fund = (contributions: SharedEntry[]) => ({ contributions }) as SharedFund;
const ada = { personId: 'p1', person: { id: 'p1', name: 'Ada', image: null } };

describe('shared fund contributors', () => {
  it('sums contributions and refunds per person; typed names match without case', () => {
    const members = membersOf(
      fund([
        entry({ ...ada, type: 'refund', amount: '50' }),
        entry({ ...ada, amount: '200' }),
        entry({ ...ada, amount: '100' }),
        entry({ tempContributorName: 'Tom ', amount: '30' }),
        entry({ tempContributorName: 'tom', amount: '20' }),
      ]),
    );
    expect(members.map((m) => [m.name, m.count, m.paid, m.returned, m.left])).toEqual([
      ['Ada', 2, 300, 50, 250],
      ['Tom', 2, 50, 0, 50],
    ]);
  });

  it('withdrawal recipients are not contributors', () => {
    const members = membersOf(fund([entry({ ...ada, type: 'withdrawal', amount: '10' })]));
    expect(members).toEqual([]);
  });

  it('names a person the way the API expects', () => {
    const contact = whoOf(entry(ada));
    const guest = whoOf(entry({ tempContributorName: 'Tom' }));
    expect(contact && whoBody(contact)).toEqual({ personId: 'p1' });
    expect(guest && whoBody(guest)).toEqual({ tempContributorName: 'Tom' });
    expect(whoOf(entry({}))).toBeNull();
  });
});

describe('shared fund history by label', () => {
  const none = { category: null, noCategory: false, tags: [], noTags: false, place: null };
  const food = { slug: 'food', name: 'Food', icon: null, color: null };
  const filter = (patch: object) => ({ ...none, collection: null, ...patch }) as never;
  it('keeps entries that carry every chosen label', () => {
    const plain = entry({});
    const tagged = entry({ category: food, tags: [{ slug: 'trip' }, { slug: 'fun' }] as never });
    expect(fitsLabels(plain, filter({}))).toBe(true);
    expect(fitsLabels(plain, filter({ category: food }))).toBe(false);
    expect(fitsLabels(tagged, filter({ category: food, tags: [{ slug: 'trip' }] }))).toBe(true);
    expect(fitsLabels(tagged, filter({ tags: [{ slug: 'trip' }, { slug: 'work' }] }))).toBe(false);
    expect(fitsLabels(tagged, filter({ noCategory: true }))).toBe(false);
    expect(fitsLabels(plain, filter({ noTags: true }))).toBe(true);
  });
});
