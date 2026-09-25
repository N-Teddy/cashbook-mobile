import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { usePlaceSummary } from '@/features/places/hooks/use-places';
import type { Place } from '@/features/places/types/places.types';
import { PlaceType } from '@/types/enums';

interface PlaceCardProps {
  place: Place;
  currency: string;
  onPress: (place: Place) => void;
  onActionPress?: (place: Place) => void;
}

export function getPlaceTypeIcon(type?: PlaceType | null): keyof typeof Ionicons.glyphMap {
  switch (type) {
    case PlaceType.HOME:
      return 'home';
    case PlaceType.WORK:
      return 'briefcase';
    case PlaceType.TRAVEL:
      return 'airplane';
    case PlaceType.CUSTOM:
    default:
      return 'location';
  }
}

export function getPlaceTypeLabel(type?: PlaceType | null): string {
  switch (type) {
    case PlaceType.HOME:
      return 'Home';
    case PlaceType.WORK:
      return 'Work & Office';
    case PlaceType.TRAVEL:
      return 'Travel';
    case PlaceType.CUSTOM:
    default:
      return 'Custom Place';
  }
}

export function PlaceCard({ place, currency, onPress, onActionPress }: PlaceCardProps) {
  const { data: summary, isLoading: isSummaryLoading } = usePlaceSummary(place.id);

  const themeColor = place.color || Palette.forestGreen;
  const isArchived = Boolean(place.archivedAt);
  const typeIcon = getPlaceTypeIcon(place.type);
  const typeLabel = getPlaceTypeLabel(place.type);

  const totalSpent = summary?.totalExpense ?? 0;
  const txCount = summary?.transactionCount ?? 0;

  return (
    <TouchableOpacity
      style={[styles.card, isArchived && styles.cardArchived]}
      onPress={() => onPress(place)}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`Place ${place.name}, ${typeLabel}, ${totalSpent.toLocaleString()} ${currency} spent`}
    >
      {/* Accent Color Left Strip */}
      <View style={[styles.colorStrip, { backgroundColor: themeColor }]} />

      <View style={styles.cardContent}>
        {/* Top Header: Icon, Title & Badges */}
        <View style={styles.topHeader}>
          <View style={[styles.iconBox, { backgroundColor: themeColor + '18' }]}>
            <Ionicons name={typeIcon} size={20} color={themeColor} />
          </View>

          <View style={styles.titleArea}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {place.name}
              </Text>
              {isArchived && (
                <View style={styles.archivedBadge}>
                  <Text style={styles.archivedBadgeText}>ARCHIVED</Text>
                </View>
              )}
            </View>

            <View style={styles.typeRow}>
              <Text style={[styles.typeText, { color: themeColor }]}>{typeLabel}</Text>
            </View>
          </View>

          {onActionPress && (
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => onActionPress(place)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="ellipsis-vertical" size={18} color={Palette.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {place.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {place.description}
          </Text>
        ) : null}

        {/* Footer Metrics */}
        <View style={styles.footer}>
          <View style={styles.spendInfo}>
            <Text style={styles.spendLabel}>TOTAL SPENT</Text>
            <Text style={styles.spendValue}>
              {isSummaryLoading ? '...' : `${totalSpent.toLocaleString()} ${currency}`}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.countBadge}>
              <Ionicons name="receipt-outline" size={13} color={Palette.forestGreen} />
              <Text style={styles.countText}>
                {txCount} {txCount === 1 ? 'entry' : 'entries'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.textMuted} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0EAE1',
  },
  cardArchived: {
    opacity: 0.65,
    backgroundColor: '#FAF7F2',
  },
  colorStrip: {
    width: 6,
    height: '100%',
  },
  cardContent: {
    flex: 1,
    padding: 16,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  titleArea: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  archivedBadge: {
    backgroundColor: '#EAE6E1',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  archivedBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#7A7570',
    letterSpacing: 0.5,
  },
  moreButton: {
    padding: 6,
    marginRight: -4,
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F5F0EB',
    marginTop: 4,
  },
  spendInfo: {
    flexDirection: 'column',
  },
  spendLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8A8580',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  spendValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0F7F3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
});
