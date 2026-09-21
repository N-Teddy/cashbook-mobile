import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { resolveCategoryIcon } from '@/features/categories/constants/category-presets.constants';
import type { Category } from '@/features/categories/types/categories.types';
import { CategoryType } from '@/types/enums';

interface CategoryDetailSheetProps {
  category: Category | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (category: Category) => void;
  onShare: (category: Category) => void;
  onArchiveToggle: (category: Category) => void;
  onDelete: (category: Category) => void;
  isArchiving?: boolean;
  isDeleting?: boolean;
}

export function CategoryDetailSheet({
  category,
  isOpen,
  onClose,
  onEdit,
  onShare,
  onArchiveToggle,
  onDelete,
  isArchiving,
  isDeleting,
}: CategoryDetailSheetProps) {
  if (!category) return null;

  const isSystemDefault = !category.profileId || category.isSystem;
  const isArchived = Boolean(category.archivedAt);
  const isFixed = category.type === CategoryType.FIXED;

  const accentColor = category.color || (isFixed ? '#2563EB' : Palette.forestGreen);
  const iconName = resolveCategoryIcon(category.icon);

  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              {/* Drag Indicator */}
              <View style={styles.dragHandleWrap}>
                <View style={styles.dragHandle} />
              </View>

              {/* Header Info */}
              <View style={styles.header}>
                <View style={[styles.avatarSquircle, { backgroundColor: `${accentColor}18` }]}>
                  <Ionicons name={iconName} size={30} color={accentColor} />
                </View>

                <Text style={styles.categoryTitle}>{category.name}</Text>

                <View style={styles.badgeRow}>
                  <View
                    style={[
                      styles.typeBadge,
                      isFixed ? styles.typeBadgeFixed : styles.typeBadgeOptional,
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeBadgeText,
                        isFixed ? styles.typeBadgeTextFixed : styles.typeBadgeTextOptional,
                      ]}
                    >
                      {isFixed ? 'Fixed Spending' : 'Optional Spending'}
                    </Text>
                  </View>

                  {isSystemDefault ? (
                    <View style={styles.systemBadge}>
                      <Ionicons name="lock-closed" size={11} color={Palette.textSecondary} />
                      <Text style={styles.systemBadgeText}>Global System Default</Text>
                    </View>
                  ) : (
                    <View style={styles.customBadge}>
                      <Text style={styles.customBadgeText}>Space Custom</Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.divider} />

              {/* Action List */}
              <View style={styles.actionsContainer}>
                {isSystemDefault ? (
                  <View style={styles.systemNoticeCard}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color={Palette.forestGreen}
                    />
                    <Text style={styles.systemNoticeText}>
                      System default categories are global across all spaces. They ensure consistent
                      accounting standards and cannot be edited or deleted.
                    </Text>
                  </View>
                ) : (
                  <>
                    {/* Edit Option */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      onPress={() => onEdit(category)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: '#EFF6FF' }]}>
                        <Ionicons name="pencil-outline" size={18} color="#2563EB" />
                      </View>
                      <View style={styles.actionTextWrap}>
                        <Text style={styles.actionTitle}>Edit Category</Text>
                        <Text style={styles.actionSubtitle}>
                          Change name, icon, color or spend type
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    {/* Share / Replicate to another space */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      onPress={() => onShare(category)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: '#F0FDF4' }]}>
                        <Ionicons name="copy-outline" size={18} color={Palette.forestGreen} />
                      </View>
                      <View style={styles.actionTextWrap}>
                        <Text style={styles.actionTitle}>Replicate to Other Spaces</Text>
                        <Text style={styles.actionSubtitle}>
                          Copy this category to your other profiles
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    {/* Archive / Unarchive */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      onPress={() => onArchiveToggle(category)}
                      activeOpacity={0.7}
                      disabled={isArchiving}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: '#FEF3C7' }]}>
                        {isArchiving ? (
                          <ActivityIndicator size="small" color="#D97706" />
                        ) : (
                          <Ionicons
                            name={isArchived ? 'refresh-outline' : 'archive-outline'}
                            size={18}
                            color="#D97706"
                          />
                        )}
                      </View>
                      <View style={styles.actionTextWrap}>
                        <Text style={styles.actionTitle}>
                          {isArchived ? 'Unarchive Category' : 'Archive Category'}
                        </Text>
                        <Text style={styles.actionSubtitle}>
                          {isArchived
                            ? 'Restore category to active transaction loggers'
                            : 'Hide from pickers while keeping past history intact'}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    {/* Delete Option */}
                    <TouchableOpacity
                      style={[styles.actionRow, styles.actionRowLast]}
                      onPress={() => onDelete(category)}
                      activeOpacity={0.7}
                      disabled={isDeleting}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: '#FEE2E2' }]}>
                        {isDeleting ? (
                          <ActivityIndicator size="small" color={Palette.danger} />
                        ) : (
                          <Ionicons name="trash-outline" size={18} color={Palette.danger} />
                        )}
                      </View>
                      <View style={styles.actionTextWrap}>
                        <Text style={[styles.actionTitle, { color: Palette.danger }]}>
                          Delete Category
                        </Text>
                        <Text style={styles.actionSubtitle}>
                          Permanently remove (only if unused in transactions)
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>
                  </>
                )}
              </View>

              {/* Close Button */}
              <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
                <Text style={styles.closeBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.five + Spacing.two,
    paddingHorizontal: Spacing.four,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 20,
  },
  dragHandleWrap: {
    alignItems: 'center',
    paddingVertical: Spacing.one,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
  },
  header: {
    alignItems: 'center',
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
  },
  avatarSquircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
    marginBottom: Spacing.one,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeFixed: {
    backgroundColor: '#EFF6FF',
  },
  typeBadgeOptional: {
    backgroundColor: '#F0FDF4',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  typeBadgeTextFixed: {
    color: '#2563EB',
  },
  typeBadgeTextOptional: {
    color: Palette.forestGreen,
  },
  systemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  systemBadgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: Palette.textSecondary,
  },
  customBadge: {
    backgroundColor: '#FAF5FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  customBadgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#7C3AED',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
    marginVertical: Spacing.two,
  },
  actionsContainer: {
    paddingVertical: Spacing.one,
  },
  systemNoticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: '#F0FDF4',
    padding: Spacing.three,
    borderRadius: 14,
    marginVertical: Spacing.two,
  },
  systemNoticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#166534',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  actionRowLast: {
    borderBottomWidth: 0,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  actionSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  closeBtn: {
    backgroundColor: Palette.warmCream,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
});
