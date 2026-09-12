import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface SubTabItem {
  key: 'accounts' | 'funds' | 'shared';
  label: string;
  icon: IconName;
}

const SUB_TABS: readonly SubTabItem[] = [
  { key: 'accounts', label: 'Accounts', icon: 'card-outline' },
  { key: 'funds', label: 'Funds', icon: 'wallet-outline' },
  { key: 'shared', label: 'Shared', icon: 'people-outline' },
] as const;

type SubTabKey = (typeof SUB_TABS)[number]['key'];

export default function PocketsScreen() {
  const [activeSubTab, setActiveSubTab] = useState<SubTabKey>('accounts');
  const { data: accounts } = useAccounts();

  return (
    <ScreenWrapper
      title="Pockets"
      subtitle={
        activeSubTab === 'accounts'
          ? 'Where your money is physically stored'
          : activeSubTab === 'funds'
            ? 'Whose money it is and what it is intended for'
            : 'Group contributions and shared project pools'
      }
      contentContainerStyle={styles.content}
    >
      {/* 3 Sub-tabs Segmented Control */}
      <View style={styles.segmentedContainer}>
        {SUB_TABS.map((tab) => {
          const isActive = activeSubTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.segmentPill, isActive && styles.segmentPillActive]}
              onPress={() => setActiveSubTab(tab.key)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={isActive ? Palette.white : Palette.textSecondary}
                style={styles.segmentIcon}
              />
              <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Accounts View */}
      {activeSubTab === 'accounts' && (
        <View style={styles.viewSection}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>PHYSICAL ACCOUNTS</Text>
            <Text style={styles.summaryCount}>
              {accounts?.length || 0} active {accounts?.length === 1 ? 'account' : 'accounts'}
            </Text>
            <Text style={styles.summaryHint}>Cash in hand, Mobile Money, and Bank accounts.</Text>
          </View>

          {(accounts || []).length > 0 ? (
            <View style={styles.accountList}>
              {accounts?.map((account) => (
                <View key={account.id} style={styles.itemCard}>
                  <View style={styles.itemIconCircle}>
                    <Ionicons name="wallet-outline" size={22} color={Palette.forestGreen} />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle}>{account.name}</Text>
                    <Text style={styles.itemType}>{account.type || 'Physical Pocket'}</Text>
                  </View>
                  <Text style={styles.itemBalance}>
                    {account.currentBalance?.toLocaleString()} {account.currency || 'XAF'}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="card-outline" size={32} color={Palette.forestGreen} />
              <Text style={styles.emptyCardTitle}>No Accounts Yet</Text>
              <Text style={styles.emptyCardSubtitle}>
                Add your cash wallet, Mobile Money, or bank account to track balances.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Funds View */}
      {activeSubTab === 'funds' && (
        <View style={styles.viewSection}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>PURPOSE ENVELOPES</Text>
            <Text style={styles.summaryCount}>Personal & Restricted</Text>
            <Text style={styles.summaryHint}>
              Allocate your money into purpose pockets like Living Expenses, Emergency, or Projects.
            </Text>
          </View>

          <View style={styles.emptyCard}>
            <Ionicons name="file-tray-full-outline" size={32} color={Palette.forestGreen} />
            <Text style={styles.emptyCardTitle}>No Purpose Funds Configured</Text>
            <Text style={styles.emptyCardSubtitle}>
              Funds answer: Whose money is it and what is it intended for?
            </Text>
          </View>
        </View>
      )}

      {/* Shared Funds View */}
      {activeSubTab === 'shared' && (
        <View style={styles.viewSection}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>SHARED & COMMUNITY FUNDS</Text>
            <Text style={styles.summaryCount}>Group Pools</Text>
            <Text style={styles.summaryHint}>
              Collect and track pooled contributions for family, weddings, village trips, or group
              projects.
            </Text>
          </View>

          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={32} color={Palette.forestGreen} />
            <Text style={styles.emptyCardTitle}>No Shared Funds Active</Text>
            <Text style={styles.emptyCardSubtitle}>
              Create a shared pool to track group contributions, target amounts, and member
              payments.
            </Text>
          </View>
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: Spacing.two,
    paddingBottom: 90,
  },
  segmentedContainer: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  segmentPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  segmentPillActive: {
    backgroundColor: Palette.forestGreen,
  },
  segmentIcon: {
    marginRight: 6,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  segmentTextActive: {
    color: Palette.white,
  },
  viewSection: {
    gap: Spacing.three,
  },
  summaryCard: {
    backgroundColor: Palette.amberLight,
    borderRadius: 14,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.amberDark,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  summaryCount: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 4,
  },
  summaryHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 17,
  },
  accountList: {
    gap: Spacing.two,
  },
  itemCard: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  itemType: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  itemBalance: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  emptyCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.six,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  emptyCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  emptyCardSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
