import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

interface SelectionCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: ReactNode;
  selected?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

export function SelectionCard({
  title,
  subtitle,
  badge,
  icon,
  selected = false,
  onPress,
  style,
}: SelectionCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected, style]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        <View style={styles.iconContainer}>{icon}</View>

        <View style={[styles.radioDot, selected && styles.radioDotSelected]}>
          {selected ? <Text style={styles.checkmarkText}>✓</Text> : null}
        </View>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, selected && styles.titleSelected]} numberOfLines={1}>
          {title}
        </Text>

        {subtitle ? (
          <Text style={[styles.subtitle, selected && styles.subtitleSelected]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}

        {badge ? (
          <View style={[styles.badge, selected && styles.badgeSelected]}>
            <Text style={[styles.badgeText, selected && styles.badgeTextSelected]}>{badge}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
    justifyContent: 'space-between',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  cardSelected: {
    borderColor: Palette.amberDark,
    backgroundColor: Palette.amberLight,
    shadowOpacity: 0.1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Palette.warmCream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.white,
  },
  radioDotSelected: {
    borderColor: Palette.amberDark,
    backgroundColor: Palette.amber,
  },
  checkmarkText: {
    fontSize: 12,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  content: {
    marginTop: Spacing.half,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  titleSelected: {
    color: Palette.forestGreenDark,
  },
  subtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  subtitleSelected: {
    color: Palette.forestGreen,
  },
  badge: {
    marginTop: Spacing.one,
    alignSelf: 'flex-start',
    backgroundColor: Palette.warmCream,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeSelected: {
    backgroundColor: Palette.white,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
  badgeTextSelected: {
    color: Palette.forestGreen,
  },
});
