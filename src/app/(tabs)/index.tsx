import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeHeader } from '@/components/navigation/home-header';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useTransactions } from '@/features/transactions/hooks/use-transactions';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { TransactionType } from '@/types/enums';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user, activeProfileId } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: profiles = [] } = useProfiles();
  const { data: accounts = [], isLoading: isAccountsLoading } = useAccounts();
  const { data: txResult, isLoading: isTxLoading } = useTransactions({ limit: 5 });

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currencySymbol = currentProfile?.currency?.toUpperCase() || 'XAF';

  // Calculate total cash balance across active accounts
  const totalBalance = accounts.reduce((acc, account) => {
    const num = Number(account.currentBalance || 0);
    return acc + (Number.isNaN(num) ? 0 : num);
  }, 0);

  const formattedTotal = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(totalBalance);

  const transactions = txResult?.items || [];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await queryClient.refetchQueries();
    setIsRefreshing(false);
  };

  const handleQuickAction = (type: 'expense' | 'income' | 'transfer') => {
    appAlert({
      title:
        type === 'expense' ? 'New Expense' : type === 'income' ? 'New Income' : 'Transfer Funds',
      message: `Recording a new ${type} in ${currentProfile?.name || 'Personal Space'}.`,
      type: 'info',
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Personalized Header with Stacked Menu */}
      <HomeHeader currentProfile={currentProfile} userName={user?.email} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
            colors={[Palette.forestGreen]}
          />
        }
      >
        {/* Hero Cash Balance Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.heroLabel}>Total Available Cash</Text>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>{currencySymbol}</Text>
            </View>
          </View>

          <Text style={styles.heroAmount}>
            {isAccountsLoading ? '...' : `${formattedTotal} ${currencySymbol}`}
          </Text>

          {/* Quick Pocket Breakdown Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pocketChipsScroll}
          >
            {accounts.slice(0, 4).map((acc) => {
              const bal = new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 0,
              }).format(Number(acc.currentBalance || 0));
              return (
                <View key={acc.id} style={styles.pocketChip}>
                  <Text style={styles.pocketChipName} numberOfLines={1}>
                    {acc.name}
                  </Text>
                  <Text style={styles.pocketChipBalance}>
                    {bal} {currencySymbol}
                  </Text>
                </View>
              );
            })}
            {accounts.length === 0 && !isAccountsLoading ? (
              <Text style={styles.noAccountsHint}>No accounts yet in this space</Text>
            ) : null}
          </ScrollView>
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => handleQuickAction('expense')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Add Expense"
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="arrow-up" size={18} color={Palette.danger} />
            </View>
            <Text style={styles.actionLabel}>Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => handleQuickAction('income')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Add Income"
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="arrow-down" size={18} color={Palette.success} />
            </View>
            <Text style={styles.actionLabel}>Income</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => handleQuickAction('transfer')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Transfer Funds"
          >
            <View style={[styles.actionIconCircle, { backgroundColor: Palette.forestGreenLight }]}>
              <Ionicons name="swap-horizontal" size={18} color={Palette.forestGreen} />
            </View>
            <Text style={styles.actionLabel}>Transfer</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <TouchableOpacity
            onPress={() =>
              appAlert({
                title: 'Ledger',
                message: 'Swipe right or tap the Ledger tab to view complete transaction history.',
                type: 'info',
              })
            }
          >
            <Text style={styles.seeAllText}>See all</Text>
          </TouchableOpacity>
        </View>

        {isTxLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Palette.forestGreen} />
          </View>
        ) : transactions.length > 0 ? (
          <View style={styles.txList}>
            {transactions.map((tx) => {
              const isAdjustmentNegative =
                tx.type === TransactionType.ADJUSTMENT && Number(tx.amount || 0) < 0;
              const isOutflow =
                tx.type === TransactionType.EXPENSE ||
                tx.type === TransactionType.DEBT ||
                tx.type === TransactionType.GIFT ||
                isAdjustmentNegative;
              const amtFormatted = new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 0,
              }).format(Math.abs(Number(tx.amount || 0)));

              return (
                <View key={tx.id} style={styles.txItem}>
                  <View
                    style={[
                      styles.txIconCircle,
                      {
                        backgroundColor: isOutflow ? '#FDF2F2' : '#F0FDF4',
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        tx.type === TransactionType.EXPENSE
                          ? 'cart-outline'
                          : tx.type === TransactionType.INCOME
                            ? 'cash-outline'
                            : tx.type === TransactionType.ADJUSTMENT
                              ? 'wallet-outline'
                              : 'swap-horizontal'
                      }
                      size={18}
                      color={isOutflow ? Palette.danger : Palette.success}
                    />
                  </View>
                  <View style={styles.txDetails}>
                    <Text style={styles.txTitle} numberOfLines={1}>
                      {tx.description ||
                        (tx.type === TransactionType.ADJUSTMENT
                          ? 'Adjustment'
                          : isOutflow
                            ? 'Expense'
                            : 'Income')}
                    </Text>
                    <Text style={styles.txMeta}>
                      {tx.category?.name || 'General'} ·{' '}
                      {tx.date ? new Date(tx.date).toLocaleDateString() : 'Today'}
                    </Text>
                  </View>
                  <Text
                    style={[styles.txAmount, isOutflow ? styles.txAmountOut : styles.txAmountIn]}
                  >
                    {isOutflow ? '-' : '+'}
                    {amtFormatted} {currencySymbol}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={36} color={Palette.textSecondary} />
            <Text style={styles.emptyTitle}>No Transactions Yet</Text>
            <Text style={styles.emptySubtitle}>
              Log your first expense or income to start building your financial journal.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
  },
  heroCard: {
    backgroundColor: Palette.forestGreen,
    borderRadius: 24,
    padding: Spacing.four,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
    marginTop: Spacing.one,
    marginBottom: Spacing.three,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  heroLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.75)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  currencyBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  currencyBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroAmount: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.8,
    marginBottom: Spacing.three,
  },
  pocketChipsScroll: {
    flexDirection: 'row',
    gap: 8,
  },
  pocketChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  pocketChipName: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  pocketChipBalance: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 1,
  },
  noAccountsHint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: Spacing.four,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: Palette.white,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  actionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.amberDark,
  },
  loadingContainer: {
    paddingVertical: Spacing.four,
    alignItems: 'center',
  },
  txList: {
    gap: 8,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    padding: 14,
    borderRadius: 16,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  txIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txDetails: {
    flex: 1,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  txMeta: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  txAmountOut: {
    color: Palette.danger,
  },
  txAmountIn: {
    color: Palette.success,
  },
  emptyCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    marginTop: Spacing.one,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Palette.forestGreen,
    marginTop: Spacing.two,
  },
  emptySubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 240,
    lineHeight: 18,
  },
});
