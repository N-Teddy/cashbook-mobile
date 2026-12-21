import { describe, expect, it } from 'vitest';
import { groupDigits, sanitizeAmount } from '@/lib/money';

describe('sanitizeAmount', () => {
  it.each([
    ['1250', 2, '1250'],
    ['1250.567', 2, '1250.56'],
    ['12,5', 2, '12.5'],
    ['1.2.3', 2, '1.23'],
    ['.5', 2, '0.5'],
    ['0007', 2, '7'],
    ['abc', 2, ''],
    ['1 000 FCFA', 2, '1000'],
    ['99.9', 0, '99'],
    ['5.', 2, '5.'],
  ])('%s with %i decimals -> %s', (input, decimals, out) => {
    expect(sanitizeAmount(input, decimals)).toBe(out);
  });
});

describe('groupDigits', () => {
  it.each([
    ['', ''],
    ['999', '999'],
    ['1500000', '1,500,000'],
    ['15000.', '15,000.'],
    ['15000.1234', '15,000.1234'],
  ])('%s -> %s', (input, out) => {
    expect(groupDigits(input)).toBe(out);
  });
});
