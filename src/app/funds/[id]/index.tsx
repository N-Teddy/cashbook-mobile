import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import {
  FUND_TYPE_OPTIONS,
  resolveFundColor,
  resolveFundIcon,
} from '@/features/funds/constants/funds-presets.constants';
import {
  useArchiveFund,
  useDeleteFund,
  useFund,
  useFundBreakdown,
  useFundStatement,
  useFunds,
  useSetDefaultFund,
  useUnarchiveFund,
} from '@/features/funds/hooks/use-funds';
import type { FundStatementTransaction } from '@/features/funds/types/funds.types';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function FundDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  const { data: profiles = [] } = useProfiles();
  const { data: funds = [] } = useFunds();
  const { data: fund, isLoading: isFundLoading, refetch: refetchFund } = useFund(id || '');
  const {
    data: breakdown,
    isLoading: isBreakdownLoading,
    refetch: refetchBreakdown,
  } = useFundBreakdown(id || '');
  const {
    data: statement,
    isLoading: isStatementLoading,
    refetch: refetchStatement,
  } = useFundStatement(id || '');

  const setDefaultMutation = useSetDefaultFund();
  const archiveMutation = useArchiveFund();
  const unarchiveMutation = useUnarchiveFund();
  const deleteMutation = useDeleteFund();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMasked, setIsMasked] = useState(false);

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const currency = currentProfile?.currency?.toUpperCase() || fund?.currency || 'XAF';

  const typeConfig = useMemo(() => {
    return FUND_TYPE_OPTIONS.find((t) => t.type === fund?.type);
  }, [fund?.type]);

  const accentColor = fund?.color || resolveFundColor(fund?.type);
  const iconName = resolveFundIcon(fund?.type);
  const isArchived = Boolean(fund?.archivedAt);

  const currentBalance = statement?.metrics?.totalBalance ?? fund?.currentBalance ?? 0;
  const accountsBreakdown = useMemo(() => {
    if (statement?.metrics?.accountBreakdown && statement.metrics.accountBreakdown.length > 0) {
      return statement.metrics.accountBreakdown.map((item) => ({
        accountId: item.accountId,
        accountName: item.accountName,
        balance: Number(item.balanceInFund || 0),
        currency: item.currency || currency,
      }));
    }
    if (breakdown?.accountBreakdown && breakdown.accountBreakdown.length > 0) {
      return breakdown.accountBreakdown.map((item) => ({
        accountId: item.accountId,
        accountName: item.accountName,
        balance: Number(item.allocatedAmount || 0),
        currency,
      }));
    }
    return [];
  }, [statement, breakdown, currency]);
  const transactions: FundStatementTransaction[] = statement?.transactions?.data ?? [];

  const activeFunds = useMemo(() => {
    return funds.filter((f) => !f.archivedAt);
  }, [funds]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchFund(), refetchBreakdown(), refetchStatement()]);
    setIsRefreshing(false);
  };

  const handleSetDefault = async () => {
    if (!fund) return;
    setIsMenuOpen(false);
    try {
      await setDefaultMutation.mutateAsync(fund.id);
      appAlert({
        title: 'Default Fund Updated',
        message: `'${fund.name}' is now your default logical fund.`,
      });
    } catch (err: any) {
      appAlert({ title: 'Error', message: err?.message || 'Failed to set default fund.' });
    }
  };

  const handleArchive = async () => {
    if (!fund) return;
    setIsMenuOpen(false);

    if (currentBalance > 0) {
      Alert.alert(
        'Cannot Archive Fund',
        `'${fund.name}' has a balance of ${currentBalance.toLocaleString()} ${currency}. You must reallocate or withdraw the remaining balance before archiving.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Reallocate Funds',
            onPress: () =>
              router.push({ pathname: '/funds/transfer', params: { fromFundId: fund.id } }),
          },
        ],
      );
      return;
    }

    try {
      await archiveMutation.mutateAsync(fund.id);
      appAlert({
        title: 'Fund Archived',
        message: `'${fund.name}' has been archived.`,
      });
    } catch (err: any) {
      appAlert({ title: 'Error', message: err?.message || 'Failed to archive fund.' });
    }
  };

  const handleUnarchive = async () => {
    if (!fund) return;
    setIsMenuOpen(false);
    try {
      await unarchiveMutation.mutateAsync(fund.id);
      appAlert({
        title: 'Fund Restored',
        message: `'${fund.name}' has been restored to active status.`,
      });
    } catch (err: any) {
      appAlert({ title: 'Error', message: err?.message || 'Failed to restore fund.' });
    }
  };

  const handleDelete = async () => {
    if (!fund) return;
    setIsMenuOpen(false);

    if (currentBalance > 0) {
      appAlert({
        title: 'Cannot Delete Fund',
        message: `'${fund.name}' has an active balance of ${currentBalance.toLocaleString()} ${currency}. Funds must have zero balance to be deleted.`,
      });
      return;
    }

    Alert.alert(
      'Delete Fund',
      `Are you sure you want to delete '${fund.name}'? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(fund.id);
              appAlert({
                title: 'Fund Deleted',
                message: `'${fund.name}' was removed.`,
              });
              router.back();
            } catch (err: any) {
              appAlert({
                title: 'Deletion Blocked',
                message:
                  err?.message ||
                  'This fund contains transaction history and cannot be deleted. You can archive it instead.',
              });
            }
          },
        },
      ],
    );
  };

  const handleTransferPress = () => {
    if (activeFunds.length <= 1) {
      appAlert({
        title: 'Need More Funds',
        message: 'You need at least 2 active funds to perform a purpose transfer.',
      });
      return;
    }
    router.push({ pathname: '/funds/transfer', params: { fromFundId: fund?.id } });
  };

  if (isFundLoading && !fund) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
        <Text style={styles.loadingText}>Loading fund details...</Text>
      </View>
    );
  }

  if (!fund) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.notFoundTitle}>Fund Not Found</Text>
        <TouchableOpacity style={styles.returnButton} onPress={() => router.back()}>
          <Text style={styles.returnButtonText}>Return to Pockets</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {fund.name}
        </Text>

        <View style={styles.topRightActions}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => router.push(`/funds/${fund.id}/edit`)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Edit Fund"
          >
            <Ionicons name="pencil-outline" size={20} color={Palette.forestGreenDark} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setIsMenuOpen(true)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Options"
          >
            <Ionicons name="ellipsis-vertical" size={20} color={Palette.forestGreenDark} />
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
        {/* Hero Card */}
        <View style={[styles.heroCard, isArchived && styles.heroCardArchived]}>
          <View style={styles.heroTopRow}>
            <View style={[styles.heroIconSquircle, { backgroundColor: `${accentColor}20` }]}>
              <Ionicons name={iconName} size={28} color={accentColor} />
            </View>

            <View style={styles.badgesCol}>
              <View style={[styles.typeBadge, { backgroundColor: `${accentColor}18` }]}>
                <Text style={[styles.typeBadgeText, { color: accentColor }]}>
                  {typeConfig?.title ?? fund.type.toUpperCase()}
                </Text>
              </View>

              {fund.isDefault && (
                <View style={styles.defaultBadge}>
                  <Ionicons name="star" size={11} color="#92400E" />
                  <Text style={styles.defaultBadgeText}>Default Fund</Text>
                </View>
              )}

              {isArchived && (
                <View style={styles.archivedBadge}>
                  <Text style={styles.archivedBadgeText}>Archived</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.heroBalanceSection}>
            <View style={styles.heroBalanceHeader}>
              <Text style={styles.heroBalanceLabel}>ALLOCATED PURPOSE BALANCE</Text>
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
            <View style={styles.heroAmountRow}>
              <Text style={styles.heroAmount}>
                {isMasked
                  ? '••••••••'
                  : currentBalance.toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2,
                    })}
              </Text>
              <Text style={styles.heroCurrency}>{currency}</Text>
            </View>
          </View>

          {fund.notes ? (
            <View style={styles.notesBox}>
              <Ionicons name="information-circle-outline" size={16} color={Palette.textSecondary} />
              <Text style={styles.notesText}>{fund.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Quick Actions Toolbar */}
        {!isArchived && (
          <View style={styles.actionToolbar}>
            <TouchableOpacity
              style={styles.toolbarButton}
              onPress={() => router.push(`/funds/${fund.id}/deposit`)}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIconBox, { backgroundColor: '#EAF2F0' }]}>
                <Ionicons name="arrow-down-circle-outline" size={22} color={Palette.forestGreen} />
              </View>
              <Text style={styles.toolbarButtonText}>Deposit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toolbarButton, currentBalance <= 0 && styles.toolbarButtonDisabled]}
              onPress={() => {
                if (currentBalance <= 0) {
                  appAlert({
                    title: 'Spend Unavailable',
                    message:
                      'This fund currently has zero balance. Deposit or transfer funds into it before spending.',
                  });
                  return;
                }
                router.push(`/funds/${fund.id}/withdraw`);
              }}
              disabled={currentBalance <= 0}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.actionIconBox,
                  { backgroundColor: currentBalance <= 0 ? '#F3F4F6' : '#FEF3C7' },
                ]}
              >
                <Ionicons
                  name="arrow-up-circle-outline"
                  size={22}
                  color={currentBalance <= 0 ? Palette.textSecondary : '#D97706'}
                />
              </View>
              <Text
                style={[
                  styles.toolbarButtonText,
                  currentBalance <= 0 && styles.toolbarButtonTextDisabled,
                ]}
              >
                Spend
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toolbarButton, activeFunds.length < 2 && styles.toolbarButtonDisabled]}
              onPress={handleTransferPress}
              disabled={activeFunds.length < 2}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.actionIconBox,
                  { backgroundColor: activeFunds.length < 2 ? '#F3F4F6' : '#E0F2FE' },
                ]}
              >
                <Ionicons
                  name="swap-horizontal"
                  size={22}
                  color={activeFunds.length < 2 ? Palette.textSecondary : '#0284C7'}
                />
              </View>
              <Text
                style={[
                  styles.toolbarButtonText,
                  activeFunds.length < 2 && styles.toolbarButtonTextDisabled,
                ]}
              >
                Reallocate
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toolbarButton}
              onPress={() => router.push(`/funds/${fund.id}/edit`)}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIconBox, { backgroundColor: '#F3F4F6' }]}>
                <Ionicons name="pencil-outline" size={20} color={Palette.textSecondary} />
              </View>
              <Text style={styles.toolbarButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Physical Account Breakdown Card (UC-707) */}
        <View style={styles.breakdownCard}>
          <View style={styles.breakdownHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.breakdownTitle}>Physical Storage Distribution</Text>
              <Text style={styles.breakdownSubtitle}>
                Where this fund's cash physically sits across your pockets
              </Text>
            </View>
            <Ionicons name="business-outline" size={22} color={Palette.forestGreenDark} />
          </View>

          {accountsBreakdown.length === 0 ? (
            <View style={styles.emptyBreakdown}>
              <Text style={styles.emptyBreakdownText}>
                No physical account allocations currently assigned to this fund.
              </Text>
            </View>
          ) : (
            <View style={styles.accountsBreakdownList}>
              {accountsBreakdown.map((item, idx) => {
                const bal = item.balance;
                const percent = currentBalance > 0 ? Math.round((bal / currentBalance) * 100) : 0;
                return (
                  <View key={item.accountId || idx} style={styles.breakdownItemRow}>
                    <View style={styles.breakdownItemLeft}>
                      <View style={styles.breakdownDot} />
                      <View>
                        <Text style={styles.breakdownAccountName}>{item.accountName}</Text>
                        <Text style={styles.breakdownAccountPercent}>{percent}% of fund</Text>
                      </View>
                    </View>
                    <Text style={styles.breakdownAccountAmount}>
                      {bal.toLocaleString()} {item.currency}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Fund Activity & Transaction Ledger */}
        <View style={styles.ledgerSection}>
          <View style={styles.ledgerHeaderRow}>
            <Text style={styles.ledgerSectionTitle}>Transaction Activity</Text>
            <Text style={styles.ledgerCountText}>
              {transactions.length} record{transactions.length === 1 ? '' : 's'}
            </Text>
          </View>

          {transactions.length === 0 ? (
            <View style={styles.emptyLedger}>
              <Ionicons name="receipt-outline" size={32} color={Palette.textSecondary} />
              <Text style={styles.emptyLedgerTitle}>No Transactions Yet</Text>
              <Text style={styles.emptyLedgerSubtitle}>
                Deposits, spending, and purpose transfers linked to this fund will appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.txList}>
              {transactions.map((tx) => {
                const isPositive =
                  tx.type === 'contribution' ||
                  tx.type === 'income' ||
                  (tx.type === 'adjustment' && tx.amount > 0);
                const contact = tx.people?.[0];
                const dateStr = new Date(tx.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <View key={tx.id} style={styles.txItem}>
                    <View
                      style={[
                        styles.txIconCircle,
                        {
                          backgroundColor: isPositive ? '#DCFCE7' : '#FEE2E2',
                        },
                      ]}
                    >
                      <Ionicons
                        name={isPositive ? 'arrow-down' : 'arrow-up'}
                        size={16}
                        color={isPositive ? Palette.forestGreenDark : '#DC2626'}
                      />
                    </View>

                    <View style={styles.txMainInfo}>
                      <Text style={styles.txTitle} numberOfLines={1}>
                        {tx.description || `${tx.type.toUpperCase()}`}
                      </Text>
                      <View style={styles.txMetaLine}>
                        <Text style={styles.txAccountBadge}>
                          {tx.account?.name || 'Physical Account'}
                        </Text>
                        {contact && <Text style={styles.txContactBadge}>· {contact.name}</Text>}
                        <Text style={styles.txDate}>· {dateStr}</Text>
                      </View>
                    </View>

                    <View style={styles.txAmountCol}>
                      <Text
                        style={[
                          styles.txAmountText,
                          { color: isPositive ? Palette.forestGreenDark : '#DC2626' },
                        ]}
                      >
                        {isPositive ? '+' : '-'}
                        {Number(tx.amount).toLocaleString()}
                      </Text>
                      <Text style={styles.txCurrencyText}>{tx.currency}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Overflow Options Modal Menu */}
      <Modal visible={isMenuOpen} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsMenuOpen(false)}
        >
          <View style={[styles.menuSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.menuHeaderIndicator} />

            {!fund.isDefault && !isArchived && (
              <TouchableOpacity style={styles.menuOption} onPress={handleSetDefault}>
                <Ionicons name="star-outline" size={20} color={Palette.forestGreenDark} />
                <Text style={styles.menuOptionText}>Set as Default Fund</Text>
              </TouchableOpacity>
            )}

            {!isArchived ? (
              <TouchableOpacity style={styles.menuOption} onPress={handleArchive}>
                <Ionicons name="archive-outline" size={20} color="#B45309" />
                <Text style={[styles.menuOptionText, { color: '#B45309' }]}>Archive Fund</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.menuOption} onPress={handleUnarchive}>
                <Ionicons name="refresh-outline" size={20} color={Palette.forestGreenDark} />
                <Text style={styles.menuOptionText}>Restore from Archive</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.menuOption} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
              <Text style={[styles.menuOptionText, { color: '#DC2626' }]}>Delete Fund</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuOption, styles.cancelOption]}
              onPress={() => setIsMenuOpen(false)}
            >
              <Text style={styles.cancelOptionText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.warmCream,
    padding: Spacing.four,
  },
  loadingText: {
    marginTop: Spacing.two,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  returnButton: {
    marginTop: Spacing.four,
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 10,
  },
  returnButtonText: {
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
  backButton: {
    padding: Spacing.one,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  navButton: {
    padding: Spacing.one,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
  },
  heroCard: {
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  heroCardArchived: {
    opacity: 0.7,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIconSquircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgesCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
    textTransform: 'uppercase',
  },
  archivedBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  archivedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
  },
  heroBalanceSection: {
    marginTop: Spacing.four,
  },
  heroBalanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
  },
  heroCurrency: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  notesBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Palette.forestGreenLight,
    padding: Spacing.three,
    borderRadius: 12,
    marginTop: Spacing.three,
    gap: 8,
  },
  notesText: {
    flex: 1,
    fontSize: 12,
    color: Palette.forestGreenDark,
    lineHeight: 17,
  },
  heroBalanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginTop: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  toolbarButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  toolbarButtonDisabled: {
    opacity: 0.45,
  },
  toolbarButtonTextDisabled: {
    color: Palette.textSecondary,
  },
  breakdownCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginTop: Spacing.four,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  breakdownTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  breakdownSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  emptyBreakdown: {
    paddingVertical: Spacing.two,
  },
  emptyBreakdownText: {
    fontSize: 13,
    color: Palette.textSecondary,
    fontStyle: 'italic',
  },
  accountsBreakdownList: {
    gap: Spacing.two,
  },
  breakdownItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  breakdownItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.forestGreen,
  },
  breakdownAccountName: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  breakdownAccountPercent: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  breakdownAccountAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  ledgerSection: {
    marginTop: Spacing.four,
  },
  ledgerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  ledgerSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  ledgerCountText: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  emptyLedger: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  emptyLedgerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
    marginTop: Spacing.two,
  },
  emptyLedgerSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  txList: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    overflow: 'hidden',
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  txIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  txMainInfo: {
    flex: 1,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  txMetaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  txAccountBadge: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  txContactBadge: {
    fontSize: 11,
    color: Palette.forestGreen,
    fontWeight: '500',
  },
  txDate: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontSize: 14,
    fontWeight: '700',
  },
  txCurrencyText: {
    fontSize: 10,
    color: Palette.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  menuHeaderIndicator: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
    alignSelf: 'center',
    marginBottom: Spacing.three,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    gap: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  menuOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  cancelOption: {
    justifyContent: 'center',
    borderBottomWidth: 0,
    marginTop: Spacing.two,
  },
  cancelOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
});
