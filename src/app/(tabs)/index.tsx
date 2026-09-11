import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthStorage } from '@/auth/auth-storage';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { useLogout } from '@/features/auth/hooks/use-auth-mutations';
import { useProfile } from '@/features/profiles/hooks/use-profiles';
import { useAuth } from '@/providers/auth-provider';

export default function DashboardScreen() {
  const { user, activeProfileId, isLoading: isAuthLoading } = useAuth();
  const logoutMutation = useLogout();
  const { data: profile } = useProfile(activeProfileId || '');
  const { data: accounts, isLoading: isAccountsLoading } = useAccounts();

  useEffect(() => {
    if (isAuthLoading) return;

    if (!activeProfileId) {
      router.replace('/(auth)/profile-setup');
      return;
    }

    if (!isAccountsLoading && accounts && accounts.length === 0) {
      AuthStorage.getProfileSetupStep(activeProfileId).then((step) => {
        if (step === 'security') {
          router.replace({
            pathname: '/(auth)/security-setup',
            params: { profileId: activeProfileId },
          });
        } else {
          router.replace({
            pathname: '/(auth)/first-account',
            params: { profileId: activeProfileId },
          });
        }
      });
    }
  }, [isAuthLoading, isAccountsLoading, activeProfileId, accounts]);

  const profileName = profile?.name || 'Personal';
  const currency = profile?.currency || 'XAF';

  const totalBalance = (accounts || []).reduce((sum, acc) => sum + (acc.currentBalance || 0), 0);

  return (
    <ScreenWrapper
      headerRight={
        <TouchableOpacity
          onPress={() => logoutMutation.mutate()}
          style={styles.signOutButton}
          disabled={logoutMutation.isPending}
        >
          <Text style={styles.signOutText}>
            {logoutMutation.isPending ? 'Signing out...' : 'Sign Out'}
          </Text>
        </TouchableOpacity>
      }
      contentContainerStyle={styles.content}
    >
      <View style={styles.welcomeSection}>
        <Text style={styles.greetingText}>Welcome back,</Text>
        <Text style={styles.userEmailText}>{user?.email || 'User'}</Text>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceLabel}>TOTAL CASH AVAILABLE</Text>
          <View style={styles.profileBadge}>
            <Text style={styles.profileBadgeText}>{profileName}</Text>
          </View>
        </View>

        <Text style={styles.balanceAmount}>
          {totalBalance.toLocaleString()} <Text style={styles.currencyCode}>{currency}</Text>
        </Text>

        <View style={styles.accountCountRow}>
          <Text style={styles.accountCountText}>
            {accounts?.length || 0} active {accounts?.length === 1 ? 'pocket' : 'pockets'}
          </Text>
        </View>
      </View>

      <View style={styles.quickActionsRow}>
        <TouchableOpacity style={styles.actionPill} activeOpacity={0.8}>
          <Ionicons
            name="arrow-up-circle-outline"
            size={20}
            color={Palette.forestGreen}
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Expense</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionPill} activeOpacity={0.8}>
          <Ionicons
            name="arrow-down-circle-outline"
            size={20}
            color={Palette.forestGreen}
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Income</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionPill} activeOpacity={0.8}>
          <Ionicons
            name="swap-horizontal-outline"
            size={20}
            color={Palette.forestGreen}
            style={styles.actionIcon}
          />
          <Text style={styles.actionText}>Transfer</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.emptyStateCard}>
        <Ionicons
          name="wallet-outline"
          size={42}
          color={Palette.amberDark}
          style={styles.emptyStateIcon}
        />
        <Text style={styles.emptyStateTitle}>Your Cashbook is Ready</Text>
        <Text style={styles.emptyStateText}>
          Every coin has a story. Tap '+' above to log your first coffee, taxi fare, or grocery
          expense.
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: Spacing.three,
  },
  signOutButton: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.danger,
  },
  welcomeSection: {
    marginBottom: Spacing.three,
  },
  greetingText: {
    fontSize: 14,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  userEmailText: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  balanceCard: {
    backgroundColor: Palette.forestGreen,
    borderRadius: 20,
    padding: Spacing.four,
    marginBottom: Spacing.four,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.amber,
    letterSpacing: 0.8,
  },
  profileBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 8,
  },
  profileBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  balanceAmount: {
    fontSize: 34,
    fontWeight: '800',
    color: Palette.white,
    letterSpacing: -0.5,
    marginVertical: Spacing.one,
  },
  currencyCode: {
    fontSize: 20,
    fontWeight: '600',
    color: Palette.amber,
  },
  accountCountRow: {
    marginTop: Spacing.two,
  },
  accountCountText: {
    fontSize: 13,
    color: Palette.amberLight,
    opacity: 0.9,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  actionPill: {
    flex: 1,
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  actionIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  emptyStateCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.four,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  emptyStateIcon: {
    fontSize: 36,
    marginBottom: Spacing.two,
  },
  emptyStateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.one,
  },
  emptyStateText: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
});
