import Decimal from 'decimal.js';

export function toDecimal(value: number | string | Decimal): Decimal {
  try {
    return new Decimal(value);
  } catch {
    return new Decimal(0);
  }
}

export function add(a: number | string, b: number | string): number {
  return toDecimal(a).plus(toDecimal(b)).toNumber();
}

export function subtract(a: number | string, b: number | string): number {
  return toDecimal(a).minus(toDecimal(b)).toNumber();
}

export function multiply(a: number | string, b: number | string): number {
  return toDecimal(a).times(toDecimal(b)).toNumber();
}

export function divide(a: number | string, b: number | string): number {
  const divisor = toDecimal(b);
  if (divisor.isZero()) return 0;
  return toDecimal(a).dividedBy(divisor).toNumber();
}

export function roundTo(value: number | string, decimals = 2): number {
  return toDecimal(value).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toNumber();
}

export function isZero(value: number | string): boolean {
  return toDecimal(value).isZero();
}

export function isPositive(value: number | string): boolean {
  return toDecimal(value).isPositive() && !toDecimal(value).isZero();
}

export function isNegative(value: number | string): boolean {
  return toDecimal(value).isNegative();
}

export function areEqual(a: number | string, b: number | string): boolean {
  return toDecimal(a).equals(toDecimal(b));
}
