import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { CategoryDetailSheet } from '@/features/categories/components/category-detail-sheet';
import { CategoryFormModal } from '@/features/categories/components/category-form-modal';
import { CategoryRowItem } from '@/features/categories/components/category-row-item';
import { CategoryShareModal } from '@/features/categories/components/category-share-modal';
import {
  useArchiveCategory,
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useShareCategory,
  useUnarchiveCategory,
  useUpdateCategory,
} from '@/features/categories/hooks/use-categories';
import type { Category } from '@/features/categories/types/categories.types';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { CategoryType } from '@/types/enums';

type FilterTab = 'all' | 'fixed' | 'optional' | 'archived';

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();
  const { data: profiles = [] } = useProfiles();

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles.find((p) => p.isDefault) || null;

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal states
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formInitialData, setFormInitialData] = useState<Category | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Queries & Mutations (includeArchived: true to handle archived tab)
  const { data: categories = [], isLoading, refetch } = useCategories({ includeArchived: true });

  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const archiveCategoryMutation = useArchiveCategory();
  const unarchiveCategoryMutation = useUnarchiveCategory();
  const deleteCategoryMutation = useDeleteCategory();
  const shareCategoryMutation = useShareCategory();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  // Filter logic
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      // 1. Search Query Filter
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesName = cat.name.toLowerCase().includes(query);
        const matchesType = cat.type.toLowerCase().includes(query);
        if (!matchesName && !matchesType) return false;
      }

      // 2. Tab Filter
      const isArchived = Boolean(cat.archivedAt);
      if (activeTab === 'archived') {
        return isArchived;
      }

      // If viewing active categories (all, fixed, optional), hide archived
      if (isArchived) return false;

      if (activeTab === 'fixed') return cat.type === CategoryType.FIXED;
      if (activeTab === 'optional') return cat.type === CategoryType.OPTIONAL;

      return true;
    });
  }, [categories, searchQuery, activeTab]);

  const fixedCount = categories.filter(
    (c) => !c.archivedAt && c.type === CategoryType.FIXED,
  ).length;
  const optionalCount = categories.filter(
    (c) => !c.archivedAt && c.type === CategoryType.OPTIONAL,
  ).length;
  const archivedCount = categories.filter((c) => Boolean(c.archivedAt)).length;

  // Actions
  const handleOpenDetail = (cat: Category) => {
    setSelectedCategory(cat);
    setIsDetailOpen(true);
  };

  const handleOpenCreate = () => {
    setFormInitialData(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setIsDetailOpen(false);
    setFormInitialData(cat);
    setIsFormOpen(true);
  };

  const handleOpenShare = (cat: Category) => {
    setIsDetailOpen(false);
    setSelectedCategory(cat);
    setIsShareOpen(true);
  };

  const handleFormSubmit = async (data: {
    name: string;
    type: CategoryType;
    icon: string;
    color: string;
  }) => {
    if (formInitialData) {
      // Update
      await updateCategoryMutation.mutateAsync({
        slug: formInitialData.slug,
        payload: {
          name: data.name,
          type: data.type,
          icon: data.icon,
          color: data.color,
        },
      });
      appAlert({
        title: 'Category Updated',
        message: `"${data.name}" has been updated.`,
        type: 'success',
      });
    } else {
      // Create
      await createCategoryMutation.mutateAsync({
        name: data.name,
        type: data.type,
        icon: data.icon,
        color: data.color,
      });
      appAlert({
        title: 'Category Created',
        message: `"${data.name}" has been added to your space.`,
        type: 'success',
      });
    }
  };

  const handleArchiveToggle = async (cat: Category) => {
    try {
      if (cat.archivedAt) {
        await unarchiveCategoryMutation.mutateAsync(cat.slug);
        appAlert({
          title: 'Category Unarchived',
          message: `"${cat.name}" is now active in transaction pickers.`,
          type: 'success',
        });
      } else {
        await archiveCategoryMutation.mutateAsync(cat.slug);
        appAlert({
          title: 'Category Archived',
          message: `"${cat.name}" is now hidden from new transaction pickers. Past records remain preserved.`,
          type: 'info',
        });
      }
      setIsDetailOpen(false);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Failed to update category status';
      appAlert({ title: 'Error', message: msg, type: 'error' });
    }
  };

  const handleDelete = (cat: Category) => {
    setIsDetailOpen(false);

    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${cat.name}"? If it is already used in transactions, you will be prompted to archive it instead.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategoryMutation.mutateAsync(cat.slug);
              appAlert({
                title: 'Category Deleted',
                message: `"${cat.name}" was permanently removed.`,
                type: 'success',
              });
            } catch {
              // If blocked because of existing transactions, offer Archive instead
              Alert.alert(
                'Category In Use',
                'This category is linked to existing transactions. Deleting it would remove historical classification from reports. Would you like to Archive it instead?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Archive Instead',
                    onPress: () => handleArchiveToggle(cat),
                  },
                ],
              );
            }
          },
        },
      ],
    );
  };

  const handleShareSubmit = async (targetProfileIds: string[]) => {
    if (!selectedCategory) return;
    await shareCategoryMutation.mutateAsync({
      slug: selectedCategory.slug,
      payload: { targetProfileIds },
    });
    appAlert({
      title: 'Category Replicated',
      message: `"${selectedCategory.name}" was successfully cloned into selected spaces.`,
      type: 'success',
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Categories</Text>
          <View style={styles.spaceBadge}>
            <View style={styles.spaceDot} />
            <Text style={styles.spaceName} numberOfLines={1}>
              {activeProfile?.name || 'Personal Space'} · {categories.length} total
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={handleOpenCreate}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add new category"
        >
          <Ionicons name="add" size={22} color={Palette.white} />
        </TouchableOpacity>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBarWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Palette.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search categories..."
            placeholderTextColor={Palette.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={Palette.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Segmented Filter Pills */}
      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {/* All */}
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'all' && styles.tabPillActive]}
            onPress={() => setActiveTab('all')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabPillText, activeTab === 'all' && styles.tabPillTextActive]}>
              All
            </Text>
            <View style={[styles.tabCountBadge, activeTab === 'all' && styles.tabCountBadgeActive]}>
              <Text style={[styles.tabCountText, activeTab === 'all' && styles.tabCountTextActive]}>
                {categories.length - archivedCount}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Fixed */}
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'fixed' && styles.tabPillActiveFixed]}
            onPress={() => setActiveTab('fixed')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="calendar-outline"
              size={13}
              color={activeTab === 'fixed' ? Palette.white : '#2563EB'}
            />
            <Text style={[styles.tabPillText, activeTab === 'fixed' && styles.tabPillTextActive]}>
              Fixed
            </Text>
            <View
              style={[styles.tabCountBadge, activeTab === 'fixed' && styles.tabCountBadgeActive]}
            >
              <Text
                style={[styles.tabCountText, activeTab === 'fixed' && styles.tabCountTextActive]}
              >
                {fixedCount}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Optional */}
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'optional' && styles.tabPillActiveOptional]}
            onPress={() => setActiveTab('optional')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="sparkles-outline"
              size={13}
              color={activeTab === 'optional' ? Palette.white : Palette.forestGreen}
            />
            <Text
              style={[styles.tabPillText, activeTab === 'optional' && styles.tabPillTextActive]}
            >
              Optional
            </Text>
            <View
              style={[styles.tabCountBadge, activeTab === 'optional' && styles.tabCountBadgeActive]}
            >
              <Text
                style={[styles.tabCountText, activeTab === 'optional' && styles.tabCountTextActive]}
              >
                {optionalCount}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Archived (Show badge if any archived) */}
          {archivedCount > 0 && (
            <TouchableOpacity
              style={[styles.tabPill, activeTab === 'archived' && styles.tabPillActiveArchived]}
              onPress={() => setActiveTab('archived')}
              activeOpacity={0.7}
            >
              <Ionicons
                name="archive-outline"
                size={13}
                color={activeTab === 'archived' ? Palette.white : '#D97706'}
              />
              <Text
                style={[styles.tabPillText, activeTab === 'archived' && styles.tabPillTextActive]}
              >
                Archived
              </Text>
              <View
                style={[
                  styles.tabCountBadge,
                  activeTab === 'archived' && styles.tabCountBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.tabCountText,
                    activeTab === 'archived' && styles.tabCountTextActive,
                  ]}
                >
                  {archivedCount}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      {/* Main List */}
      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Palette.forestGreen} />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      ) : filteredCategories.length > 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 40 }]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={Palette.forestGreen}
            />
          }
        >
          {filteredCategories.map((cat) => (
            <CategoryRowItem key={cat.slug} category={cat} onPress={() => handleOpenDetail(cat)} />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons
            name={searchQuery ? 'search-outline' : 'pricetag-outline'}
            size={48}
            color={Palette.textSecondary}
          />
          <Text style={styles.emptyTitle}>
            {searchQuery
              ? `No categories match "${searchQuery}"`
              : activeTab === 'archived'
                ? 'No Archived Categories'
                : 'No Categories in this View'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? 'Try searching for something else or create a new category.'
              : 'Add custom categories to personalize and organize your financial journal.'}
          </Text>

          {searchQuery ? (
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={handleOpenCreate}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyActionBtnText}>Create "{searchQuery.trim()}" Category</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      {/* Category Detail Sheet */}
      <CategoryDetailSheet
        category={selectedCategory}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onEdit={handleOpenEdit}
        onShare={handleOpenShare}
        onArchiveToggle={handleArchiveToggle}
        onDelete={handleDelete}
        isArchiving={archiveCategoryMutation.isPending || unarchiveCategoryMutation.isPending}
        isDeleting={deleteCategoryMutation.isPending}
      />

      {/* Category Create / Edit Modal */}
      <CategoryFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={formInitialData}
        existingNames={categories.map((c) => c.name)}
        isSubmitting={createCategoryMutation.isPending || updateCategoryMutation.isPending}
      />

      {/* Category Replicate / Share Modal */}
      <CategoryShareModal
        category={selectedCategory}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        onShare={handleShareSubmit}
        isSharing={shareCategoryMutation.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  spaceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  spaceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.forestGreen,
  },
  spaceName: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  searchBarWrap: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.three,
    height: 44,
    borderRadius: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Palette.forestGreenDark,
  },
  tabsContainer: {
    paddingBottom: Spacing.one,
  },
  tabsScroll: {
    paddingHorizontal: Spacing.four,
    gap: 8,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  tabPillActive: {
    backgroundColor: Palette.forestGreenDark,
    borderColor: Palette.forestGreenDark,
  },
  tabPillActiveFixed: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  tabPillActiveOptional: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  tabPillActiveArchived: {
    backgroundColor: '#D97706',
    borderColor: '#D97706',
  },
  tabPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  tabPillTextActive: {
    color: Palette.white,
  },
  tabCountBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  tabCountBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
  tabCountTextActive: {
    color: Palette.white,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  loadingText: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
  listContent: {
    paddingTop: Spacing.one,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.five,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  emptyActionBtn: {
    marginTop: Spacing.four,
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: Spacing.four,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyActionBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.white,
  },
});
