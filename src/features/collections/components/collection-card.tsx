import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { useCollectionSummary } from '@/features/collections/hooks/use-collections';
import type { Collection } from '@/features/collections/types/collections.types';

interface CollectionCardProps {
  collection: Collection;
  currency: string;
  onPress: (collection: Collection) => void;
  onToggleFocus: (collection: Collection) => void;
}

export function CollectionCard({
  collection,
  currency,
  onPress,
  onToggleFocus,
}: CollectionCardProps) {
  const { data: summary, isLoading: isSummaryLoading } = useCollectionSummary(collection.id);

  const themeColor = collection.color || Palette.forestGreen;
  const isFocus = Boolean(collection.isFocus || collection.isFocusMode);
  const isArchived = Boolean(collection.archivedAt);

  // Format dates
  const dateLabel = React.useMemo(() => {
    if (!collection.startDate && !collection.endDate) return null;
    const start = collection.startDate
      ? new Date(collection.startDate).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })
      : null;
    const end = collection.endDate
      ? new Date(collection.endDate).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })
      : null;

    if (start && end) return `${start} – ${end}`;
    if (start) return `Starts ${start}`;
    if (end) return `Until ${end}`;
    return null;
  }, [collection.startDate, collection.endDate]);

  const totalSpent = summary?.totalExpense ?? 0;
  const txCount = summary?.transactionCount ?? 0;

  return (
    <TouchableOpacity
      style={[styles.card, isArchived && styles.cardArchived]}
      onPress={() => onPress(collection)}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`Collection ${collection.name}, ${totalSpent.toLocaleString()} ${currency} spent`}
    >
      {/* Accent Color Left Strip */}
      <View style={[styles.colorStrip, { backgroundColor: themeColor }]} />

      <View style={styles.cardContent}>
        {/* Top Header: Title & Badges */}
        <View style={styles.topHeader}>
          <View style={styles.titleArea}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {collection.name}
              </Text>
              {isFocus && (
                <View style={styles.focusBadge}>
                  <Ionicons name="flash" size={11} color={Palette.amberDark} />
                  <Text style={styles.focusBadgeText}>FOCUS</Text>
                </View>
              )}
              {isArchived && (
                <View style={styles.archivedBadge}>
                  <Text style={styles.archivedBadgeText}>ARCHIVED</Text>
                </View>
              )}
            </View>

            {collection.description ? (
              <Text style={styles.description} numberOfLines={2}>
                {collection.description}
              </Text>
            ) : null}
          </View>

          {/* Quick Focus Toggle Button */}
          {!isArchived && (
            <TouchableOpacity
              style={[styles.focusToggleBtn, isFocus && styles.focusToggleBtnActive]}
              onPress={() => onToggleFocus(collection)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={isFocus ? 'Disable Focus Mode' : 'Enable Focus Mode'}
            >
              <Ionicons
                name={isFocus ? 'flash' : 'flash-outline'}
                size={18}
                color={isFocus ? Palette.amberDark : Palette.textMuted}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Date Range Badge (if specified) */}
        {dateLabel ? (
          <View style={styles.datePill}>
            <Ionicons name="calendar-outline" size={12} color={Palette.textSecondary} />
            <Text style={styles.datePillText}>{dateLabel}</Text>
          </View>
        ) : null}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Bottom Financial Metrics */}
        <View style={styles.bottomRow}>
          <View>
            <Text style={styles.metricLabel}>TOTAL SPENT</Text>
            <Text style={styles.metricAmount}>
              {isSummaryLoading ? '...' : `${totalSpent.toLocaleString()} ${currency}`}
            </Text>
          </View>

          <View style={styles.txCountBadge}>
            <Ionicons name="receipt-outline" size={13} color={Palette.textSecondary} />
            <Text style={styles.txCountText}>
              {txCount} {txCount === 1 ? 'entry' : 'entries'}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={Palette.textMuted} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  cardArchived: {
    opacity: 0.7,
    backgroundColor: '#FAFAF9',
  },
  colorStrip: {
    width: 6,
  },
  cardContent: {
    flex: 1,
    padding: 16,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleArea: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  focusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Palette.amberLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  focusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.amberDark,
    letterSpacing: 0.5,
  },
  archivedBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  archivedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textMuted,
  },
  description: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
    marginTop: 4,
  },
  focusToggleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.warmCream,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  focusToggleBtnActive: {
    backgroundColor: Palette.amberLight,
    borderColor: Palette.amber,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.warmCream,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  datePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.warmCream,
    marginVertical: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textMuted,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  metricAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  txCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  txCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
});
