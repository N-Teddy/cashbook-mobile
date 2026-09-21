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
import { PRESETS } from '@/features/accounts/constants/account-presets.constants';
import type { Account } from '@/features/accounts/types/accounts.types';

interface AccountDetailSheetProps {
  account: Account | null;
  isOpen: boolean;
  onClose: () => void;
  onSetDefault: (account: Account) => void;
  onArchiveToggle: (account: Account) => void;
  onDelete: (account: Account) => void;
  isSettingDefault?: boolean;
  isArchiving?: boolean;
  isDeleting?: boolean;
}

export function AccountDetailSheet({
  account,
  isOpen,
  onClose,
  onSetDefault,
  onArchiveToggle,
  onDelete,
  isSettingDefault,
  isArchiving,
  isDeleting,
}: AccountDetailSheetProps) {
  if (!account) return null;

  const isArchived = Boolean(account.archivedAt);
  const preset = PRESETS.find((p) => p.type === account.type) ?? PRESETS[0];
  const accentColor = account.color || preset.color;

  const formattedBalance = (account.currentBalance ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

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
                  <Ionicons name={preset.iconName} size={32} color={accentColor} />
                </View>

                <Text style={styles.accountTitle}>{account.name}</Text>

                <View style={styles.badgeRow}>
                  <View style={styles.typeBadge}>
                    <Text style={styles.typeBadgeText}>{preset.category}</Text>
                  </View>

                  {account.isDefault ? (
                    <View style={styles.defaultBadge}>
                      <Ionicons name="star" size={11} color="#92400E" />
                      <Text style={styles.defaultBadgeText}>Default Account</Text>
                    </View>
                  ) : null}

                  {isArchived ? (
                    <View style={styles.archivedBadge}>
                      <Text style={styles.archivedBadgeText}>Archived</Text>
                    </View>
                  ) : null}
                </View>

                {/* Balance Display */}
                <View style={styles.balanceContainer}>
                  <Text style={styles.balanceLabel}>Available Balance</Text>
                  <Text style={styles.balanceValue}>
                    {formattedBalance}{' '}
                    <Text style={styles.balanceCurrency}>{account.currency}</Text>
                  </Text>
                </View>
              </View>

              {/* Metadata details */}
              <View style={styles.detailsCard}>
                {account.institutionName ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Institution</Text>
                    <Text style={styles.detailValue}>{account.institutionName}</Text>
                  </View>
                ) : null}

                {account.accountNumber ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Account Number</Text>
                    <Text style={styles.detailValue}>{account.accountNumber}</Text>
                  </View>
                ) : null}

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Physical Type</Text>
                  <Text style={styles.detailValue}>{preset.subtitle}</Text>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actionsContainer}>
                {!account.isDefault && !isArchived && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => onSetDefault(account)}
                    disabled={isSettingDefault}
                  >
                    {isSettingDefault ? (
                      <ActivityIndicator size="small" color={Palette.forestGreenDark} />
                    ) : (
                      <>
                        <Ionicons name="star-outline" size={20} color={Palette.forestGreenDark} />
                        <Text style={styles.actionButtonText}>Set as Default Account</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => onArchiveToggle(account)}
                  disabled={isArchiving || account.isDefault}
                >
                  {isArchiving ? (
                    <ActivityIndicator size="small" color={Palette.forestGreenDark} />
                  ) : (
                    <>
                      <Ionicons
                        name={isArchived ? 'refresh-outline' : 'archive-outline'}
                        size={20}
                        color={account.isDefault ? Palette.textSecondary : Palette.forestGreenDark}
                      />
                      <Text
                        style={[
                          styles.actionButtonText,
                          account.isDefault && styles.actionButtonDisabledText,
                        ]}
                      >
                        {isArchived ? 'Restore Account' : 'Archive Account'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => onDelete(account)}
                  disabled={isDeleting || account.isDefault}
                >
                  {isDeleting ? (
                    <ActivityIndicator size="small" color="#DC2626" />
                  ) : (
                    <>
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={account.isDefault ? Palette.textSecondary : '#DC2626'}
                      />
                      <Text
                        style={[
                          styles.deleteButtonText,
                          account.isDefault && styles.actionButtonDisabledText,
                        ]}
                      >
                        Delete Account
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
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
    backgroundColor: 'rgba(10, 38, 35, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Palette.warmCream,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: Spacing.six,
    paddingHorizontal: Spacing.four,
    borderTopWidth: 1,
    borderColor: Palette.cardBorder,
  },
  dragHandleWrap: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
  },
  header: {
    alignItems: 'center',
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  avatarSquircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  accountTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  typeBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 3,
  },
  defaultBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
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
  balanceContainer: {
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balanceValue: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    marginTop: 2,
  },
  balanceCurrency: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  detailsCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: Spacing.three,
    marginBottom: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: Spacing.two,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  actionsContainer: {
    gap: Spacing.two,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: Spacing.three,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  actionButtonDisabledText: {
    color: Palette.textSecondary,
  },
  deleteButton: {
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
});
