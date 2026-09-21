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
import type { Tag } from '@/features/tags/types/tags.types';

interface TagDetailSheetProps {
  tag: Tag | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (tag: Tag) => void;
  onShare: (tag: Tag) => void;
  onArchiveToggle: (tag: Tag) => void;
  onDelete: (tag: Tag) => void;
  isArchiving?: boolean;
  isDeleting?: boolean;
}

export function TagDetailSheet({
  tag,
  isOpen,
  onClose,
  onEdit,
  onShare,
  onArchiveToggle,
  onDelete,
  isArchiving,
  isDeleting,
}: TagDetailSheetProps) {
  if (!tag) return null;

  const isSystemDefault = !tag.profileId || tag.isSystem;
  const isArchived = Boolean(tag.archivedAt);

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
                <View style={styles.avatarSquircle}>
                  <Text style={styles.hashLarge}>#</Text>
                </View>

                <Text style={styles.tagTitle}>#{tag.name}</Text>

                <View style={styles.badgeRow}>
                  {isSystemDefault ? (
                    <View style={styles.systemBadge}>
                      <Ionicons name="lock-closed" size={11} color={Palette.textSecondary} />
                      <Text style={styles.systemBadgeText}>Global System Default</Text>
                    </View>
                  ) : (
                    <View style={styles.customBadge}>
                      <Text style={styles.customBadgeText}>Space Custom Tag</Text>
                    </View>
                  )}

                  {isArchived && (
                    <View style={styles.archivedBadge}>
                      <Text style={styles.archivedBadgeText}>Archived</Text>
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
                      System default tags are global across all spaces. They ensure unified
                      classification across transactions and cannot be renamed or deleted.
                    </Text>
                  </View>
                ) : (
                  <>
                    {/* Edit Option */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      onPress={() => onEdit(tag)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: '#EFF6FF' }]}>
                        <Ionicons name="pencil-outline" size={18} color="#2563EB" />
                      </View>
                      <View style={styles.actionTextWrap}>
                        <Text style={styles.actionTitle}>Edit Tag Name</Text>
                        <Text style={styles.actionSubtitle}>Change the label of this hashtag</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    {/* Share / Replicate to another space */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      onPress={() => onShare(tag)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.actionIconWrap, { backgroundColor: '#F0FDF4' }]}>
                        <Ionicons name="copy-outline" size={18} color={Palette.forestGreen} />
                      </View>
                      <View style={styles.actionTextWrap}>
                        <Text style={styles.actionTitle}>Replicate to Other Spaces</Text>
                        <Text style={styles.actionSubtitle}>
                          Copy this tag to your other profiles
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    {/* Archive / Unarchive */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      onPress={() => onArchiveToggle(tag)}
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
                          {isArchived ? 'Unarchive Tag' : 'Archive Tag'}
                        </Text>
                        <Text style={styles.actionSubtitle}>
                          {isArchived
                            ? 'Restore tag to active transaction pickers'
                            : 'Hide from pickers while keeping past history intact'}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    {/* Delete Option */}
                    <TouchableOpacity
                      style={[styles.actionRow, styles.actionRowLast]}
                      onPress={() => onDelete(tag)}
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
                          Delete Tag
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
    backgroundColor: Palette.forestGreenLight,
    borderWidth: 1,
    borderColor: 'rgba(19, 66, 61, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  hashLarge: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  tagTitle: {
    fontSize: 22,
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
  archivedBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  archivedBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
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
    backgroundColor: Palette.forestGreenLight,
    padding: Spacing.three,
    borderRadius: 14,
    marginVertical: Spacing.two,
  },
  systemNoticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: Palette.forestGreenDark,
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
