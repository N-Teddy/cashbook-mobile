import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { LedgerFilterBar } from '@/features/transactions/components/ledger-filter-bar';
import {
  LedgerKpiBanner,
  type LedgerPeriod,
} from '@/features/transactions/components/ledger-kpi-banner';
import { QuickAddTxSheet } from '@/features/transactions/components/quick-add-tx-sheet';
import { TransactionDetailSheet } from '@/features/transactions/components/transaction-detail-sheet';
import { TransactionReversalModal } from '@/features/transactions/components/transaction-reversal-modal';
import { TransactionRowItem } from '@/features/transactions/components/transaction-row-item';
import type { FilterPill } from '@/features/transactions/constants/ledger.constants';
import {
  useReverseTransaction,
  useTransactions,
} from '@/features/transactions/hooks/use-transactions';
import type {
  QueryTransactionsParams,
  Transaction,
} from '@/features/transactions/types/transactions.types';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { TransactionType } from '@/types/enums';

interface TransactionSection {
  title: string;
  dateKey: string;
  netAmount: number;
  data: Transaction[];
}

export default function LedgerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  // Active space & currency
  const { data: profiles = [] } = useProfiles();
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0];
  const currency = activeProfile?.currency?.toUpperCase() || 'XAF';

  // Filters & State
  const [selectedPill, setSelectedPill] = useState<FilterPill>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [period, setPeriod] = useState<LedgerPeriod>('this_month');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [detailSheetVisible, setDetailSheetVisible] = useState(false);
  const [reversalModalVisible, setReversalModalVisible] = useState(false);
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  // Compute startDate for "this_month"
  const startDate = useMemo(() => {
    if (period === 'this_month') {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    }
    return undefined;
  }, [period]);

  // Map FilterPill to TransactionType for query
  const queryType = useMemo(() => {
    switch (selectedPill) {
      case 'Expenses':
        return TransactionType.EXPENSE;
      case 'Income':
        return TransactionType.INCOME;
      case 'Transfers':
        return TransactionType.TRANSFER;
      default:
        return undefined;
    }
  }, [selectedPill]);

  // Query transactions
  const queryParams: QueryTransactionsParams = useMemo(
    () => ({
      type: queryType,
      startDate,
      search: searchQuery.trim() || undefined,
      limit: 100,
    }),
    [queryType, startDate, searchQuery],
  );

  const { data: paginatedData, isLoading, isRefetching, refetch } = useTransactions(queryParams);

  const rawTransactions = paginatedData?.items ?? [];

  // Client-side filtering for 'Debts' pill or fine-grained filtering
  const filteredTransactions = useMemo(() => {
    if (selectedPill === 'Debts') {
      return rawTransactions.filter(
        (tx) =>
          tx.type === TransactionType.DEBT ||
          tx.type === TransactionType.GIFT ||
          tx.type === TransactionType.WRITE_OFF,
      );
    }
    return rawTransactions;
  }, [rawTransactions, selectedPill]);

  // Calculate Inflow & Outflow totals for KPI Banner
  const { totalInflow, totalOutflow } = useMemo(() => {
    let inflow = 0;
    let outflow = 0;

    for (const tx of filteredTransactions) {
      if (tx.isReversed) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.type === TransactionType.INCOME) {
        inflow += amt;
      } else if (tx.type === TransactionType.EXPENSE) {
        outflow += amt;
      }
    }

    return { totalInflow: inflow, totalOutflow: outflow };
  }, [filteredTransactions]);

  // Group transactions by date into sections
  const sections: TransactionSection[] = useMemo(() => {
    const map = new Map<string, { title: string; netAmount: number; data: Transaction[] }>();

    const todayStr = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    for (const tx of filteredTransactions) {
      const txDate = new Date(tx.date);
      const dateKey = txDate.toISOString().slice(0, 10);
      const txDateStr = txDate.toDateString();

      let title = txDate.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      if (txDateStr === todayStr) {
        title = 'Today';
      } else if (txDateStr === yesterdayStr) {
        title = 'Yesterday';
      }

      const existing = map.get(dateKey);
      const amt = Number(tx.amount) || 0;
      let diff = 0;
      if (!tx.isReversed) {
        if (tx.type === TransactionType.INCOME) diff = amt;
        else if (tx.type === TransactionType.EXPENSE) diff = -amt;
      }

      if (existing) {
        existing.data.push(tx);
        existing.netAmount += diff;
      } else {
        map.set(dateKey, {
          title,
          netAmount: diff,
          data: [tx],
        });
      }
    }

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([dateKey, val]) => ({
        dateKey,
        title: val.title,
        netAmount: val.netAmount,
        data: val.data,
      }));
  }, [filteredTransactions]);

  // Reverse Transaction Mutation
  const reverseMutation = useReverseTransaction();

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
      refetch();
    } catch (err: any) {
      throw err;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.screenSubtitle}>FINANCIAL TIMELINE</Text>
          <Text style={styles.screenTitle}>Ledger</Text>
        </View>

        <TouchableOpacity
          style={styles.headerAddBtn}
          onPress={() => setQuickAddVisible(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add Transaction"
          hitSlop={8}
        >
          <Ionicons name="add" size={24} color={Palette.white} />
        </TouchableOpacity>
      </View>

      {/* Main List */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionRowItem transaction={item} onPress={handleOpenDetail} />
        )}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title.toUpperCase()}</Text>
            {section.netAmount !== 0 && (
              <Text
                style={[
                  styles.sectionNetText,
                  { color: section.netAmount > 0 ? '#16A34A' : Palette.textSecondary },
                ]}
              >
                {section.netAmount > 0 ? '+' : ''}
                {section.netAmount.toLocaleString()} {currency}
              </Text>
            )}
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.headerSection}>
            {/* KPI Banner */}
            <LedgerKpiBanner
              totalInflow={totalInflow}
              totalOutflow={totalOutflow}
              currency={currency}
              period={period}
              onPeriodChange={setPeriod}
            />

            {/* Filter Bar (Search + Pills) */}
            <LedgerFilterBar
              selectedPill={selectedPill}
              onSelectPill={setSelectedPill}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Palette.forestGreen} />
              <Text style={styles.loadingText}>Loading ledger records...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="receipt-outline" size={36} color={Palette.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Transactions Found</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? 'No entries matched your search query.'
                  : `No ${selectedPill !== 'All' ? selectedPill.toLowerCase() : ''} entries recorded for this period.`}
              </Text>
              <TouchableOpacity
                style={styles.emptyActionBtn}
                onPress={() => setQuickAddVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={18} color={Palette.white} />
                <Text style={styles.emptyActionBtnText}>Record First Entry</Text>
              </TouchableOpacity>
            </View>
          )
        }
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[Palette.forestGreen]}
            tintColor={Palette.forestGreen}
          />
        }
      />

      {/* Transaction Detail Sheet */}
      <TransactionDetailSheet
        visible={detailSheetVisible}
        transaction={selectedTx}
        onClose={() => setDetailSheetVisible(false)}
        onOpenReversal={handleOpenReversal}
      />

      {/* Immutable Reversal Reason Modal */}
      <TransactionReversalModal
        visible={reversalModalVisible}
        transaction={selectedTx}
        onClose={() => setReversalModalVisible(false)}
        onConfirm={handleConfirmReversal}
        isPending={reverseMutation.isPending}
      />

      {/* Quick Add Transaction Sheet */}
      <QuickAddTxSheet
        visible={quickAddVisible}
        onClose={() => setQuickAddVisible(false)}
        currency={currency}
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  screenSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  headerAddBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.forestGreen,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  listContent: {
    paddingBottom: 90,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
  },
  sectionNetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    marginTop: 10,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
    maxWidth: 260,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.forestGreen,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  emptyActionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
  },
});
