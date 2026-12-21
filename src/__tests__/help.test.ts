import { describe, expect, it, vi } from 'vitest';
import { findTopics, TOPIC_IDS, TOPICS } from '@/features/help';
import { en } from '@/i18n/en';

vi.mock('expo-secure-store', () => ({ getItem: () => null, setItem: () => {} }));

describe('help', () => {
  it('has the words of every point', () => {
    for (const id of TOPIC_IDS) {
      const texts = en.help.topics[id] as Record<string, string>;
      const written = Object.keys(texts).filter((k) => /^p\d$/.test(k));
      expect(TOPICS[id].points.length, id).toBe(written.length);
    }
  });

  it('finds topics by their words, titles first, even from a whole question', () => {
    expect(findTopics('debt', 'en')).toEqual({ ids: ['writeoff', 'lending'], exact: true });
    expect(findTopics('why can’t I delete this?', 'en').ids?.[0]).toBe('archive');
    expect(findTopics('comment réconcilier la différence', 'fr').ids).toContain('reconcile');
    expect(findTopics('depense', 'fr').ids).toContain('record');
  });

  it('reads a misspelt word as its nearest spelling', () => {
    expect(findTopics('unalocated', 'en')).toEqual({ ids: ['unallocated'], exact: false });
    expect(findTopics('emprnuter', 'fr')).toEqual({ ids: ['lending'], exact: false });
  });

  it('tells nothing to look for from nothing found', () => {
    expect(findTopics(' how do I ', 'en').ids).toBeNull();
    expect(findTopics('passport', 'en').ids).toEqual([]);
    expect(findTopics('passeport', 'fr').ids).toEqual([]);
  });
});
