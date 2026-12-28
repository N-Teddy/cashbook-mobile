/** Same rule as the API's IsPassword: 8+ characters with a letter and a digit (72-byte cap left to the API). */
export const isValidPassword = (p: string) => p.length >= 8 && /\p{L}/u.test(p) && /\d/.test(p);
export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
export const cleanEmail = (e: string) => e.trim().toLowerCase();

/** A PIN anyone would try first: one digit repeated (1111) or a straight run up or down (1234, 6543). */
export function isWeakPin(pin: string): boolean {
  const steps = [...pin].slice(1).map((d, i) => Number(d) - Number(pin[i]));
  return [0, 1, -1].some((step) => steps.every((s) => s === step));
}
