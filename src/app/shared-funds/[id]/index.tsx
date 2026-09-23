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
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { usePeople } from '@/features/people/hooks/use-people';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import {
  useArchiveSharedFund,
  useCancelSharedFund,
  useDeleteSharedFund,
  usePromoteContributor,
  useRecordWithdrawal,
  useRefundContribution,
  useSharedFund,
  useUnarchiveSharedFund,
  useUpdateContributorName,
  useUpdateSharedFund,
} from '@/features/shared-funds/hooks/use-shared-funds';
import type {
  SharedFundContribution,
  SharedFundEntryType,
} from '@/features/shared-funds/types/shared-funds.types';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { SharedFundStatus } from '@/types/enums';

type SubTab = 'ledger' | 'contributors' | 'details';

export default function SharedFundDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeProfileId } = useAuth();

  const { data: sharedFund, isLoading, refetch } = useSharedFund(id || '');
  const { data: accounts = [] } = useAccounts();
  const { data: people = [] } = usePeople();
  const { data: profiles = [] } = useProfiles();

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const defaultCurrency =
    sharedFund?.defaultAccount?.currency || currentProfile?.currency?.toUpperCase() || 'XAF';

  // Sub tab state
  const [activeTab, setActiveTab] = useState<SubTab>('ledger');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Mutations
  const updateMutation = useUpdateSharedFund();
  const cancelMutation = useCancelSharedFund();
  const archiveMutation = useArchiveSharedFund();
  const unarchiveMutation = useUnarchiveSharedFund();
  const deleteMutation = useDeleteSharedFund();
  const updateNameMutation = useUpdateContributorName();
  const promoteMutation = usePromoteContributor();
  const refundMutation = useRefundContribution();
  const recordWithdrawalMutation = useRecordWithdrawal();

  // Modals
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [targetTempName, setTargetTempName] = useState('');
  const [newTempName, setNewTempName] = useState('');

  const [promoteModalVisible, setPromoteModalVisible] = useState(false);
  const [promoteTargetName, setPromoteTargetName] = useState('');
  const [selectedPersonId, setSelectedPersonId] = useState('');

  const [refundModalVisible, setRefundModalVisible] = useState(false);
  const [targetContribution, setTargetContribution] = useState<SharedFundContribution | null>(null);
  const [refundAccountId, setRefundAccountId] = useState('');

  const [closeModalVisible, setCloseModalVisible] = useState(false);
  const [resolutionAccountId, setResolutionAccountId] = useState('');

  const activeAccounts = useMemo(() => {
    return accounts.filter((a) => !a.archivedAt);
  }, [accounts]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  // Contributor Breakdown calculation
  const contributorLeaderboard = useMemo(() => {
    if (!sharedFund?.contributions) return [];

    const map = new Map<
      string,
      {
        key: string;
        name: string;
        isTemporary: boolean;
        totalAmount: number;
        contributionCount: number;
        profileId?: string | null;
      }
    >();

    for (const item of sharedFund.contributions) {
      if (item.type === 'withdrawal' || Number(item.amount) < 0) continue;

      const isTemp = !item.personId && !item.contributorProfileId;
      const key = isTemp
        ? `temp:${(item.tempContributorName || 'Anonymous').trim().toLowerCase()}`
        : item.personId
          ? `person:${item.personId}`
          : `profile:${item.contributorProfileId}`;

      const displayName = isTemp
        ? item.tempContributorName || 'Anonymous'
        : item.person?.name || item.contributorProfile?.name || 'Contact';

      const existing = map.get(key);
      const amt = Number(item.amount) || 0;

      if (existing) {
        existing.totalAmount += amt;
        existing.contributionCount += 1;
      } else {
        map.set(key, {
          key,
          name: displayName,
          isTemporary: isTemp,
          totalAmount: amt,
          contributionCount: 1,
          profileId: item.contributorProfileId,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [sharedFund]);

  if (isLoading || !sharedFund) {
    return (
      <View style={[styles.container, styles.centerLoader, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
        <Text style={styles.loadingText}>Loading pool details...</Text>
      </View>
    );
  }

  const isOpen = sharedFund.status === SharedFundStatus.OPEN;
  const isClosed = sharedFund.status === SharedFundStatus.CLOSED;
  const isCancelled = sharedFund.status === SharedFundStatus.CANCELLED;
  const isArchived = Boolean(sharedFund.archivedAt);

  const currentBalance = sharedFund.currentBalance ?? 0;
  const totalCollected = sharedFund.totalCollected ?? 0;
  const totalWithdrawn = sharedFund.totalWithdrawn ?? 0;
  const totalRefunded = sharedFund.totalRefunded ?? 0;
  const hasTarget = Boolean(sharedFund.targetAmount && sharedFund.targetAmount > 0);
  const targetAmount = sharedFund.targetAmount ?? 0;
  const progressPercent = hasTarget
    ? Math.min(100, Math.max(0, Math.round((totalCollected / targetAmount) * 100)))
    : 0;

  // Actions
  const handleOpenCloseModal = () => {
    setIsMenuOpen(false);
    setResolutionAccountId(activeAccounts[0]?.id || '');
    setCloseModalVisible(true);
  };

  const handleConfirmClose = async () => {
    if (!sharedFund) return;

    if (currentBalance > 0) {
      try {
        // Record final clearing withdrawal to zero the balance
        await recordWithdrawalMutation.mutateAsync({
          id: sharedFund.id,
          payload: {
            amount: currentBalance,
            currency: defaultCurrency,
            accountId: resolutionAccountId || undefined,
            note: 'Final clearing transfer before pool closure',
          },
        });
      } catch (err: any) {
        appAlert({
          title: 'Transfer Failed',
          message: err?.message || 'Could not transfer remainder.',
        });
        return;
      }
    }

    try {
      await updateMutation.mutateAsync({
        id: sharedFund.id,
        payload: { status: SharedFundStatus.CLOSED },
      });
      setCloseModalVisible(false);
      appAlert({ title: 'Pool Finalized', message: `'${sharedFund.name}' is now closed.` });
    } catch (err: any) {
      appAlert({ title: 'Closure Failed', message: err?.message || 'Failed to close fund.' });
    }
  };

  const handleCancelFund = () => {
    setIsMenuOpen(false);
    Alert.alert(
      'Cancel Shared Pool',
      sharedFund.isRefundable
        ? 'Are you sure you want to cancel this pool? This will mark the pool as cancelled.'
        : 'Are you sure? This pool is non-refundable, so no automated refunds will be issued.',
      [
        { text: 'Back', style: 'cancel' },
        {
          text: 'Cancel Pool',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelMutation.mutateAsync(sharedFund.id);
              appAlert({
                title: 'Pool Cancelled',
                message: 'The shared pool has been marked cancelled.',
              });
            } catch (err: any) {
              appAlert({ title: 'Cancellation Failed', message: err?.message });
            }
          },
        },
      ],
    );
  };

  const handleArchiveToggle = async () => {
    setIsMenuOpen(false);
    try {
      if (isArchived) {
        await unarchiveMutation.mutateAsync(sharedFund.id);
        appAlert({ title: 'Unarchived', message: 'Shared fund has been unarchived.' });
      } else {
        await archiveMutation.mutateAsync(sharedFund.id);
        appAlert({ title: 'Archived', message: 'Shared fund has been archived.' });
      }
    } catch (err: any) {
      appAlert({ title: 'Action Failed', message: err?.message });
    }
  };

  const handleDeleteFund = () => {
    setIsMenuOpen(false);
    Alert.alert(
      'Delete Shared Pool',
      'Are you sure you want to permanently delete this pool? Pools with transactions cannot be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(sharedFund.id);
              appAlert({ title: 'Deleted', message: 'Shared pool was deleted.' });
              router.back();
            } catch (err: any) {
              appAlert({
                title: 'Cannot Delete',
                message: err?.message || 'Pool contains records.',
              });
            }
          },
        },
      ],
    );
  };

  // Contributor actions
  const handleOpenRename = (tempName: string) => {
    setTargetTempName(tempName);
    setNewTempName(tempName);
    setRenameModalVisible(true);
  };

  const handleSaveRename = async () => {
    if (!newTempName.trim() || newTempName.trim() === targetTempName) {
      setRenameModalVisible(false);
      return;
    }
    try {
      await updateNameMutation.mutateAsync({
        id: sharedFund.id,
        payload: {
          oldTempName: targetTempName,
          newTempName: newTempName.trim(),
        },
      });
      setRenameModalVisible(false);
      appAlert({
        title: 'Renamed',
        message: `Updated to '${newTempName.trim()}' across all records.`,
      });
    } catch (err: any) {
      appAlert({ title: 'Rename Failed', message: err?.message });
    }
  };

  const handleOpenPromote = (tempName: string) => {
    setPromoteTargetName(tempName);
    setSelectedPersonId(people[0]?.id || '');
    setPromoteModalVisible(true);
  };

  const handleSavePromote = async () => {
    if (!selectedPersonId) {
      appAlert({ title: 'Select Contact', message: 'Please select a contact person to link.' });
      return;
    }
    try {
      await promoteMutation.mutateAsync({
        id: sharedFund.id,
        payload: {
          tempContributorName: promoteTargetName,
          personId: selectedPersonId,
        },
      });
      setPromoteModalVisible(false);
      appAlert({
        title: 'Promoted',
        message: `Promoted '${promoteTargetName}' to registered contact.`,
      });
    } catch (err: any) {
      appAlert({ title: 'Promotion Failed', message: err?.message });
    }
  };

  // Refund individual contribution
  const handleOpenRefund = (item: SharedFundContribution) => {
    setTargetContribution(item);
    setRefundAccountId(item.accountId || activeAccounts[0]?.id || '');
    setRefundModalVisible(true);
  };

  const handleConfirmRefund = async () => {
    if (!targetContribution) return;
    try {
      await refundMutation.mutateAsync({
        id: sharedFund.id,
        contributionId: targetContribution.id,
        payload: {
          accountId: refundAccountId || undefined,
        },
      });
      setRefundModalVisible(false);
      appAlert({
        title: 'Refund Processed',
        message: `Refund of ${Number(targetContribution.amount).toLocaleString()} ${targetContribution.currency} completed.`,
      });
    } catch (err: any) {
      appAlert({ title: 'Refund Failed', message: err?.message || 'Could not process refund.' });
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Bar Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {sharedFund.name}
          </Text>
          <View
            style={[
              styles.statusChip,
              isOpen && styles.statusChipOpen,
              isClosed && styles.statusChipClosed,
              isCancelled && styles.statusChipCancelled,
            ]}
          >
            <Text
              style={[
                styles.statusChipText,
                isOpen && styles.statusChipTextOpen,
                isClosed && styles.statusChipTextClosed,
                isCancelled && styles.statusChipTextCancelled,
              ]}
            >
              {sharedFund.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setIsMenuOpen(true)}
          style={styles.menuButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Pool options menu"
        >
          <Ionicons name="ellipsis-horizontal" size={22} color={Palette.forestGreenDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
          />
        }
      >
        {/* Financial Overview Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroBalanceSection}>
            <Text style={styles.heroBalanceLabel}>AVAILABLE POOL BALANCE</Text>
            <View style={styles.heroAmountRow}>
              <Text style={styles.heroAmount}>{currentBalance.toLocaleString()}</Text>
              <Text style={styles.heroCurrency}>{defaultCurrency}</Text>
            </View>
          </View>

          {/* 3-Pillar Breakdown */}
          <View style={styles.pillarsRow}>
            <View style={styles.pillarItem}>
              <Text style={styles.pillarLabel}>COLLECTED</Text>
              <Text style={[styles.pillarValue, styles.pillarValueCollected]}>
                +{totalCollected.toLocaleString()}
              </Text>
            </View>
            <View style={styles.pillarDivider} />
            <View style={styles.pillarItem}>
              <Text style={styles.pillarLabel}>WITHDRAWN</Text>
              <Text style={[styles.pillarValue, styles.pillarValueWithdrawn]}>
                -{totalWithdrawn.toLocaleString()}
              </Text>
            </View>
            <View style={styles.pillarDivider} />
            <View style={styles.pillarItem}>
              <Text style={styles.pillarLabel}>REFUNDED</Text>
              <Text style={[styles.pillarValue, styles.pillarValueRefunded]}>
                {totalRefunded.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Goal Progress Bar */}
          {hasTarget && (
            <View style={styles.goalSection}>
              <View style={styles.goalLabels}>
                <Text style={styles.goalPercentText}>{progressPercent}% OF TARGET</Text>
                <Text style={styles.goalTargetText}>
                  Target: {targetAmount.toLocaleString()} {defaultCurrency}
                </Text>
              </View>
              <View style={styles.goalTrack}>
                <View style={[styles.goalFill, { width: `${progressPercent}%` }]} />
              </View>
            </View>
          )}
        </View>

        {/* Primary Action Buttons (When Open) */}
        {isOpen && (
          <View style={styles.actionsBar}>
            <TouchableOpacity
              style={styles.primaryActionButton}
              onPress={() => router.push(`/shared-funds/${sharedFund.id}/contribute`)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Record contribution"
            >
              <Ionicons name="add-circle" size={20} color={Palette.white} />
              <Text style={styles.primaryActionText}>Contribute</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryActionButton,
                (!sharedFund.allowWithdrawals || currentBalance <= 0) &&
                  styles.actionButtonDisabled,
              ]}
              onPress={() => router.push(`/shared-funds/${sharedFund.id}/withdraw`)}
              disabled={!sharedFund.allowWithdrawals || currentBalance <= 0}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Spend or withdraw from fund"
            >
              <Ionicons
                name="arrow-up-circle-outline"
                size={20}
                color={
                  !sharedFund.allowWithdrawals || currentBalance <= 0
                    ? Palette.textSecondary
                    : Palette.forestGreenDark
                }
              />
              <Text
                style={[
                  styles.secondaryActionText,
                  (!sharedFund.allowWithdrawals || currentBalance <= 0) &&
                    styles.actionTextDisabled,
                ]}
              >
                Withdraw
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Closed or Cancelled Banner */}
        {isClosed && (
          <View style={styles.statusNoticeBanner}>
            <Ionicons name="checkmark-done-circle" size={22} color={Palette.forestGreen} />
            <Text style={styles.statusNoticeText}>
              This shared pool is closed. Total collected: {totalCollected.toLocaleString()}{' '}
              {defaultCurrency}. All transactions are finalized.
            </Text>
          </View>
        )}
        {isCancelled && (
          <View style={[styles.statusNoticeBanner, styles.statusNoticeBannerCancelled]}>
            <Ionicons name="alert-circle" size={22} color="#DC2626" />
            <Text style={[styles.statusNoticeText, styles.statusNoticeTextCancelled]}>
              This collection was cancelled. No further entries can be recorded.
            </Text>
          </View>
        )}

        {/* 3-Segment Tab Switcher */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'ledger' && styles.segmentBtnActive]}
            onPress={() => setActiveTab('ledger')}
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={activeTab === 'ledger' ? Palette.white : Palette.textSecondary}
            />
            <Text
              style={[styles.segmentBtnText, activeTab === 'ledger' && styles.segmentBtnTextActive]}
            >
              Ledger
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'contributors' && styles.segmentBtnActive]}
            onPress={() => setActiveTab('contributors')}
          >
            <Ionicons
              name="people-outline"
              size={16}
              color={activeTab === 'contributors' ? Palette.white : Palette.textSecondary}
            />
            <Text
              style={[
                styles.segmentBtnText,
                activeTab === 'contributors' && styles.segmentBtnTextActive,
              ]}
            >
              Contributors ({contributorLeaderboard.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'details' && styles.segmentBtnActive]}
            onPress={() => setActiveTab('details')}
          >
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={activeTab === 'details' ? Palette.white : Palette.textSecondary}
            />
            <Text
              style={[
                styles.segmentBtnText,
                activeTab === 'details' && styles.segmentBtnTextActive,
              ]}
            >
              Rules & Info
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab 1: Ledger / History Timeline */}
        {activeTab === 'ledger' && (
          <View style={styles.tabContent}>
            {!sharedFund.contributions || sharedFund.contributions.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="receipt-outline" size={32} color={Palette.textSecondary} />
                <Text style={styles.emptyTitle}>No Entries Yet</Text>
                <Text style={styles.emptySubtitle}>
                  Contributions and withdrawals recorded in this pool will appear here.
                </Text>
              </View>
            ) : (
              sharedFund.contributions.map((item) => {
                const isWithdrawal = item.type === 'withdrawal' || Number(item.amount) < 0;
                const isRefund = item.type === 'refund';
                const isContribution = !isWithdrawal && !isRefund;
                const amountVal = Math.abs(Number(item.amount) || 0);

                const contributorLabel =
                  item.person?.name ||
                  item.contributorProfile?.name ||
                  item.tempContributorName ||
                  (isWithdrawal ? 'Withdrawal / Expense' : 'Anonymous');

                const isAlreadyRefunded = sharedFund.contributions?.some(
                  (c) => c.refundedContributionId === item.id,
                );

                return (
                  <View key={item.id} style={styles.ledgerRow}>
                    <View
                      style={[
                        styles.ledgerIconCircle,
                        isContribution && styles.ledgerIconContribution,
                        isWithdrawal && styles.ledgerIconWithdrawal,
                        isRefund && styles.ledgerIconRefund,
                      ]}
                    >
                      <Ionicons
                        name={
                          isContribution
                            ? 'arrow-down'
                            : isWithdrawal
                              ? 'arrow-up'
                              : 'return-down-back'
                        }
                        size={18}
                        color={
                          isContribution
                            ? Palette.forestGreen
                            : isWithdrawal
                              ? '#B45309'
                              : '#0284C7'
                        }
                      />
                    </View>

                    <View style={styles.ledgerInfo}>
                      <View style={styles.ledgerTitleRow}>
                        <Text style={styles.ledgerTitle} numberOfLines={1}>
                          {contributorLabel}
                        </Text>
                        {isAlreadyRefunded && (
                          <View style={styles.refundedBadge}>
                            <Text style={styles.refundedBadgeText}>REFUNDED</Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.ledgerMetaRow}>
                        {item.account && (
                          <Text style={styles.ledgerAccountBadge}>{item.account.name}</Text>
                        )}
                        {item.note && (
                          <Text style={styles.ledgerNote} numberOfLines={1}>
                            {item.note}
                          </Text>
                        )}
                      </View>
                    </View>

                    <View style={styles.ledgerAmountCol}>
                      <Text
                        style={[
                          styles.ledgerAmount,
                          isContribution && styles.ledgerAmountContribution,
                          isWithdrawal && styles.ledgerAmountWithdrawal,
                          isRefund && styles.ledgerAmountRefund,
                        ]}
                      >
                        {isContribution
                          ? `+${amountVal.toLocaleString()}`
                          : `-${amountVal.toLocaleString()}`}
                      </Text>
                      <Text style={styles.ledgerCurrency}>{item.currency}</Text>

                      {/* Refund Action Link (if contribution, pool open, refundable, and not yet refunded) */}
                      {isContribution &&
                        isOpen &&
                        sharedFund.isRefundable &&
                        !isAlreadyRefunded && (
                          <TouchableOpacity
                            style={styles.refundActionLink}
                            onPress={() => handleOpenRefund(item)}
                          >
                            <Text style={styles.refundActionText}>Refund</Text>
                          </TouchableOpacity>
                        )}
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* Tab 2: Contributors Leaderboard */}
        {activeTab === 'contributors' && (
          <View style={styles.tabContent}>
            {contributorLeaderboard.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="people-outline" size={32} color={Palette.textSecondary} />
                <Text style={styles.emptyTitle}>No Contributors</Text>
                <Text style={styles.emptySubtitle}>
                  Start recording contributions to build this pool's leaderboard.
                </Text>
              </View>
            ) : (
              contributorLeaderboard.map((item, index) => {
                const rankEmoji =
                  index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;
                const sharePercent =
                  totalCollected > 0 ? Math.round((item.totalAmount / totalCollected) * 100) : 0;

                return (
                  <View key={item.key} style={styles.contributorCard}>
                    <View style={styles.contributorHeader}>
                      <Text style={styles.rankBadge}>{rankEmoji}</Text>
                      <View style={styles.contributorNameWrap}>
                        <Text style={styles.contributorName}>{item.name}</Text>
                        <View style={styles.contributorTagRow}>
                          <View
                            style={[
                              styles.contributorTypeTag,
                              item.isTemporary && styles.contributorTypeTagTemp,
                            ]}
                          >
                            <Text
                              style={[
                                styles.contributorTypeTagText,
                                item.isTemporary && styles.contributorTypeTagTextTemp,
                              ]}
                            >
                              {item.isTemporary ? 'Temporary Contributor' : 'Contact Person'}
                            </Text>
                          </View>
                          <Text style={styles.contributorCountText}>
                            · {item.contributionCount} entry
                          </Text>
                        </View>
                      </View>

                      <View style={styles.contributorTotalCol}>
                        <Text style={styles.contributorTotal}>
                          {item.totalAmount.toLocaleString()} {defaultCurrency}
                        </Text>
                        <Text style={styles.contributorShare}>{sharePercent}% of pool</Text>
                      </View>
                    </View>

                    {/* Temporary contributor management actions */}
                    {item.isTemporary && isOpen && (
                      <View style={styles.tempActionsRow}>
                        <TouchableOpacity
                          style={styles.tempActionButton}
                          onPress={() => handleOpenRename(item.name)}
                        >
                          <Ionicons name="pencil" size={13} color={Palette.forestGreenDark} />
                          <Text style={styles.tempActionText}>Rename</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.tempActionButton, styles.tempActionButtonPromote]}
                          onPress={() => handleOpenPromote(item.name)}
                        >
                          <Ionicons name="person-add" size={13} color={Palette.forestGreen} />
                          <Text style={[styles.tempActionText, styles.tempActionTextPromote]}>
                            Promote to Contact
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* Tab 3: Details & Settings */}
        {activeTab === 'details' && (
          <View style={styles.tabContent}>
            <View style={styles.detailCard}>
              <Text style={styles.detailCardHeader}>RULES & CONFIGURATION</Text>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Refund Policy</Text>
                <View style={styles.detailValueRow}>
                  <Ionicons name="lock-closed" size={14} color="#B45309" />
                  <Text style={styles.detailValue}>
                    {sharedFund.isRefundable ? 'Refundable (Locked)' : 'Non-Refundable (Locked)'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Withdrawals / Spending</Text>
                <Text style={styles.detailValue}>
                  {sharedFund.allowWithdrawals ? 'Allowed' : 'Disabled'}
                </Text>
              </View>

              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Default Receiving Account</Text>
                <Text style={styles.detailValue}>
                  {sharedFund.defaultAccount?.name || 'Not set'}
                </Text>
              </View>

              {sharedFund.fund && (
                <>
                  <View style={styles.detailDivider} />
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Linked Purpose Envelope</Text>
                    <Text style={styles.detailValue}>{sharedFund.fund.name}</Text>
                  </View>
                </>
              )}

              {sharedFund.description && (
                <>
                  <View style={styles.detailDivider} />
                  <View style={styles.detailCol}>
                    <Text style={styles.detailLabel}>Description</Text>
                    <Text style={styles.detailDescriptionText}>{sharedFund.description}</Text>
                  </View>
                </>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Overflow Kebab Menu Modal */}
      <Modal visible={isMenuOpen} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsMenuOpen(false)}
        >
          <View style={styles.menuSheet}>
            <Text style={styles.menuSheetTitle}>Pool Options</Text>

            {isOpen && (
              <TouchableOpacity style={styles.menuItem} onPress={handleOpenCloseModal}>
                <Ionicons name="checkmark-done" size={20} color={Palette.forestGreen} />
                <Text style={styles.menuItemText}>Finalize & Close Pool</Text>
              </TouchableOpacity>
            )}

            {isOpen && (
              <TouchableOpacity style={styles.menuItem} onPress={handleCancelFund}>
                <Ionicons name="close-circle-outline" size={20} color="#DC2626" />
                <Text style={[styles.menuItemText, { color: '#DC2626' }]}>Cancel Pool</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.menuItem} onPress={handleArchiveToggle}>
              <Ionicons
                name={isArchived ? 'arrow-up-circle-outline' : 'archive-outline'}
                size={20}
                color={Palette.forestGreenDark}
              />
              <Text style={styles.menuItemText}>
                {isArchived ? 'Unarchive Pool' : 'Archive Pool'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleDeleteFund}>
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
              <Text style={[styles.menuItemText, { color: '#DC2626' }]}>Delete Pool</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Rename Temporary Contributor Modal */}
      <Modal visible={renameModalVisible} transparent animationType="fade">
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Rename Temporary Contributor</Text>
            <Text style={styles.dialogSubtitle}>
              Update '{targetTempName}' across all contributions in this pool.
            </Text>

            <TextInput
              style={styles.dialogInput}
              value={newTempName}
              onChangeText={setNewTempName}
              placeholder="Correct name"
              placeholderTextColor={Palette.textSecondary}
              autoFocus
            />

            <View style={styles.dialogButtonsRow}>
              <TouchableOpacity
                style={styles.dialogBtnCancel}
                onPress={() => setRenameModalVisible(false)}
              >
                <Text style={styles.dialogBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dialogBtnConfirm} onPress={handleSaveRename}>
                <Text style={styles.dialogBtnConfirmText}>Update Name</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Promote Contributor to Contact Modal */}
      <Modal visible={promoteModalVisible} transparent animationType="fade">
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Promote to Contact Person</Text>
            <Text style={styles.dialogSubtitle}>
              Link '{promoteTargetName}' to a registered Contact in your People directory.
            </Text>

            <Text style={styles.dialogFieldLabel}>SELECT CONTACT</Text>
            <ScrollView style={styles.dialogSelectList}>
              {people.map((person) => {
                const isSelected = selectedPersonId === person.id;
                return (
                  <TouchableOpacity
                    key={person.id}
                    style={[styles.dialogSelectItem, isSelected && styles.dialogSelectItemActive]}
                    onPress={() => setSelectedPersonId(person.id)}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                    />
                    <Text
                      style={[
                        styles.dialogSelectItemText,
                        isSelected && styles.dialogSelectItemTextActive,
                      ]}
                    >
                      {person.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.dialogButtonsRow}>
              <TouchableOpacity
                style={styles.dialogBtnCancel}
                onPress={() => setPromoteModalVisible(false)}
              >
                <Text style={styles.dialogBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dialogBtnConfirm} onPress={handleSavePromote}>
                <Text style={styles.dialogBtnConfirmText}>Promote Contributor</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Individual Refund Modal Sheet */}
      <Modal visible={refundModalVisible} transparent animationType="fade">
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Issue Individual Refund</Text>
            <Text style={styles.dialogSubtitle}>
              Refund {Number(targetContribution?.amount || 0).toLocaleString()}{' '}
              {targetContribution?.currency} to{' '}
              {targetContribution?.person?.name ||
                targetContribution?.contributorProfile?.name ||
                targetContribution?.tempContributorName ||
                'Contributor'}
              .
            </Text>

            <Text style={styles.dialogFieldLabel}>REFUND SOURCE ACCOUNT (OPTIONAL)</Text>
            <View style={styles.dialogAccountsList}>
              <TouchableOpacity
                style={[styles.dialogSelectItem, !refundAccountId && styles.dialogSelectItemActive]}
                onPress={() => setRefundAccountId('')}
              >
                <Ionicons
                  name={!refundAccountId ? 'radio-button-on' : 'radio-button-off'}
                  size={18}
                  color={!refundAccountId ? Palette.forestGreen : Palette.textSecondary}
                />
                <Text style={styles.dialogSelectItemText}>Direct Cash Refund (No Account)</Text>
              </TouchableOpacity>
              {activeAccounts.map((acc) => {
                const isSelected = refundAccountId === acc.id;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.dialogSelectItem, isSelected && styles.dialogSelectItemActive]}
                    onPress={() => setRefundAccountId(acc.id)}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                    />
                    <Text style={styles.dialogSelectItemText}>
                      {acc.name} ({(acc.currentBalance ?? 0).toLocaleString()} {acc.currency})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.dialogButtonsRow}>
              <TouchableOpacity
                style={styles.dialogBtnCancel}
                onPress={() => setRefundModalVisible(false)}
              >
                <Text style={styles.dialogBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dialogBtnConfirm} onPress={handleConfirmRefund}>
                <Text style={styles.dialogBtnConfirmText}>Confirm Refund</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Finalize & Close Fund Modal */}
      <Modal visible={closeModalVisible} transparent animationType="fade">
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Finalize & Close Pool</Text>

            {currentBalance === 0 ? (
              <Text style={styles.dialogSubtitle}>
                The pool balance is 0. Closing will lock this pool permanently from further entries.
              </Text>
            ) : (
              <>
                <Text style={styles.dialogSubtitle}>
                  This pool has a remaining balance of{' '}
                  <Text style={{ fontWeight: '700', color: Palette.forestGreenDark }}>
                    {currentBalance.toLocaleString()} {defaultCurrency}
                  </Text>
                  . To finalize closure, the balance must be transferred to an account.
                </Text>

                <Text style={styles.dialogFieldLabel}>TRANSFER REMAINDER TO (OPTIONAL)</Text>
                <View style={styles.dialogAccountsList}>
                  <TouchableOpacity
                    style={[
                      styles.dialogSelectItem,
                      !resolutionAccountId && styles.dialogSelectItemActive,
                    ]}
                    onPress={() => setResolutionAccountId('')}
                  >
                    <Ionicons
                      name={!resolutionAccountId ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={!resolutionAccountId ? Palette.forestGreen : Palette.textSecondary}
                    />
                    <Text style={styles.dialogSelectItemText}>Direct Cash Out / Unassigned</Text>
                  </TouchableOpacity>
                  {activeAccounts.map((acc) => {
                    const isSelected = resolutionAccountId === acc.id;
                    return (
                      <TouchableOpacity
                        key={acc.id}
                        style={[
                          styles.dialogSelectItem,
                          isSelected && styles.dialogSelectItemActive,
                        ]}
                        onPress={() => setResolutionAccountId(acc.id)}
                      >
                        <Ionicons
                          name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                          size={18}
                          color={isSelected ? Palette.forestGreen : Palette.textSecondary}
                        />
                        <Text style={styles.dialogSelectItemText}>
                          {acc.name} ({(acc.currentBalance ?? 0).toLocaleString()} {acc.currency})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            <View style={styles.dialogButtonsRow}>
              <TouchableOpacity
                style={styles.dialogBtnCancel}
                onPress={() => setCloseModalVisible(false)}
              >
                <Text style={styles.dialogBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dialogBtnConfirm} onPress={handleConfirmClose}>
                <Text style={styles.dialogBtnConfirmText}>
                  {currentBalance > 0 ? 'Transfer & Close' : 'Close Pool'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  centerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: Spacing.two,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  backButton: {
    padding: Spacing.one,
  },
  headerTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: Spacing.two,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
    maxWidth: 160,
  },
  statusChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusChipOpen: {
    backgroundColor: '#DCFCE7',
  },
  statusChipClosed: {
    backgroundColor: Palette.forestGreenLight,
  },
  statusChipCancelled: {
    backgroundColor: '#FEE2E2',
  },
  statusChipText: {
    fontSize: 9,
    fontWeight: '700',
  },
  statusChipTextOpen: {
    color: '#15803D',
  },
  statusChipTextClosed: {
    color: Palette.textSecondary,
  },
  statusChipTextCancelled: {
    color: '#DC2626',
  },
  menuButton: {
    padding: Spacing.one,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
  },
  heroCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  heroBalanceSection: {
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  heroBalanceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
  },
  heroCurrency: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  pillarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Palette.warmCream,
    borderRadius: 14,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.two,
  },
  pillarItem: {
    alignItems: 'center',
    flex: 1,
  },
  pillarLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  pillarValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  pillarValueCollected: {
    color: '#15803D',
  },
  pillarValueWithdrawn: {
    color: '#B45309',
  },
  pillarValueRefunded: {
    color: Palette.textSecondary,
  },
  pillarDivider: {
    width: StyleSheet.hairlineWidth,
    height: 24,
    backgroundColor: Palette.cardBorder,
  },
  goalSection: {
    marginTop: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  goalLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  goalPercentText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  goalTargetText: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  goalTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.cardBorder,
    overflow: 'hidden',
  },
  goalFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.forestGreen,
  },
  actionsBar: {
    flexDirection: 'row',
    gap: Spacing.three,
    marginTop: Spacing.three,
  },
  primaryActionButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.forestGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.white,
  },
  secondaryActionButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.forestGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryActionText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  actionButtonDisabled: {
    borderColor: Palette.cardBorder,
    opacity: 0.6,
  },
  actionTextDisabled: {
    color: Palette.textSecondary,
  },
  statusNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: Spacing.three,
    borderRadius: 14,
    marginTop: Spacing.three,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  statusNoticeBannerCancelled: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FEE2E2',
  },
  statusNoticeText: {
    flex: 1,
    fontSize: 13,
    color: '#15803D',
    lineHeight: 18,
  },
  statusNoticeTextCancelled: {
    color: '#DC2626',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: Palette.cardBorder,
    padding: 3,
    borderRadius: 12,
    marginTop: Spacing.four,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
    gap: 4,
  },
  segmentBtnActive: {
    backgroundColor: Palette.forestGreen,
  },
  segmentBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  segmentBtnTextActive: {
    color: Palette.white,
    fontWeight: '700',
  },
  tabContent: {
    marginTop: Spacing.three,
  },
  emptyCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: Spacing.four * 1.5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.two,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  ledgerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  ledgerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  ledgerIconContribution: {
    backgroundColor: '#DCFCE7',
  },
  ledgerIconWithdrawal: {
    backgroundColor: '#FEF3C7',
  },
  ledgerIconRefund: {
    backgroundColor: '#E0F2FE',
  },
  ledgerInfo: {
    flex: 1,
  },
  ledgerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ledgerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  refundedBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  refundedBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#DC2626',
  },
  ledgerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  ledgerAccountBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  ledgerNote: {
    fontSize: 11,
    color: Palette.textSecondary,
    flex: 1,
  },
  ledgerAmountCol: {
    alignItems: 'flex-end',
  },
  ledgerAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  ledgerAmountContribution: {
    color: '#15803D',
  },
  ledgerAmountWithdrawal: {
    color: '#B45309',
  },
  ledgerAmountRefund: {
    color: '#0284C7',
  },
  ledgerCurrency: {
    fontSize: 10,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  refundActionLink: {
    marginTop: 2,
  },
  refundActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#DC2626',
  },
  contributorCard: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  contributorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankBadge: {
    fontSize: 16,
    marginRight: Spacing.two,
  },
  contributorNameWrap: {
    flex: 1,
  },
  contributorName: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  contributorTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  contributorTypeTag: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  contributorTypeTagTemp: {
    backgroundColor: '#FEF3C7',
  },
  contributorTypeTagText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#15803D',
  },
  contributorTypeTagTextTemp: {
    color: '#B45309',
  },
  contributorCountText: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  contributorTotalCol: {
    alignItems: 'flex-end',
  },
  contributorTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  contributorShare: {
    fontSize: 11,
    color: Palette.textSecondary,
  },
  tempActionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  tempActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: Palette.warmCream,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  tempActionButtonPromote: {
    backgroundColor: '#F0FDF4',
    borderColor: '#DCFCE7',
  },
  tempActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  tempActionTextPromote: {
    color: Palette.forestGreen,
  },
  detailCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  detailCardHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: Spacing.three,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  detailCol: {
    paddingVertical: Spacing.two,
  },
  detailLabel: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  detailValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  detailDescriptionText: {
    fontSize: 13,
    color: Palette.forestGreenDark,
    lineHeight: 18,
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: Spacing.four,
    paddingBottom: Spacing.five,
  },
  menuSheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: Spacing.three,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  dialogCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    width: '100%',
    maxWidth: 380,
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 4,
  },
  dialogSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.three,
  },
  dialogFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 6,
  },
  dialogInput: {
    backgroundColor: Palette.warmCream,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    fontSize: 15,
    color: Palette.forestGreenDark,
    marginBottom: Spacing.three,
  },
  dialogSelectList: {
    maxHeight: 180,
    marginBottom: Spacing.three,
  },
  dialogAccountsList: {
    gap: 6,
    marginBottom: Spacing.three,
  },
  dialogSelectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: Palette.warmCream,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 4,
  },
  dialogSelectItemActive: {
    borderColor: Palette.forestGreen,
    backgroundColor: '#F0FDF4',
  },
  dialogSelectItemText: {
    fontSize: 13,
    color: Palette.forestGreenDark,
    fontWeight: '500',
  },
  dialogSelectItemTextActive: {
    fontWeight: '700',
  },
  dialogButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  dialogBtnCancel: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  dialogBtnCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  dialogBtnConfirm: {
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  dialogBtnConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
  },
});
