import { describe, expect, it } from 'vitest';
import { cleanEmail, isValidEmail, isValidPassword, isWeakPin } from '@/features/auth/rules';

describe('isWeakPin', () => {
  it('refuses repeated digits and straight runs, in 4 or 6 digits', () => {
    for (const pin of ['1111', '0000', '1234', '4321', '000000', '456789', '987654'])
      expect(isWeakPin(pin)).toBe(true);
  });
  it('accepts anything else', () => {
    for (const pin of ['1357', '2580', '1122', '1233', '908172'])
      expect(isWeakPin(pin)).toBe(false);
  });
});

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
