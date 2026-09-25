import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { getPlaceTypeIcon, getPlaceTypeLabel } from '@/features/places/components/place-card';
import { PlaceCategoryBreakdown } from '@/features/places/components/place-category-breakdown';
import { PlaceKpiCards } from '@/features/places/components/place-kpi-cards';
import {
  useArchivePlace,
  useDeletePlace,
  usePlace,
  usePlaceSummary,
  useUnarchivePlace,
} from '@/features/places/hooks/use-places';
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

export default function PlaceDetailScreen() {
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

  const { data: place, isLoading: isPlaceLoading, refetch: refetchPlace } = usePlace(id);

  const {
    data: summary,
    isLoading: isSummaryLoading,
    refetch: refetchSummary,
  } = usePlaceSummary(id);

  const {
    data: paginatedTx,
    isLoading: isTxLoading,
    refetch: refetchTx,
  } = useTransactions({ placeId: id, limit: 100 });

  const placeTransactions = paginatedTx?.items ?? [];

  // Mutations
  const archiveMutation = useArchivePlace();
  const unarchiveMutation = useUnarchivePlace();
  const deleteMutation = useDeletePlace();
  const reverseMutation = useReverseTransaction();

  // State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [detailSheetVisible, setDetailSheetVisible] = useState(false);
  const [reversalModalVisible, setReversalModalVisible] = useState(false);

  const isArchived = Boolean(place?.archivedAt);
  const themeColor = place?.color || Palette.forestGreen;
  const typeIcon = getPlaceTypeIcon(place?.type);
  const typeLabel = getPlaceTypeLabel(place?.type);

  // Refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchPlace(), refetchSummary(), refetchTx()]);
    setIsRefreshing(false);
  };

  // Archive / Unarchive
  const handleToggleArchive = async () => {
    if (!place) return;
    setIsMenuOpen(false);
    try {
      if (isArchived) {
        await unarchiveMutation.mutateAsync(place.id);
        appAlert({
          title: 'Place Restored',
          message: `'${place.name}' is now active again.`,
        });
      } else {
        await archiveMutation.mutateAsync(place.id);
        appAlert({
          title: 'Place Archived',
          message: `'${place.name}' has been archived.`,
        });
      }
      refetchPlace();
    } catch (err: any) {
      appAlert({
        title: 'Action Failed',
        message: err?.message || 'Failed to update place archive status.',
        type: 'error',
      });
    }
  };

  // Delete Place with UC-605 Guard
  const handleDeletePlace = () => {
    if (!place) return;
    setIsMenuOpen(false);
    appAlert({
      title: 'Delete Place',
      message: `Are you sure you want to delete '${place.name}'? Places with transaction history cannot be deleted.`,
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(place.id);
              appAlert({
                title: 'Place Deleted',
                message: `'${place.name}' was removed.`,
              });
              router.replace('/places' as any);
            } catch (err: any) {
              appAlert({
                title: 'Cannot Delete Place',
                message:
                  err?.message ||
                  'This place has transaction history and cannot be deleted. You can archive it instead to preserve audit logs.',
                type: 'warning',
              });
            }
          },
        },
      ],
    });
  };

  // Reversal Execution
  const handleConfirmReversal = async (reason: string) => {
    if (!selectedTx) return;
    try {
      await reverseMutation.mutateAsync({
        id: selectedTx.id,
        payload: { reason },
      });
      setReversalModalVisible(false);
      setDetailSheetVisible(false);
      setSelectedTx(null);
      handleRefresh();
      appAlert({
        title: 'Transaction Reversed',
        message: 'A compensating reversal transaction has been created in the ledger.',
      });
    } catch (err: any) {
      appAlert({
        title: 'Reversal Failed',
        message: err?.message || 'Could not reverse the transaction.',
        type: 'error',
      });
    }
  };

  if (isPlaceLoading && !place) {
    return (
      <View style={[styles.loadingScreen, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
        <Text style={styles.loadingText}>Loading place report...</Text>
      </View>
    );
  }

  if (!place) {
    return (
      <View style={[styles.loadingScreen, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.notFoundTitle}>Place Not Found</Text>
        <TouchableOpacity
          style={styles.backHomeBtn}
          onPress={() => router.replace('/places' as any)}
        >
          <Text style={styles.backHomeBtnText}>Back to Places</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.navBtn}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>

        <Text style={styles.topBarTitle} numberOfLines={1}>
          {place.name}
        </Text>

        <TouchableOpacity
          onPress={() => setIsMenuOpen(true)}
          style={styles.navBtn}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="More options"
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={Palette.forestGreenDark} />
        </TouchableOpacity>
      </View>

      {/* Main Content List */}
      <FlatList
        data={placeTransactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {/* Hero Card */}
            <View style={[styles.heroCard, { borderColor: themeColor + '30' }]}>
              {/* Colored Accent Banner */}
              <View style={[styles.heroBanner, { backgroundColor: themeColor }]}>
                <View style={styles.heroTopRow}>
                  <View style={styles.typeBadge}>
                    <Ionicons name={typeIcon} size={14} color="#FFFFFF" />
                    <Text style={styles.typeBadgeText}>{typeLabel}</Text>
                  </View>

                  {isArchived && (
                    <View style={styles.heroArchivedBadge}>
                      <Text style={styles.heroArchivedText}>ARCHIVED</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.heroTitle} numberOfLines={2}>
                  {place.name}
                </Text>

                {place.description ? (
                  <Text style={styles.heroDescription} numberOfLines={3}>
                    {place.description}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Financial KPI Cards (UC-606) */}
            <PlaceKpiCards summary={summary} currency={currency} />

            {/* Category Breakdown (UC-606) */}
            <PlaceCategoryBreakdown transactions={placeTransactions} currency={currency} />

            {/* Transactions Section Title */}
            <View style={styles.txSectionHeader}>
              <View style={styles.txTitleRow}>
                <Ionicons name="receipt-outline" size={16} color={Palette.forestGreen} />
                <Text style={styles.txSectionTitle}>LOCATION LEDGER</Text>
              </View>
              <Text style={styles.txCount}>
                {placeTransactions.length} {placeTransactions.length === 1 ? 'entry' : 'entries'}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TransactionRowItem
            transaction={item}
            onPress={(tx) => {
              setSelectedTx(tx);
              setDetailSheetVisible(true);
            }}
          />
        )}
        ListEmptyComponent={
          isTxLoading ? (
            <ActivityIndicator size="small" color={Palette.forestGreen} style={{ marginTop: 24 }} />
          ) : (
            <View style={styles.emptyTxBox}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="file-tray-outline" size={32} color={Palette.textMuted} />
              </View>
              <Text style={styles.emptyTxTitle}>No entries recorded here yet</Text>
              <Text style={styles.emptyTxSub}>
                Transactions assigned to this location will appear in this audit ledger.
              </Text>
              <TouchableOpacity
                style={styles.emptyLogBtn}
                onPress={() => router.push(`/places/${place.id}/add-transaction` as any)}
              >
                <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
                <Text style={styles.emptyLogBtnText}>Log Expense at this Place</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />

      {/* Floating Action Button: Add Transaction */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        onPress={() => router.push(`/places/${place.id}/add-transaction` as any)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Add transaction to place"
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
        <Text style={styles.fabText}>Add Entry</Text>
      </TouchableOpacity>

      {/* Options Menu Modal */}
      <Modal
        visible={isMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
                <View style={styles.sheetHandle} />
                <Text style={styles.sheetTitle} numberOfLines={1}>
                  {place.name}
                </Text>

                {/* Edit */}
                <TouchableOpacity
                  style={styles.sheetOption}
                  onPress={() => {
                    setIsMenuOpen(false);
                    router.push(`/places/${place.id}/edit` as any);
                  }}
                >
                  <Ionicons name="pencil-outline" size={20} color={Palette.forestGreenDark} />
                  <Text style={styles.sheetOptionText}>Edit Place</Text>
                </TouchableOpacity>

                {/* Archive / Restore */}
                <TouchableOpacity style={styles.sheetOption} onPress={handleToggleArchive}>
                  <Ionicons
                    name={isArchived ? 'refresh-outline' : 'archive-outline'}
                    size={20}
                    color={Palette.forestGreenDark}
                  />
                  <Text style={styles.sheetOptionText}>
                    {isArchived ? 'Restore Place' : 'Archive Place'}
                  </Text>
                </TouchableOpacity>

                {/* Delete */}
                <TouchableOpacity
                  style={[styles.sheetOption, styles.sheetOptionDestructive]}
                  onPress={handleDeletePlace}
                >
                  <Ionicons name="trash-outline" size={20} color="#DC2626" />
                  <Text style={[styles.sheetOptionText, { color: '#DC2626' }]}>Delete Place</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Transaction Detail Bottom Sheet */}
      <TransactionDetailSheet
        transaction={selectedTx}
        visible={detailSheetVisible}
        onClose={() => {
          setDetailSheetVisible(false);
          setSelectedTx(null);
        }}
        onOpenReversal={(tx) => {
          setSelectedTx(tx);
          setDetailSheetVisible(false);
          setReversalModalVisible(true);
        }}
      />

      {/* Reversal Confirmation Modal */}
      <TransactionReversalModal
        transaction={selectedTx}
        visible={reversalModalVisible}
        isPending={reverseMutation.isPending}
        onClose={() => {
          setReversalModalVisible(false);
          setSelectedTx(null);
        }}
        onConfirm={handleConfirmReversal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: Palette.warmCream,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: 8,
  },
  backHomeBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Palette.forestGreen,
    borderRadius: 20,
  },
  backHomeBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: Palette.warmCream,
    borderBottomWidth: 1,
    borderBottomColor: '#EBE5DE',
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  scrollContent: {
    padding: 16,
  },
  headerBlock: {
    marginBottom: 8,
  },
  heroCard: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  heroBanner: {
    padding: 20,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heroArchivedBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  heroArchivedText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  heroDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 18,
  },
  txSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  txTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  txSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
  },
  txCount: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textMuted,
  },
  emptyTxBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginTop: 8,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FAF7F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTxTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 6,
  },
  emptyTxSub: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  emptyLogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  emptyLogBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.forestGreen,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0DBD3',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    marginBottom: 16,
    textAlign: 'center',
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F0EB',
  },
  sheetOptionDestructive: {
    borderBottomWidth: 0,
  },
  sheetOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
});
