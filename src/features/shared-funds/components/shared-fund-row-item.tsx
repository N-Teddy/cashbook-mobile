import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { SharedFund } from '@/features/shared-funds/types/shared-funds.types';
import { SharedFundStatus } from '@/types/enums';

interface SharedFundRowItemProps {
  sharedFund: SharedFund;
  currency?: string;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function SharedFundRowItem({
  sharedFund,
  currency: propCurrency,
  onPress,
  onLongPress,
}: SharedFundRowItemProps) {
  const isArchived = Boolean(sharedFund.archivedAt);
  const isOpen = sharedFund.status === SharedFundStatus.OPEN;
  const isClosed = sharedFund.status === SharedFundStatus.CLOSED;
  const isCancelled = sharedFund.status === SharedFundStatus.CANCELLED;

  const displayCurrency = propCurrency || sharedFund.defaultAccount?.currency || 'XAF';
  const accentColor = sharedFund.color || '#0F766E';
  const contributorCount = sharedFund.contributorCount ?? sharedFund.contributions?.length ?? 0;

  const currentBalance = sharedFund.currentBalance ?? 0;
  const formattedBalance = currentBalance.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const hasTarget = Boolean(sharedFund.targetAmount && sharedFund.targetAmount > 0);
  const targetAmount = sharedFund.targetAmount ?? 0;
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
      accessibilityLabel={`${sharedFund.name}, Shared Pool, Collected: ${formattedBalance} ${displayCurrency}`}
    >
      {/* Icon Squircle */}
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: `${accentColor}18`,
          },
        ]}
      >
        <Ionicons name="people" size={22} color={accentColor} />
      </View>

      {/* Main Info */}
      <View style={styles.textContainer}>
        <View style={styles.titleRow}>
          <Text style={[styles.nameText, isArchived && styles.textArchived]} numberOfLines={1}>
            {sharedFund.name}
          </Text>

          {/* Status Badge */}
          <View
            style={[
              styles.statusBadge,
              isOpen && styles.statusBadgeOpen,
              isClosed && styles.statusBadgeClosed,
              isCancelled && styles.statusBadgeCancelled,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isOpen && styles.statusBadgeTextOpen,
                isClosed && styles.statusBadgeTextClosed,
                isCancelled && styles.statusBadgeTextCancelled,
              ]}
            >
              {sharedFund.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.contributorTag}>
            <Ionicons name="person-outline" size={12} color={Palette.textSecondary} />
            <Text style={styles.metaText}>
              {contributorCount} {contributorCount === 1 ? 'contributor' : 'contributors'}
            </Text>
          </View>

          <Text style={styles.dotSeparator}>·</Text>

          <Text style={styles.metaText}>
            {sharedFund.isRefundable ? 'Refundable' : 'Non-refundable'}
          </Text>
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
              <Text style={styles.progressPercentText}>{progressPercent}% collected</Text>
              <Text style={styles.targetAmountText}>
                Target: {targetAmount.toLocaleString()} {displayCurrency}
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
        <Text style={styles.balanceCurrency}>{displayCurrency}</Text>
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
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadgeOpen: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeClosed: {
    backgroundColor: Palette.forestGreenLight,
  },
  statusBadgeCancelled: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadgeTextOpen: {
    color: '#15803D',
  },
  statusBadgeTextClosed: {
    color: Palette.textSecondary,
  },
  statusBadgeTextCancelled: {
    color: '#DC2626',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  contributorTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  dotSeparator: {
    fontSize: 12,
    color: Palette.textSecondary,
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
