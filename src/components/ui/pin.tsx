import { Pressable, View } from 'react-native';
import { useI18n } from '@/i18n';
import { feel } from '@/lib/haptics';
import { radius, textStyle, useTheme } from '@/theme';
import { Icon } from '../icon';
import { AppText } from './text';

/** Row of PIN dots: filled for typed digits, all warm red when `error`. */
export function PinDots({
  length,
  filled,
  error,
}: {
  length: number;
  filled: number;
  error?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${filled} / ${length}`}
      style={{
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
        marginTop: 32,
        marginBottom: 16,
      }}
    >
      {[...Array(length).keys()].map((i) => {
        const on = error || i < filled;
        const c = error ? colors.warn : colors.ink;
        return (
          <View
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: on ? c : colors.pressedBorder,
              backgroundColor: on ? c : 'transparent',
            }}
          />
        );
      })}
    </View>
  );
}

/** 3x4 number pad. Bottom-left key is biometrics when `onBiometric` is given; bottom-right deletes. */
export function PinPad({
  value,
  length,
  onChange,
  onBiometric,
  compact,
}: {
  value: string;
  length: number;
  onChange: (v: string) => void;
  onBiometric?: () => void;
  /** Lower keys, for a short phone where the full pad would not fit on screen. */
  compact?: boolean;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const key = (label: string, onPress?: () => void, content?: React.ReactNode, a11y?: string) => (
    <Pressable
      key={label}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      onPress={() => {
        feel('tap');
        onPress?.();
      }}
      style={({ pressed }) => ({
        flex: 1,
        height: compact ? 52 : 62,
        borderRadius: radius.key,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? colors.pressedBg : 'transparent',
      })}
    >
      {content ?? (
        <AppText style={[textStyle('heading'), { fontSize: 26, color: colors.ink }]}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
  const type = (d: string) => value.length < length && onChange(value + d);
  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];
  return (
    <View style={{ marginHorizontal: 10, gap: 10 }}>
      {rows.map((r) => (
        <View key={r[0]} style={{ flexDirection: 'row', gap: 20 }}>
          {r.map((d) => key(d, () => type(d)))}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 20 }}>
        {onBiometric
          ? key(
              'bio',
              onBiometric,
              <Icon name="finger" color={colors.ink} size={26} />,
              t('common.useBiometrics'),
            )
          : key('', undefined, <View />)}
        {key('0', () => type('0'))}
        {key(
          'del',
          value ? () => onChange(value.slice(0, -1)) : undefined,
          <Icon name="delete" color={colors.ink} size={26} />,
          t('common.delete'),
        )}
      </View>
    </View>
  );
}
