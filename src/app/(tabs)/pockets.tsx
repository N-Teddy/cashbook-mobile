import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { AccountRowItem } from '@/features/accounts/components/account-row-item';
import { SUB_TABS, type SubTabKey } from '@/features/accounts/constants/pockets.constants';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { FundRowItem } from '@/features/funds/components/fund-row-item';
import { useFunds } from '@/features/funds/hooks/use-funds';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { SharedFundRowItem } from '@/features/shared-funds/components/shared-fund-row-item';
import { useSharedFunds } from '@/features/shared-funds/hooks/use-shared-funds';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function PocketsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { activeProfileId } = useAuth();
  const [activeTab, setActiveTab] = useState<SubTabKey>('accounts');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Queries
  const { data: profiles = [] } = useProfiles();
  const { data: accounts = [], isLoading: isAccountsLoading } = useAccounts();
  const { data: funds = [], isLoading: isFundsLoading } = useFunds();
  const { data: sharedFunds = [], isLoading: isSharedLoading } = useSharedFunds();

  // Active space
  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currency = currentProfile?.currency?.toUpperCase() || 'XAF';

  // Calculations
  const activeAccounts = useMemo(() => {
    return accounts.filter((a) => !a.archivedAt);
  }, [accounts]);

  const activeFunds = useMemo(() => {
    return funds.filter((f) => !f.archivedAt);
  }, [funds]);

  const accountsTotal = useMemo(() => {
    return accounts.reduce((sum, acc) => {
      if (acc.archivedAt) return sum;
      return sum + Number(acc.currentBalance || 0);
    }, 0);
  }, [accounts]);

  const fundsTotal = useMemo(() => {
    return funds.reduce((sum, f) => {
      if (f.archivedAt) return sum;
      return sum + Number(f.currentBalance || 0);
    }, 0);
  }, [funds]);

  const sharedTotal = useMemo(() => {
    return sharedFunds.reduce((sum, sf) => {
      if (sf.archivedAt) return sum;
      return sum + Number(sf.currentBalance || 0);
    }, 0);
  }, [sharedFunds]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      queryClient.refetchQueries({ queryKey: ['accounts'] }),
      queryClient.refetchQueries({ queryKey: ['funds'] }),
      queryClient.refetchQueries({ queryKey: ['shared-funds'] }),
    ]);
    setIsRefreshing(false);
  };

  const activeFabConfig = useMemo(() => {
    switch (activeTab) {
      case 'accounts':
        return {
          icon: 'card-outline' as const,
          label: 'New Account',
          typeDesc: 'Physical Cash Account',
        };
      case 'funds':
        return {
          icon: 'wallet-outline' as const,
          label: 'New Fund',
          typeDesc: 'Purpose Envelope',
        };
      case 'shared':
        return {
          icon: 'people-outline' as const,
          label: 'New Shared Pool',
          typeDesc: 'Shared Group Fund',
        };
    }
  }, [activeTab]);

  const handleAddPress = () => {
    if (activeTab === 'accounts') {
      router.push('/accounts/new');
      return;
    }
    if (activeTab === 'funds') {
      router.push('/funds/new');
      return;
    }
    appAlert({
      title: activeFabConfig.label,
      message: `Create a new ${activeFabConfig.typeDesc} for ${currentProfile?.name || 'this space'}.`,
    });
  };

  const isLoading =
    (activeTab === 'accounts' && isAccountsLoading) ||
    (activeTab === 'funds' && isFundsLoading) ||
    (activeTab === 'shared' && isSharedLoading);

  // Tab bar height calculation to float comfortably above it
  const bottomTabBarHeight = Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 8) + 54;
  const fabBottom = bottomTabBarHeight + 16;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.screenTitle}>Pockets</Text>
          <Text style={styles.spaceSubtitle}>
            {currentProfile?.name || 'Personal Space'} · {currency}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: fabBottom + 70 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
          />
        }
      >
        {/* Dynamic Metric Card */}
        <View style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>
              {activeTab === 'accounts' && 'TOTAL PHYSICAL CASH'}
              {activeTab === 'funds' && 'PURPOSE ALLOCATIONS'}
              {activeTab === 'shared' && 'SHARED POOLS RAISED'}
            </Text>
            <View style={styles.metricLiveDot} />
          </View>

          <View style={styles.metricAmountRow}>
            <Text style={styles.metricAmount}>
              {activeTab === 'accounts' &&
                accountsTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              {activeTab === 'funds' &&
                fundsTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              {activeTab === 'shared' &&
                sharedTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </Text>
            <Text style={styles.metricCurrency}>{currency}</Text>
          </View>

          <View style={styles.metricFooter}>
            {activeTab === 'accounts' && (
              <Text style={styles.metricFooterText}>
                {accounts.filter((a) => !a.archivedAt).length} active storage accounts · 1 default
              </Text>
            )}
            {activeTab === 'funds' && (
              <Text style={styles.metricFooterText}>
                {funds.filter((f) => !f.archivedAt).length} purpose envelopes & budget goals
              </Text>
            )}
            {activeTab === 'shared' && (
              <Text style={styles.metricFooterText}>
                {sharedFunds.filter((sf) => !sf.archivedAt).length} active collaborative collection
                pots
              </Text>
            )}
          </View>
        </View>

        {/* 3-Segment Sub-Tab Switcher */}
        <View style={styles.segmentContainer}>
          {SUB_TABS.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.segmentButton, isSelected && styles.segmentButtonActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={tab.icon}
                  size={17}
                  color={isSelected ? Palette.white : Palette.textSecondary}
                />
                <Text style={[styles.segmentText, isSelected && styles.segmentTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Easy Access Transfer Button (Only available if >= 2 accounts) */}
        {activeTab === 'accounts' && activeAccounts.length >= 2 && (
          <TouchableOpacity
            style={styles.transferShortcut}
            onPress={() => router.push('/accounts/transfer')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Transfer funds between accounts"
          >
            <View style={styles.transferShortcutIconWrap}>
              <Ionicons name="swap-horizontal" size={18} color={Palette.forestGreenDark} />
            </View>
            <View style={styles.transferShortcutContent}>
              <Text style={styles.transferShortcutTitle}>Transfer Between Accounts</Text>
              <Text style={styles.transferShortcutSubtitle}>
                Move funds between your {activeAccounts.length} active pockets
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={Palette.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Easy Access Fund Transfer Button (Only available if > 1 fund) */}
        {activeTab === 'funds' && activeFunds.length > 1 && (
          <TouchableOpacity
            style={styles.transferShortcut}
            onPress={() => router.push('/funds/transfer')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Transfer balance between funds"
          >
            <View style={styles.transferShortcutIconWrap}>
              <Ionicons name="swap-horizontal" size={18} color={Palette.forestGreenDark} />
            </View>
            <View style={styles.transferShortcutContent}>
              <Text style={styles.transferShortcutTitle}>Transfer Between Funds</Text>
              <Text style={styles.transferShortcutSubtitle}>
                Reallocate purpose between your {activeFunds.length} active funds
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={Palette.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Tab Content */}
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={Palette.forestGreen} />
            <Text style={styles.loaderText}>Loading pockets...</Text>
          </View>
        ) : (
          <View style={styles.listSection}>
            {activeTab === 'accounts' &&
              (accounts.length === 0 ? (
                <View style={styles.emptyState}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="card-outline" size={28} color={Palette.textSecondary} />
                  </View>
                  <Text style={styles.emptyTitle}>No Accounts Yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Add your physical wallet, Mobile Money, or bank account to track where your cash
                    sits.
                  </Text>
                </View>
              ) : (
                accounts.map((account) => (
                  <AccountRowItem
                    key={account.id}
                    account={account}
                    onPress={() => {
                      router.push(`/accounts/${account.id}`);
                    }}
                  />
                ))
              ))}

            {activeTab === 'funds' &&
              (funds.length === 0 ? (
                <View style={styles.emptyState}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="wallet-outline" size={28} color={Palette.textSecondary} />
                  </View>
                  <Text style={styles.emptyTitle}>No Purpose Funds Yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Set up budget envelopes (e.g. School Fees, Vacation, Emergency) to earmark your
                    money.
                  </Text>
                </View>
              ) : (
                funds.map((fund) => (
                  <FundRowItem
                    key={fund.id}
                    fund={fund}
                    currency={currency}
                    onPress={() => {
                      router.push(`/funds/${fund.id}`);
                    }}
                  />
                ))
              ))}

            {activeTab === 'shared' &&
              (sharedFunds.length === 0 ? (
                <View style={styles.emptyState}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="people-outline" size={28} color={Palette.textSecondary} />
                  </View>
                  <Text style={styles.emptyTitle}>No Shared Pools Yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Create collaborative funds for church collections, family projects, or group
                    trips.
                  </Text>
                </View>
              ) : (
                sharedFunds.map((sharedFund) => (
                  <SharedFundRowItem
                    key={sharedFund.id}
                    sharedFund={sharedFund}
                    onPress={() => {
                      appAlert({
                        title: sharedFund.name,
                        message: `Raised: ${(sharedFund.currentBalance ?? 0).toLocaleString()} ${sharedFund.currency}\nStatus: ${sharedFund.status}`,
                      });
                    }}
                  />
                ))
              ))}
          </View>
        )}
      </ScrollView>

      {/* Adaptive Rectangular Floating Action Button (FAB) */}
      <TouchableOpacity
        style={[styles.rectangularFab, { bottom: fabBottom }]}
        onPress={handleAddPress}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={activeFabConfig.label}
      >
        <View style={styles.fabIconSquircle}>
          <Ionicons name="add" size={18} color={Palette.white} />
        </View>
        <Ionicons name={activeFabConfig.icon} size={18} color={Palette.white} />
        <Text style={styles.fabLabel}>{activeFabConfig.label}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
  },
  spaceSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: Palette.textSecondary,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  metricCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: Spacing.four,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
  },
  metricLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Palette.forestGreen,
  },
  metricAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: Spacing.two,
    gap: 6,
  },
  metricAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
  },
  metricCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  metricFooter: {
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  metricFooterText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  segmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  segmentButtonActive: {
    backgroundColor: Palette.forestGreenDark,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  segmentTextActive: {
    color: Palette.white,
  },
  listSection: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    overflow: 'hidden',
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  loaderText: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: Spacing.one,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260,
  },
  rectangularFab: {
    position: 'absolute',
    right: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenDark,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    gap: 8,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 12,
    zIndex: 99,
  },
  fabIconSquircle: {
    width: 22,
    height: 22,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
    letterSpacing: -0.2,
  },
  transferShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
    gap: Spacing.three,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  transferShortcutIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transferShortcutContent: {
    flex: 1,
  },
  transferShortcutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  transferShortcutSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 1,
  },
});
