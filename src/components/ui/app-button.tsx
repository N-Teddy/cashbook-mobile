import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  type TextStyle,
  TouchableOpacity,
  View,
  type ViewStyle,
} from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = true,
  style,
  textStyle,
  accessibilityLabel,
}: AppButtonProps) {
  const isInteractive = !disabled && !loading;

  const getContainerStyle = (): ViewStyle[] => {
    const list: ViewStyle[] = [styles.baseButton];

    if (fullWidth) list.push(styles.fullWidth);

    switch (size) {
      case 'sm':
        list.push(styles.sizeSm);
        break;
      case 'md':
        list.push(styles.sizeMd);
        break;
      default:
        list.push(styles.sizeLg);
        break;
    }

    switch (variant) {
      case 'secondary':
        list.push(styles.secondaryButton);
        break;
      case 'accent':
        list.push(styles.accentButton);
        break;
      case 'ghost':
        list.push(styles.ghostButton);
        break;
      default:
        list.push(styles.primaryButton);
        break;
    }

    if (disabled) {
      list.push(styles.disabledButton);
    }

    if (style) {
      list.push(style);
    }

    return list;
  };

  const getTextStyle = (): TextStyle[] => {
    const list: TextStyle[] = [styles.baseText];

    switch (size) {
      case 'sm':
        list.push(styles.textSm);
        break;
      case 'md':
        list.push(styles.textMd);
        break;
      default:
        list.push(styles.textLg);
        break;
    }

    switch (variant) {
      case 'secondary':
        list.push(styles.secondaryText);
        break;
      case 'accent':
        list.push(styles.accentText);
        break;
      case 'ghost':
        list.push(styles.ghostText);
        break;
      default:
        list.push(styles.primaryText);
        break;
    }

    if (disabled) {
      if (variant === 'primary') {
        list.push(styles.disabledPrimaryText);
      } else if (variant === 'accent') {
        list.push(styles.disabledAccentText);
      } else {
        list.push(styles.disabledSecondaryText);
      }
    }

    if (textStyle) {
      list.push(textStyle);
    }

    return list;
  };

  const spinnerColor = variant === 'primary' ? Palette.white : Palette.forestGreen;

  return (
    <TouchableOpacity
      style={getContainerStyle()}
      onPress={onPress}
      disabled={!isInteractive}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' ? <View style={styles.iconLeft}>{icon}</View> : null}
          <Text style={getTextStyle()}>{title}</Text>
          {icon && iconPosition === 'right' ? <View style={styles.iconRight}>{icon}</View> : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  baseButton: {
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: Spacing.two,
  },
  iconRight: {
    marginLeft: Spacing.two,
  },
  sizeSm: {
    height: 38,
    paddingHorizontal: Spacing.three,
  },
  sizeMd: {
    height: 46,
    paddingHorizontal: Spacing.four,
  },
  sizeLg: {
    height: 54,
    paddingHorizontal: Spacing.five,
  },
  primaryButton: {
    backgroundColor: Palette.forestGreen,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButton: {
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.forestGreen,
  },
  accentButton: {
    backgroundColor: Palette.amber,
    shadowColor: Palette.amberDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  ghostButton: {
    backgroundColor: 'transparent',
  },
  disabledButton: {
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
  baseText: {
    fontWeight: '700',
    textAlign: 'center',
  },
  textSm: {
    fontSize: 13,
  },
  textMd: {
    fontSize: 15,
  },
  textLg: {
    fontSize: 16,
    letterSpacing: 0.2,
  },
  primaryText: {
    color: Palette.white,
  },
  secondaryText: {
    color: Palette.forestGreen,
  },
  accentText: {
    color: Palette.forestGreenDark,
  },
  ghostText: {
    color: Palette.forestGreen,
  },
  disabledPrimaryText: {
    color: Palette.white,
    opacity: 0.9,
  },
  disabledAccentText: {
    color: Palette.forestGreenDark,
    opacity: 0.8,
  },
  disabledSecondaryText: {
    color: Palette.textSecondary,
  },
  disabledText: {
    color: Palette.textMuted,
  },
});
