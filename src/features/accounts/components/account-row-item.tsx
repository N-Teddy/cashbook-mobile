import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { PRESETS } from '@/features/accounts/constants/account-presets.constants';
import type { Account } from '@/features/accounts/types/accounts.types';

interface AccountRowItemProps {
  account: Account;
  onPress: () => void;
  onLongPress?: () => void;
}

export function AccountRowItem({ account, onPress, onLongPress }: AccountRowItemProps) {
  const isArchived = Boolean(account.archivedAt);
  const preset = PRESETS.find((p) => p.type === account.type) ?? PRESETS[0];

  const iconName = preset.iconName;
  const accentColor = account.color || preset.color;

  const formattedBalance = (account.currentBalance ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return (
    <TouchableOpacity
      style={[styles.container, isArchived && styles.containerArchived]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${account.name}, ${account.type} account, Balance: ${formattedBalance} ${account.currency}`}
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
            {account.name}
          </Text>

          {account.isDefault && (
            <View style={styles.defaultBadge}>
              <Ionicons name="star" size={10} color="#D97706" />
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
          <Text style={styles.typeText}>{preset.category}</Text>

          {account.institutionName && (
            <>
              <Text style={styles.dotSeparator}>·</Text>
              <Text style={styles.metaSecondary} numberOfLines={1}>
                {account.institutionName}
              </Text>
            </>
          )}

          {account.accountNumber && (
            <>
              <Text style={styles.dotSeparator}>·</Text>
              <Text style={styles.metaSecondary} numberOfLines={1}>
                ••{account.accountNumber.slice(-4)}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Balance Column */}
      <View style={styles.balanceColumn}>
        <Text style={[styles.balanceAmount, isArchived && styles.textArchived]} numberOfLines={1}>
          {formattedBalance}
        </Text>
        <Text style={styles.balanceCurrency}>{account.currency}</Text>
      </View>

      {/* Chevron */}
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
    gap: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  dotSeparator: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  metaSecondary: {
    fontSize: 12,
    color: Palette.textSecondary,
    maxWidth: 90,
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
