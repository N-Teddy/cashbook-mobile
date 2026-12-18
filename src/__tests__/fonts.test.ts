import { describe, expect, it } from 'vitest';
import { fontFamily, textStyle } from '@/theme/fonts';

describe('fonts', () => {
  it('maps design weights to the nearest shipped file, rounding halves up', () => {
    expect([400, 500, 550, 600, 650, 700, 750, 800, 900].map(fontFamily)).toEqual([
      'Jakarta-400',
      'Jakarta-500',
      'Jakarta-600',
      'Jakarta-600',
      'Jakarta-700',
      'Jakarta-700',
      'Jakarta-800',
      'Jakarta-800',
      'Jakarta-800',
    ]);
  });

  it('builds text styles without a fontWeight', () => {
    expect(textStyle('title')).toEqual({
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -1.42,
      fontFamily: 'Jakarta-800',
    });
  });
});
