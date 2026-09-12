import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';

const FILTER_PILLS = ['All', 'Expenses', 'Income', 'Transfers', 'Debts'] as const;
type FilterPill = (typeof FILTER_PILLS)[number];

export default function LedgerScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterPill>('All');

  return (
    <ScreenWrapper
      title="Ledger"
      subtitle="Complete chronological record of all financial movements"
      contentContainerStyle={styles.content}
    >
      <View style={styles.filterRow}>
        {FILTER_PILLS.map((pill) => {
          const isActive = activeFilter === pill;
          return (
            <TouchableOpacity
              key={pill}
              style={[styles.filterPill, isActive && styles.filterPillActive]}
              onPress={() => setActiveFilter(pill)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{pill}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.emptyStateCard}>
        <View style={styles.iconCircle}>
          <Ionicons name="receipt-outline" size={32} color={Palette.forestGreen} />
        </View>
        <Text style={styles.emptyTitle}>Your Ledger is Clean</Text>
        <Text style={styles.emptySubtitle}>
          Every transaction you record—expenses, incomes, transfers, and debts—will appear here as
          an immutable entry.
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: Spacing.two,
    paddingBottom: 90,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  filterPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 20,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  filterPillActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  filterTextActive: {
    color: Palette.white,
  },
  emptyStateCard: {
    backgroundColor: Palette.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.six,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.four,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.one,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
