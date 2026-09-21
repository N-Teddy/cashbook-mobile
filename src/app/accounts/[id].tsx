import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { PRESETS } from '@/features/accounts/constants/account-presets.constants';
import {
  useAccount,
  useAccounts,
  useArchiveAccount,
  useDeleteAccount,
  useSetDefaultAccount,
  useUnarchiveAccount,
} from '@/features/accounts/hooks/use-accounts';
import { useTransactions } from '@/features/transactions/hooks/use-transactions';
import { appAlert } from '@/providers/alert-provider';
import { TransactionType } from '@/types/enums';

export default function AccountDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [isMasked, setIsMasked] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: account, isLoading, error, refetch } = useAccount(id || '');
  const { data: allAccounts = [] } = useAccounts();
  const {
    data: txResult,
    isLoading: isTxLoading,
    refetch: refetchTx,
  } = useTransactions({
    accountId: id,
    limit: 20,
  });

  const activeAccountsCount = useMemo(() => {
    return allAccounts.filter((a) => !a.archivedAt).length;
  }, [allAccounts]);

  const setDefaultMutation = useSetDefaultAccount();
  const archiveMutation = useArchiveAccount();
  const unarchiveMutation = useUnarchiveAccount();
  const deleteMutation = useDeleteAccount();

  const preset = useMemo(() => {
    return PRESETS.find((p) => p.type === account?.type) ?? PRESETS[0];
  }, [account?.type]);

  const transactions = txResult?.items || [];
  const isArchived = Boolean(account?.archivedAt);
  const accentColor = account?.color || preset.color;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetch(), refetchTx()]);
    setIsRefreshing(false);
  };

  const handleSetDefault = async () => {
    if (!account) return;
    try {
      await setDefaultMutation.mutateAsync(account.id);
      appAlert({
        title: 'Default Pocket Updated',
        message: `"${account.name}" is now your default pocket for transactions.`,
      });
    } catch {
      appAlert({
        title: 'Error',
        message: 'Could not set as default account.',
      });
    }
  };

  const handleArchiveToggle = async () => {
    if (!account) return;
    if (account.isDefault) {
      appAlert({
        title: 'Default Account Protected',
        message:
          'You cannot archive your default account. Please set another account as default first.',
      });
      return;
    }

    try {
      if (isArchived) {
        await unarchiveMutation.mutateAsync(account.id);
        appAlert({ title: 'Account Restored', message: `"${account.name}" is active again.` });
      } else {
        await archiveMutation.mutateAsync(account.id);
        appAlert({
          title: 'Account Archived',
          message: `"${account.name}" has been hidden from daily transaction menus.`,
        });
      }
    } catch {
      appAlert({
        title: 'Error',
        message: 'Could not update account archive status.',
      });
    }
  };

  const handleDelete = () => {
    if (!account) return;
    if (account.isDefault) {
      appAlert({
        title: 'Action Blocked',
        message: 'You cannot delete your default account. Set another account as default first.',
      });
      return;
    }

    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete "${account.name}"? If this account has past transaction records, deletion will be blocked and you will be advised to archive it instead.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(account.id);
              appAlert({
                title: 'Account Deleted',
                message: `"${account.name}" was permanently removed.`,
              });
              router.back();
            } catch (err: unknown) {
              const msg =
                err instanceof Error
                  ? err.message
                  : 'Cannot delete an account with existing transaction history. Please archive it instead.';
              appAlert({
                title: 'Cannot Delete Account',
                message: msg,
              });
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
        <Text style={styles.loadingText}>Loading account details...</Text>
      </View>
    );
  }

  if (error || !account) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.errorTitle}>Account Not Found</Text>
        <Text style={styles.errorSubtitle}>
          This account may have been deleted or is no longer available.
        </Text>
        <TouchableOpacity style={styles.goBackButton} onPress={() => router.back()}>
          <Text style={styles.goBackText}>Return to Pockets</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const rawBalance = account.currentBalance ?? 0;
  const formattedBalance = rawBalance.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {account.name}
        </Text>

        <View style={styles.topRightActions}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => router.push(`/accounts/edit?id=${account.id}`)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Edit Account"
          >
            <Ionicons name="pencil-outline" size={20} color={Palette.forestGreenDark} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
          />
        }
      >
        {/* Hero Account Card */}
        <View style={styles.heroCard}>
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconSquircle, { backgroundColor: `${accentColor}18` }]}>
              <Ionicons name={preset.iconName} size={24} color={accentColor} />
            </View>

            <View style={styles.cardBadges}>
              {account.isDefault && (
                <View style={styles.defaultPill}>
                  <Ionicons name="star" size={11} color="#92400E" />
                  <Text style={styles.defaultPillText}>Default</Text>
                </View>
              )}
              {isArchived && (
                <View style={styles.archivedPill}>
                  <Text style={styles.archivedPillText}>Archived</Text>
                </View>
              )}
            </View>
          </View>

          {/* Balance */}
          <View style={styles.balanceContainer}>
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceLabel}>AVAILABLE BALANCE</Text>
              <TouchableOpacity
                onPress={() => setIsMasked(!isMasked)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={isMasked ? 'Reveal balance' : 'Hide balance'}
              >
                <Ionicons
                  name={isMasked ? 'eye-off-outline' : 'eye-outline'}
                  size={16}
                  color={Palette.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.balanceAmountRow}>
              <Text style={styles.balanceAmount}>{isMasked ? '••••••••' : formattedBalance}</Text>
              <Text style={styles.balanceCurrency}>{account.currency}</Text>
            </View>
          </View>

          {/* Secondary details inside card */}
          <View style={styles.cardFooter}>
            <View style={styles.cardFooterItem}>
              <Text style={styles.cardFooterLabel}>Category</Text>
              <Text style={styles.cardFooterValue}>{preset.category}</Text>
            </View>

            {account.institutionName && (
              <View style={styles.cardFooterItem}>
                <Text style={styles.cardFooterLabel}>Provider</Text>
                <Text style={styles.cardFooterValue}>{account.institutionName}</Text>
              </View>
            )}

            {account.accountNumber && (
              <View style={styles.cardFooterItem}>
                <Text style={styles.cardFooterLabel}>Account #</Text>
                <Text style={styles.cardFooterValue}>••{account.accountNumber.slice(-4)}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Quick Actions Row */}
        <View style={styles.actionToolbar}>
          <TouchableOpacity
            style={[styles.toolbarButton, activeAccountsCount < 2 && styles.toolbarButtonDisabled]}
            onPress={() => {
              if (activeAccountsCount < 2) {
                appAlert({
                  title: 'Transfer Unavailable',
                  message:
                    'Inter-account transfers require at least two active accounts. Please create another account first.',
                });
                return;
              }
              router.push(`/accounts/transfer?fromAccountId=${account.id}`);
            }}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.actionIconBox,
                { backgroundColor: activeAccountsCount < 2 ? '#F3F4F6' : '#E0F2FE' },
              ]}
            >
              <Ionicons
                name="swap-horizontal"
                size={20}
                color={activeAccountsCount < 2 ? Palette.textSecondary : '#0284C7'}
              />
            </View>
            <Text
              style={[
                styles.toolbarButtonText,
                activeAccountsCount < 2 && styles.toolbarButtonTextDisabled,
              ]}
            >
              Transfer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolbarButton}
            onPress={() => router.push(`/accounts/reconcile?accountId=${account.id}`)}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#D97706" />
            </View>
            <Text style={styles.toolbarButtonText}>Reconcile</Text>
          </TouchableOpacity>

          {!account.isDefault && (
            <TouchableOpacity
              style={styles.toolbarButton}
              onPress={handleSetDefault}
              disabled={setDefaultMutation.isPending}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIconBox, { backgroundColor: Palette.forestGreenLight }]}>
                <Ionicons name="star-outline" size={20} color={Palette.forestGreen} />
              </View>
              <Text style={styles.toolbarButtonText}>Make Default</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.toolbarButton}
            onPress={handleArchiveToggle}
            disabled={archiveMutation.isPending || unarchiveMutation.isPending}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconBox, { backgroundColor: '#F3F4F6' }]}>
              <Ionicons
                name={isArchived ? 'refresh-outline' : 'archive-outline'}
                size={20}
                color={Palette.textSecondary}
              />
            </View>
            <Text style={styles.toolbarButtonText}>{isArchived ? 'Restore' : 'Archive'}</Text>
          </TouchableOpacity>
        </View>

        {/* Transactions Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>TRANSACTION LEDGER</Text>
          <Text style={styles.sectionCount}>
            {transactions.length} {transactions.length === 1 ? 'record' : 'records'}
          </Text>
        </View>

        <View style={styles.ledgerCard}>
          {isTxLoading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="small" color={Palette.forestGreen} />
            </View>
          ) : transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={28} color={Palette.textSecondary} />
              <Text style={styles.emptyLedgerTitle}>No Transactions Recorded</Text>
              <Text style={styles.emptyLedgerSubtitle}>
                Incomes, expenses, or transfers using this account will appear here.
              </Text>
            </View>
          ) : (
            transactions.map((tx) => {
              const isExpense = tx.type === TransactionType.EXPENSE;
              const isIncome = tx.type === TransactionType.INCOME;
              const isTransfer = tx.type === TransactionType.TRANSFER;

              return (
                <View key={tx.id} style={styles.txRow}>
                  <View
                    style={[
                      styles.txIconBox,
                      isIncome && { backgroundColor: '#DCFCE7' },
                      isExpense && { backgroundColor: '#FEE2E2' },
                      isTransfer && { backgroundColor: '#E0F2FE' },
                    ]}
                  >
                    <Ionicons
                      name={isIncome ? 'arrow-down' : isExpense ? 'arrow-up' : 'swap-horizontal'}
                      size={16}
                      color={isIncome ? '#15803D' : isExpense ? '#DC2626' : '#0284C7'}
                    />
                  </View>

                  <View style={styles.txInfo}>
                    <Text style={styles.txDescription} numberOfLines={1}>
                      {tx.description || tx.type.toUpperCase()}
                    </Text>
                    <Text style={styles.txDate}>
                      {new Date(tx.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>

                  <View style={styles.txAmountCol}>
                    <Text
                      style={[
                        styles.txAmount,
                        isIncome && styles.txAmountIncome,
                        isExpense && styles.txAmountExpense,
                      ]}
                    >
                      {isIncome ? '+' : isExpense ? '-' : ''}
                      {Number(tx.amount).toLocaleString()}
                    </Text>
                    <Text style={styles.txCurrency}>{tx.currency}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Danger Zone: Delete Action */}
        <TouchableOpacity style={styles.deleteButtonRow} onPress={handleDelete} activeOpacity={0.8}>
          <Ionicons name="trash-outline" size={17} color="#DC2626" />
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  loadingText: {
    marginTop: Spacing.three,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  errorSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.one,
    marginBottom: Spacing.four,
  },
  goBackButton: {
    backgroundColor: Palette.forestGreenDark,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  goBackText: {
    color: Palette.white,
    fontWeight: '600',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  navButton: {
    padding: Spacing.one,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    maxWidth: 220,
    letterSpacing: -0.3,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  heroCard: {
    backgroundColor: Palette.white,
    borderRadius: 22,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: Spacing.four,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  iconSquircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  defaultPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 3,
  },
  defaultPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  archivedPill: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  archivedPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
  },
  balanceContainer: {
    marginVertical: Spacing.two,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
  },
  balanceAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
    gap: 6,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
  },
  balanceCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  cardFooter: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
    marginTop: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.four,
  },
  cardFooterItem: {
    flex: 1,
  },
  cardFooterLabel: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  cardFooterValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    marginTop: 2,
  },
  actionToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  toolbarButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  toolbarButtonDisabled: {
    opacity: 0.6,
  },
  toolbarButtonTextDisabled: {
    color: Palette.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
    marginTop: Spacing.one,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
  },
  sectionCount: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  ledgerCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    overflow: 'hidden',
    marginBottom: Spacing.four,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
    gap: 6,
  },
  emptyLedgerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    marginTop: 4,
  },
  emptyLedgerSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    textAlign: 'center',
    maxWidth: 240,
    lineHeight: 16,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  txIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  txInfo: {
    flex: 1,
  },
  txDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  txDate: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  txAmountIncome: {
    color: '#15803D',
  },
  txAmountExpense: {
    color: '#DC2626',
  },
  txCurrency: {
    fontSize: 10,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  deleteButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    gap: 6,
    marginTop: Spacing.two,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
});
