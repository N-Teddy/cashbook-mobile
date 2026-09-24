import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Palette } from '@/constants/theme';
import type { Transaction } from '@/features/transactions/types/transactions.types';
import { TransactionType } from '@/types/enums';

interface CollectionCategoryBreakdownProps {
  transactions: Transaction[];
  currency: string;
}

export function CollectionCategoryBreakdown({
  transactions,
  currency,
}: CollectionCategoryBreakdownProps) {
  const categories = useMemo(() => {
    const map = new Map<string, { name: string; icon?: string; total: number; count: number }>();
    let grandTotal = 0;

    for (const tx of transactions) {
      if (tx.isReversed) continue;
      if (tx.type !== TransactionType.EXPENSE) continue;

      const amt = Number(tx.amount) || 0;
      grandTotal += amt;
      const catName = tx.category?.name || 'General Expense';
      const catIcon = tx.category?.icon;

      const existing = map.get(catName);
      if (existing) {
        existing.total += amt;
        existing.count += 1;
      } else {
        map.set(catName, { name: catName, icon: catIcon, total: amt, count: 1 });
      }
    }

    if (grandTotal === 0) return [];

    return Array.from(map.values())
      .map((item) => ({
        ...item,
        percent: Math.round((item.total / grandTotal) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [transactions]);

  if (categories.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>SPENDING BY CATEGORY</Text>

      <View style={styles.list}>
        {categories.map((cat, idx) => (
          <View key={cat.name} style={styles.categoryRow}>
            <View style={styles.infoRow}>
              <View style={styles.nameWrap}>
                <Ionicons
                  name={(cat.icon as any) || 'pricetag-outline'}
                  size={14}
                  color={Palette.forestGreen}
                />
                <Text style={styles.catName} numberOfLines={1}>
                  {cat.name}
                </Text>
                <Text style={styles.countText}>({cat.count})</Text>
              </View>

              <Text style={styles.catAmount}>
                {cat.total.toLocaleString()} {currency} ({cat.percent}%)
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(100, Math.max(4, cat.percent))}%`,
                    backgroundColor: idx === 0 ? Palette.forestGreen : Palette.amberDark,
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 16,
  },
  title: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  list: {
    gap: 12,
  },
  categoryRow: {
    gap: 6,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  catName: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  countText: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  catAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.warmCream,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
});
