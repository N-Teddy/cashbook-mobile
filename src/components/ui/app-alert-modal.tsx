import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  type ImageSourcePropType,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { Palette, Spacing } from '@/constants/theme';

export type AlertType = 'info' | 'warning' | 'error' | 'success' | 'security';

export interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

export interface AlertOptions {
  title: string;
  message?: string;
  type?: AlertType;
  image?: ImageSourcePropType;
  buttons?: AlertButton[];
  dismissable?: boolean;
}

export interface AppAlertModalProps extends AlertOptions {
  visible: boolean;
  onClose: () => void;
}

const DEFAULT_IMAGES: Partial<Record<AlertType, ImageSourcePropType>> = {
  warning: require('@/assets/images/alert_caution_badge.jpg'),
  error: require('@/assets/images/alert_error_badge.jpg'),
  security: require('@/assets/images/security_pin_shield.jpg'),
};

export function AppAlertModal({
  visible,
  title,
  message,
  type = 'info',
  image,
  buttons = [{ text: 'OK', style: 'default' }],
  dismissable = true,
  onClose,
}: AppAlertModalProps) {
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          speed: 18,
          bounciness: 4,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.92);
      opacityAnim.setValue(0);
    }
  }, [visible, scaleAnim, opacityAnim]);

  if (!visible) return null;

  const resolvedImage = image || DEFAULT_IMAGES[type];

  const handleButtonPress = (btn?: AlertButton) => {
    onClose();
    if (btn?.onPress) {
      setTimeout(() => {
        btn.onPress?.();
      }, 100);
    }
  };

  const isTwoButtons = buttons.length === 2;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (dismissable) onClose();
      }}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          if (dismissable) onClose();
        }}
      >
        <Pressable style={styles.modalTouchInterceptor} onPress={(e) => e.stopPropagation()}>
          <Animated.View
            style={[
              styles.cardContainer,
              {
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            {/* Visual Icon / Illustration Header */}
            <View style={styles.illustrationWrapper}>
              {resolvedImage ? (
                <Image
                  source={resolvedImage}
                  style={styles.illustrationImage}
                  resizeMode="contain"
                />
              ) : type === 'success' ? (
                <View style={[styles.iconBadge, styles.successBadge]}>
                  <Ionicons name="checkmark-circle" size={38} color={Palette.forestGreen} />
                </View>
              ) : (
                <View style={[styles.iconBadge, styles.infoBadge]}>
                  <Ionicons name="information-circle" size={38} color="#1565C0" />
                </View>
              )}
            </View>

            {/* Title & Message */}
            <Text style={styles.title}>{title}</Text>
            {message ? <Text style={styles.message}>{message}</Text> : null}

            {/* Action Buttons */}
            <View style={[styles.buttonsContainer, isTwoButtons && styles.twoButtonsRow]}>
              {buttons.map((button, index) => {
                const isCancel = button.style === 'cancel';
                const isDestructive = button.style === 'destructive';

                let variant: 'primary' | 'secondary' | 'accent' | 'ghost' = 'primary';
                if (isCancel) variant = 'secondary';

                const btnStyle = StyleSheet.flatten([
                  styles.actionButton,
                  isTwoButtons ? styles.twoButtonFlex : undefined,
                  isDestructive ? styles.destructiveButton : undefined,
                ]);

                return (
                  <AppButton
                    // biome-ignore lint/suspicious/noArrayIndexKey: Alert buttons have static array index order
                    key={`alert-btn-${index}`}
                    title={button.text}
                    onPress={() => handleButtonPress(button)}
                    variant={variant}
                    size="md"
                    style={btnStyle}
                  />
                );
              })}
            </View>
          </Animated.View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const { width } = Dimensions.get('window');
const maxModalWidth = Math.min(width - 48, 380);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 38, 35, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.three,
  },
  modalTouchInterceptor: {
    width: '100%',
    alignItems: 'center',
  },
  cardContainer: {
    width: '100%',
    maxWidth: maxModalWidth,
    backgroundColor: Palette.white,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    alignItems: 'center',
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  illustrationWrapper: {
    width: 84,
    height: 84,
    borderRadius: 22,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  illustrationImage: {
    width: 76,
    height: 76,
    borderRadius: 18,
  },
  iconBadge: {
    width: 76,
    height: 76,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successBadge: {
    backgroundColor: Palette.forestGreenLight,
  },
  infoBadge: {
    backgroundColor: '#E3F2FD',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
    textAlign: 'center',
    marginBottom: 6,
  },
  message: {
    fontSize: 14,
    color: Palette.textSecondary,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: Spacing.three,
  },
  buttonsContainer: {
    width: '100%',
    marginTop: Spacing.one,
    gap: Spacing.one + 2,
  },
  twoButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  twoButtonFlex: {
    flex: 1,
  },
  actionButton: {
    minHeight: 46,
  },
  destructiveButton: {
    backgroundColor: Palette.danger,
    borderColor: Palette.danger,
  },
});
