import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useCreateCollection } from '@/features/collections/hooks/use-collections';
import { appAlert } from '@/providers/alert-provider';

const THEME_COLORS = [
  '#13423D', // Forest Green (Primary)
  '#4F46E5', // Indigo
  '#D97706', // Amber Dark
  '#DC2626', // Crimson
  '#0284C7', // Sky Blue
  '#7C3AED', // Violet
  '#0D9488', // Teal
  '#64748B', // Slate
];

export default function NewCollectionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const createCollectionMutation = useCreateCollection();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDateStr, setStartDateStr] = useState('');
  const [endDateStr, setEndDateStr] = useState('');
  const [selectedColor, setSelectedColor] = useState(THEME_COLORS[0]);
  const [isFocus, setIsFocus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Please provide a name for this collection or event.');
      return;
    }

    try {
      const newCol = await createCollectionMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        startDate: startDateStr.trim() ? new Date(startDateStr.trim()).toISOString() : undefined,
        endDate: endDateStr.trim() ? new Date(endDateStr.trim()).toISOString() : undefined,
        color: selectedColor,
        isFocus,
      });

      appAlert({
        title: 'Collection Created',
        message: `'${newCol.name}' is now ready for tracking.`,
      });

      router.replace(`/collections/${newCol.id}` as any);
    } catch (err: any) {
      setError(err?.message || 'Failed to create collection.');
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
        <Text style={styles.headerTitle}>New Collection</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Collection Name */}
        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>COLLECTION NAME *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Village Trip, Wedding 2026, House Renovation"
            placeholderTextColor={Palette.textMuted}
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (error) setError(null);
            }}
            autoFocus
          />

          {/* Description */}
          <Text style={[styles.fieldLabel, { marginTop: 14 }]}>DESCRIPTION (OPTIONAL)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Purpose, scope, budget goals, or destination..."
            placeholderTextColor={Palette.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Date Range Section */}
        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>EVENT TIMEFRAME (OPTIONAL)</Text>
          <Text style={styles.fieldHint}>
            Set dates to highlight ongoing vs upcoming project milestones.
          </Text>

          <View style={styles.datesRow}>
            <View style={styles.dateCol}>
              <Text style={styles.subFieldLabel}>START DATE (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                placeholder="2026-10-01"
                placeholderTextColor={Palette.textMuted}
                value={startDateStr}
                onChangeText={setStartDateStr}
              />
            </View>

            <View style={styles.dateCol}>
              <Text style={styles.subFieldLabel}>END DATE (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                placeholder="2026-10-15"
                placeholderTextColor={Palette.textMuted}
                value={endDateStr}
                onChangeText={setEndDateStr}
              />
            </View>
          </View>
        </View>

        {/* Theme Color Selection */}
        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>THEME COLOR</Text>
          <Text style={styles.fieldHint}>Choose an accent color for cards and folder tags.</Text>

          <View style={styles.colorPalette}>
            {THEME_COLORS.map((col) => {
              const isSelected = selectedColor === col;
              return (
                <TouchableOpacity
                  key={col}
                  style={[styles.colorCircle, { backgroundColor: col }]}
                  onPress={() => setSelectedColor(col)}
                  activeOpacity={0.8}
                >
                  {isSelected && <Ionicons name="checkmark" size={18} color={Palette.white} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Focus Mode Switch Card */}
        <View style={styles.focusCard}>
          <View style={styles.focusTextWrap}>
            <View style={styles.focusHeaderRow}>
              <Ionicons name="flash" size={16} color={Palette.amberDark} />
              <Text style={styles.focusTitle}>Set as Active Focus Mode</Text>
            </View>
            <Text style={styles.focusSubtitle}>
              Automatically tags all new expenses & incomes to this event until switched off.
            </Text>
          </View>

          <Switch
            value={isFocus}
            onValueChange={setIsFocus}
            trackColor={{ false: Palette.cardBorder, true: Palette.forestGreen }}
            thumbColor={Palette.white}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitBtn, createCollectionMutation.isPending && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={createCollectionMutation.isPending}
          activeOpacity={0.8}
        >
          {createCollectionMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="folder-outline" size={20} color={Palette.white} />
              <Text style={styles.submitBtnText}>Create Collection</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: Palette.warmCream,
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 14,
  },
  formCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  fieldHint: {
    fontSize: 12,
    color: Palette.textMuted,
    marginBottom: 12,
    lineHeight: 16,
  },
  input: {
    backgroundColor: Palette.warmCream,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    fontSize: 15,
    color: Palette.forestGreenDark,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  datesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateCol: {
    flex: 1,
  },
  subFieldLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: Palette.textMuted,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  colorPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
  },
  colorCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF9F3',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Palette.amber,
    gap: 12,
  },
  focusTextWrap: {
    flex: 1,
  },
  focusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  focusTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  focusSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    lineHeight: 16,
  },
  errorText: {
    fontSize: 13,
    color: '#DC2626',
    marginTop: 4,
    textAlign: 'center',
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Palette.warmCream,
    borderTopWidth: 1,
    borderTopColor: Palette.cardBorder,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 16,
    backgroundColor: Palette.forestGreen,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.white,
  },
});
