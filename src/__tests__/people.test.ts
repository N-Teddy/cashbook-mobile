import { describe, expect, it, vi } from 'vitest';
import type { Person } from '@/api';

vi.mock('expo-router', () => ({ router: {}, useFocusEffect: () => {} }));
vi.mock('@/api', () => ({ api: {} }));
vi.mock('@/feedback', () => ({ report: () => ({}) }));
const {
  excessOf,
  initials,
  isIncoming,
  kindsFor,
  matchesPerson,
  netAfter,
  personEntry,
  samePhone,
} = await import('@/features/people');

const person = (patch: Partial<Person> = {}): Person => ({
  id: 'p',
  name: 'Amélie Njoya',
  image: null,
  relationship: 'Friend',
  phone: null,
  notes: null,
  archivedAt: null,
  netBalance: 0,
  transactionCount: 0,
  ...patch,
});

describe('people', () => {
  it('initials take the first letters of two words', () => {
    expect(initials('amélie njoya ekane')).toBe('AN');
    expect(initials('  ')).toBe('');
  });

  it('a contact is recognised with or without its country code', () => {
    expect(samePhone('+237 670 52 18 73', '670521873')).toBe(true);
    expect(samePhone('0670521873', '+237670521873')).toBe(true);
    expect(samePhone('670521873', '670521874')).toBe(false);
    expect(samePhone(null, null)).toBe(false);
    expect(samePhone('873', '670521873')).toBe(false);
  });

  it('search matches name or relationship; filters skip people without entries', () => {
    const owed = person({ netBalance: 500, transactionCount: 1 });
    expect(matchesPerson(owed, 'friend')).toBe(true);
    expect(matchesPerson(owed, 'colleague')).toBe(false);
    expect(matchesPerson(owed, '', 'owed')).toBe(true);
    expect(matchesPerson(owed, '', 'owing')).toBe(false);
    expect(matchesPerson(person(), '', 'settled')).toBe(false);
    expect(matchesPerson(person({ transactionCount: 2 }), '', 'settled')).toBe(true);
  });

  it('repayment and write-off are offered only while someone owes', () => {
    expect(kindsFor(0)).toEqual(['lend', 'borrow', 'gift']);
    expect(kindsFor(-10)).toHaveLength(5);
  });

  it('money direction per action', () => {
    expect(isIncoming('borrow', 0, false)).toBe(true);
    expect(isIncoming('repay', 100, false)).toBe(true);
    expect(isIncoming('repay', -100, false)).toBe(false);
    expect(isIncoming('gift', 0, true)).toBe(true);
    expect(isIncoming('lend', 0, true)).toBe(false);
  });

  it('balance after each action matches the API rules', () => {
    expect(netAfter(0, 'lend', 100)).toBe(100);
    expect(netAfter(0, 'borrow', 100)).toBe(-100);
    expect(netAfter(50, 'gift', 100)).toBe(50);
    expect(netAfter(-300, 'write', 100)).toBe(-200);
    expect(netAfter(300, 'repay', 100)).toBe(200);
    expect(netAfter(-300, 'repay', 300)).toBe(0);
    // They owed 300 and paid 400: the extra 100 is a gift, or you now owe them 100.
    expect(excessOf(300, 'repay', 400)).toBe(100);
    expect(netAfter(300, 'repay', 400, 'gift')).toBe(0);
    expect(netAfter(300, 'repay', 400, 'new_debt')).toBe(-100);
    expect(netAfter(-300, 'repay', 400, 'new_debt')).toBe(100);
  });

  it('reads the API sign conventions of person entries', () => {
    expect(personEntry({ type: 'debt', amount: '100' })).toEqual({ label: 'lent', sign: -1 });
    expect(personEntry({ type: 'debt', amount: '-100' })).toEqual({ label: 'borrowed', sign: 1 });
    expect(personEntry({ type: 'adjustment', amount: '100' }).label).toBe('repaidIn');
    expect(personEntry({ type: 'adjustment', amount: '-100' }).label).toBe('repaidOut');
    expect(personEntry({ type: 'gift', amount: '-100' })).toEqual({ label: 'giftIn', sign: 1 });
    expect(personEntry({ type: 'write_off', amount: '-100' }).sign).toBe(0);
  });
});
