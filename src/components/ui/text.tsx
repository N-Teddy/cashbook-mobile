import { Text, type TextProps } from 'react-native';
import { type Palette, type TypeVariant, textStyle, useTheme, weighted } from '@/theme';

type Tone = 'ink' | 'muted' | 'link' | 'credit' | 'debit' | 'warn' | 'onGreen';

/** Text in the design's type scale. `body` and `small` default to muted, like the design's p and small. */
export function AppText({
  variant = 'body',
  tone,
  center,
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; tone?: Tone; center?: boolean }) {
  const { colors } = useTheme();
  const color = colors[
    (tone ?? (variant === 'body' || variant === 'small' ? 'muted' : 'ink')) as keyof Palette
  ] as string;
  return (
    <Text
      {...rest}
      style={[textStyle(variant), { color }, center && { textAlign: 'center' }, weighted(style)]}
    />
  );
}
