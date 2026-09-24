import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Collection } from '@/features/collections/types/collections.types';

interface FocusBannerProps {
  collection: Collection;
  onDeactivate: (collectionId: string) => void;
  onPressBanner?: () => void;
}

export function FocusBanner({ collection, onDeactivate, onPressBanner }: FocusBannerProps) {
  return (
    <TouchableOpacity
      style={styles.banner}
      onPress={onPressBanner}
      activeOpacity={onPressBanner ? 0.85 : 1}
      accessibilityRole="button"
      accessibilityLabel={`Focus Mode active for ${collection.name}`}
    >
      <View style={styles.iconCircle}>
        <Ionicons name="flash" size={16} color={Palette.amberDark} />
      </View>

      <View style={styles.textWrap}>
        <View style={styles.badgeRow}>
          <Text style={styles.badgeLabel}>FOCUS MODE ACTIVE</Text>
        </View>
        <Text style={styles.collectionName} numberOfLines={1}>
          {collection.name}
        </Text>
        <Text style={styles.hintText}>New transactions automatically tagged to this event</Text>
      </View>

      <TouchableOpacity
        style={styles.clearBtn}
        onPress={() => onDeactivate(collection.id)}
        hitSlop={8}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Deactivate Focus Mode"
      >
        <Text style={styles.clearBtnText}>Clear</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF9F3',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Palette.amber,
    marginBottom: 16,
    shadowColor: Palette.amberDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.amberLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  textWrap: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  badgeLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.amberDark,
    letterSpacing: 0.8,
  },
  collectionName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  hintText: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
});
