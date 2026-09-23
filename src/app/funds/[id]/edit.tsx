import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import {
  FUND_TYPE_OPTIONS,
  type FundTypeOption,
  resolveFundColor,
  resolveFundIcon,
} from '@/features/funds/constants/funds-presets.constants';
import { useFund, useUpdateFund } from '@/features/funds/hooks/use-funds';
import { updateFundSchema } from '@/features/funds/validation/funds.schemas';
import { appAlert } from '@/providers/alert-provider';
import { FundType } from '@/types/enums';

const PALETTE_COLORS = [
  '#13423D',
  '#0F766E',
  '#0284C7',
  '#7C3AED',
  '#B45309',
  '#BE185D',
  '#4B5563',
  '#059669',
];

const QUICK_ICONS: Array<keyof typeof Ionicons.glyphMap> = [
  'wallet-outline',
  'shield-outline',
  'hammer-outline',
  'airplane-outline',
  'briefcase-outline',
  'bookmark-outline',
  'school-outline',
  'medical-outline',
  'home-outline',
  'car-outline',
  'cart-outline',
  'gift-outline',
];

export default function EditFundScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const { data: fund, isLoading: isFundLoading } = useFund(id || '');
  const updateMutation = useUpdateFund();

  // Form State
  const [selectedType, setSelectedType] = useState<FundType>(FundType.RESTRICTED);
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>('wallet-outline');
  const [selectedColor, setSelectedColor] = useState<string>('#13423D');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (fund) {
      setName(fund.name);
      setSelectedType(fund.type);
      setSelectedIcon(fund.icon || resolveFundIcon(fund.type));
      setSelectedColor(fund.color || resolveFundColor(fund.type));
      setNotes(fund.notes || '');
      setIsDefault(fund.isDefault);
    }
  }, [fund]);

  const handleSelectType = (option: FundTypeOption) => {
    setSelectedType(option.type);
    setSelectedIcon(option.iconName);
    setSelectedColor(option.color);
  };

  const handleSubmit = async () => {
    if (!fund) return;
    setError(null);

    const payload = {
      name: name.trim(),
      type: selectedType,
      icon: selectedIcon,
      color: selectedColor,
      notes: notes.trim() || undefined,
      isDefault,
    };

    const validation = updateFundSchema.safeParse(payload);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0]?.message || 'Please check your inputs.';
      setError(firstIssue);
      return;
    }

    try {
      await updateMutation.mutateAsync({ id: fund.id, payload });
      appAlert({
        title: 'Fund Updated',
        message: `'${name.trim()}' details have been saved.`,
      });
      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to update fund.');
    }
  };

  if (isFundLoading && !fund) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Purpose Fund</Text>
        <View style={styles.headerRightSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Section 1: Choose Fund Type */}
        <Text style={styles.sectionTitle}>1. Purpose Classification</Text>
        <Text style={styles.sectionSubtitle}>
          Categorize the intent and lifecycle of this envelope
        </Text>

        <View style={styles.typeCardsGrid}>
          {FUND_TYPE_OPTIONS.map((option) => {
            const isSelected = selectedType === option.type;
            return (
              <TouchableOpacity
                key={option.type}
                style={[
                  styles.typeCard,
                  isSelected && {
                    borderColor: option.color,
                    backgroundColor: `${option.color}0C`,
                  },
                ]}
                onPress={() => handleSelectType(option)}
                activeOpacity={0.8}
              >
                <View style={[styles.typeIconSquircle, { backgroundColor: `${option.color}18` }]}>
                  <Ionicons name={option.iconName} size={20} color={option.color} />
                </View>
                <View style={styles.typeTextCol}>
                  <Text
                    style={[
                      styles.typeCardTitle,
                      isSelected && { color: option.color, fontWeight: '700' },
                    ]}
                  >
                    {option.title}
                  </Text>
                  <Text style={styles.typeCardSubtitle} numberOfLines={2}>
                    {option.subtitle}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radioCircle,
                    isSelected && { borderColor: option.color, backgroundColor: option.color },
                  ]}
                >
                  {isSelected && <View style={styles.radioInnerDot} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 2: Fund Name */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>2. Name & Details</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>FUND NAME *</Text>
          <TextInput
            style={styles.textInput}
            value={name}
            onChangeText={(txt) => {
              setName(txt);
              setError(null);
            }}
            placeholder="Fund Name"
            placeholderTextColor={Palette.textSecondary}
          />
        </View>

        {/* Icon & Color Selection */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>APPEARANCE</Text>
          <Text style={styles.fieldHelper}>Accent color</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.colorPaletteRow}
          >
            {PALETTE_COLORS.map((col) => {
              const isChosen = selectedColor === col;
              return (
                <TouchableOpacity
                  key={col}
                  style={[
                    styles.colorChip,
                    { backgroundColor: col },
                    isChosen && styles.colorChipSelected,
                  ]}
                  onPress={() => setSelectedColor(col)}
                  activeOpacity={0.8}
                >
                  {isChosen && <Ionicons name="checkmark" size={16} color={Palette.white} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={[styles.fieldHelper, { marginTop: Spacing.three }]}>Icon</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.iconPaletteRow}
          >
            {QUICK_ICONS.map((ico) => {
              const isChosen = selectedIcon === ico;
              return (
                <TouchableOpacity
                  key={ico}
                  style={[
                    styles.iconChip,
                    isChosen && {
                      borderColor: selectedColor,
                      backgroundColor: `${selectedColor}18`,
                    },
                  ]}
                  onPress={() => setSelectedIcon(ico)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={ico}
                    size={20}
                    color={isChosen ? selectedColor : Palette.textSecondary}
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Section 3: Notes & Settings */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>
          3. Settings & Description
        </Text>

        <View style={styles.settingsCard}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1, marginRight: Spacing.two }}>
              <Text style={styles.switchTitle}>Set as Default Fund</Text>
              <Text style={styles.switchSubtitle}>
                General unassigned income will automatically land in this fund
              </Text>
            </View>
            <Switch
              value={isDefault}
              onValueChange={setIsDefault}
              trackColor={{ false: Palette.cardBorder, true: Palette.forestGreen }}
              thumbColor={Palette.white}
            />
          </View>

          <View style={[styles.fieldGroup, { marginTop: Spacing.three }]}>
            <Text style={styles.fieldLabel}>NOTES / DESCRIPTION</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Notes or rules for this fund..."
              placeholderTextColor={Palette.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Action */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitButton, updateMutation.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={updateMutation.isPending}
          activeOpacity={0.85}
        >
          {updateMutation.isPending ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color={Palette.white} />
              <Text style={styles.submitButtonText}>Save Changes</Text>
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.warmCream,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  backButton: {
    padding: Spacing.one,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  headerRightSpacer: {
    width: 32,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: Spacing.three,
    borderRadius: 12,
    marginBottom: Spacing.three,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.three,
  },
  typeCardsGrid: {
    gap: Spacing.two,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  typeIconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  typeTextCol: {
    flex: 1,
  },
  typeCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  typeCardSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.two,
  },
  radioInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.white,
  },
  fieldGroup: {
    marginBottom: Spacing.three,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  fieldHelper: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    color: Palette.forestGreenDark,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  colorPaletteRow: {
    gap: 10,
    paddingVertical: 4,
  },
  colorChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorChipSelected: {
    borderWidth: 3,
    borderColor: Palette.white,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  iconPaletteRow: {
    gap: 10,
    paddingVertical: 4,
  },
  iconChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCard: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.three,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  switchSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Palette.warmCream,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.cardBorder,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.forestGreen,
    height: 52,
    borderRadius: 16,
    gap: Spacing.two,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
    letterSpacing: -0.2,
  },
});
