import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Profile } from '@/features/profiles/types/profiles.types';
import type { DrawerDeckView } from '@/providers/drawer-provider';

interface DrawerSubviewDeckProps {
  activeView: DrawerDeckView;
  profiles: Profile[];
  activeProfileId: string | null;
  onBack: () => void;
  onSelectProfile: (profile: Profile) => void;
  onCreateNewSpace: () => void;
  onOpenCollections: () => void;
  onOpenPlaces: () => void;
  onOpenTemplates: () => void;
  onOpenCategories: () => void;
  onOpenTags: () => void;
  onOpenSharedFunds: () => void;
  onOpenReports: () => void;
}

export function DrawerSubviewDeck({
  activeView,
  profiles,
  activeProfileId,
  onBack,
  onSelectProfile,
  onCreateNewSpace,
  onOpenCollections,
  onOpenPlaces,
  onOpenTemplates,
  onOpenCategories,
  onOpenTags,
  onOpenSharedFunds,
  onOpenReports,
}: DrawerSubviewDeckProps) {
  if (activeView === 'main') {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Subview Navigation Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Back to main drawer menu"
        >
          <Ionicons name="chevron-back" size={20} color={Palette.forestGreen} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {activeView === 'profiles'
            ? 'Switch Space'
            : activeView === 'discovery-more'
              ? 'Explore Discovery'
              : 'Select Language'}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* VIEW 1: PROFILES SWITCHER */}
        {activeView === 'profiles' && (
          <View>
            <Text style={styles.sectionHint}>
              Tap to switch spaces. Protected spaces require authentication.
            </Text>

            <View style={styles.profilesList}>
              {profiles.map((p) => {
                const isActive = p.id === activeProfileId;
                const isProtected = Boolean(p.isLockEnabled || p.hasPin);
                const isBiometric = Boolean(p.isBiometricEnabled);
                const initial = p.name.trim().charAt(0).toUpperCase() || 'P';

                return (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.profileTile, isActive && styles.profileTileActive]}
                    onPress={() => onSelectProfile(p)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Switch to ${p.name}`}
                  >
                    <View style={styles.tileLeft}>
                      <View
                        style={[styles.tileAvatar, isActive && { backgroundColor: Palette.white }]}
                      >
                        <Text style={styles.tileAvatarText}>{initial}</Text>
                      </View>
                      <View>
                        <View style={styles.nameLockRow}>
                          <Text style={styles.tileName}>{p.name}</Text>
                          {p.isDefault ? (
                            <Ionicons name="star" size={12} color={Palette.amberDark} />
                          ) : null}
                        </View>
                        <Text style={styles.tileCurrency}>
                          {p.currency?.toUpperCase() || 'XAF'} ·{' '}
                          {p.country ? `${p.country} Ledger` : 'Space'}
                        </Text>
                      </View>
                    </View>

                    {isActive ? (
                      <View style={styles.activeCheckBadge}>
                        <Ionicons name="checkmark" size={16} color={Palette.white} />
                      </View>
                    ) : isProtected ? (
                      <View style={styles.lockBadge}>
                        <Ionicons
                          name={isBiometric ? 'finger-print' : 'lock-closed'}
                          size={13}
                          color={Palette.amberDark}
                        />
                        <Text style={styles.lockBadgeText}>LOCKED</Text>
                      </View>
                    ) : (
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Create New Space Button */}
            <TouchableOpacity
              style={styles.createSpaceBtn}
              onPress={onCreateNewSpace}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Create a new space"
            >
              <View style={styles.createSpaceIcon}>
                <Ionicons name="add" size={18} color={Palette.forestGreen} />
              </View>
              <Text style={styles.createSpaceText}>Create New Space</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* VIEW 2: MORE DISCOVERY */}
        {activeView === 'discovery-more' && (
          <View>
            <Text style={styles.sectionHint}>
              Complete suite of financial tools and organizing features.
            </Text>

            <View style={styles.discoveryList}>
              {/* 1. Collections & Projects */}
              <TouchableOpacity
                style={styles.moreItem}
                onPress={onOpenCollections}
                activeOpacity={0.7}
              >
                <View style={[styles.moreIconCircle, { backgroundColor: '#E0F2FE' }]}>
                  <Ionicons name="folder-open-outline" size={20} color="#0284C7" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Collections & Projects</Text>
                  <Text style={styles.moreItemSubtitle}>Vacations, weddings, home projects</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* 2. Places & Locations */}
              <TouchableOpacity style={styles.moreItem} onPress={onOpenPlaces} activeOpacity={0.7}>
                <View style={[styles.moreIconCircle, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="location-outline" size={20} color="#16A34A" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Places & Locations</Text>
                  <Text style={styles.moreItemSubtitle}>Track spending by physical location</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* 3. Quick Templates */}
              <TouchableOpacity
                style={styles.moreItem}
                onPress={onOpenTemplates}
                activeOpacity={0.7}
              >
                <View style={[styles.moreIconCircle, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="flash-outline" size={20} color="#D97706" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Quick Templates</Text>
                  <Text style={styles.moreItemSubtitle}>One-tap recurring log presets</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* 4. Categories */}
              <TouchableOpacity
                style={styles.moreItem}
                onPress={onOpenCategories}
                activeOpacity={0.7}
              >
                <View style={[styles.moreIconCircle, { backgroundColor: '#DBEAFE' }]}>
                  <Ionicons name="layers-outline" size={20} color="#2563EB" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Categories</Text>
                  <Text style={styles.moreItemSubtitle}>
                    Group and track spending classifications
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* 5. Tags & Metadata */}
              <TouchableOpacity style={styles.moreItem} onPress={onOpenTags} activeOpacity={0.7}>
                <View style={[styles.moreIconCircle, { backgroundColor: '#FFE4E6' }]}>
                  <Ionicons name="pricetags-outline" size={20} color="#E11D48" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Tags & Metadata</Text>
                  <Text style={styles.moreItemSubtitle}>Custom labels across all transactions</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* 6. Shared Funds & Pools */}
              <TouchableOpacity
                style={styles.moreItem}
                onPress={onOpenSharedFunds}
                activeOpacity={0.7}
              >
                <View style={[styles.moreIconCircle, { backgroundColor: '#F3E8FF' }]}>
                  <Ionicons name="people-circle-outline" size={20} color="#7E22CE" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Shared Funds & Pools</Text>
                  <Text style={styles.moreItemSubtitle}>
                    Church funds, group savings, fundraisers
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* 7. Reports & Trends */}
              <TouchableOpacity style={styles.moreItem} onPress={onOpenReports} activeOpacity={0.7}>
                <View style={[styles.moreIconCircle, { backgroundColor: '#ECFDF5' }]}>
                  <Ionicons name="bar-chart-outline" size={20} color="#059669" />
                </View>
                <View style={styles.moreTextContainer}>
                  <Text style={styles.moreItemTitle}>Reports & Trends</Text>
                  <Text style={styles.moreItemSubtitle}>
                    Monthly cash flow, fixed vs optional costs
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* VIEW 3: LANGUAGE SELECTOR */}
        {activeView === 'language' && (
          <View>
            <Text style={styles.sectionHint}>Select your interface language.</Text>

            <View style={styles.discoveryList}>
              <View style={styles.moreItem}>
                <Text style={styles.langName}>English (US)</Text>
                <Ionicons name="checkmark-circle" size={20} color={Palette.forestGreen} />
              </View>
              <View style={styles.divider} />
              <View style={styles.moreItem}>
                <Text style={[styles.langName, { color: Palette.textSecondary }]}>
                  Français (FR) - Coming Soon
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.two,
    gap: 10,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  scrollContent: {
    paddingBottom: Spacing.four,
  },
  sectionHint: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginBottom: Spacing.two,
    paddingHorizontal: 2,
    lineHeight: 17,
  },
  profilesList: {
    gap: Spacing.two,
  },
  profileTile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 16,
    backgroundColor: Palette.white,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  profileTileActive: {
    backgroundColor: Palette.forestGreenLight,
  },
  tileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileAvatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  nameLockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tileName: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  tileCurrency: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  activeCheckBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: Palette.amberLight,
  },
  lockBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.amberDark,
    letterSpacing: 0.3,
  },
  createSpaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Palette.cardBorder,
    marginTop: Spacing.two + 4,
  },
  createSpaceIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createSpaceText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  discoveryList: {
    backgroundColor: 'transparent',
  },
  moreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  moreIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  moreTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  moreItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  moreItemSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth || 1,
    backgroundColor: 'rgba(235, 224, 214, 0.7)',
    marginLeft: 50,
  },
  langName: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
});
