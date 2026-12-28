import { describe, expect, it } from 'vitest';
import {
  currencyDecimals,
  formatDate,
  formatMoney,
  setClock,
  toAmount,
  toEntryDate,
  toIsoDate,
} from '@/lib/format';

// ICU uses (narrow) no-break spaces in French; compare with plain spaces.
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

describe('money', () => {
  it('reads API decimals given as strings or numbers', () => {
    expect(toAmount('25000.000')).toBe(25000);
    expect(toAmount(12.5)).toBe(12.5);
    expect(toAmount(null)).toBe(0);
    expect(toAmount('abc')).toBe(0);
  });

  it('knows minor units per currency', () => {
    expect(currencyDecimals('XAF')).toBe(0);
    expect(currencyDecimals('USD')).toBe(2);
    expect(currencyDecimals('TND')).toBe(3);
    expect(currencyDecimals('NOPE!')).toBe(2);
  });

  it('formats like the design in both languages', () => {
    expect(formatMoney('125000.000', 'XAF', 'en')).toBe('125,000 XAF');
    expect(plain(formatMoney('125000.000', 'XAF', 'fr'))).toBe('125 000 XAF');
    expect(plain(formatMoney(-1234.5, 'EUR', 'fr'))).toBe('1 234,50 EUR');
    expect(formatMoney(-1234.5, 'USD', 'en', { signed: true })).toBe('−1,234.50 USD');
    expect(formatMoney(10, 'USD', 'en', { signed: true, decimals: 0 })).toBe('+10 USD');
    expect(formatMoney(10, 'USD', 'en', { hidden: true })).toBe('••••••');
  });
});

describe('dates', () => {
  it('keeps date-only values on their day and formats per language', () => {
    expect(formatDate('2026-12-17', 'en', 'short')).toBe('17 Dec');
    expect(formatDate('2026-12-17', 'en')).toBe('17 Dec 2026');
    expect(formatDate('2026-12-17', 'fr', 'full')).toBe('jeudi 17 décembre');
    expect(formatDate('not a date', 'en')).toBe('');
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('dates an entry on its day at the current time, never at midnight UTC', () => {
    const at = new Date(toEntryDate('2026-12-22', new Date(2026, 11, 23, 15, 20, 5)));
    expect([at.getFullYear(), at.getMonth(), at.getDate(), at.getHours(), at.getMinutes()]).toEqual(
      [2026, 11, 22, 15, 20],
    );
  });

  it('shows times the way the phone is set', () => {
    const at = new Date(2026, 11, 23, 15, 5);
    expect(formatDate(at, 'en', 'time')).toBe('15:05');
    setClock(false);
    expect(plain(formatDate(at, 'en', 'time'))).toMatch(/^3:05 pm$/i);
    expect(formatDate(at, 'fr', 'time')).toBe('15:05');
    setClock(true);
    expect(formatDate(at, 'en', 'time')).toBe('15:05');
  });
});
