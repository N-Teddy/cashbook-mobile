import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Tag } from '@/features/tags/types/tags.types';

interface TagRowItemProps {
  tag: Tag;
  onPress: () => void;
  onLongPress?: () => void;
}

export function TagRowItem({ tag, onPress, onLongPress }: TagRowItemProps) {
  const isSystemDefault = !tag.profileId || tag.isSystem;
  const isArchived = Boolean(tag.archivedAt);

  return (
    <TouchableOpacity
      style={[styles.container, isArchived && styles.containerArchived]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`#${tag.name}, ${isSystemDefault ? 'System Default' : 'Custom'} tag`}
    >
      {/* Hashtag Squircle with soft emerald tint */}
      <View style={styles.iconContainer}>
        <Text style={styles.hashSymbol}>#</Text>
      </View>

      {/* Main Info */}
      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <Text style={[styles.nameText, isArchived && styles.textArchived]} numberOfLines={1}>
            #{tag.name}
          </Text>

          {isArchived && (
            <View style={styles.archivedBadge}>
              <Text style={styles.archivedBadgeText}>Archived</Text>
            </View>
          )}
        </View>

        <View style={styles.metaRow}>
          {isSystemDefault ? (
            <View style={styles.systemTag}>
              <Ionicons name="lock-closed-outline" size={11} color={Palette.textSecondary} />
              <Text style={styles.systemTagText}>System Default</Text>
            </View>
          ) : (
            <Text style={styles.customTagText}>Custom Space Tag</Text>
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
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(19, 66, 61, 0.08)',
  },
  hashSymbol: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.forestGreen,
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
