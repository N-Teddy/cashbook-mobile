import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { CollectionCategoryBreakdown } from '@/features/collections/components/collection-category-breakdown';
import { CollectionKpiCards } from '@/features/collections/components/collection-kpi-cards';
import {
  useActivateFocus,
  useArchiveCollection,
  useCollection,
  useCollectionSummary,
  useDeactivateFocus,
  useDeleteCollection,
  useUnarchiveCollection,
} from '@/features/collections/hooks/use-collections';
import type { Collection } from '@/features/collections/types/collections.types';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { TransactionDetailSheet } from '@/features/transactions/components/transaction-detail-sheet';
import { TransactionReversalModal } from '@/features/transactions/components/transaction-reversal-modal';
import { TransactionRowItem } from '@/features/transactions/components/transaction-row-item';
import {
  useReverseTransaction,
  useTransactions,
} from '@/features/transactions/hooks/use-transactions';
import type { Transaction } from '@/features/transactions/types/transactions.types';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  // Queries
  const { data: profiles = [] } = useProfiles();
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0];
  const currency = activeProfile?.currency?.toUpperCase() || 'XAF';

  const {
    data: collection,
    isLoading: isCollectionLoading,
    refetch: refetchCollection,
  } = useCollection(id);

  const {
    data: summary,
    isLoading: isSummaryLoading,
    refetch: refetchSummary,
  } = useCollectionSummary(id);

  const {
    data: paginatedTx,
    isLoading: isTxLoading,
    refetch: refetchTx,
  } = useTransactions({ collectionId: id, limit: 100 });

  const collectionTransactions = paginatedTx?.items ?? [];

  // Mutations
  const activateFocusMutation = useActivateFocus();
  const deactivateFocusMutation = useDeactivateFocus();
  const archiveMutation = useArchiveCollection();
  const unarchiveMutation = useUnarchiveCollection();
  const deleteMutation = useDeleteCollection();
  const reverseMutation = useReverseTransaction();

  // State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [detailSheetVisible, setDetailSheetVisible] = useState(false);
  const [reversalModalVisible, setReversalModalVisible] = useState(false);

  const isFocus = Boolean(collection?.isFocus || collection?.isFocusMode);
  const isArchived = Boolean(collection?.archivedAt);
  const themeColor = collection?.color || Palette.forestGreen;

  // Format dates
  const dateRangeLabel = useMemo(() => {
    if (!collection?.startDate && !collection?.endDate) return null;
    const start = collection.startDate
      ? new Date(collection.startDate).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : null;
    const end = collection.endDate
      ? new Date(collection.endDate).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : null;

    if (start && end) return `${start} – ${end}`;
    if (start) return `Starts ${start}`;
    if (end) return `Until ${end}`;
    return null;
  }, [collection?.startDate, collection?.endDate]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchCollection(), refetchSummary(), refetchTx()]);
    setIsRefreshing(false);
  };

  // Toggle Focus Mode
  const handleToggleFocus = async () => {
    if (!collection) return;
    try {
      if (isFocus) {
        await deactivateFocusMutation.mutateAsync(collection.id);
        appAlert({
          title: 'Focus Deactivated',
          message: `Focus mode cleared for '${collection.name}'.`,
        });
      } else {
        await activateFocusMutation.mutateAsync(collection.id);
        appAlert({
          title: 'Focus Mode Active',
          message: `'${collection.name}' is now active. Subsequent transactions will automatically tag to this event.`,
        });
      }
      handleRefresh();
    } catch (err: any) {
      appAlert({
        title: 'Error',
        message: err?.message || 'Failed to update focus mode.',
        type: 'error',
      });
    }
  };

  // Archive / Unarchive
  const handleToggleArchive = async () => {
    if (!collection) return;
    setIsMenuOpen(false);
    try {
      if (isArchived) {
        await unarchiveMutation.mutateAsync(collection.id);
        appAlert({ title: 'Unarchived', message: `'${collection.name}' is now active.` });
      } else {
        await archiveMutation.mutateAsync(collection.id);
        appAlert({ title: 'Archived', message: `'${collection.name}' has been archived.` });
      }
      handleRefresh();
    } catch (err: any) {
      appAlert({ title: 'Error', message: err?.message, type: 'error' });
    }
  };

  // Delete Collection Guard (UC-505)
  const handleDelete = async () => {
    if (!collection) return;
    setIsMenuOpen(false);

    const txCount = summary?.transactionCount ?? collectionTransactions.length;
    if (txCount > 0) {
      Alert.alert(
        'Cannot Delete Collection',
        `This collection has ${txCount} recorded transaction(s). To preserve historical accounting audit trails, collections with transactions cannot be deleted.\n\nWould you like to archive it instead?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Archive Collection',
            onPress: handleToggleArchive,
          },
        ],
      );
      return;
    }

    Alert.alert(
      'Delete Collection',
      `Are you sure you want to permanently delete '${collection.name}'?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(collection.id);
              appAlert({ title: 'Deleted', message: 'Collection deleted successfully.' });
              router.back();
            } catch (err: any) {
              appAlert({ title: 'Delete Failed', message: err?.message, type: 'error' });
            }
          },
        },
      ],
    );
  };

  const handleOpenDetail = (tx: Transaction) => {
    setSelectedTx(tx);
    setDetailSheetVisible(true);
  };

  const handleOpenReversal = (tx: Transaction) => {
    setSelectedTx(tx);
    setReversalModalVisible(true);
  };

  const handleConfirmReversal = async (reason: string) => {
    if (!selectedTx) return;
    try {
      await reverseMutation.mutateAsync({
        id: selectedTx.id,
        payload: { reason },
      });
      appAlert({
        title: 'Transaction Reversed',
        message: `Successfully reversed entry #${selectedTx.id.slice(0, 8)}.`,
      });
      handleRefresh();
    } catch (err: any) {
      throw err;
    }
  };

  if (isCollectionLoading || !collection) {
    return (
      <View style={[styles.container, styles.centerLoader, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
        <Text style={styles.loadingText}>Loading collection details...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {collection.name}
        </Text>

        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => setIsMenuOpen(true)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Collection options"
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={Palette.forestGreenDark} />
        </TouchableOpacity>
      </View>

      {/* Main Content List */}
      <FlatList
        data={collectionTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionRowItem transaction={item} onPress={handleOpenDetail} />
        )}
        ListHeaderComponent={
          <View style={styles.dashboardHeader}>
            {/* Hero Event Banner */}
            <View style={[styles.heroBanner, { borderLeftColor: themeColor }]}>
              <View style={styles.heroTopRow}>
                <View style={styles.badgeRow}>
                  <View
                    style={[
                      styles.statusPill,
                      isArchived ? styles.statusPillArchived : styles.statusPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        isArchived ? styles.statusPillTextArchived : styles.statusPillTextActive,
                      ]}
                    >
                      {isArchived ? 'ARCHIVED' : 'ACTIVE EVENT'}
                    </Text>
                  </View>

                  {isFocus && (
                    <View style={styles.focusBadge}>
                      <Ionicons name="flash" size={11} color={Palette.amberDark} />
                      <Text style={styles.focusBadgeText}>FOCUS MODE</Text>
                    </View>
                  )}
                </View>

                {/* Focus Toggle Pill */}
                {!isArchived && (
                  <TouchableOpacity
                    style={[styles.focusActionBtn, isFocus && styles.focusActionBtnActive]}
                    onPress={handleToggleFocus}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={isFocus ? 'flash' : 'flash-outline'}
                      size={13}
                      color={isFocus ? Palette.white : Palette.textSecondary}
                    />
                    <Text style={[styles.focusActionText, isFocus && styles.focusActionTextActive]}>
                      {isFocus ? 'Focused' : 'Set Focus'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.collectionName}>{collection.name}</Text>
              {collection.description ? (
                <Text style={styles.collectionDescription}>{collection.description}</Text>
              ) : null}

              {dateRangeLabel && (
                <View style={styles.dateRangeBadge}>
                  <Ionicons name="calendar-outline" size={13} color={Palette.textSecondary} />
                  <Text style={styles.dateRangeText}>{dateRangeLabel}</Text>
                </View>
              )}
            </View>

            {/* Financial Summary KPIs */}
            <CollectionKpiCards summary={summary} currency={currency} />

            {/* Spending by Category Breakdown */}
            <CollectionCategoryBreakdown
              transactions={collectionTransactions}
              currency={currency}
            />

            {/* Section Title for Ledger */}
            <View style={styles.ledgerHeaderRow}>
              <Text style={styles.ledgerHeaderTitle}>EVENT TRANSACTIONS</Text>
              <Text style={styles.ledgerCountText}>{collectionTransactions.length} recorded</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          isTxLoading ? (
            <View style={styles.emptyWrap}>
              <ActivityIndicator size="small" color={Palette.forestGreen} />
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="receipt-outline" size={32} color={Palette.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Transactions Yet</Text>
              <Text style={styles.emptySubtitle}>
                Add transactions to this event to track your budget, expenses, and sponsorships.
              </Text>
            </View>
          )
        }
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[Palette.forestGreen]}
            tintColor={Palette.forestGreen}
          />
        }
      />

      {/* Sticky Bottom Bar CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={styles.addTxBtn}
          onPress={() => router.push(`/collections/${collection.id}/add-transaction` as any)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={20} color={Palette.white} />
          <Text style={styles.addTxBtnText}>Add Transaction</Text>
        </TouchableOpacity>
      </View>

      {/* 3-Dots Action Menu Modal */}
      <Modal
        visible={isMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
          <View style={styles.menuBackdrop}>
            <TouchableWithoutFeedback>
              <View style={[styles.menuCard, { paddingBottom: insets.bottom + 16 }]}>
                <View style={styles.menuHandle} />

                {/* Focus Toggle */}
                {!isArchived && (
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      setIsMenuOpen(false);
                      handleToggleFocus();
                    }}
                  >
                    <Ionicons
                      name={isFocus ? 'flash-off-outline' : 'flash-outline'}
                      size={20}
                      color={Palette.forestGreenDark}
                    />
                    <Text style={styles.menuItemText}>
                      {isFocus ? 'Deactivate Focus Mode' : 'Set as Active Focus Mode'}
                    </Text>
                  </TouchableOpacity>
                )}

                {/* Edit */}
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setIsMenuOpen(false);
                    router.push(`/collections/${collection.id}/edit` as any);
                  }}
                >
                  <Ionicons name="create-outline" size={20} color={Palette.forestGreenDark} />
                  <Text style={styles.menuItemText}>Edit Details</Text>
                </TouchableOpacity>

                {/* Archive / Unarchive */}
                <TouchableOpacity style={styles.menuItem} onPress={handleToggleArchive}>
                  <Ionicons
                    name={isArchived ? 'refresh-outline' : 'archive-outline'}
                    size={20}
                    color={Palette.forestGreenDark}
                  />
                  <Text style={styles.menuItemText}>
                    {isArchived ? 'Unarchive Collection' : 'Archive Collection'}
                  </Text>
                </TouchableOpacity>

                {/* Delete */}
                <TouchableOpacity
                  style={[styles.menuItem, styles.menuItemDelete]}
                  onPress={handleDelete}
                >
                  <Ionicons name="trash-outline" size={20} color="#DC2626" />
                  <Text style={styles.menuItemDeleteText}>Delete Collection</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Transaction Detail Sheet */}
      <TransactionDetailSheet
        visible={detailSheetVisible}
        transaction={selectedTx}
        onClose={() => setDetailSheetVisible(false)}
        onOpenReversal={handleOpenReversal}
      />

      {/* Immutable Reversal Modal */}
      <TransactionReversalModal
        visible={reversalModalVisible}
        transaction={selectedTx}
        onClose={() => setReversalModalVisible(false)}
        onConfirm={handleConfirmReversal}
        isPending={reverseMutation.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  centerLoader: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: Palette.textSecondary,
    marginTop: 12,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: Palette.warmCream,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    textAlign: 'center',
    marginHorizontal: 12,
    letterSpacing: -0.3,
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 90,
  },
  dashboardHeader: {
    paddingTop: 6,
  },
  heroBanner: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 18,
    borderLeftWidth: 6,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillActive: {
    backgroundColor: '#DCFCE7',
  },
  statusPillArchived: {
    backgroundColor: '#F3F4F6',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusPillTextActive: {
    color: '#16A34A',
  },
  statusPillTextArchived: {
    color: Palette.textMuted,
  },
  focusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Palette.amberLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  focusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.amberDark,
    letterSpacing: 0.5,
  },
  focusActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  focusActionBtnActive: {
    backgroundColor: Palette.amberDark,
    borderColor: Palette.amberDark,
  },
  focusActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
  focusActionTextActive: {
    color: Palette.white,
  },
  collectionName: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.4,
  },
  collectionDescription: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
    marginTop: 4,
  },
  dateRangeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.warmCream,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  dateRangeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  ledgerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 4,
  },
  ledgerHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
  },
  ledgerCountText: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Palette.warmCream,
    borderTopWidth: 1,
    borderTopColor: Palette.cardBorder,
  },
  addTxBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 16,
    backgroundColor: Palette.forestGreen,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  addTxBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.white,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  menuCard: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  menuHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
    alignSelf: 'center',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  menuItemDelete: {
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: Palette.warmCream,
  },
  menuItemDeleteText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
});
