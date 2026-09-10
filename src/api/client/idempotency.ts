/**
 * Idempotency Key Utilities
 *
 * Provides stable key generation for mutation operations.
 * Mutations that retry due to network glitches MUST reuse the same key.
 */

export const IDEMPOTENCY_HEADER = 'Idempotency-Key';
export const REQUEST_ID_HEADER = 'X-Request-ID';
export const PROFILE_ID_HEADER = 'X-Profile-ID';

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC4122 v4 compliant fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createIdempotencyKey(): string {
  return generateUUID();
}
