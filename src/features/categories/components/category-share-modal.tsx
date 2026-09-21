import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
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
import type { Category } from '@/features/categories/types/categories.types';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useAuth } from '@/providers/auth-provider';

interface CategoryShareModalProps {
  category: Category | null;
  isOpen: boolean;
  onClose: () => void;
  onShare: (targetProfileIds: string[]) => Promise<void>;
  isSharing?: boolean;
}

export function CategoryShareModal({
  category,
  isOpen,
  onClose,
  onShare,
  isSharing = false,
}: CategoryShareModalProps) {
  const { activeProfileId } = useAuth();
  const { data: profiles = [] } = useProfiles();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!category) return null;

  // Other profiles belonging to the user
  const otherProfiles = profiles.filter((p) => p.id !== activeProfileId);

  const toggleSelect = (profileId: string) => {
    setSelectedIds((prev) =>
      prev.includes(profileId) ? prev.filter((id) => id !== profileId) : [...prev, profileId],
    );
    if (errorMsg) setErrorMsg(null);
  };

  const handleConfirm = async () => {
    if (selectedIds.length === 0) {
      setErrorMsg('Please select at least one space to replicate to.');
      return;
    }

    try {
      await onShare(selectedIds);
      setSelectedIds([]);
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Failed to replicate category';
      setErrorMsg(msg);
    }
  };

  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              <View style={styles.dragHandleWrap}>
                <View style={styles.dragHandle} />
              </View>

              <View style={styles.header}>
                <Text style={styles.title}>Replicate to Other Spaces</Text>
                <Text style={styles.subtitle}>
                  Clone <Text style={{ fontWeight: '700' }}>{category.name}</Text> into your other
                  financial profiles.
                </Text>
              </View>

              {errorMsg && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle-outline" size={16} color={Palette.danger} />
                  <Text style={styles.errorText}>{errorMsg}</Text>
                </View>
              )}

              {otherProfiles.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons name="layers-outline" size={32} color={Palette.textSecondary} />
                  <Text style={styles.emptyTitle}>No Other Spaces Found</Text>
                  <Text style={styles.emptySub}>
                    Create additional profiles first from the Drawer to replicate categories across
                    them.
                  </Text>
                </View>
              ) : (
                <View style={styles.listContainer}>
                  {otherProfiles.map((p) => {
                    const isChecked = selectedIds.includes(p.id);
                    return (
                      <TouchableOpacity
                        key={p.id}
                        style={[styles.profileRow, isChecked && styles.profileRowSelected]}
                        onPress={() => toggleSelect(p.id)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.profileAvatar}>
                          <Text style={styles.profileAvatarText}>
                            {p.name.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <View style={styles.profileTextWrap}>
                          <Text style={styles.profileName}>{p.name}</Text>
                          <Text style={styles.profileCurrency}>
                            {p.currency?.toUpperCase() || 'XAF'}
                          </Text>
                        </View>
                        <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                          {isChecked && (
                            <Ionicons name="checkmark" size={14} color={Palette.white} />
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {otherProfiles.length > 0 && (
                <TouchableOpacity
                  style={[
                    styles.confirmBtn,
                    (isSharing || selectedIds.length === 0) && { opacity: 0.6 },
                  ]}
                  onPress={handleConfirm}
                  disabled={isSharing || selectedIds.length === 0}
                  activeOpacity={0.85}
                >
                  {isSharing ? (
                    <ActivityIndicator size="small" color={Palette.white} />
                  ) : (
                    <Text style={styles.confirmBtnText}>
                      Replicate Category ({selectedIds.length})
                    </Text>
                  )}
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.8}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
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
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: 3,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 10,
    marginBottom: Spacing.two,
  },
  errorText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '500',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.three,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    marginTop: Spacing.two,
  },
  emptySub: {
    fontSize: 12,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  listContainer: {
    marginVertical: Spacing.two,
    gap: Spacing.one,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.two + 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
  },
  profileRowSelected: {
    borderColor: Palette.forestGreen,
    backgroundColor: '#F0FDF4',
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.warmCream,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  profileAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  profileTextWrap: {
    flex: 1,
  },
  profileName: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  profileCurrency: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreen,
  },
  confirmBtn: {
    backgroundColor: Palette.forestGreen,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  confirmBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.white,
  },
  cancelBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  cancelBtnText: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
});
