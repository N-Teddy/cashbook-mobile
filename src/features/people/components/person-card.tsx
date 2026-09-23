import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { usePersonDebtSummary } from '@/features/people/hooks/use-people';
import type { Person } from '@/features/people/types/people.types';

interface PersonCardProps {
  person: Person;
}

export function PersonCard({ person }: PersonCardProps) {
  const router = useRouter();
  const { data: debtSummary, isLoading } = usePersonDebtSummary(person.id);

  const netBalance = debtSummary?.netBalance ?? 0;
  const isArchived = Boolean(person.archivedAt);

  const initials = (person.name || 'Contact')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handlePress = () => {
    router.push(`/people/${person.id}`);
  };

  return (
    <TouchableOpacity
      style={[styles.card, isArchived && styles.cardArchived]}
      onPress={handlePress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${person.name}`}
    >
      <View style={styles.avatarSquircle}>
        <Text style={styles.avatarInitials}>{initials}</Text>
      </View>

      <View style={styles.infoCol}>
        <View style={styles.topNameRow}>
          <Text style={styles.personName} numberOfLines={1}>
            {person.name}
          </Text>
          {isArchived && (
            <View style={styles.archivedPill}>
              <Text style={styles.archivedPillText}>Archived</Text>
            </View>
          )}
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.relationshipBadge}>
            <Text style={styles.relationshipText}>{person.relationship || 'Contact'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.balanceCol}>
        {isLoading ? (
          <Text style={styles.loadingText}>...</Text>
        ) : netBalance === 0 ? (
          <View style={styles.settledBadge}>
            <Ionicons name="checkmark" size={12} color={Palette.forestGreen} />
            <Text style={styles.settledText}>Settled</Text>
          </View>
        ) : netBalance > 0 ? (
          <View style={styles.balanceBadgeContainer}>
            <Text style={styles.positiveBalanceText}>+{netBalance.toLocaleString()} XAF</Text>
            <Text style={styles.balanceSubtext}>Owes you</Text>
          </View>
        ) : (
          <View style={styles.balanceBadgeContainer}>
            <Text style={styles.negativeBalanceText}>
              -{Math.abs(netBalance).toLocaleString()} XAF
            </Text>
            <Text style={styles.balanceSubtext}>You owe</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  cardArchived: {
    opacity: 0.7,
    backgroundColor: '#F9FAFB',
  },
  avatarSquircle: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  infoCol: {
    flex: 1,
  },
  topNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  personName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  archivedPill: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  archivedPillText: {
    fontSize: 10,
    color: Palette.textSecondary,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  relationshipBadge: {
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  relationshipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  balanceCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  settledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 3,
  },
  settledText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  balanceBadgeContainer: {
    alignItems: 'flex-end',
  },
  positiveBalanceText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  negativeBalanceText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
  balanceSubtext: {
    fontSize: 10,
    fontWeight: '500',
    color: Palette.textSecondary,
  },
});
