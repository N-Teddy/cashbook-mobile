import { View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import { Button } from './button';
import { AppText } from './text';

/** "Already registered? Sign in": muted question followed by a link (design footer p). */
export function PromptLink({
  text,
  link,
  onPress,
}: {
  text: string;
  link: string;
  onPress: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 5,
        marginTop: 4,
      }}
    >
      <AppText style={{ fontSize: 15 }}>{text}</AppText>
      <Button kind="link" label={link} onPress={onPress} />
    </View>
  );
}

/** Page dots (design .dots): the current page is a wide pill, which slides over as `position` moves. */
export function Dots({
  count,
  position,
  onPress,
}: {
  count: number;
  /** Pager position in pages: 0.5 = halfway between the first and second. */
  position: SharedValue<number>;
  onPress?: (i: number) => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        height: 9,
      }}
    >
      {[...Array(count).keys()].map((i) => (
        <Dot key={i} index={i} position={position} onPress={onPress} />
      ))}
    </View>
  );
}

function Dot({
  index,
  position,
  onPress,
}: {
  index: number;
  position: SharedValue<number>;
  onPress?: (i: number) => void;
}) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const away = Math.min(1, Math.abs(position.value - index));
    return {
      width: interpolate(away, [0, 1], [26, 8]),
      backgroundColor: interpolateColor(away, [0, 1], [colors.green, colors.dotOff]),
    };
  });
  return (
    <Animated.View
      onTouchEnd={onPress ? () => onPress(index) : undefined}
      style={[{ height: 8, borderRadius: 6 }, style]}
    />
  );
}
