import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import {
  useArchivePerson,
  useDeletePerson,
  usePerson,
  usePersonDebtSummary,
  usePersonTransactions,
  useUnarchivePerson,
} from '@/features/people/hooks/use-people';
import type { Transaction } from '@/features/transactions/types/transactions.types';
import { appAlert } from '@/providers/alert-provider';
import { TransactionType } from '@/types/enums';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function PersonDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: person, isLoading: loadingPerson, refetch: refetchPerson } = usePerson(id || '');
  const {
    data: debtSummary,
    isLoading: loadingDebt,
    refetch: refetchDebt,
  } = usePersonDebtSummary(id || '');
  const {
    data: txData,
    isLoading: loadingTxs,
    refetch: refetchTxs,
  } = usePersonTransactions(id || '');

  const archiveMutation = useArchivePerson();
  const unarchiveMutation = useUnarchivePerson();
  const deleteMutation = useDeletePerson();

  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isMoreActionsOpen, setIsMoreActionsOpen] = useState(false);

  const transactions = (txData?.items as unknown as Transaction[]) || [];
  const isRefreshing = loadingPerson || loadingDebt || loadingTxs;

  const handleRefresh = async () => {
    await Promise.all([refetchPerson(), refetchDebt(), refetchTxs()]);
  };

  const netBalance = debtSummary?.netBalance ?? 0;
  const isArchived = Boolean(person?.archivedAt);

  const handleArchiveToggle = async () => {
    if (!id) return;
    setIsOptionsOpen(false);

    if (!isArchived && Math.abs(netBalance) > 0.001) {
      appAlert({
        title: 'Active Balance',
        message: `Cannot archive contact with an active balance (${netBalance.toLocaleString()}). Settle all debts first.`,
      });
      return;
    }

    try {
      if (isArchived) {
        await unarchiveMutation.mutateAsync(id);
        appAlert({ title: 'Contact Unarchived', message: `${person?.name} is active again.` });
      } else {
        await archiveMutation.mutateAsync(id);
        appAlert({ title: 'Contact Archived', message: `${person?.name} has been archived.` });
      }
    } catch (err: unknown) {
      appAlert({
        title: 'Action Failed',
        message: err instanceof Error ? err.message : 'Failed to update contact status.',
      });
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setIsOptionsOpen(false);

    if (Math.abs(netBalance) > 0.001) {
      appAlert({
        title: 'Active Balance',
        message: 'Cannot delete a contact with an outstanding balance. Settle debts first.',
      });
      return;
    }

    if (transactions.length > 0) {
      appAlert({
        title: 'Transaction History Exists',
        message: `Cannot delete ${person?.name} because they have transaction history. You can archive them instead to preserve financial records.`,
      });
      return;
    }

    try {
      await deleteMutation.mutateAsync(id);
      appAlert({ title: 'Contact Deleted', message: 'The contact was removed.' });
      router.back();
    } catch (err: unknown) {
      appAlert({
        title: 'Delete Failed',
        message: err instanceof Error ? err.message : 'Could not delete contact.',
      });
    }
  };

  if (loadingPerson && !person) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  const initials = (person?.name || 'Contact')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const isDebt = item.type === TransactionType.DEBT;
    const isRepayment = item.type === TransactionType.ADJUSTMENT;
    const isGift = item.type === TransactionType.GIFT;
    const isWriteOff = item.type === TransactionType.WRITE_OFF;

    let typeLabel = 'Transaction';
    let iconName: IconName = 'receipt-outline';
    let iconColor: string = Palette.forestGreenDark;
    let iconBg: string = Palette.forestGreenLight;

    if (isDebt) {
      if (item.amount > 0) {
        typeLabel = 'Lent Money';
        iconName = 'arrow-up-circle-outline';
        iconColor = Palette.forestGreenDark;
        iconBg = Palette.forestGreenLight;
      } else {
        typeLabel = 'Borrowed Money';
        iconName = 'arrow-down-circle-outline';
        iconColor = '#DC2626';
        iconBg = '#FEF2F2';
      }
    } else if (isRepayment) {
      typeLabel = item.amount > 0 ? 'Repayment Received' : 'Repayment Paid';
      iconName = 'checkmark-done-circle-outline';
      iconColor = Palette.forestGreenDark;
      iconBg = Palette.forestGreenLight;
    } else if (isGift) {
      typeLabel = 'Gift';
      iconName = 'gift-outline';
      iconColor = '#8B5CF6';
      iconBg = '#F3E8FF';
    } else if (isWriteOff) {
      typeLabel = 'Debt Forgiven';
      iconName = 'hand-left-outline';
      iconColor = '#D97706';
      iconBg = '#FEF3C7';
    }

    const txDate = item.date ? new Date(item.date).toLocaleDateString() : '';

    return (
      <View style={styles.txRow}>
        <View style={[styles.txIconBubble, { backgroundColor: iconBg }]}>
          <Ionicons name={iconName} size={18} color={iconColor} />
        </View>

        <View style={styles.txDetails}>
          <Text style={styles.txTypeTitle}>{typeLabel}</Text>
          <Text style={styles.txNote} numberOfLines={1}>
            {item.description || txDate}
          </Text>
          <Text style={styles.txDateText}>{txDate}</Text>
        </View>

        <View style={styles.txAmountCol}>
          <Text
            style={[
              styles.txAmountText,
              { color: item.amount >= 0 ? Palette.forestGreenDark : '#DC2626' },
            ]}
          >
            {item.amount > 0 ? `+${item.amount.toLocaleString()}` : item.amount.toLocaleString()}{' '}
            {item.currency || 'XAF'}
          </Text>
        </View>
      </View>
    );
  };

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
          {person?.name || 'Contact Details'}
        </Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setIsOptionsOpen(true)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Contact Options"
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={Palette.forestGreenDark} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransactionItem}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
          />
        }
        ListHeaderComponent={
          <>
            {/* Contact Profile Banner */}
            <View style={styles.profileCard}>
              <View style={styles.profileTopRow}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
                <View style={styles.profileInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.profileName}>{person?.name}</Text>
                    {isArchived && (
                      <View style={styles.archivedPill}>
                        <Text style={styles.archivedPillText}>Archived</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.relBadge}>
                    <Text style={styles.relBadgeText}>{person?.relationship || 'Contact'}</Text>
                  </View>
                </View>
              </View>

              {Boolean(person?.notes) && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesText}>{person?.notes}</Text>
                </View>
              )}
            </View>

            {/* Dynamic Net Balance Card */}
            <View style={styles.netBalanceCard}>
              <Text style={styles.balanceHeaderLabel}>NET DEBT POSITION</Text>
              <Text
                style={[
                  styles.balanceAmount,
                  {
                    color:
                      netBalance === 0
                        ? Palette.forestGreenDark
                        : netBalance > 0
                          ? Palette.forestGreenDark
                          : '#DC2626',
                  },
                ]}
              >
                {netBalance === 0
                  ? 'All Settled Up'
                  : netBalance > 0
                    ? `+${netBalance.toLocaleString()} XAF`
                    : `-${Math.abs(netBalance).toLocaleString()} XAF`}
              </Text>
              <Text style={styles.balanceStatusSubtext}>
                {netBalance === 0
                  ? 'No outstanding financial obligations.'
                  : netBalance > 0
                    ? `${person?.name} currently owes you money.`
                    : `You currently owe ${person?.name} money.`}
              </Text>

              <View style={styles.metricsRow}>
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>LENT</Text>
                  <Text style={styles.metricVal}>
                    {(debtSummary?.totalLent ?? 0).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>BORROWED</Text>
                  <Text style={styles.metricVal}>
                    {(debtSummary?.totalBorrowed ?? 0).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>REPAID</Text>
                  <Text style={styles.metricVal}>
                    {(debtSummary?.totalRepaid ?? 0).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricCol}>
                  <Text style={styles.metricLabel}>WRITTEN OFF</Text>
                  <Text style={styles.metricVal}>
                    {(debtSummary?.totalWrittenOff ?? 0).toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>

            {/* Primary Action Buttons */}
            <View style={styles.actionButtonsRow}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push(`/people/${id}/lend`)}
                activeOpacity={0.8}
              >
                <View
                  style={[styles.actionIconSquircle, { backgroundColor: Palette.forestGreenDark }]}
                >
                  <Ionicons name="arrow-up-outline" size={18} color={Palette.white} />
                </View>
                <Text style={styles.actionBtnLabel}>Lend</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push(`/people/${id}/borrow`)}
                activeOpacity={0.8}
              >
                <View style={[styles.actionIconSquircle, { backgroundColor: '#B91C1C' }]}>
                  <Ionicons name="arrow-down-outline" size={18} color={Palette.white} />
                </View>
                <Text style={styles.actionBtnLabel}>Borrow</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push(`/people/${id}/repay`)}
                activeOpacity={0.8}
              >
                <View style={[styles.actionIconSquircle, { backgroundColor: '#047857' }]}>
                  <Ionicons name="checkmark-done" size={18} color={Palette.white} />
                </View>
                <Text style={styles.actionBtnLabel}>Repay</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => setIsMoreActionsOpen(true)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.actionIconSquircle,
                    {
                      backgroundColor: Palette.warmCream,
                      borderWidth: 1,
                      borderColor: Palette.cardBorder,
                    },
                  ]}
                >
                  <Ionicons name="ellipsis-horizontal" size={18} color={Palette.forestGreenDark} />
                </View>
                <Text style={styles.actionBtnLabel}>More</Text>
              </TouchableOpacity>
            </View>

            {/* Section Header */}
            <View style={styles.timelineHeaderRow}>
              <Text style={styles.timelineSectionTitle}>ACTIVITY & DEBT LEDGER</Text>
              <Text style={styles.txCountBadge}>{transactions.length} records</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="document-text-outline" size={44} color={Palette.textSecondary} />
            <Text style={styles.emptyTitle}>No Transactions Yet</Text>
            <Text style={styles.emptySubtitle}>
              Lend, borrow, or record a repayment using the action buttons above to begin tracking
              financial history with {person?.name}.
            </Text>
          </View>
        }
      />

      {/* More Actions Modal (Gift & Write-off) */}
      <Modal
        visible={isMoreActionsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsMoreActionsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsMoreActionsOpen(false)}
        >
          <View style={styles.sheetContent}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>More Financial Actions</Text>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => {
                setIsMoreActionsOpen(false);
                router.push(`/people/${id}/gift`);
              }}
            >
              <View style={[styles.sheetIconBubble, { backgroundColor: '#F3E8FF' }]}>
                <Ionicons name="gift-outline" size={20} color="#8B5CF6" />
              </View>
              <View style={styles.sheetOptionTexts}>
                <Text style={styles.sheetOptionTitle}>Record Gift</Text>
                <Text style={styles.sheetOptionDesc}>Gift given or received (debt neutral)</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => {
                setIsMoreActionsOpen(false);
                router.push(`/people/${id}/write-off`);
              }}
            >
              <View style={[styles.sheetIconBubble, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="hand-left-outline" size={20} color="#D97706" />
              </View>
              <View style={styles.sheetOptionTexts}>
                <Text style={styles.sheetOptionTitle}>Forgive / Write-Off Debt</Text>
                <Text style={styles.sheetOptionDesc}>Reconcile balance without cash movement</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.textSecondary} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 3-Dots Contact Options Modal */}
      <Modal
        visible={isOptionsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOptionsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsOptionsOpen(false)}
        >
          <View style={styles.sheetContent}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Manage Contact</Text>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => {
                setIsOptionsOpen(false);
                router.push(`/people/${id}/edit`);
              }}
            >
              <View style={[styles.sheetIconBubble, { backgroundColor: Palette.forestGreenLight }]}>
                <Ionicons name="create-outline" size={20} color={Palette.forestGreenDark} />
              </View>
              <View style={styles.sheetOptionTexts}>
                <Text style={styles.sheetOptionTitle}>Edit Contact Details</Text>
                <Text style={styles.sheetOptionDesc}>Change name, relationship or notes</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetOption} onPress={handleArchiveToggle}>
              <View style={[styles.sheetIconBubble, { backgroundColor: Palette.warmCream }]}>
                <Ionicons
                  name={isArchived ? 'refresh-outline' : 'archive-outline'}
                  size={20}
                  color={Palette.forestGreenDark}
                />
              </View>
              <View style={styles.sheetOptionTexts}>
                <Text style={styles.sheetOptionTitle}>
                  {isArchived ? 'Unarchive Contact' : 'Archive Contact'}
                </Text>
                <Text style={styles.sheetOptionDesc}>
                  {isArchived
                    ? 'Restore to active contact list'
                    : 'Hide from active pickers (requires zero debt)'}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetOption} onPress={handleDelete}>
              <View style={[styles.sheetIconBubble, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="trash-outline" size={20} color="#DC2626" />
              </View>
              <View style={styles.sheetOptionTexts}>
                <Text style={[styles.sheetOptionTitle, { color: '#DC2626' }]}>Delete Contact</Text>
                <Text style={styles.sheetOptionDesc}>Permitted only if 0 transactions exist</Text>
              </View>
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
  center: {
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
    maxWidth: 220,
  },
  menuButton: {
    padding: Spacing.one,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  profileCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  archivedPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  archivedPillText: {
    fontSize: 11,
    color: Palette.textSecondary,
    fontWeight: '600',
  },
  relBadge: {
    backgroundColor: Palette.warmCream,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  relBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  notesContainer: {
    marginTop: Spacing.three,
    paddingTop: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  notesText: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
  },
  netBalanceCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
  },
  balanceHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  balanceStatusSubtext: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginBottom: Spacing.four,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  metricCol: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  metricVal: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    height: 24,
    backgroundColor: Palette.cardBorder,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.four,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Palette.white,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: 6,
  },
  actionIconSquircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  timelineSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
  },
  txCountBadge: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    padding: Spacing.three,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.two,
    gap: 12,
  },
  txIconBubble: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txDetails: {
    flex: 1,
  },
  txTypeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 2,
  },
  txNote: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  txDateText: {
    fontSize: 10,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: Palette.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.four,
    marginTop: Spacing.two,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 280,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.four,
    paddingBottom: 40,
    paddingTop: Spacing.two,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
    alignSelf: 'center',
    marginBottom: Spacing.three,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: Spacing.three,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  sheetIconBubble: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionTexts: {
    flex: 1,
  },
  sheetOptionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 2,
  },
  sheetOptionDesc: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
});
