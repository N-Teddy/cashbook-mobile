import { useState } from 'react';
import { type StyleProp, StyleSheet, type TextStyle, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme';
import { AppText } from './text';

/**
 * Screen title. Words between asterisks at its end ("Check your *email*") sit on an amber pen stroke
 * (design `em`). The stroke is drawn behind plain text: Android lifts views nested in a line of text.
 */
export function Title({
  text,
  variant = 'title',
  center,
  numberOfLines,
  style,
}: {
  text: string;
  variant?: 'title' | 'display';
  center?: boolean;
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
}) {
  const { colors } = useTheme();
  const [lineStart, setLineStart] = useState(0);
  const [lineEnd, setLineEnd] = useState(0);
  const [emWidth, setEmWidth] = useState(0);
  const [, before = text, marked = ''] = text.match(/^([^*]*)\*(.+)\*$/) ?? [];
  // No breaks at spaces or hyphens: the marked words stay on one line, so one stroke is enough.
  // Longer ones (a profile name) may wrap, and only their last line is underlined.
  const em =
    marked.length > 20 ? marked : marked.replaceAll(' ', '\u00a0').replaceAll('-', '-\u2060');
  // The stroke is drawn for the 32px title; smaller titles get a smaller one.
  const k = Math.min(1, (StyleSheet.flatten(style)?.fontSize ?? 32) / 32);
  const start = Math.max(lineStart, lineEnd - emWidth);
  return (
    <View>
      {em && lineEnd && emWidth ? (
        <View
          style={{
            position: 'absolute',
            left: start - 7 * k,
            width: lineEnd - start + 14 * k,
            bottom: -9 * k,
            height: 16 * k,
          }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 100 16" preserveAspectRatio="none">
            <Path fill={colors.amber} d="M0 15C20 4 62 -2 100 4C66 3.5 30 7 0 15Z" />
          </Svg>
        </View>
      ) : null}
      <AppText
        variant={variant}
        center={center}
        numberOfLines={numberOfLines}
        accessibilityRole="header"
        style={style}
        onTextLayout={(e) => {
          const last = e.nativeEvent.lines.at(-1);
          if (!last) return;
          setLineStart(last.x);
          setLineEnd(last.x + last.width);
        }}
      >
        {before + em}
      </AppText>
      {em ? (
        // Measures the marked words; never seen or read out.
        <AppText
          variant={variant}
          accessibilityElementsHidden
          importantForAccessibility="no"
          onLayout={(e) => setEmWidth(e.nativeEvent.layout.width)}
          style={[style, { position: 'absolute', opacity: 0 }]}
        >
          {em}
        </AppText>
      ) : null}
    </View>
  );
}
