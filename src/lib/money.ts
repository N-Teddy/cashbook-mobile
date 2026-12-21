/**
 * Keeps what the user types in an amount field to a plain decimal string ("1250.5").
 * Accepts "," or "." as the separator, drops anything else, one separator, at most `decimals` places.
 */
export function sanitizeAmount(input: string, decimals = 2): string {
  const cleaned = input.replace(',', '.').replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  const int = whole.replace(/^0+(?=\d)/, '');
  if (decimals === 0 || rest.length === 0) return int;
  return `${int || '0'}.${rest.join('').slice(0, decimals)}`;
}

/** The same text with its thousands apart, for amount fields: "15000.5" is shown as "15,000.5". */
export function groupDigits(value: string): string {
  const [whole, ...rest] = value.split('.');
  return [whole.replace(/\B(?=(\d{3})+(?!\d))/g, ','), ...rest].join('.');
}
