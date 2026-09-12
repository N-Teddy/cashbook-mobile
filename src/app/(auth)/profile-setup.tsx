import { Ionicons } from '@expo/vector-icons';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { SelectionCard } from '@/components/ui/selection-card';
import { Palette, Spacing } from '@/constants/theme';
import { useProfileSetupForm } from '@/features/profiles/hooks/use-profile-setup-form';

export default function ProfileSetupScreen() {
  const {
    profileName,
    setProfileName,
    presetList,
    selectedCountry,
    setSelectedCountry,
    isSearchModalVisible,
    setIsSearchModalVisible,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    nameError,
    filteredCountries,
    isCustomSelected,
    isPending,
    isError,
    error,
    handleCloseModal,
    handleSelectCustomCountry,
    handleContinue,
  } = useProfileSetupForm();

  return (
    <ScreenWrapper title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Set Up Your Profile</Text>
        <Text style={styles.subtitle}>Name your space and choose your locked base currency.</Text>
      </View>

      {isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {error?.message || 'Failed to create profile.'}
          </Text>
        </View>
      ) : null}

      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>
            {profileName.trim().charAt(0).toUpperCase() || 'P'}
          </Text>
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={14} color={Palette.white} />
          </View>
        </View>
      </View>

      <AppInput
        label="Profile Name"
        placeholder="e.g. Personal or Business"
        value={profileName}
        onChangeText={setProfileName}
        error={nameError}
      />

      <View style={styles.gridSection}>
        <Text style={styles.sectionLabel}>Select Your Region & Currency</Text>
        <Text style={styles.sectionHint}>
          Base currency is locked to your profile once created.
        </Text>

        <View style={styles.gridContainer}>
          {presetList.map((item) => {
            const isSelected = item.code === selectedCountry.code;
            return (
              <View key={item.code} style={styles.gridItem}>
                <SelectionCard
                  title={item.name}
                  subtitle={`${item.defaultCurrency} (${item.currencySymbol})`}
                  icon={<Text style={styles.flagEmoji}>{item.flagEmoji}</Text>}
                  selected={isSelected}
                  onPress={() => setSelectedCountry(item)}
                />
              </View>
            );
          })}
        </View>

        {/* Redesigned Choose Other Country / Currency Card */}
        <TouchableOpacity
          style={[styles.chooseOtherCard, isCustomSelected && styles.chooseOtherCardSelected]}
          onPress={() => setIsSearchModalVisible(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Choose other country or currency"
        >
          <View style={styles.chooseOtherLeft}>
            <View style={[styles.globeBadge, isCustomSelected && styles.globeBadgeSelected]}>
              {isCustomSelected ? (
                <Text style={styles.customSelectedFlag}>{selectedCountry.flagEmoji}</Text>
              ) : (
                <Ionicons name="globe-outline" size={20} color={Palette.forestGreen} />
              )}
            </View>
            <View style={styles.chooseOtherTextGroup}>
              <Text style={styles.chooseOtherHeadline}>
                {isCustomSelected ? selectedCountry.name : 'Choose Other Country / Currency'}
              </Text>
              <Text style={styles.chooseOtherSubtitle}>
                {isCustomSelected
                  ? `${selectedCountry.defaultCurrency} (${selectedCountry.currencySymbol}) • Tap to change`
                  : 'Browse all supported countries & currencies'}
              </Text>
            </View>
          </View>

          <View
            style={[styles.chooseOtherAction, isCustomSelected && styles.chooseOtherActionSelected]}
          >
            <Ionicons
              name={isCustomSelected ? 'checkmark' : 'chevron-forward'}
              size={18}
              color={isCustomSelected ? Palette.white : Palette.forestGreen}
            />
          </View>
        </TouchableOpacity>
      </View>

      <AppButton
        title="Continue to Security"
        onPress={handleContinue}
        variant="primary"
        size="lg"
        loading={isPending}
        style={styles.continueButton}
      />

      {/* Country Selection Modal */}
      <Modal
        visible={isSearchModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseModal}
      >
        <SafeAreaView style={styles.modalContainer} edges={['top', 'bottom']}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderLeft}>
              <TouchableOpacity
                onPress={handleCloseModal}
                style={styles.modalBackButton}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <Ionicons name="chevron-back" size={22} color={Palette.forestGreen} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Select Country</Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                setIsSearchOpen((prev) => {
                  if (prev) setSearchQuery('');
                  return !prev;
                });
              }}
              style={[styles.modalSearchToggle, isSearchOpen && styles.modalSearchToggleActive]}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={isSearchOpen ? 'Close search' : 'Open search'}
            >
              <Ionicons
                name={isSearchOpen ? 'close' : 'search-outline'}
                size={20}
                color={isSearchOpen ? Palette.white : Palette.forestGreen}
              />
            </TouchableOpacity>
          </View>

          {/* Collapsible Search Input */}
          {isSearchOpen ? (
            <View style={styles.searchBarContainer}>
              <View style={styles.searchInputWrapper}>
                <Ionicons
                  name="search"
                  size={18}
                  color={Palette.textSecondary}
                  style={styles.searchInnerIcon}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search country or currency..."
                  placeholderTextColor={Palette.textMuted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                />
                {searchQuery ? (
                  <TouchableOpacity
                    onPress={() => setSearchQuery('')}
                    style={styles.clearSearchButton}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                  >
                    <Ionicons name="close-circle" size={18} color={Palette.textMuted} />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ) : null}

          {/* Redesigned Country Cards List (No bottom borders) */}
          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const isSelected = item.code === selectedCountry.code;
              return (
                <TouchableOpacity
                  style={[styles.countryCard, isSelected && styles.countryCardSelected]}
                  onPress={() => handleSelectCustomCountry(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardLeft}>
                    <View
                      style={[styles.flagContainer, isSelected && styles.flagContainerSelected]}
                    >
                      <Text style={styles.rowFlag}>{item.flagEmoji}</Text>
                    </View>
                    <View style={styles.rowDetails}>
                      <Text style={[styles.rowName, isSelected && styles.rowNameSelected]}>
                        {item.name}
                      </Text>
                      <Text style={styles.rowSub}>
                        {item.callingCode} • {item.code}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardRight}>
                    <View
                      style={[styles.currencyBadge, isSelected && styles.currencyBadgeSelected]}
                    >
                      <Text
                        style={[
                          styles.currencyBadgeText,
                          isSelected && styles.currencyBadgeTextSelected,
                        ]}
                      >
                        {item.defaultCurrency}
                      </Text>
                    </View>
                    {isSelected ? (
                      <Ionicons name="checkmark-circle" size={22} color={Palette.forestGreen} />
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons
                  name="globe-outline"
                  size={44}
                  color={Palette.textMuted}
                  style={styles.emptyIcon}
                />
                <Text style={styles.emptyTitle}>No countries found</Text>
                <Text style={styles.emptySubtitle}>
                  No supported country matches "{searchQuery}".
                </Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: Spacing.three,
  },
  headerArea: {
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.5,
    marginBottom: Spacing.one,
  },
  subtitle: {
    fontSize: 15,
    color: Palette.textSecondary,
    lineHeight: 22,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: Spacing.three,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Palette.amberLight,
    borderWidth: 2,
    borderColor: Palette.amberDark,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarInitial: {
    fontSize: 34,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.white,
  },
  gridSection: {
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  sectionHint: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginBottom: Spacing.three,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: Spacing.two,
  },
  flagEmoji: {
    fontSize: 22,
  },
  chooseOtherCard: {
    marginTop: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  chooseOtherCardSelected: {
    borderColor: Palette.amberDark,
    backgroundColor: '#FFFAF5',
  },
  chooseOtherLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.two,
  },
  globeBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  globeBadgeSelected: {
    backgroundColor: Palette.amberLight,
  },
  customSelectedFlag: {
    fontSize: 22,
  },
  chooseOtherTextGroup: {
    flex: 1,
  },
  chooseOtherHeadline: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  chooseOtherSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  chooseOtherAction: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chooseOtherActionSelected: {
    backgroundColor: Palette.forestGreen,
  },
  continueButton: {
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 4,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  modalBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  modalSearchToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  modalSearchToggleActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  searchBarContainer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
    height: 48,
  },
  searchInnerIcon: {
    marginRight: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Palette.forestGreen,
    height: '100%',
  },
  clearSearchButton: {
    padding: Spacing.half,
  },
  listContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.six,
  },
  countryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    paddingVertical: Spacing.two + 4,
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  countryCardSelected: {
    borderColor: Palette.amberDark,
    backgroundColor: '#FFFAF5',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.two,
  },
  flagContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.warmCream,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  flagContainerSelected: {
    backgroundColor: Palette.amberLight,
  },
  rowFlag: {
    fontSize: 22,
  },
  rowDetails: {
    flex: 1,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  rowNameSelected: {
    color: Palette.forestGreenDark,
  },
  rowSub: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  cardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  currencyBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
    borderRadius: 8,
  },
  currencyBadgeSelected: {
    backgroundColor: Palette.amberLight,
  },
  currencyBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  currencyBadgeTextSelected: {
    color: Palette.forestGreenDark,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  emptyIcon: {
    marginBottom: Spacing.two,
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
