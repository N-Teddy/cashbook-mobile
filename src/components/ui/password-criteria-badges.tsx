import { StyleSheet, Text, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

interface PasswordCriteriaBadgesProps {
  password: string;
}

export function PasswordCriteriaBadges({ password }: PasswordCriteriaBadgesProps) {
  const hasMinLength = password.length >= 8;
  const hasNumber = /[0-9]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);

  return (
    <View style={styles.container}>
      <View style={[styles.badge, hasMinLength && styles.badgeSuccess]}>
        <Text style={[styles.badgeIcon, hasMinLength && styles.badgeIconSuccess]}>
          {hasMinLength ? '✓' : '•'}
        </Text>
        <Text style={[styles.badgeText, hasMinLength && styles.badgeTextSuccess]}>8+ chars</Text>
      </View>

      <View style={[styles.badge, hasNumber && styles.badgeSuccess]}>
        <Text style={[styles.badgeIcon, hasNumber && styles.badgeIconSuccess]}>
          {hasNumber ? '✓' : '•'}
        </Text>
        <Text style={[styles.badgeText, hasNumber && styles.badgeTextSuccess]}>1 number</Text>
      </View>

      <View style={[styles.badge, hasUppercase && styles.badgeSuccess]}>
        <Text style={[styles.badgeIcon, hasUppercase && styles.badgeIconSuccess]}>
          {hasUppercase ? '✓' : '•'}
        </Text>
        <Text style={[styles.badgeText, hasUppercase && styles.badgeTextSuccess]}>1 uppercase</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: -Spacing.one,
    marginBottom: Spacing.three,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  badgeSuccess: {
    backgroundColor: Palette.forestGreenLight,
    borderColor: Palette.success,
  },
  badgeIcon: {
    fontSize: 11,
    color: Palette.textMuted,
    marginRight: 4,
    fontWeight: '700',
  },
  badgeIconSuccess: {
    color: Palette.success,
  },
  badgeText: {
    fontSize: 11,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  badgeTextSuccess: {
    color: Palette.forestGreen,
    fontWeight: '600',
  },
});
