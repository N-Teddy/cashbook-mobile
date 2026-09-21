import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { PRESETS } from '@/features/accounts/constants/account-presets.constants';
import type { CreateAccountPayload } from '@/features/accounts/types/accounts.types';
import { AccountType } from '@/types/enums';

interface AccountFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateAccountPayload) => Promise<void>;
  currency: string;
  isSubmitting?: boolean;
}

export function AccountFormModal({
  isOpen,
  onClose,
  onSubmit,
  currency,
  isSubmitting,
}: AccountFormModalProps) {
  const [selectedType, setSelectedType] = useState<AccountType>(AccountType.CASH);
  const [name, setName] = useState('Cash Wallet');
  const [initialBalance, setInitialBalance] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectPreset = (type: AccountType) => {
    setSelectedType(type);
    const preset = PRESETS.find((p) => p.type === type);
    if (preset) {
      setName(preset.defaultName);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Account name is required');
      return;
    }

    setError(null);
    const balanceNum = initialBalance ? Number.parseFloat(initialBalance) : 0;

    try {
      await onSubmit({
        name: name.trim(),
        type: selectedType,
        currency,
        initialBalance: Number.isNaN(balanceNum) ? 0 : balanceNum,
        institutionName: institutionName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        isDefault,
      });

      // Reset
      setName('Cash Wallet');
      setSelectedType(AccountType.CASH);
      setInitialBalance('');
      setInstitutionName('');
      setAccountNumber('');
      setIsDefault(false);
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create account');
      }
    }
  };

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} hitSlop={12}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>New Account</Text>

            <TouchableOpacity onPress={handleSave} disabled={isSubmitting} hitSlop={12}>
              {isSubmitting ? (
                <ActivityIndicator size="small" color={Palette.forestGreen} />
              ) : (
                <Text style={styles.doneText}>Create</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            {/* Type Selector Horizontal scroll / grid */}
            <Text style={styles.sectionLabel}>ACCOUNT TYPE</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.presetsRow}
            >
              {PRESETS.map((p) => {
                const isSelected = p.type === selectedType;
                return (
                  <TouchableOpacity
                    key={p.type}
                    style={[
                      styles.presetChip,
                      isSelected && { borderColor: p.color, backgroundColor: `${p.color}15` },
                    ]}
                    onPress={() => handleSelectPreset(p.type)}
                  >
                    <Ionicons
                      name={p.iconName}
                      size={20}
                      color={isSelected ? p.color : Palette.textSecondary}
                    />
                    <Text
                      style={[
                        styles.presetChipText,
                        isSelected && { color: p.color, fontWeight: '700' },
                      ]}
                    >
                      {p.category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Form Fields */}
            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Name</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. MTN MoMo, Cash Wallet"
                  placeholderTextColor={Palette.textSecondary}
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Opening Balance ({currency})</Text>
                <TextInput
                  style={styles.input}
                  value={initialBalance}
                  onChangeText={setInitialBalance}
                  keyboardType="numeric"
                  placeholder="0.00"
                  placeholderTextColor={Palette.textSecondary}
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Institution / Provider (Optional)</Text>
                <TextInput
                  style={styles.input}
                  value={institutionName}
                  onChangeText={setInstitutionName}
                  placeholder="e.g. MTN, UBA, Orange"
                  placeholderTextColor={Palette.textSecondary}
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Number (Optional)</Text>
                <TextInput
                  style={styles.input}
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  placeholder="e.g. Phone or account #"
                  placeholderTextColor={Palette.textSecondary}
                />
              </View>
            </View>

            {/* Default Switch Card */}
            <View style={[styles.formCard, styles.switchCard]}>
              <View style={styles.switchInfo}>
                <Text style={styles.switchTitle}>Set as Default Pocket</Text>
                <Text style={styles.switchSubtitle}>
                  Used automatically for fast daily expense and income recording
                </Text>
              </View>
              <Switch
                value={isDefault}
                onValueChange={setIsDefault}
                trackColor={{ false: Palette.cardBorder, true: Palette.forestGreen }}
                thumbColor={Palette.white}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.cardBorder,
  },
  cancelText: {
    fontSize: 16,
    color: Palette.textSecondary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  doneText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  content: {
    flex: 1,
    padding: Spacing.four,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    padding: Spacing.three,
    borderRadius: 12,
    marginBottom: Spacing.three,
    gap: Spacing.two,
  },
  errorBannerText: {
    fontSize: 13,
    color: '#DC2626',
    flex: 1,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: Spacing.two,
  },
  presetsRow: {
    gap: Spacing.two,
    paddingBottom: Spacing.four,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: 6,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Palette.forestGreenDark,
  },
  formCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  inputGroup: {
    paddingVertical: Spacing.two,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
    marginBottom: 4,
  },
  input: {
    fontSize: 16,
    color: Palette.forestGreenDark,
    paddingVertical: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  switchInfo: {
    flex: 1,
    marginRight: Spacing.three,
  },
  switchTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  switchSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 2,
  },
});
