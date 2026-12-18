import { describe, expect, it } from 'vitest';
import { statusOf } from '@/session';

describe('statusOf', () => {
  it('routes each session state to one guard', () => {
    expect(statusOf({ signedIn: false, profileId: 'p', locked: true })).toBe('signedOut');
    expect(statusOf({ signedIn: true, profileId: null, locked: true })).toBe('needsProfile');
    expect(statusOf({ signedIn: true, profileId: 'p', locked: true })).toBe('locked');
    expect(statusOf({ signedIn: true, profileId: 'p', locked: false })).toBe('ready');
  });
});
