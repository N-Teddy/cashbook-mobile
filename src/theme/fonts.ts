import type { TextStyle } from 'react-native';
import { type TypeVariant, typeScale } from './tokens';

/**
 * One family per weight: Android ignores fontWeight on custom fonts, so the weight lives in the name.
 * The design also uses 550/650/750; they round to the nearest file we ship (600/700/800).
 */
export function fontFamily(weight: number): string {
  // Rounding to the hundred sends 550 -> 600; clamp to the files we ship.
  const nearest = Math.min(800, Math.max(400, Math.round(weight / 100) * 100));
  return `Jakarta-${nearest}`;
}

export function textStyle(variant: TypeVariant): TextStyle {
  const { weight, ...rest } = typeScale[variant];
  return { ...rest, fontFamily: fontFamily(weight) };
}
