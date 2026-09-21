import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import type { Tag } from '@/features/tags/types/tags.types';

interface TagFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
  initialData?: Tag | null;
  existingNames?: string[];
  isSubmitting?: boolean;
}

export function TagFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  existingNames = [],
  isSubmitting = false,
}: TagFormModalProps) {
  const isEditing = Boolean(initialData);
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialData ? initialData.name : '');
      setErrorMsg(null);
    }
  }, [isOpen, initialData]);

  // Clean hashtag input: remove leading # and convert whitespace to underscores
  const formatTagName = (val: string) => {
    return val.replace(/^#+/, '').replace(/\s+/g, '_').toLowerCase();
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    const cleaned = formatTagName(name.trim());

    if (!cleaned) {
      setErrorMsg('Please enter a tag name');
      return;
    }

    // Check duplicate name in space
    const isDuplicate = existingNames.some(
      (n) =>
        n.toLowerCase() === cleaned.toLowerCase() &&
        (!initialData || initialData.name.toLowerCase() !== cleaned.toLowerCase()),
    );

    if (isDuplicate) {
      setErrorMsg(`A tag "#${cleaned}" already exists`);
      return;
    }

    try {
      await onSubmit(cleaned);
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Failed to save tag';
      setErrorMsg(msg);
    }
  };

  const previewName = formatTagName(name) || 'new_tag';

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
                  <Text style={styles.modalTitle}>{isEditing ? 'Edit Tag' : 'New Hashtag'}</Text>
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

                {/* Live Hashtag Chip Preview */}
                <View style={styles.previewContainer}>
                  <View style={styles.previewChip}>
                    <Text style={styles.previewHash}>#</Text>
                    <Text style={styles.previewText}>{previewName}</Text>
                  </View>
                  <Text style={styles.previewSub}>
                    Tags can be attached to any transaction for cross-category filtering.
                  </Text>
                </View>

                {/* Tag Name Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Tag Label</Text>
                  <View style={styles.inputWrap}>
                    <Text style={styles.prefixHash}>#</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. vacation_2026, tax_deductible"
                      placeholderTextColor={Palette.textSecondary}
                      value={name}
                      onChangeText={(val) => {
                        setName(val);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      maxLength={40}
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="done"
                    />
                  </View>
                </View>

                {/* Submit Action */}
                <TouchableOpacity
                  style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                  activeOpacity={0.85}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color={Palette.white} />
                  ) : (
                    <Text style={styles.submitBtnText}>
                      {isEditing ? 'Save Changes' : 'Create Tag'}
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
  previewContainer: {
    alignItems: 'center',
    marginVertical: Spacing.two,
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(19, 66, 61, 0.12)',
    marginBottom: Spacing.two,
  },
  previewHash: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreen,
    marginRight: 4,
  },
  previewText: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  previewSub: {
    fontSize: 12,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: Spacing.three,
  },
  inputGroup: {
    marginTop: Spacing.two,
    marginBottom: Spacing.four,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
    marginBottom: Spacing.one,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingHorizontal: Spacing.three,
  },
  prefixHash: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginRight: 6,
  },
  textInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: Palette.forestGreenDark,
  },
  submitBtn: {
    backgroundColor: Palette.forestGreen,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
});
