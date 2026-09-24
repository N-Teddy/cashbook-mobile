import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import type { Transaction } from '@/features/transactions/types/transactions.types';
import { TransactionType } from '@/types/enums';

interface TransactionDetailSheetProps {
  visible: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onOpenReversal: (transaction: Transaction) => void;
}

export function TransactionDetailSheet({
  visible,
  transaction,
  onClose,
  onOpenReversal,
}: TransactionDetailSheetProps) {
  const insets = useSafeAreaInsets();

  if (!transaction) return null;

  const isIncome = transaction.type === TransactionType.INCOME;
  const isExpense = transaction.type === TransactionType.EXPENSE;
  const isTransfer = transaction.type === TransactionType.TRANSFER;

  const formattedDate = new Date(transaction.date).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = new Date(transaction.date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const numAmount = Number(transaction.amount) || 0;
  const amountSign = isIncome ? '+' : isExpense ? '-' : '';
  const amountColor = transaction.isReversed
    ? Palette.textMuted
    : isIncome
      ? '#16A34A'
      : isExpense
        ? '#DC2626'
        : Palette.forestGreenDark;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
              {/* Drag Handle */}
              <View style={styles.dragHandle} />

              {/* Header */}
              <View style={styles.header}>
                <View style={styles.badgeRow}>
                  <View
                    style={[
                      styles.typeBadge,
                      isIncome && styles.typeBadgeIncome,
                      isExpense && styles.typeBadgeExpense,
                      isTransfer && styles.typeBadgeTransfer,
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeBadgeText,
                        isIncome && styles.typeBadgeTextIncome,
                        isExpense && styles.typeBadgeTextExpense,
                        isTransfer && styles.typeBadgeTextTransfer,
                      ]}
                    >
                      {transaction.type.toUpperCase()}
                    </Text>
                  </View>

                  {transaction.isReversed && (
                    <View style={styles.reversedBadge}>
                      <Text style={styles.reversedBadgeText}>REVERSED</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={onClose}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <Ionicons name="close" size={20} color={Palette.forestGreenDark} />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
              >
                {/* Hero Amount */}
                <View style={styles.heroAmountCard}>
                  <Text style={styles.amountLabel}>TRANSACTION AMOUNT</Text>
                  <Text
                    style={[
                      styles.heroAmount,
                      { color: amountColor },
                      transaction.isReversed && styles.strikethrough,
                    ]}
                  >
                    {amountSign}
                    {numAmount.toLocaleString()}{' '}
                    <Text style={styles.heroCurrency}>{transaction.currency}</Text>
                  </Text>
                  <Text style={styles.heroTimestamp}>
                    {formattedDate} at {formattedTime}
                  </Text>
                </View>

                {/* Reversal Notice if reversed */}
                {transaction.isReversed && (
                  <View style={styles.reversalNoticeBox}>
                    <Ionicons name="information-circle" size={18} color="#DC2626" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reversalNoticeTitle}>Transaction Reversed</Text>
                      <Text style={styles.reversalNoticeReason}>
                        Reason: {transaction.reversalReason || 'No reason provided'}
                      </Text>
                    </View>
                  </View>
                )}

                {/* Details Section */}
                <View style={styles.sectionCard}>
                  {/* Account */}
                  <View style={styles.detailRow}>
                    <Text style={styles.detailKey}>Account</Text>
                    <View style={styles.detailValueContainer}>
                      <Ionicons name="card-outline" size={15} color={Palette.forestGreen} />
                      <Text style={styles.detailValue}>
                        {transaction.account?.name || 'Primary Account'}
                      </Text>
                    </View>
                  </View>

                  {/* Category */}
                  {transaction.category && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailKey}>Category</Text>
                      <View style={styles.detailValueContainer}>
                        <Ionicons
                          name={(transaction.category.icon as any) || 'pricetag-outline'}
                          size={15}
                          color={Palette.forestGreen}
                        />
                        <Text style={styles.detailValue}>{transaction.category.name}</Text>
                      </View>
                    </View>
                  )}

                  {/* Description */}
                  {transaction.description && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailKey}>Note / Memo</Text>
                      <Text style={[styles.detailValue, { flex: 1, textAlign: 'right' }]}>
                        {transaction.description}
                      </Text>
                    </View>
                  )}

                  {/* Associated People */}
                  {transaction.people && transaction.people.length > 0 && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailKey}>Person</Text>
                      <View style={styles.detailValueContainer}>
                        <Ionicons name="person-outline" size={15} color={Palette.forestGreen} />
                        <Text style={styles.detailValue}>
                          {transaction.people.map((p) => p.name).join(', ')}
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* Associated Fund */}
                  {transaction.fund && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailKey}>Fund Pocket</Text>
                      <View style={styles.detailValueContainer}>
                        <Ionicons
                          name="file-tray-full-outline"
                          size={15}
                          color={Palette.forestGreen}
                        />
                        <Text style={styles.detailValue}>{transaction.fund.name}</Text>
                      </View>
                    </View>
                  )}

                  {/* Collection */}
                  {transaction.collection && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailKey}>Collection</Text>
                      <View style={styles.detailValueContainer}>
                        <Ionicons name="folder-outline" size={15} color={Palette.forestGreen} />
                        <Text style={styles.detailValue}>{transaction.collection.name}</Text>
                      </View>
                    </View>
                  )}

                  {/* Tags */}
                  {transaction.tags && transaction.tags.length > 0 && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailKey}>Tags</Text>
                      <View style={styles.tagsContainer}>
                        {transaction.tags.map((t) => (
                          <View key={t.id} style={styles.tagBadge}>
                            <Text style={styles.tagText}>#{t.name}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* ID */}
                  <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                    <Text style={styles.detailKey}>Ref ID</Text>
                    <Text style={styles.idText}>#{transaction.id.slice(0, 13)}</Text>
                  </View>
                </View>
              </ScrollView>

              {/* Bottom Action */}
              {!transaction.isReversed && (
                <View style={styles.footerActions}>
                  <TouchableOpacity
                    style={styles.reversalBtn}
                    onPress={() => {
                      onClose();
                      onOpenReversal(transaction);
                    }}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel="Reverse Transaction"
                  >
                    <Ionicons name="return-up-back-outline" size={18} color="#DC2626" />
                    <Text style={styles.reversalBtnText}>Reverse Transaction</Text>
                  </TouchableOpacity>
                </View>
              )}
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
  sheet: {
    backgroundColor: Palette.warmCream,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Palette.forestGreenLight,
  },
  typeBadgeIncome: {
    backgroundColor: '#DCFCE7',
  },
  typeBadgeExpense: {
    backgroundColor: '#FEE2E2',
  },
  typeBadgeTransfer: {
    backgroundColor: '#EEF2FF',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: 0.5,
  },
  typeBadgeTextIncome: {
    color: '#16A34A',
  },
  typeBadgeTextExpense: {
    color: '#DC2626',
  },
  typeBadgeTextTransfer: {
    color: '#4F46E5',
  },
  reversedBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  reversedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
    letterSpacing: 0.5,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  scroll: {
    paddingBottom: 20,
  },
  heroAmountCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 14,
  },
  amountLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  heroCurrency: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  heroTimestamp: {
    fontSize: 12,
    color: Palette.textMuted,
    marginTop: 6,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  reversalNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  reversalNoticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  reversalNoticeReason: {
    fontSize: 12,
    color: '#991B1B',
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Palette.warmCream,
    gap: 12,
  },
  detailKey: {
    fontSize: 13,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  detailValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagBadge: {
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  idText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: Palette.textMuted,
  },
  footerActions: {
    marginTop: 10,
  },
  reversalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  reversalBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
});
