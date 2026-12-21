import { expect, test } from 'vitest';
import { REACH, rubber } from '@/lib/rubber';

test('a pull past the top always gives a little, never past REACH', () => {
  expect(rubber(0)).toBe(0);
  const pulls = [1, 10, 100, 1000, 10000].map(rubber);
  expect(pulls).toEqual([...pulls].sort((a, b) => a - b));
  expect(rubber(10)).toBeLessThan(5);
  expect(pulls.at(-1)).toBeLessThan(REACH);
});
