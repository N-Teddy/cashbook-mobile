import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { textStyle, useTheme } from '@/theme';

// Coin-in-the-book mark (same paths as cashbook-design/images/logo.svg). Night uses the light-on-dark variant.
const LIGHT = { a: '#174c3c', b: '#348261', o: '#e69942', h: '#ffd98a' };
const DARK = { a: '#fbf9f3', b: '#b5e8c5', o: '#f0a94f', h: '#ffe2a6' };

export function LogoMark({ size = 32 }: { size?: number }) {
  const c = useTheme().scheme === 'dark' ? DARK : LIGHT;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      <Circle cx={20} cy={12} r={9.5} fill={c.o} />
      <Circle cx={20} cy={12} r={5.6} fill="none" stroke={c.h} strokeWidth={1.6} />
      <Path fill={c.a} d="M2 13Q12 12 20 19V38Q12 32 2 32Z" />
      <Path fill={c.b} d="M38 13Q28 12 20 19V38Q28 32 38 32Z" />
    </Svg>
  );
}

/** Mark + wordmark, as in the design's top bars (font size 18-26 depending on screen). */
export function Logo({ size = 20 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="header"
      accessibilityLabel="Cashbook"
      style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.3 }}
    >
      <LogoMark size={size * 1.6} />
      <Text
        style={[
          textStyle('title'),
          {
            fontSize: size,
            lineHeight: size * 1.2,
            letterSpacing: -size * 0.045,
            color: colors.ink,
          },
        ]}
      >
        Cashbook
      </Text>
    </View>
  );
}
