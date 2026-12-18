import { View } from 'react-native';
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

/** Page dots (design .dots): the current page is a wide pill. */
export function Dots({
  count,
  current,
  onPress,
}: {
  count: number;
  current: number;
  onPress?: (i: number) => void;
}) {
  const { colors } = useTheme();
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
        <View
          key={i}
          onTouchEnd={onPress ? () => onPress(i) : undefined}
          style={{
            width: i === current ? 26 : 8,
            height: 8,
            borderRadius: 6,
            backgroundColor: i === current ? colors.green : colors.dotOff,
          }}
        />
      ))}
    </View>
  );
}
