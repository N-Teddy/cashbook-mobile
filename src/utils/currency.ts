import { roundTo } from '@/utils/decimal';

// Currency decimal mapping consistent with backend ReferenceService
const CURRENCY_DECIMALS: Record<string, number> = {
  XAF: 0,
  XOF: 0,
  BIF: 0,
  DJF: 0,
  GNF: 0,
  KMF: 0,
  RWF: 0,
  UGX: 0,
  JPY: 0,
  KRW: 0,
  VND: 0,
  TND: 3,
  BHD: 3,
  IQD: 3,
  JOD: 3,
  KWD: 3,
  LYD: 3,
  OMR: 3,
};

export function getCurrencyDecimals(currencyCode?: string): number {
  if (!currencyCode) return 2;
  const upper = currencyCode.trim().toUpperCase();
  return upper in CURRENCY_DECIMALS ? CURRENCY_DECIMALS[upper] : 2;
}

export function formatCurrency(
  amount: number | string,
  currencyCode = 'XAF',
  locale = 'en-US',
): string {
  const num = Number(amount) || 0;
  const decimals = getCurrencyDecimals(currencyCode);
  const rounded = roundTo(num, decimals);

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode.trim().toUpperCase(),
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(rounded);
  } catch {
    // Fallback if currency is unsupported by Intl
    return `${currencyCode.toUpperCase()} ${rounded.toFixed(decimals)}`;
  }
}
