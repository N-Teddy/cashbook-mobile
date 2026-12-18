import { describe, expect, it } from 'vitest';
import { cleanEmail, isValidEmail, isValidPassword } from '@/features/auth/rules';

describe('auth rules', () => {
  it('matches the API password rule: 8+ characters with a letter and a digit', () => {
    expect(isValidPassword('abcdefg1')).toBe(true);
    expect(isValidPassword('motdépasse9')).toBe(true);
    expect(isValidPassword('abcdefgh')).toBe(false);
    expect(isValidPassword('12345678')).toBe(false);
    expect(isValidPassword('abc123')).toBe(false);
  });

  it('checks and normalises emails', () => {
    expect(isValidEmail(' Alex@Example.com ')).toBe(true);
    expect(isValidEmail('alex@example')).toBe(false);
    expect(cleanEmail(' Alex@Example.com ')).toBe('alex@example.com');
  });
});
