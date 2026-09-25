import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerDiscoverySection } from '@/components/drawer/drawer-discovery-section';
import { DrawerProfileCard } from '@/components/drawer/drawer-profile-card';
import { DrawerSubviewDeck } from '@/components/drawer/drawer-subview-deck';
import { ProfileUnlockModal } from '@/components/drawer/profile-unlock-modal';
import { Palette, Spacing } from '@/constants/theme';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import type { Profile } from '@/features/profiles/types/profiles.types';
import { appAlert } from '@/providers/alert-provider';
import { useApiConfig } from '@/providers/api-config-provider';
import { useAuth } from '@/providers/auth-provider';
import { useDrawer } from '@/providers/drawer-provider';
import { checkForAppUpdate, reloadApp } from '@/utils/updates';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 380);

export function AppDrawer() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const appVersion = Constants.expoConfig?.version ?? '0.0.0';
  const { apiUrl, isCustomUrl, openConfigModal } = useApiConfig();
  const { user, activeProfileId, switchProfile, signOut } = useAuth();
  const {
    isOpen,
    activeView,
    pendingUnlockProfile,
    closeDrawer,
    setActiveView,
    promptUnlock,
    clearUnlockPrompt,
  } = useDrawer();

  const { data: profiles = [] } = useProfiles();

  // Sliding animation for right-to-left drawer
  const slideAnim = useRef(new Animated.Value(DRAWER_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: DRAWER_WIDTH,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isOpen, slideAnim, fadeAnim]);

  const currentProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0] ||
    null;

  const handleSelectProfile = (targetProfile: Profile) => {
    if (targetProfile.id === activeProfileId) {
      closeDrawer();
      return;
    }

    const isProtected = Boolean(targetProfile.isLockEnabled || targetProfile.hasPin);
    if (isProtected) {
      promptUnlock(targetProfile);
    } else {
      executeProfileSwitch(targetProfile);
    }
  };

  const executeProfileSwitch = async (targetProfile: Profile) => {
    try {
      await switchProfile(targetProfile.id);
      // Invalidate queries to refresh data cleanly across profile boundary
      await queryClient.resetQueries();
      closeDrawer();
      appAlert({
        title: 'Space Switched',
        message: `Now viewing ${targetProfile.name}.`,
        type: 'success',
      });
    } catch {
      appAlert({
        title: 'Switch Failed',
        message: 'Could not activate target space. Please try again.',
        type: 'error',
      });
    }
  };

  const handleCreateNewSpace = () => {
    closeDrawer();
    router.push('/profiles/new' as Parameters<typeof router.push>[0]);
  };

  const handleSignOut = () => {
    appAlert({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out from this device?',
      type: 'warning',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            closeDrawer();
            await signOut();
          },
        },
      ],
    });
  };

  const handleCheckUpdate = async () => {
    appAlert({
      title: 'Checking for Updates',
      message: 'Contacting update server...',
      type: 'info',
    });
    const result = await checkForAppUpdate(true);
    if (result.status === 'available') {
      appAlert({
        title: 'Update Downloaded',
        message: 'A new version is ready. Restart now to apply?',
        type: 'success',
        buttons: [
          { text: 'Later', style: 'cancel' },
          {
            text: 'Restart',
            style: 'default',
            onPress: () => reloadApp(),
          },
        ],
      });
    } else {
      appAlert({
        title: result.status === 'error' ? 'Update Check' : 'App Status',
        message: result.message,
        type: result.status === 'error' ? 'error' : 'info',
      });
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <Modal visible={isOpen} transparent animationType="none" onRequestClose={closeDrawer}>
        <View style={styles.container}>
          {/* Backdrop Scrim */}
          <TouchableWithoutFeedback onPress={closeDrawer}>
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
          </TouchableWithoutFeedback>

          {/* Right-to-Left Sliding Drawer Panel */}
          <Animated.View
            style={[
              styles.drawerPanel,
              {
                width: DRAWER_WIDTH,
                paddingTop: insets.top + (Platform.OS === 'ios' ? 8 : 16),
                paddingBottom: insets.bottom + 16,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            {activeView === 'main' ? (
              <View style={styles.contentWrapper}>
                {/* Header */}
                <View style={styles.header}>
                  <Text style={styles.headerTitle}>Cashbook</Text>
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={closeDrawer}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel="Close drawer"
                  >
                    <Ionicons name="close" size={20} color={Palette.forestGreen} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {/* Borderless Floating Profile Card with integrated switch trigger */}
                  <DrawerProfileCard
                    profile={currentProfile}
                    userEmail={user?.email}
                    totalSpacesCount={profiles.length}
                    onSwitchSpace={() => setActiveView('profiles')}
                  />

                  {/* Discovery Section (Frameless) */}
                  <DrawerDiscoverySection
                    onOpenCollections={() => {
                      closeDrawer();
                      router.push('/collections' as any);
                    }}
                    onOpenPlaces={() => {
                      closeDrawer();
                      appAlert({
                        title: 'Places',
                        message:
                          'Track spending geographically by location (Home, Office, Church).',
                        type: 'info',
                      });
                    }}
                    onOpenTemplates={() => {
                      closeDrawer();
                      appAlert({
                        title: 'Quick Templates',
                        message: 'Save repetitive transactions for rapid 1-tap logging.',
                        type: 'info',
                      });
                    }}
                    onOpenMoreDiscovery={() => setActiveView('discovery-more')}
                  />

                  {/* Preferences Section */}
                  <View style={styles.preferencesSection}>
                    <Text style={styles.sectionHeader}>PREFERENCES</Text>

                    <TouchableOpacity
                      style={styles.prefRow}
                      onPress={() => setActiveView('language')}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.prefIcon, { backgroundColor: Palette.warmCream }]}>
                        <Ionicons name="globe-outline" size={17} color={Palette.forestGreen} />
                      </View>
                      <View style={styles.prefTextWrap}>
                        <Text style={styles.prefTitle}>Language</Text>
                        <Text style={styles.prefSubtitle}>English (US)</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                      style={styles.prefRow}
                      onPress={() => {
                        closeDrawer();
                        if (currentProfile) {
                          router.push({
                            pathname: '/(auth)/security-setup',
                            params: { profileId: currentProfile.id },
                          });
                        }
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.prefIcon, { backgroundColor: Palette.warmCream }]}>
                        <Ionicons
                          name="shield-checkmark-outline"
                          size={17}
                          color={Palette.forestGreen}
                        />
                      </View>
                      <View style={styles.prefTextWrap}>
                        <Text style={styles.prefTitle}>Security & Privacy</Text>
                        <Text style={styles.prefSubtitle}>PIN, Biometrics & Lockout</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                      style={styles.prefRow}
                      onPress={() => {
                        closeDrawer();
                        openConfigModal();
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.prefIcon, { backgroundColor: Palette.warmCream }]}>
                        <Ionicons name="server-outline" size={17} color={Palette.forestGreen} />
                      </View>
                      <View style={styles.prefTextWrap}>
                        <Text style={styles.prefTitle}>Backend Server</Text>
                        <Text style={styles.prefSubtitle} numberOfLines={1} ellipsizeMode="middle">
                          {isCustomUrl ? apiUrl : 'Default (Localhost)'}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                      style={styles.prefRow}
                      onPress={handleSignOut}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.prefIcon, { backgroundColor: '#FEE2E2' }]}>
                        <Ionicons name="log-out-outline" size={17} color={Palette.danger} />
                      </View>
                      <View style={styles.prefTextWrap}>
                        <Text style={[styles.prefTitle, { color: Palette.danger }]}>Sign Out</Text>
                        <Text style={styles.prefSubtitle}>Disconnect account on this device</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </ScrollView>

                {/* App Version Footer */}
                <TouchableOpacity
                  style={styles.versionFooter}
                  onPress={handleCheckUpdate}
                  activeOpacity={0.7}
                >
                  <Text style={styles.versionText}>Version {appVersion}</Text>
                  <Text style={styles.checkUpdateText}>Tap to check updates</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.contentWrapper}>
                <DrawerSubviewDeck
                  activeView={activeView}
                  profiles={profiles}
                  activeProfileId={activeProfileId}
                  onBack={() => setActiveView('main')}
                  onSelectProfile={handleSelectProfile}
                  onCreateNewSpace={handleCreateNewSpace}
                  onOpenCollections={() => {
                    closeDrawer();
                    appAlert({
                      title: 'Collections',
                      message: 'Manage event-based spending for vacations, projects & weddings.',
                      type: 'info',
                    });
                  }}
                  onOpenPlaces={() => {
                    closeDrawer();
                    appAlert({
                      title: 'Places',
                      message: 'Track spending geographically by location (Home, Office, Church).',
                      type: 'info',
                    });
                  }}
                  onOpenTemplates={() => {
                    closeDrawer();
                    appAlert({
                      title: 'Quick Templates',
                      message: 'Save repetitive transactions for rapid 1-tap logging.',
                      type: 'info',
                    });
                  }}
                  onOpenCategories={() => {
                    closeDrawer();
                    router.push('/categories');
                  }}
                  onOpenTags={() => {
                    closeDrawer();
                    router.push('/tags');
                  }}
                  onOpenSharedFunds={() => {
                    closeDrawer();
                    appAlert({
                      title: 'Shared Funds',
                      message: 'Pool contributions from friends and groups for specific causes.',
                      type: 'info',
                    });
                  }}
                  onOpenReports={() => {
                    closeDrawer();
                    appAlert({
                      title: 'Reports',
                      message: 'Deep-dive into income vs expense trends and savings rates.',
                      type: 'info',
                    });
                  }}
                />
              </View>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* PIN & Biometric Unlock Modal Gate */}
      <ProfileUnlockModal
        profile={pendingUnlockProfile}
        visible={Boolean(pendingUnlockProfile)}
        onClose={clearUnlockPrompt}
        onSuccess={(profile) => {
          clearUnlockPrompt();
          executeProfileSwitch(profile);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 38, 35, 0.45)',
  },
  drawerPanel: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Palette.warmCream,
    shadowColor: '#000000',
    shadowOffset: { width: -8, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 20,
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.4,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  scrollContent: {
    paddingBottom: Spacing.four,
  },
  preferencesSection: {
    marginTop: Spacing.two,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.9,
    marginBottom: Spacing.one + 2,
    paddingHorizontal: 4,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 4,
  },
  prefIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  prefTextWrap: {
    flex: 1,
    marginRight: 8,
  },
  prefTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  prefSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth || 1,
    backgroundColor: 'rgba(235, 224, 214, 0.7)',
    marginLeft: 46,
  },
  versionFooter: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.one,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
    letterSpacing: 0.3,
  },
  checkUpdateText: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.forestGreen,
    marginTop: 2,
    letterSpacing: 0.2,
  },
});
