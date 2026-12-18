/** Same rule as the API's IsPassword: 8+ characters with a letter and a digit (72-byte cap left to the API). */
export const isValidPassword = (p: string) => p.length >= 8 && /\p{L}/u.test(p) && /\d/.test(p);
export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
export const cleanEmail = (e: string) => e.trim().toLowerCase();
