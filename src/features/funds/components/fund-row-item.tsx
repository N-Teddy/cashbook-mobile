import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import {
  FUND_TYPE_OPTIONS,
  resolveFundColor,
  resolveFundIcon,
} from '@/features/funds/constants/funds-presets.constants';
import type { Fund } from '@/features/funds/types/funds.types';

interface FundRowItemProps {
  fund: Fund;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function FundRowItem({ fund, onPress, onLongPress }: FundRowItemProps) {
  const isArchived = Boolean(fund.archivedAt);
  const iconName = resolveFundIcon(fund.type);
  const accentColor = fund.color || resolveFundColor(fund.type);

  const currentBalance = fund.currentBalance ?? 0;
  const formattedBalance = currentBalance.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const typeConfig = FUND_TYPE_OPTIONS.find((t) => t.type === fund.type);
  const typeLabel = typeConfig?.title ?? fund.type;

  // Target progress calculation if target amount is set
  const hasTarget = Boolean(fund.targetAmount && fund.targetAmount > 0);
  const targetAmount = fund.targetAmount ?? 0;
  const progressPercent = hasTarget
    ? Math.min(100, Math.max(0, Math.round((currentBalance / targetAmount) * 100)))
    : 0;

  return (
    <TouchableOpacity
      style={[styles.container, isArchived && styles.containerArchived]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${fund.name}, ${typeLabel} envelope, Balance: ${formattedBalance} ${fund.currency}`}
    >
      {/* Icon Squircle with soft tint */}
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: `${accentColor}18`,
          },
        ]}
      >
        <Ionicons name={iconName} size={22} color={accentColor} />
      </View>

      {/* Main Info */}
      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <Text style={[styles.nameText, isArchived && styles.textArchived]} numberOfLines={1}>
            {fund.name}
          </Text>

          {fund.isDefault && (
            <View style={styles.defaultBadge}>
              <Ionicons name="star" size={10} color="#92400E" />
              <Text style={styles.defaultBadgeText}>Default</Text>
            </View>
          )}

          {isArchived && (
            <View style={styles.archivedBadge}>
              <Text style={styles.archivedBadgeText}>Archived</Text>
            </View>
          )}
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.typeText, { color: accentColor }]}>{typeLabel}</Text>
        </View>

        {/* Target Goal Progress Track */}
        {hasTarget && (
          <View style={styles.progressSection}>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%`, backgroundColor: accentColor },
                ]}
              />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressPercentText}>{progressPercent}% reached</Text>
              <Text style={styles.targetAmountText}>
                Goal: {targetAmount.toLocaleString()} {fund.currency}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Balance Column */}
      <View style={styles.balanceColumn}>
        <Text style={[styles.balanceAmount, isArchived && styles.textArchived]} numberOfLines={1}>
          {formattedBalance}
        </Text>
        <Text style={styles.balanceCurrency}>{fund.currency}</Text>
      </View>

      {/* Right chevron */}
      <View style={styles.rightAction}>
        <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: 'transparent',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  containerArchived: {
    opacity: 0.55,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
    maxWidth: 160,
  },
  textArchived: {
    color: Palette.textSecondary,
    textDecorationLine: 'line-through',
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
    textTransform: 'uppercase',
  },
  archivedBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  archivedBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressSection: {
    marginTop: 6,
    marginRight: Spacing.two,
  },
  progressBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 4,
    borderRadius: 2,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },
  progressPercentText: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  targetAmountText: {
    fontSize: 10,
    color: Palette.textSecondary,
  },
  balanceColumn: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginRight: Spacing.one,
  },
  balanceAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  balanceCurrency: {
    fontSize: 11,
    fontWeight: '500',
    color: Palette.textSecondary,
    marginTop: 1,
  },
  rightAction: {
    paddingLeft: Spacing.one,
  },
});
