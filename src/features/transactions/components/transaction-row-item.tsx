import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Transaction } from '@/features/transactions/types/transactions.types';
import { TransactionType } from '@/types/enums';

interface TransactionRowItemProps {
  transaction: Transaction;
  onPress: (transaction: Transaction) => void;
}

export function TransactionRowItem({ transaction, onPress }: TransactionRowItemProps) {
  const isIncome = transaction.type === TransactionType.INCOME;
  const isExpense = transaction.type === TransactionType.EXPENSE;
  const isTransfer = transaction.type === TransactionType.TRANSFER;
  const isDebt =
    transaction.type === TransactionType.DEBT ||
    transaction.type === TransactionType.GIFT ||
    transaction.type === TransactionType.WRITE_OFF;

  // Resolve Icon and Color
  let iconName: keyof typeof Ionicons.glyphMap = 'cash-outline';
  let iconColor: string = Palette.forestGreen;
  let iconBgColor: string = Palette.forestGreenLight;

  if (isIncome) {
    iconName = 'arrow-down-circle-outline';
    iconColor = Palette.forestGreen;
    iconBgColor = Palette.forestGreenLight;
  } else if (isExpense) {
    iconName = (transaction.category?.icon as any) || 'arrow-up-circle-outline';
    iconColor = '#DC2626';
    iconBgColor = '#FEE2E2';
  } else if (isTransfer) {
    iconName = 'swap-horizontal-outline';
    iconColor = '#4F46E5';
    iconBgColor = '#EEF2FF';
  } else if (isDebt) {
    iconName = 'people-outline';
    iconColor = Palette.amberDark;
    iconBgColor = Palette.amberLight;
  }

  // Title display
  const title =
    transaction.description ||
    transaction.category?.name ||
    (isTransfer
      ? 'Account Transfer'
      : isDebt
        ? 'Debt Transaction'
        : isIncome
          ? 'Income'
          : 'Expense');

  // Subtitle display: Account info & Person info
  const accountLabel = transaction.account?.name || 'Account';
  const personLabel =
    transaction.people && transaction.people.length > 0
      ? ` • ${transaction.people.map((p) => p.name).join(', ')}`
      : '';
  const timeLabel = new Date(transaction.date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Amount display
  const numAmount = Number(transaction.amount) || 0;
  const formattedAmount = `${isIncome ? '+' : isExpense ? '-' : ''}${numAmount.toLocaleString()} ${transaction.currency}`;

  const amountColor = transaction.isReversed
    ? Palette.textMuted
    : isIncome
      ? '#16A34A'
      : isExpense
        ? '#DC2626'
        : Palette.forestGreenDark;

  return (
    <TouchableOpacity
      style={[styles.container, transaction.isReversed && styles.reversedContainer]}
      onPress={() => onPress(transaction)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${formattedAmount}`}
    >
      {/* Icon Badge */}
      <View style={[styles.iconWrapper, { backgroundColor: iconBgColor }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>

      {/* Main Details */}
      <View style={styles.detailsCol}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, transaction.isReversed && styles.strikethroughText]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {transaction.isReversed && (
            <View style={styles.reversedBadge}>
              <Text style={styles.reversedBadgeText}>REVERSED</Text>
            </View>
          )}
        </View>

        <Text style={styles.subtext} numberOfLines={1}>
          {accountLabel}
          {personLabel} • {timeLabel}
        </Text>
      </View>

      {/* Amount Col */}
      <View style={styles.amountCol}>
        <Text
          style={[
            styles.amount,
            { color: amountColor },
            transaction.isReversed && styles.strikethroughText,
          ]}
          numberOfLines={1}
        >
          {formattedAmount}
        </Text>
        {transaction.category?.name && transaction.description ? (
          <Text style={styles.categorySubtext} numberOfLines={1}>
            {transaction.category.name}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  reversedContainer: {
    opacity: 0.7,
    backgroundColor: '#FAFAF9',
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailsCol: {
    flex: 1,
    marginRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  strikethroughText: {
    textDecorationLine: 'line-through',
    color: Palette.textMuted,
  },
  reversedBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  reversedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  categorySubtext: {
    fontSize: 11,
    color: Palette.textMuted,
    marginTop: 2,
  },
});
