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
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { TagDetailSheet } from '@/features/tags/components/tag-detail-sheet';
import { TagFormModal } from '@/features/tags/components/tag-form-modal';
import { TagRowItem } from '@/features/tags/components/tag-row-item';
import { TagShareModal } from '@/features/tags/components/tag-share-modal';
import {
  useArchiveTag,
  useCreateTag,
  useDeleteTag,
  useShareTag,
  useTags,
  useUnarchiveTag,
  useUpdateTag,
} from '@/features/tags/hooks/use-tags';
import type { Tag } from '@/features/tags/types/tags.types';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';

type FilterTab = 'all' | 'active' | 'archived';

export default function TagsScreen() {
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();
  const { data: profiles = [] } = useProfiles();

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles.find((p) => p.isDefault) || null;

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal states
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formInitialData, setFormInitialData] = useState<Tag | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Queries & Mutations
  const { data: tags = [], isLoading, refetch } = useTags({ includeArchived: true });

  const createTagMutation = useCreateTag();
  const updateTagMutation = useUpdateTag();
  const archiveTagMutation = useArchiveTag();
  const unarchiveTagMutation = useUnarchiveTag();
  const deleteTagMutation = useDeleteTag();
  const shareTagMutation = useShareTag();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  // Filtered tags
  const filteredTags = useMemo(() => {
    return tags.filter((t) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase().replace(/^#+/, '');
        if (!t.name.toLowerCase().includes(query)) return false;
      }

      // 2. Tab Filter
      const isArchived = Boolean(t.archivedAt);
      if (activeTab === 'archived') return isArchived;
      if (activeTab === 'active') return !isArchived;

      return true;
    });
  }, [tags, searchQuery, activeTab]);

  const activeCount = tags.filter((t) => !t.archivedAt).length;
  const archivedCount = tags.filter((t) => Boolean(t.archivedAt)).length;

  // Actions
  const handleOpenDetail = (tag: Tag) => {
    setSelectedTag(tag);
    setIsDetailOpen(true);
  };

  const handleOpenCreate = () => {
    setFormInitialData(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (tag: Tag) => {
    setIsDetailOpen(false);
    setFormInitialData(tag);
    setIsFormOpen(true);
  };

  const handleOpenShare = (tag: Tag) => {
    setIsDetailOpen(false);
    setSelectedTag(tag);
    setIsShareOpen(true);
  };

  const handleFormSubmit = async (cleanedName: string) => {
    if (formInitialData) {
      await updateTagMutation.mutateAsync({
        slug: formInitialData.slug,
        payload: { name: cleanedName },
      });
      appAlert({
        title: 'Tag Updated',
        message: `"#${cleanedName}" has been updated.`,
        type: 'success',
      });
    } else {
      await createTagMutation.mutateAsync({
        name: cleanedName,
      });
      appAlert({
        title: 'Tag Created',
        message: `"#${cleanedName}" has been added to your space.`,
        type: 'success',
      });
    }
  };

  const handleArchiveToggle = async (tag: Tag) => {
    try {
      if (tag.archivedAt) {
        await unarchiveTagMutation.mutateAsync(tag.slug);
        appAlert({
          title: 'Tag Unarchived',
          message: `"#${tag.name}" is now active in transaction loggers.`,
          type: 'success',
        });
      } else {
        await archiveTagMutation.mutateAsync(tag.slug);
        appAlert({
          title: 'Tag Archived',
          message: `"#${tag.name}" is now hidden from new transaction forms. Past logs remain preserved.`,
          type: 'info',
        });
      }
      setIsDetailOpen(false);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Failed to update tag status';
      appAlert({ title: 'Error', message: msg, type: 'error' });
    }
  };

  const handleDelete = (tag: Tag) => {
    setIsDetailOpen(false);

    Alert.alert(
      'Delete Tag',
      `Are you sure you want to delete "#${tag.name}"? If it is already attached to transactions, you will be offered to archive it instead.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTagMutation.mutateAsync(tag.slug);
              appAlert({
                title: 'Tag Deleted',
                message: `"#${tag.name}" was permanently removed.`,
                type: 'success',
              });
            } catch {
              // Offer Archive Instead
              Alert.alert(
                'Tag In Use',
                'This tag is linked to existing transactions. Deleting it would remove tags from historical records. Would you like to Archive it instead?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Archive Instead',
                    onPress: () => handleArchiveToggle(tag),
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
    if (!selectedTag) return;
    await shareTagMutation.mutateAsync({
      slug: selectedTag.slug,
      payload: { targetProfileIds },
    });
    appAlert({
      title: 'Tag Replicated',
      message: `"#${selectedTag.name}" was cloned into selected spaces.`,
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
          <Text style={styles.headerTitle}>Tags & Metadata</Text>
          <View style={styles.spaceBadge}>
            <View style={styles.spaceDot} />
            <Text style={styles.spaceName} numberOfLines={1}>
              {activeProfile?.name || 'Personal Space'} · {tags.length} total
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={handleOpenCreate}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add new tag"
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
            placeholder="Search tags..."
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
                {tags.length}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Active */}
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'active' && styles.tabPillActiveActive]}
            onPress={() => setActiveTab('active')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabPillText, activeTab === 'active' && styles.tabPillTextActive]}>
              Active
            </Text>
            <View
              style={[styles.tabCountBadge, activeTab === 'active' && styles.tabCountBadgeActive]}
            >
              <Text
                style={[styles.tabCountText, activeTab === 'active' && styles.tabCountTextActive]}
              >
                {activeCount}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Archived */}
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
          <Text style={styles.loadingText}>Loading tags...</Text>
        </View>
      ) : filteredTags.length > 0 ? (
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
          {filteredTags.map((tag) => (
            <TagRowItem key={tag.slug} tag={tag} onPress={() => handleOpenDetail(tag)} />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons
            name={searchQuery ? 'search-outline' : 'pricetags-outline'}
            size={48}
            color={Palette.textSecondary}
          />
          <Text style={styles.emptyTitle}>
            {searchQuery
              ? `No tags match "#${searchQuery}"`
              : activeTab === 'archived'
                ? 'No Archived Tags'
                : 'No Tags in this View'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? 'Try searching for something else or create this tag.'
              : 'Add custom hashtags to flexibly label transactions across categories.'}
          </Text>

          {searchQuery ? (
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={handleOpenCreate}
              activeOpacity={0.8}
            >
              <Text style={styles.emptyActionBtnText}>
                Create "#{searchQuery.trim().replace(/^#+/, '')}" Tag
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      {/* Tag Detail Sheet */}
      <TagDetailSheet
        tag={selectedTag}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onEdit={handleOpenEdit}
        onShare={handleOpenShare}
        onArchiveToggle={handleArchiveToggle}
        onDelete={handleDelete}
        isArchiving={archiveTagMutation.isPending || unarchiveTagMutation.isPending}
        isDeleting={deleteTagMutation.isPending}
      />

      {/* Tag Create / Edit Modal */}
      <TagFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={formInitialData}
        existingNames={tags.map((t) => t.name)}
        isSubmitting={createTagMutation.isPending || updateTagMutation.isPending}
      />

      {/* Tag Replicate / Share Modal */}
      <TagShareModal
        tag={selectedTag}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        onShare={handleShareSubmit}
        isSharing={shareTagMutation.isPending}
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
  tabPillActiveActive: {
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
