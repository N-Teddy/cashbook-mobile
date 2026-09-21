import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { resolveCategoryIcon } from '@/features/categories/constants/category-presets.constants';
import type { Category } from '@/features/categories/types/categories.types';
import { CategoryType } from '@/types/enums';

interface CategoryRowItemProps {
  category: Category;
  onPress: () => void;
  onLongPress?: () => void;
}

export function CategoryRowItem({ category, onPress, onLongPress }: CategoryRowItemProps) {
  const isSystemDefault = !category.profileId || category.isSystem;
  const isArchived = Boolean(category.archivedAt);
  const isFixed = category.type === CategoryType.FIXED;

  const accentColor = category.color || (isFixed ? '#2563EB' : Palette.forestGreen);
  const iconName = resolveCategoryIcon(category.icon);

  return (
    <TouchableOpacity
      style={[styles.container, isArchived && styles.containerArchived]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${category.name}, ${isFixed ? 'Fixed' : 'Optional'} category`}
    >
      {/* Icon Squircle with soft tint */}
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: `${accentColor}18`, // ~10% opacity tint
          },
        ]}
      >
        <Ionicons name={iconName} size={22} color={accentColor} />
      </View>

      {/* Main Info */}
      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <Text style={[styles.nameText, isArchived && styles.textArchived]} numberOfLines={1}>
            {category.name}
          </Text>

          {isArchived && (
            <View style={styles.archivedBadge}>
              <Text style={styles.archivedBadgeText}>Archived</Text>
            </View>
          )}
        </View>

        <View style={styles.metaRow}>
          {/* Spending Type */}
          <Text style={[styles.typeText, isFixed ? styles.typeTextFixed : styles.typeTextOptional]}>
            {isFixed ? 'Fixed' : 'Optional'}
          </Text>

          <Text style={styles.dotSeparator}>·</Text>

          {/* System Default vs Custom Space */}
          {isSystemDefault ? (
            <View style={styles.systemTag}>
              <Ionicons name="lock-closed-outline" size={11} color={Palette.textSecondary} />
              <Text style={styles.systemTagText}>System Default</Text>
            </View>
          ) : (
            <Text style={styles.customTagText}>Custom Space</Text>
          )}
        </View>
      </View>

      {/* Right Affordance */}
      <View style={styles.rightAction}>
        <Ionicons name="chevron-forward" size={17} color={Palette.textSecondary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'transparent',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  containerArchived: {
    opacity: 0.55,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  textArchived: {
    color: Palette.textSecondary,
    textDecorationLine: 'line-through',
  },
  archivedBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  archivedBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 5,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  typeTextFixed: {
    color: '#2563EB', // Royal Blue
  },
  typeTextOptional: {
    color: Palette.forestGreen, // Emerald / Forest Green
  },
  dotSeparator: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  systemTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  systemTagText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  customTagText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  rightAction: {
    paddingLeft: Spacing.two,
  },
});
