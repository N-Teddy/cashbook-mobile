import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useCreatePlace } from '@/features/places/hooks/use-places';
import { appAlert } from '@/providers/alert-provider';
import { PlaceType } from '@/types/enums';

const THEME_COLORS = [
  '#13423D', // Forest Green
  '#2563EB', // Blue / Work
  '#D97706', // Amber
  '#DC2626', // Crimson
  '#7C3AED', // Purple
  '#0D9488', // Teal
  '#0284C7', // Sky Blue
  '#475569', // Slate
];

const PLACE_TYPES = [
  {
    type: PlaceType.HOME,
    label: 'Home',
    icon: 'home' as const,
    desc: 'Residence, family, groceries',
  },
  {
    type: PlaceType.WORK,
    label: 'Work',
    icon: 'briefcase' as const,
    desc: 'Office, coworking, supplies',
  },
  {
    type: PlaceType.TRAVEL,
    label: 'Travel',
    icon: 'airplane' as const,
    desc: 'Trips, getaways, transit',
  },
  {
    type: PlaceType.CUSTOM,
    label: 'Custom',
    icon: 'location' as const,
    desc: 'Church, site, farm, other',
  },
];

export default function NewPlaceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ name?: string; type?: PlaceType; color?: string }>();
  const createPlaceMutation = useCreatePlace();

  const [name, setName] = useState(params.name || '');
  const [placeType, setPlaceType] = useState<PlaceType>(params.type || PlaceType.HOME);
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(params.color || THEME_COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Please provide a name for this place (e.g. "Main Home", "Downtown Office").');
      return;
    }

    try {
      const newPlace = await createPlaceMutation.mutateAsync({
        name: name.trim(),
        type: placeType,
        description: description.trim() || undefined,
        color: selectedColor,
      });

      appAlert({
        title: 'Place Created',
        message: `'${newPlace.name}' is now ready for tracking.`,
      });

      router.replace(`/places/${newPlace.id}` as any);
    } catch (err: any) {
      setError(err?.message || 'Failed to create place.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Place</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Place Type Selection */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>SELECT PLACE TYPE</Text>
          <View style={styles.typeGrid}>
            {PLACE_TYPES.map((pt) => {
              const isSelected = placeType === pt.type;
              return (
                <TouchableOpacity
                  key={pt.type}
                  style={[styles.typeCard, isSelected && styles.typeCardSelected]}
                  onPress={() => setPlaceType(pt.type)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.typeIconCircle,
                      isSelected
                        ? { backgroundColor: Palette.forestGreen }
                        : { backgroundColor: '#F0ECE6' },
                    ]}
                  >
                    <Ionicons name={pt.icon} size={20} color={isSelected ? '#FFFFFF' : '#1E2928'} />
                  </View>
                  <Text style={[styles.typeCardLabel, isSelected && styles.typeCardLabelSelected]}>
                    {pt.label}
                  </Text>
                  <Text style={styles.typeCardDesc} numberOfLines={1}>
                    {pt.desc}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Place Name & Description */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>PLACE DETAILS</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>PLACE NAME *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Home, Yaoundé Office, Church, Village"
              placeholderTextColor="#999"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (error) setError(null);
              }}
              autoFocus
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>DESCRIPTION (OPTIONAL)</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Add details, address, or what you track here..."
              placeholderTextColor="#999"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Theme Color Picker */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>THEME COLOR</Text>
          <Text style={styles.sectionSubtitle}>
            Choose a visual tag color for badges and reports.
          </Text>

          <View style={styles.colorPalette}>
            {THEME_COLORS.map((col) => {
              const isSelected = selectedColor === col;
              return (
                <TouchableOpacity
                  key={col}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: col },
                    isSelected && styles.colorSwatchSelected,
                  ]}
                  onPress={() => setSelectedColor(col)}
                  activeOpacity={0.8}
                >
                  {isSelected && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Action Footer */}
      <View style={[styles.bottomFooter, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            createPlaceMutation.isPending && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={createPlaceMutation.isPending}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Save Place"
        >
          {createPlaceMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Create Place</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: Palette.warmCream,
    borderBottomWidth: 1,
    borderBottomColor: '#EBE5DE',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginBottom: 14,
    lineHeight: 18,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeCard: {
    width: '48%',
    backgroundColor: '#FAF7F2',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#EFEBE4',
    alignItems: 'center',
  },
  typeCardSelected: {
    backgroundColor: '#F0F7F3',
    borderColor: Palette.forestGreen,
  },
  typeIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeCardLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E2928',
    marginBottom: 2,
  },
  typeCardLabelSelected: {
    color: Palette.forestGreenDark,
  },
  typeCardDesc: {
    fontSize: 11,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8E2D9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1E2928',
  },
  multilineInput: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  colorPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '600',
    flex: 1,
  },
  bottomFooter: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EBE5DE',
  },
  submitButton: {
    backgroundColor: Palette.forestGreen,
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
