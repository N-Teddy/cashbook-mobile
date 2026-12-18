import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { type Palette, radius, useTheme } from '@/theme';
import { Icon, type IconName } from '../icon';
import { AppText } from './text';

type Shade = 'tile' | 'tileWarm' | 'tilePlain' | 'tileBlue';

/** 50px rounded square with an icon (design .tile; warm/plain/blue variants). round=true for avatars/badges. */
export function Tile({
  icon,
  shade = 'tile',
  size = 50,
  round,
}: {
  icon: IconName;
  shade?: Shade;
  size?: number;
  round?: boolean;
}) {
  const { colors } = useTheme();
  const c = colors[shade] as Palette['tile'];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: round ? size / 2 : radius.tile,
        backgroundColor: c.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} color={c.fg} size={size * 0.5} />
    </View>
  );
}

/** Card row: leading tile or art, title + subtitle, trailing content or a chevron when pressable. */
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled || !onPress}
      style={({ pressed }) => ({
        marginTop: 14,
        minHeight: 85,
        padding: 17,
        gap: 14,
        borderRadius: radius.row,
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        flexDirection: 'row',
        alignItems: 'center',
        opacity: disabled ? 0.55 : 1,
      })}
    >
      {leading}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle && (
          <AppText variant="small" style={{ marginTop: 3, fontSize: 14 }}>
            {subtitle}
          </AppText>
        )}
      </View>
      {trailing ?? (onPress && <Icon name="next" color={colors.muted} size={20} />)}
    </Pressable>
  );
}
