import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { PlaceCard } from '@/features/places/components/place-card';
import {
  useArchivePlace,
  useDeletePlace,
  usePlaces,
  useUnarchivePlace,
} from '@/features/places/hooks/use-places';
import type { Place } from '@/features/places/types/places.types';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { PlaceType } from '@/types/enums';

type FilterTab = 'active' | 'archived';
type TypeFilter = 'all' | PlaceType;

export default function PlacesScreen() {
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
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionPlace, setActionPlace] = useState<Place | null>(null);

  // Queries & Mutations
  const {
    data: places = [],
    isLoading,
    isRefetching,
    refetch,
  } = usePlaces({ includeArchived: true });

  const archiveMutation = useArchivePlace();
  const unarchiveMutation = useUnarchivePlace();
  const deleteMutation = useDeletePlace();

  // Filtered Places
  const filteredPlaces = useMemo(() => {
    let list = places;

    if (filterTab === 'active') {
      list = list.filter((p) => !p.archivedAt);
    } else {
      list = list.filter((p) => Boolean(p.archivedAt));
    }

    if (typeFilter !== 'all') {
      list = list.filter((p) => p.type === typeFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q),
      );
    }

    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [places, filterTab, typeFilter, searchQuery]);

  const activeCount = useMemo(() => places.filter((p) => !p.archivedAt).length, [places]);
  const archivedCount = useMemo(() => places.filter((p) => Boolean(p.archivedAt)).length, [places]);

  // Handle Archive / Unarchive
  const handleToggleArchive = async (place: Place) => {
    const isArchived = Boolean(place.archivedAt);
    try {
      if (isArchived) {
        await unarchiveMutation.mutateAsync(place.id);
        appAlert({
          title: 'Place Restored',
          message: `'${place.name}' is now active again in transaction forms.`,
        });
      } else {
        await archiveMutation.mutateAsync(place.id);
        appAlert({
          title: 'Place Archived',
          message: `'${place.name}' has been archived. Existing transactions remain intact.`,
        });
      }
      setActionPlace(null);
      refetch();
    } catch (err: any) {
      appAlert({
        title: 'Action Failed',
        message: err?.message || 'Could not update place status.',
        type: 'error',
      });
    }
  };

  // Handle Delete with UC-605 Guard
  const handleDeletePlace = async (place: Place) => {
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
                message: `'${place.name}' was successfully removed.`,
              });
              setActionPlace(null);
              refetch();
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

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="arrow-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Places & Locations</Text>
          <Text style={styles.headerSubtitle}>Classify spending by physical location</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/places/new' as any)}
          style={styles.headerAddBtn}
        >
          <Ionicons name="add" size={24} color={Palette.forestGreen} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Palette.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search places by name or description..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Palette.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Main Tabs (Active / Archived) */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, filterTab === 'active' && styles.tabActive]}
          onPress={() => setFilterTab('active')}
        >
          <Text style={[styles.tabText, filterTab === 'active' && styles.tabTextActive]}>
            Active ({activeCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, filterTab === 'archived' && styles.tabActive]}
          onPress={() => setFilterTab('archived')}
        >
          <Text style={[styles.tabText, filterTab === 'archived' && styles.tabTextActive]}>
            Archived ({archivedCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Type Filter Chips */}
      <View style={styles.typeChipsRow}>
        {(
          [
            'all',
            PlaceType.HOME,
            PlaceType.WORK,
            PlaceType.TRAVEL,
            PlaceType.CUSTOM,
          ] as TypeFilter[]
        ).map((t) => {
          const isSelected = typeFilter === t;
          const label =
            t === 'all'
              ? 'All'
              : t === PlaceType.HOME
                ? '🏠 Home'
                : t === PlaceType.WORK
                  ? '💼 Work'
                  : t === PlaceType.TRAVEL
                    ? '✈️ Travel'
                    : '📍 Custom';
          return (
            <TouchableOpacity
              key={t}
              style={[styles.typeChip, isSelected && styles.typeChipSelected]}
              onPress={() => setTypeFilter(t)}
            >
              <Text style={[styles.typeChipText, isSelected && styles.typeChipTextSelected]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Content List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Palette.forestGreen} />
          <Text style={styles.loadingText}>Loading places...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredPlaces}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={Palette.forestGreen}
            />
          }
          renderItem={({ item }) => (
            <PlaceCard
              place={item}
              currency={currency}
              onPress={(place) => router.push(`/places/${place.id}` as any)}
              onActionPress={(place) => setActionPlace(place)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="location-outline" size={44} color={Palette.forestGreen} />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery
                  ? 'No matching places found'
                  : filterTab === 'archived'
                    ? 'No archived places'
                    : 'No places recorded yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? `Try a different keyword or reset filters.`
                  : filterTab === 'archived'
                    ? 'Places you archive will show up here.'
                    : 'Track and categorize expenses by locations like Home, Office, Vacation, or Construction Site.'}
              </Text>

              {filterTab === 'active' && !searchQuery && (
                <View style={styles.starterSection}>
                  <Text style={styles.starterLabel}>Quick-start presets:</Text>
                  <View style={styles.starterPills}>
                    {[
                      { name: 'Home', type: PlaceType.HOME, color: '#16A34A' },
                      { name: 'Office', type: PlaceType.WORK, color: '#2563EB' },
                      { name: 'Church', type: PlaceType.CUSTOM, color: '#9333EA' },
                      { name: 'Construction', type: PlaceType.CUSTOM, color: '#D97706' },
                    ].map((p) => (
                      <TouchableOpacity
                        key={p.name}
                        style={styles.starterPill}
                        onPress={() =>
                          router.push({
                            pathname: '/places/new' as any,
                            params: { name: p.name, type: p.type, color: p.color },
                          })
                        }
                      >
                        <Text style={styles.starterPillText}>+ {p.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        onPress={() => router.push('/places/new' as any)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Create New Place"
      >
        <Ionicons name="add" size={26} color="#FFFFFF" />
        <Text style={styles.fabText}>New Place</Text>
      </TouchableOpacity>

      {/* Action Bottom Sheet Modal */}
      <Modal
        visible={Boolean(actionPlace)}
        transparent
        animationType="fade"
        onRequestClose={() => setActionPlace(null)}
      >
        <TouchableWithoutFeedback onPress={() => setActionPlace(null)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
                <View style={styles.sheetHandle} />
                <Text style={styles.sheetTitle} numberOfLines={1}>
                  {actionPlace?.name}
                </Text>

                <TouchableOpacity
                  style={styles.sheetOption}
                  onPress={() => {
                    const p = actionPlace;
                    setActionPlace(null);
                    if (p) router.push(`/places/${p.id}/edit` as any);
                  }}
                >
                  <Ionicons name="pencil-outline" size={20} color={Palette.forestGreenDark} />
                  <Text style={styles.sheetOptionText}>Edit Place Details</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.sheetOption}
                  onPress={() => {
                    const p = actionPlace;
                    if (p) handleToggleArchive(p);
                  }}
                >
                  <Ionicons
                    name={actionPlace?.archivedAt ? 'refresh-outline' : 'archive-outline'}
                    size={20}
                    color={Palette.forestGreenDark}
                  />
                  <Text style={styles.sheetOptionText}>
                    {actionPlace?.archivedAt ? 'Restore Place' : 'Archive Place'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.sheetOption, styles.sheetOptionDestructive]}
                  onPress={() => {
                    const p = actionPlace;
                    if (p) handleDeletePlace(p);
                  }}
                >
                  <Ionicons name="trash-outline" size={20} color="#DC2626" />
                  <Text style={[styles.sheetOptionText, { color: '#DC2626' }]}>Delete Place</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: {
    padding: 6,
    marginRight: 8,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  headerAddBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#ECE7E1',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreenDark,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#EBE5DE',
    borderRadius: 12,
    padding: 3,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8A8580',
  },
  tabTextActive: {
    color: Palette.forestGreenDark,
    fontWeight: '700',
  },
  typeChipsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E2D9',
  },
  typeChipSelected: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  typeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  typeChipTextSelected: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.forestGreenLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  starterSection: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EBE5DE',
    paddingTop: 20,
  },
  starterLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  starterPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  starterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.forestGreen,
  },
  starterPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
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
