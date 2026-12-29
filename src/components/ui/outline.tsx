import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { type DimensionValue, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { Button } from './button';
import { AppText } from './text';

/** A fast answer never flashes an outline. */
const SHOW_AFTER = 200;
/** Past this the wait is said, with a way to ask again. */
const SLOW_AFTER = 8000;

/** A bar standing where a value will land (design .ldBar). */
export function Bar({ width, height = 9 }: { width: DimensionValue; height?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{ width, height, borderRadius: height, backgroundColor: colors.ink, opacity: 0.15 }}
    />
  );
}

/**
 * A list on its way (design outline()): three colourless rows fading downwards, since a list is
 * coming but its length is not known. Shows after a moment, breathes once softly, and after a long
 * wait says so and offers `onRetry`.
 */
export function ListOutline({
  rows = 3,
  top = 14,
  onRetry,
}: {
  rows?: number;
  top?: number;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [age, setAge] = useState<'wait' | 'shown' | 'slow'>('wait');
  const [tries, setTries] = useState(0);
  // The wait is counted from when the screen is shown, not from when it was built: a tab kept
  // ready off screen loads on its first visit, and must not open on "Still loading". Each try
  // starts the wait again.
  useFocusEffect(
    useCallback(() => {
      setAge(tries ? 'shown' : 'wait');
      const shown = setTimeout(() => setAge('shown'), SHOW_AFTER);
      const slow = setTimeout(() => setAge('slow'), SLOW_AFTER);
      return () => {
        clearTimeout(shown);
        clearTimeout(slow);
      };
    }, [tries]),
  );

  const still = useReducedMotion();
  const breath = useSharedValue(1);
  useEffect(() => {
    if (!still) breath.value = withRepeat(withTiming(0.55, { duration: 900 }), -1, true);
  }, [still, breath]);
  const breathing = useAnimatedStyle(() => ({ opacity: breath.value }));

  if (age === 'wait') return null;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={t('common.loading')}
      style={{ marginTop: top }}
    >
      <Animated.View style={breathing}>
        {Array.from({ length: rows }, (_, i) => (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: identical rows that never move
            key={i}
            style={{
              height: 62,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              opacity: 1 - i * 0.3,
            }}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: colors.ink,
                opacity: 0.09,
              }}
            />
            <View style={{ flex: 1, gap: 9 }}>
              <Bar width="58%" />
              <Bar width="34%" height={7} />
            </View>
            <Bar width={54} />
          </View>
        ))}
      </Animated.View>
      {age === 'slow' ? (
        <View style={{ alignItems: 'center', gap: 4, marginTop: 22, paddingHorizontal: 26 }}>
          <AppText variant="bodyStrong" center>
            {t('common.slowTitle')}
          </AppText>
          <AppText center style={{ fontSize: 14 }}>
            {t('common.slowText')}
          </AppText>
          {onRetry ? (
            <Button
              kind="link"
              label={t('common.retry')}
              onPress={() => {
                setAge('shown');
                setTries(tries + 1);
                onRetry();
              }}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
