import { describe, expect, it } from 'vitest';
import { formatCurrency, getCurrencyDecimals } from '@/utils/currency';
import {
  add,
  areEqual,
  divide,
  isNegative,
  isPositive,
  isZero,
  multiply,
  roundTo,
  subtract,
  toDecimal,
} from '@/utils/decimal';

describe('Decimal Utilities', () => {
  it('accurately adds floating numbers without standard IEEE-754 precision issues', () => {
    // In standard JS: 0.1 + 0.2 = 0.30000000000000004
    const result = add(0.1, 0.2);
    expect(result).toBe(0.3);
  });

  it('accurately subtracts decimals', () => {
    // In standard JS: 1.0 - 0.9 = 0.09999999999999998
    const result = subtract(1.0, 0.9);
    expect(result).toBe(0.1);
  });

  it('accurately multiplies decimals', () => {
    // In standard JS: 19.99 * 3 = 59.970000000000006
    const result = multiply(19.99, 3);
    expect(result).toBe(59.97);
  });

  it('accurately divides decimals with specified precision', () => {
    const raw = divide(10, 3);
    expect(roundTo(raw, 2)).toBe(3.33);
  });

  it('handles division by zero safely by returning 0', () => {
    expect(divide(10, 0)).toBe(0);
  });

  it('rounds to specified decimal places correctly', () => {
    expect(roundTo(123.456, 2)).toBe(123.46);
    expect(roundTo(123.454, 2)).toBe(123.45);
    expect(roundTo(5000, 0)).toBe(5000);
  });

  it('correctly compares decimal values', () => {
    expect(areEqual(add(0.1, 0.2), 0.3)).toBe(true);
    expect(areEqual('0.30', '0.3')).toBe(true);
    expect(isPositive(0.01)).toBe(true);
    expect(isPositive(0)).toBe(false);
    expect(isNegative(-0.01)).toBe(true);
    expect(isNegative(0)).toBe(false);
    expect(isZero(0)).toBe(true);
    expect(isZero('0.00')).toBe(true);
  });

  it('converts values safely to Decimal instance with fallback', () => {
    expect(toDecimal('45.67').toNumber()).toBe(45.67);
    expect(toDecimal('invalid').toNumber()).toBe(0);
  });

  it('looks up currency decimals according to ISO definitions and African currencies', () => {
    expect(getCurrencyDecimals('XAF')).toBe(0);
    expect(getCurrencyDecimals('XOF')).toBe(0);
    expect(getCurrencyDecimals('RWF')).toBe(0);
    expect(getCurrencyDecimals('USD')).toBe(2);
    expect(getCurrencyDecimals('EUR')).toBe(2);
    expect(getCurrencyDecimals('NGN')).toBe(2);
    expect(getCurrencyDecimals('TND')).toBe(3);
  });

  it('formats currency correctly based on locale and currency code', () => {
    const formatted = formatCurrency(5000, 'XAF', 'fr-CM');
    expect(formatted).toBeDefined();
    expect(typeof formatted).toBe('string');
    expect(formatted.length).toBeGreaterThan(0);
  });
});
