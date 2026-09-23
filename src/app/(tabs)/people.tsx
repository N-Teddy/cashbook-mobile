import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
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
import { useDashboardSummary } from '@/features/dashboard/hooks/use-dashboard';
import { PersonCard } from '@/features/people/components/person-card';
import { usePeople } from '@/features/people/hooks/use-people';
import type { Person } from '@/features/people/types/people.types';

type FilterType = 'all' | 'active' | 'archived';

export default function PeopleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const {
    data: people = [],
    isLoading: loadingPeople,
    refetch: refetchPeople,
    isRefetching: refetchingPeople,
  } = usePeople({ includeArchived: true });

  const { data: dashboardSummary, refetch: refetchDashboard } = useDashboardSummary();

  const handleRefresh = async () => {
    await Promise.all([refetchPeople(), refetchDashboard()]);
  };

  const outstanding = dashboardSummary?.outstandingDebts || {
    totalOwedToMe: 0,
    totalIOwe: 0,
    netDebt: 0,
  };

  const filteredPeople = useMemo(() => {
    let list = people;

    if (filter === 'active') {
      list = list.filter((p) => !p.archivedAt);
    } else if (filter === 'archived') {
      list = list.filter((p) => Boolean(p.archivedAt));
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.relationship?.toLowerCase().includes(q) ||
          p.notes?.toLowerCase().includes(q),
      );
    }

    return list;
  }, [people, filter, search]);

  const activeCount = useMemo(() => people.filter((p) => !p.archivedAt).length, [people]);
  const archivedCount = useMemo(() => people.filter((p) => Boolean(p.archivedAt)).length, [people]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.screenSubtitle}>FINANCIAL RELATIONSHIPS</Text>
          <Text style={styles.screenTitle}>People & Debts</Text>
        </View>

        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={() => router.push('/people/new')}
          accessibilityRole="button"
          accessibilityLabel="Add Person"
          hitSlop={8}
        >
          <Ionicons name="person-add-outline" size={20} color={Palette.forestGreenDark} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredPeople}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: { item: Person }) => <PersonCard person={item} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loadingPeople || refetchingPeople}
            onRefresh={handleRefresh}
            tintColor={Palette.forestGreen}
          />
        }
        ListHeaderComponent={
          <>
            {/* Global Net Position Card */}
            <View style={styles.heroCard}>
              <Text style={styles.heroLabel}>OVERALL NET DEBT POSITION</Text>
              <Text
                style={[
                  styles.heroBalance,
                  {
                    color:
                      outstanding.netDebt === 0
                        ? Palette.forestGreenDark
                        : outstanding.netDebt > 0
                          ? Palette.forestGreenDark
                          : '#DC2626',
                  },
                ]}
              >
                {outstanding.netDebt === 0
                  ? 'All Settled Up'
                  : outstanding.netDebt > 0
                    ? `+${outstanding.netDebt.toLocaleString()} XAF`
                    : `-${Math.abs(outstanding.netDebt).toLocaleString()} XAF`}
              </Text>
              <Text style={styles.heroSubtitle}>
                {outstanding.netDebt === 0
                  ? 'No outstanding debts across your contacts'
                  : outstanding.netDebt > 0
                    ? 'Overall, people owe you more than you owe'
                    : 'Overall, you owe more than people owe you'}
              </Text>

              <View style={styles.heroPillsRow}>
                <View style={styles.owedPill}>
                  <View style={styles.pillIconBubbleGreen}>
                    <Ionicons name="arrow-down-outline" size={12} color={Palette.forestGreenDark} />
                  </View>
                  <View>
                    <Text style={styles.pillLabel}>OWED TO YOU</Text>
                    <Text style={styles.pillValueGreen}>
                      {outstanding.totalOwedToMe.toLocaleString()} XAF
                    </Text>
                  </View>
                </View>

                <View style={styles.owePill}>
                  <View style={styles.pillIconBubbleRed}>
                    <Ionicons name="arrow-up-outline" size={12} color="#DC2626" />
                  </View>
                  <View>
                    <Text style={styles.pillLabel}>YOU OWE</Text>
                    <Text style={styles.pillValueRed}>
                      {outstanding.totalIOwe.toLocaleString()} XAF
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={Palette.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name, relationship, or notes..."
                placeholderTextColor={Palette.textSecondary}
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={Palette.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            {/* Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterRow}
              contentContainerStyle={styles.filterRowContent}
            >
              <TouchableOpacity
                style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
                onPress={() => setFilter('all')}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                  All Contacts ({people.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterChip, filter === 'active' && styles.filterChipActive]}
                onPress={() => setFilter('active')}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
                  Active ({activeCount})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterChip, filter === 'archived' && styles.filterChipActive]}
                onPress={() => setFilter('archived')}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, filter === 'archived' && styles.filterTextActive]}>
                  Archived ({archivedCount})
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBubble}>
              <Ionicons name="people-outline" size={36} color={Palette.forestGreenDark} />
            </View>
            <Text style={styles.emptyTitle}>
              {search ? 'No Matching Contacts' : 'No People Added Yet'}
            </Text>
            <Text style={styles.emptyDesc}>
              {search
                ? 'Try searching with a different keyword.'
                : 'Track lending, borrowing, and payments with friends, family, suppliers, and customers.'}
            </Text>
            {!search && (
              <TouchableOpacity
                style={styles.emptyAddButton}
                onPress={() => router.push('/people/new')}
                activeOpacity={0.85}
              >
                <Ionicons name="person-add" size={16} color={Palette.white} />
                <Text style={styles.emptyAddButtonText}>Add First Contact</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Rectangular Floating Action Button (FAB) matching Pockets */}
      <TouchableOpacity
        style={[styles.rectangularFab, { bottom: insets.bottom + 68 }]}
        onPress={() => router.push('/people/new')}
        activeOpacity={0.85}
      >
        <View style={styles.fabIconSquircle}>
          <Ionicons name="person-add" size={14} color={Palette.white} />
        </View>
        <Text style={styles.fabLabel}>Add Person</Text>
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
  screenSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.4,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: Spacing.four,
  },
  heroCard: {
    backgroundColor: Palette.white,
    borderRadius: 22,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  heroBalance: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 2,
  },
  heroSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginBottom: Spacing.four,
  },
  heroPillsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  owedPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
  },
  owePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
  },
  pillIconBubbleGreen: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillIconBubbleRed: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.4,
  },
  pillValueGreen: {
    fontSize: 13,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  pillValueRed: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.three,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreenDark,
    padding: 0,
  },
  filterRow: {
    marginBottom: Spacing.three,
  },
  filterRowContent: {
    gap: 8,
  },
  filterChip: {
    backgroundColor: Palette.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  filterChipActive: {
    backgroundColor: Palette.forestGreenDark,
    borderColor: Palette.forestGreenDark,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  filterTextActive: {
    color: Palette.white,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.five,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginTop: Spacing.two,
    gap: 8,
  },
  emptyIconBubble: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  emptyDesc: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenDark,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: Spacing.two,
    gap: 6,
  },
  emptyAddButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.white,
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
});
