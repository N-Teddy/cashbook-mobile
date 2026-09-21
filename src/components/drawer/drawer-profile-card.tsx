import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Profile } from '@/features/profiles/types/profiles.types';

interface DrawerProfileCardProps {
  profile: Profile | null;
  userEmail?: string | null;
  totalSpacesCount?: number;
  onSwitchSpace: () => void;
}

export function DrawerProfileCard({
  profile,
  userEmail,
  totalSpacesCount = 1,
  onSwitchSpace,
}: DrawerProfileCardProps) {
  const profileName = profile?.name || 'Personal Space';
  const initial = profileName.trim().charAt(0).toUpperCase() || 'P';
  const isProtected = Boolean(profile?.isLockEnabled || profile?.hasPin);
  const isBiometric = Boolean(profile?.isBiometricEnabled);
  const currencyCode = profile?.currency?.toUpperCase() || 'XAF';
  const isDefault = Boolean(profile?.isDefault);

  return (
    <View style={styles.container}>
      {/* Borderless Floating Profile Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          {/* Avatar with optional Default Star Badge */}
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>{initial}</Text>
            </View>
            {isDefault ? (
              <View style={styles.defaultStarBadge} accessibilityLabel="Primary Space">
                <Ionicons name="star" size={10} color="#FFFFFF" />
              </View>
            ) : null}
          </View>

          {/* Identity & Status */}
          <View style={styles.profileDetails}>
            <View style={styles.nameRow}>
              <Text style={styles.profileName} numberOfLines={1}>
                {profileName}
              </Text>
              {isBiometric ? (
                <Ionicons
                  name="finger-print"
                  size={15}
                  color={Palette.forestGreen}
                  style={styles.securityIcon}
                />
              ) : isProtected ? (
                <Ionicons
                  name="lock-closed"
                  size={14}
                  color={Palette.amberDark}
                  style={styles.securityIcon}
                />
              ) : null}
            </View>

            {userEmail ? (
              <Text style={styles.emailText} numberOfLines={1}>
                {userEmail}
              </Text>
            ) : null}

            {/* Currency & Classification in clean text */}
            <View style={styles.metaRow}>
              <Text style={styles.metaCurrency}>
                {currencyCode} · {profile?.country ? `${profile.country} Base` : 'Standard Ledger'}
              </Text>
              {isDefault ? <Text style={styles.primaryIndicator}>· Primary</Text> : null}
            </View>
          </View>
        </View>
      </View>

      {/* Immediate Switch Space Action underneath the card */}
      <TouchableOpacity
        style={styles.switchButton}
        onPress={onSwitchSpace}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Switch profile or space"
      >
        <View style={styles.switchButtonLeft}>
          <View style={styles.switchIconCircle}>
            <Ionicons name="swap-horizontal" size={16} color={Palette.forestGreen} />
          </View>
          <View>
            <Text style={styles.switchTitle}>Switch Space</Text>
            <Text style={styles.switchSubtitle}>
              {totalSpacesCount} {totalSpacesCount === 1 ? 'space' : 'spaces'} available
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Palette.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.three,
  },
  card: {
    backgroundColor: Palette.white,
    borderRadius: 22,
    padding: Spacing.three,
    // Pure shadow with zero borders
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: Spacing.two + 4,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  defaultStarBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Palette.amberDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Palette.white,
  },
  profileDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  securityIcon: {
    marginLeft: 2,
  },
  emailText: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    flexWrap: 'wrap',
  },
  metaCurrency: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.2,
  },
  primaryIndicator: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.amberDark,
    marginLeft: 4,
  },
  switchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: Spacing.two,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: 16,
  },
  switchButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  switchIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  switchSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
});
