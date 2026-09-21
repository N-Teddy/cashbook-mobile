import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Profile } from '@/features/profiles/types/profiles.types';
import { useDrawer } from '@/providers/drawer-provider';

interface HomeHeaderProps {
  currentProfile: Profile | null;
  userName?: string | null;
}

export function HomeHeader({ currentProfile, userName }: HomeHeaderProps) {
  const { openDrawer } = useDrawer();

  // Dynamic time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning,';
    if (hour < 17) return 'Good afternoon,';
    return 'Good evening,';
  };

  const displayName = userName?.split('@')[0] || currentProfile?.name || 'Welcome';
  const spaceCurrency = currentProfile?.currency?.toUpperCase() || 'XAF';

  return (
    <View style={styles.header}>
      {/* Left: Personalized Time-Aware Greeting */}
      <View style={styles.leftContainer}>
        <Text style={styles.greetingText}>{getGreeting()}</Text>
        <Text style={styles.nameText} numberOfLines={1}>
          {displayName}
        </Text>
        <View style={styles.spaceBadgeRow}>
          <View style={styles.activeDot} />
          <Text style={styles.spaceNameText} numberOfLines={1}>
            {currentProfile?.name || 'Personal Space'} · {spaceCurrency}
          </Text>
        </View>
      </View>

      {/* Right: Tactile Stacked Menu Icon (3 sleek horizontal bars) */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={openDrawer}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Open navigation drawer"
      >
        <View style={styles.stackedBars}>
          <View style={styles.barTop} />
          <View style={styles.barMiddle} />
          <View style={styles.barBottom} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    backgroundColor: Palette.warmCream,
  },
  leftContainer: {
    flex: 1,
    marginRight: Spacing.two,
  },
  greetingText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
    letterSpacing: -0.1,
  },
  nameText: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.5,
    marginTop: 1,
  },
  spaceBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.amberDark,
  },
  spaceNameText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  stackedBars: {
    width: 20,
    height: 14,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  barTop: {
    width: 20,
    height: 2.2,
    borderRadius: 2,
    backgroundColor: Palette.forestGreen,
  },
  barMiddle: {
    width: 14,
    height: 2.2,
    borderRadius: 2,
    backgroundColor: Palette.forestGreen,
  },
  barBottom: {
    width: 18,
    height: 2.2,
    borderRadius: 2,
    backgroundColor: Palette.forestGreen,
  },
});
