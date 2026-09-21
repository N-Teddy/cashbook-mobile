import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import {
  CATEGORY_COLOR_SWATCHES,
  CATEGORY_ICON_PRESETS,
  type IoniconName,
  resolveCategoryIcon,
} from '@/features/categories/constants/category-presets.constants';
import type { Category } from '@/features/categories/types/categories.types';
import { CategoryType } from '@/types/enums';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    type: CategoryType;
    icon: string;
    color: string;
  }) => Promise<void>;
  initialData?: Category | null;
  existingNames?: string[];
  isSubmitting?: boolean;
}

export function CategoryFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  existingNames = [],
  isSubmitting = false,
}: CategoryFormModalProps) {
  const isEditing = Boolean(initialData);

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(CategoryType.OPTIONAL);
  const [color, setColor] = useState(CATEGORY_COLOR_SWATCHES[0]);
  const [icon, setIcon] = useState<IoniconName>('restaurant-outline');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync state when opened or initialData changes
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name);
        setType(initialData.type);
        setColor(initialData.color || CATEGORY_COLOR_SWATCHES[0]);
        setIcon(resolveCategoryIcon(initialData.icon));
      } else {
        setName('');
        setType(CategoryType.OPTIONAL);
        setColor(CATEGORY_COLOR_SWATCHES[0]);
        setIcon(CATEGORY_ICON_PRESETS[0].icon);
      }
      setErrorMsg(null);
    }
  }, [isOpen, initialData]);

  const handleSubmit = async () => {
    setErrorMsg(null);
    const trimmed = name.trim();

    if (!trimmed) {
      setErrorMsg('Please enter a category name');
      return;
    }

    // Check duplicate name in space
    const isDuplicate = existingNames.some(
      (n) =>
        n.toLowerCase() === trimmed.toLowerCase() &&
        (!initialData || initialData.name.toLowerCase() !== trimmed.toLowerCase()),
    );

    if (isDuplicate) {
      setErrorMsg(`A category named "${trimmed}" already exists`);
      return;
    }

    try {
      await onSubmit({
        name: trimmed,
        type,
        icon,
        color,
      });
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Failed to save category';
      setErrorMsg(msg);
    }
  };

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.modalSheet}>
                {/* Header */}
                <View style={styles.headerRow}>
                  <Text style={styles.modalTitle}>
                    {isEditing ? 'Edit Category' : 'New Custom Category'}
                  </Text>
                  <TouchableOpacity
                    onPress={onClose}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close-circle-outline" size={26} color={Palette.textSecondary} />
                  </TouchableOpacity>
                </View>

                {errorMsg && (
                  <View style={styles.errorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color={Palette.danger} />
                    <Text style={styles.errorText}>{errorMsg}</Text>
                  </View>
                )}

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {/* Live Avatar Preview */}
                  <View style={styles.previewContainer}>
                    <View style={[styles.previewSquircle, { backgroundColor: `${color}20` }]}>
                      <Ionicons name={icon} size={36} color={color} />
                    </View>
                    <Text style={styles.previewLabel}>{name.trim() || 'Category Name'}</Text>
                    <Text style={styles.previewSub}>
                      {type === CategoryType.FIXED ? 'Fixed Commitment' : 'Optional Spending'}
                    </Text>
                  </View>

                  {/* Category Name Input */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Category Name</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Photography Gear, Gym"
                      placeholderTextColor={Palette.textSecondary}
                      value={name}
                      onChangeText={(val) => {
                        setName(val);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      maxLength={50}
                      autoCapitalize="words"
                      returnKeyType="done"
                    />
                  </View>

                  {/* Spending Classification (Fixed vs Optional) */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Spending Type</Text>
                    <View style={styles.typeSelectorRow}>
                      {/* Fixed */}
                      <TouchableOpacity
                        style={[
                          styles.typeCard,
                          type === CategoryType.FIXED && styles.typeCardActiveFixed,
                        ]}
                        onPress={() => setType(CategoryType.FIXED)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={20}
                          color={type === CategoryType.FIXED ? '#2563EB' : Palette.textSecondary}
                        />
                        <View style={styles.typeCardTextWrap}>
                          <Text
                            style={[
                              styles.typeCardTitle,
                              type === CategoryType.FIXED && styles.typeCardTitleActiveFixed,
                            ]}
                          >
                            Fixed
                          </Text>
                          <Text style={styles.typeCardSub}>Essential & recurring bills</Text>
                        </View>
                      </TouchableOpacity>

                      {/* Optional */}
                      <TouchableOpacity
                        style={[
                          styles.typeCard,
                          type === CategoryType.OPTIONAL && styles.typeCardActiveOptional,
                        ]}
                        onPress={() => setType(CategoryType.OPTIONAL)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name="sparkles-outline"
                          size={20}
                          color={
                            type === CategoryType.OPTIONAL
                              ? Palette.forestGreen
                              : Palette.textSecondary
                          }
                        />
                        <View style={styles.typeCardTextWrap}>
                          <Text
                            style={[
                              styles.typeCardTitle,
                              type === CategoryType.OPTIONAL && styles.typeCardTitleActiveOptional,
                            ]}
                          >
                            Optional
                          </Text>
                          <Text style={styles.typeCardSub}>Discretionary & flexible</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Color Palette Swatches */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Theme Color</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.colorScroll}
                    >
                      {CATEGORY_COLOR_SWATCHES.map((swatchColor) => {
                        const isSelected = color.toLowerCase() === swatchColor.toLowerCase();
                        return (
                          <TouchableOpacity
                            key={swatchColor}
                            style={[
                              styles.colorCircle,
                              { backgroundColor: swatchColor },
                              isSelected && styles.colorCircleSelected,
                            ]}
                            onPress={() => setColor(swatchColor)}
                            activeOpacity={0.8}
                          >
                            {isSelected && (
                              <Ionicons name="checkmark" size={16} color={Palette.white} />
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>

                  {/* Icon Studio Grid */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Choose Icon</Text>
                    <View style={styles.iconGrid}>
                      {CATEGORY_ICON_PRESETS.map((item) => {
                        const isSelected = icon === item.icon;
                        return (
                          <TouchableOpacity
                            key={item.id}
                            style={[
                              styles.iconBtn,
                              isSelected && {
                                backgroundColor: `${color}20`,
                                borderColor: color,
                              },
                            ]}
                            onPress={() => setIcon(item.icon)}
                            activeOpacity={0.7}
                          >
                            <Ionicons
                              name={item.icon}
                              size={22}
                              color={isSelected ? color : Palette.textSecondary}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </ScrollView>

                {/* Submit Action */}
                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    { backgroundColor: color || Palette.forestGreen },
                    isSubmitting && { opacity: 0.7 },
                  ]}
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                  activeOpacity={0.85}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color={Palette.white} />
                  ) : (
                    <Text style={styles.submitBtnText}>
                      {isEditing ? 'Save Changes' : 'Create Category'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Palette.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.two,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    letterSpacing: -0.2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 10,
    marginBottom: Spacing.two,
  },
  errorText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '500',
  },
  scrollContent: {
    paddingBottom: Spacing.four,
  },
  previewContainer: {
    alignItems: 'center',
    marginVertical: Spacing.two,
  },
  previewSquircle: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  previewLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  previewSub: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  inputGroup: {
    marginTop: Spacing.three,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
    marginBottom: Spacing.one,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 15,
    color: Palette.forestGreenDark,
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  typeCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
  },
  typeCardActiveFixed: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  typeCardActiveOptional: {
    borderColor: Palette.forestGreen,
    backgroundColor: '#F0FDF4',
  },
  typeCardTextWrap: {
    flex: 1,
  },
  typeCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  typeCardTitleActiveFixed: {
    color: '#2563EB',
  },
  typeCardTitleActiveOptional: {
    color: Palette.forestGreen,
  },
  typeCardSub: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 1,
  },
  colorScroll: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
  },
  colorCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCircleSelected: {
    borderWidth: 3,
    borderColor: Palette.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
});
