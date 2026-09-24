import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { CollectionCard } from '@/features/collections/components/collection-card';
import { FocusBanner } from '@/features/collections/components/focus-banner';
import {
  useActivateFocus,
  useCollections,
  useDeactivateFocus,
} from '@/features/collections/hooks/use-collections';
import type { Collection } from '@/features/collections/types/collections.types';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

type FilterTab = 'active' | 'archived';

export default function CollectionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  // Active space currency
  const { data: profiles = [] } = useProfiles();
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0];
  const currency = activeProfile?.currency?.toUpperCase() || 'XAF';

  // State
  const [filterTab, setFilterTab] = useState<FilterTab>('active');
  const [searchQuery, setSearchQuery] = useState('');

  // Queries
  const {
    data: collections = [],
    isLoading,
    isRefetching,
    refetch,
  } = useCollections({ includeArchived: true });

  const activateFocusMutation = useActivateFocus();
  const deactivateFocusMutation = useDeactivateFocus();

  // Active focus collection
  const activeFocusCollection = useMemo(() => {
    return collections.find((c) => (c.isFocus || c.isFocusMode) && !c.archivedAt) || null;
  }, [collections]);

  // Filtered collections
  const filteredCollections = useMemo(() => {
    let list = collections;

    if (filterTab === 'active') {
      list = list.filter((c) => !c.archivedAt);
    } else {
      list = list.filter((c) => Boolean(c.archivedAt));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q),
      );
    }

    // Sort: focused first, then active/recent
    return list.sort((a, b) => {
      const aFocus = a.isFocus || a.isFocusMode ? 1 : 0;
      const bFocus = b.isFocus || b.isFocusMode ? 1 : 0;
      if (bFocus !== aFocus) return bFocus - aFocus;
      return a.name.localeCompare(b.name);
    });
  }, [collections, filterTab, searchQuery]);

  const activeCount = useMemo(() => collections.filter((c) => !c.archivedAt).length, [collections]);
  const archivedCount = useMemo(
    () => collections.filter((c) => Boolean(c.archivedAt)).length,
    [collections],
  );

  // Focus Toggle Handler
  const handleToggleFocus = async (collection: Collection) => {
    const isCurrentlyFocused = Boolean(collection.isFocus || collection.isFocusMode);
    try {
      if (isCurrentlyFocused) {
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
      refetch();
    } catch (err: any) {
      appAlert({
        title: 'Focus Update Failed',
        message: err?.message || 'Could not update focus mode.',
        type: 'error',
      });
    }
  };

  const handleDeactivateFocusBanner = async (collectionId: string) => {
    try {
      await deactivateFocusMutation.mutateAsync(collectionId);
      refetch();
    } catch (err: any) {
      appAlert({
        title: 'Error',
        message: err?.message || 'Could not deactivate focus mode.',
        type: 'error',
      });
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Bar Header */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
          </TouchableOpacity>

          <View>
            <Text style={styles.screenSubtitle}>EVENTS & PROJECTS</Text>
            <Text style={styles.screenTitle}>Collections</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/collections/new' as any)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Create Collection"
          hitSlop={8}
        >
          <Ionicons name="add" size={24} color={Palette.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredCollections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CollectionCard
            collection={item}
            currency={currency}
            onPress={(col) => router.push(`/collections/${col.id}` as any)}
            onToggleFocus={handleToggleFocus}
          />
        )}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {/* Active Focus Banner */}
            {activeFocusCollection && (
              <FocusBanner
                collection={activeFocusCollection}
                onDeactivate={handleDeactivateFocusBanner}
                onPressBanner={() => router.push(`/collections/${activeFocusCollection.id}` as any)}
              />
            )}

            {/* Search Input Box */}
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color={Palette.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search collections & events..."
                placeholderTextColor={Palette.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
                autoCorrect={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={Palette.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Filter Tabs (Active vs Archived) */}
            <View style={styles.tabBar}>
              <TouchableOpacity
                style={[styles.tabBtn, filterTab === 'active' && styles.tabBtnActive]}
                onPress={() => setFilterTab('active')}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.tabBtnText, filterTab === 'active' && styles.tabBtnTextActive]}
                >
                  Active ({activeCount})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabBtn, filterTab === 'archived' && styles.tabBtnActive]}
                onPress={() => setFilterTab('archived')}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.tabBtnText, filterTab === 'archived' && styles.tabBtnTextActive]}
                >
                  Archived ({archivedCount})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="large" color={Palette.forestGreen} />
              <Text style={styles.loadingText}>Loading collections...</Text>
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="folder-open-outline" size={38} color={Palette.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>
                {filterTab === 'active' ? 'No Active Collections' : 'No Archived Collections'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? 'No collection matched your search.'
                  : filterTab === 'active'
                    ? 'Group expenses and funding for weddings, trips, vacations, or construction projects.'
                    : 'Completed and archived collections will appear here.'}
              </Text>

              {filterTab === 'active' && (
                <TouchableOpacity
                  style={styles.emptyCtaBtn}
                  onPress={() => router.push('/collections/new' as any)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="add" size={18} color={Palette.white} />
                  <Text style={styles.emptyCtaText}>Create First Collection</Text>
                </TouchableOpacity>
              )}
            </View>
          )
        }
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[Palette.forestGreen]}
            tintColor={Palette.forestGreen}
          />
        }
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
    paddingBottom: 14,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  screenSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  addBtn: {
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
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 90,
  },
  listHeader: {
    paddingTop: 4,
    marginBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreenDark,
    paddingVertical: 0,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: Palette.forestGreen,
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  tabBtnTextActive: {
    color: Palette.white,
    fontWeight: '700',
  },
  loaderWrap: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    fontSize: 14,
    color: Palette.textSecondary,
    marginTop: 12,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 45,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Palette.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
    maxWidth: 270,
  },
  emptyCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.forestGreen,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  emptyCtaText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
  },
});
