import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, type PressableProps, View } from 'react-native';
import { radius, useTheme } from '@/theme';
import { Icon, type IconName } from '../icon';
import { sink } from './press';
import { AppText } from './text';

type Kind = 'primary' | 'danger' | 'secondary' | 'outline' | 'link';

export function Button({
  label,
  kind = 'primary',
  icon,
  iconAfter,
  loading,
  busyLabel,
  disabled,
  children,
  ...rest
}: Omit<PressableProps, 'children'> & {
  label: string;
  kind?: Kind;
  icon?: IconName;
  /** Put the icon after the label (the design's arrow actions). */
  iconAfter?: boolean;
  loading?: boolean;
  /** Said in place of the label while loading ("Recording…"). */
  busyLabel?: string;
  /** Drawn in place of the label text, e.g. an animated one; `label` stays the accessible name. */
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const fg =
    kind === 'primary' || kind === 'danger'
      ? colors.onGreen
      : kind === 'link'
        ? colors.link
        : colors.ink;
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      // Always set: without a label Android keeps reading "busy" after loading ends.
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      hitSlop={kind === 'link' ? 8 : undefined}
      style={({ pressed }) => [
        kind === 'link'
          ? { minHeight: 36, justifyContent: 'center' }
          : {
              height: 58,
              borderRadius: radius.button,
              justifyContent: 'center',
              backgroundColor:
                kind === 'primary'
                  ? pressed
                    ? colors.greenPressed
                    : colors.green
                  : kind === 'danger'
                    ? colors.warn
                    : kind === 'secondary'
                      ? pressed
                        ? colors.pressedBg
                        : colors.paper
                      : 'transparent',
              borderWidth: kind === 'primary' || kind === 'danger' ? 0 : 1,
              borderStyle: kind === 'outline' ? 'dashed' : 'solid',
              borderColor:
                kind === 'outline'
                  ? colors.pressedBorder
                  : pressed
                    ? colors.pressedBorder
                    : colors.secondaryBorder,
            },
        { opacity: off ? 0.55 : pressed && kind === 'link' ? 0.6 : 1 },
        kind !== 'link' && sink(pressed),
      ]}
      {...rest}
    >
      <View
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}
      >
        {loading ? (
          <ActivityIndicator color={fg} />
        ) : (
          icon && !iconAfter && <Icon name={icon} color={fg} size={20} />
        )}
        {children ?? (
          <AppText variant={kind === 'link' ? 'link' : 'button'} style={{ color: fg }}>
            {(loading && busyLabel) || label}
          </AppText>
        )}
        {!loading && icon && iconAfter && <Icon name={icon} color={fg} size={20} />}
      </View>
    </Pressable>
  );
}

/** Round 44px back button used at the left of the top bar. */
export function BackButton({ onPress, label }: { onPress: () => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        ...sink(pressed, 0.93),
      })}
    >
      <Icon name="back" color={colors.ink} />
    </Pressable>
  );
}
