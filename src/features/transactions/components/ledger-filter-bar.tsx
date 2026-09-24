import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Palette } from '@/constants/theme';
import { FILTER_PILLS, type FilterPill } from '@/features/transactions/constants/ledger.constants';

interface LedgerFilterBarProps {
  selectedPill: FilterPill;
  onSelectPill: (pill: FilterPill) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedAccountName?: string | null;
  onClearAccount?: () => void;
}

export function LedgerFilterBar({
  selectedPill,
  onSelectPill,
  searchQuery,
  onSearchChange,
  selectedAccountName,
  onClearAccount,
}: LedgerFilterBarProps) {
  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={Palette.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by note, category, or person..."
          placeholderTextColor={Palette.textMuted}
          value={searchQuery}
          onChangeText={onSearchChange}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => onSearchChange('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={Palette.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Pill Filter ScrollView */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsScroll}
      >
        {FILTER_PILLS.map((pill) => {
          const isActive = selectedPill === pill;
          return (
            <TouchableOpacity
              key={pill}
              style={[styles.pill, isActive && styles.pillActive]}
              onPress={() => onSelectPill(pill)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>{pill}</Text>
            </TouchableOpacity>
          );
        })}

        {/* Selected Account Filter Tag (if filtered by specific account) */}
        {selectedAccountName && onClearAccount && (
          <TouchableOpacity
            style={styles.accountFilterBadge}
            onPress={onClearAccount}
            activeOpacity={0.7}
          >
            <Ionicons name="card-outline" size={13} color={Palette.forestGreenDark} />
            <Text style={styles.accountFilterText} numberOfLines={1}>
              {selectedAccountName}
            </Text>
            <Ionicons name="close" size={13} color={Palette.forestGreenDark} />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreenDark,
    paddingVertical: 0,
  },
  pillsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 16,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  pillActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  pillTextActive: {
    color: Palette.white,
  },
  accountFilterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Palette.amberLight,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  accountFilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    maxWidth: 120,
  },
});
