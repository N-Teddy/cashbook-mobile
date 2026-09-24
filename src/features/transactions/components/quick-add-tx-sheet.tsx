import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Spacing } from '@/constants/theme';
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { useCategories } from '@/features/categories/hooks/use-categories';
import { usePeople } from '@/features/people/hooks/use-people';
import { useCreateTransaction } from '@/features/transactions/hooks/use-transactions';
import { TransactionType } from '@/types/enums';

interface QuickAddTxSheetProps {
  visible: boolean;
  onClose: () => void;
  currency: string;
}

export function QuickAddTxSheet({ visible, onClose, currency }: QuickAddTxSheetProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const createTxMutation = useCreateTransaction();

  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const { data: people = [] } = usePeople();

  const activeAccounts = accounts.filter((a) => !a.archivedAt);

  const [txType, setTxType] = useState<TransactionType.EXPENSE | TransactionType.INCOME>(
    TransactionType.EXPENSE,
  );
  const [amountText, setAmountText] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState(activeAccounts[0]?.id || '');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | undefined>(undefined);
  const [selectedPersonId, setSelectedPersonId] = useState<string | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isExpense = txType === TransactionType.EXPENSE;
  const isIncome = txType === TransactionType.INCOME;

  const handleQuickAmount = (val: number) => {
    const current = Number(amountText.replace(/,/g, '')) || 0;
    setAmountText((current + val).toString());
  };

  const handleSubmit = async () => {
    setError(null);
    const amount = Number(amountText.replace(/,/g, ''));
    if (!amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }

    const accountId = selectedAccountId || activeAccounts[0]?.id;
    if (!accountId) {
      setError('Please create or select an active account first.');
      return;
    }

    try {
      await createTxMutation.mutateAsync({
        type: txType,
        amount,
        currency,
        date: new Date().toISOString(),
        accountId,
        categorySlug: selectedCategorySlug || undefined,
        description: description.trim() || undefined,
        personIds: selectedPersonId ? [selectedPersonId] : undefined,
      });

      handleReset();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to record transaction.');
    }
  };

  const handleReset = () => {
    setAmountText('');
    setDescription('');
    setSelectedCategorySlug(undefined);
    setSelectedPersonId(undefined);
    setError(null);
  };

  const handleOpenTransfer = () => {
    onClose();
    router.push('/accounts/transfer');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}
            >
              <View style={styles.dragHandle} />

              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>New Transaction</Text>
                <TouchableOpacity onPress={onClose} hitSlop={10}>
                  <Ionicons name="close" size={22} color={Palette.forestGreenDark} />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.scrollContent}
              >
                {/* Type Selector (Expense / Income / Transfer) */}
                <View style={styles.typeSwitcher}>
                  <TouchableOpacity
                    style={[styles.typeBtn, isExpense && styles.typeBtnExpense]}
                    onPress={() => setTxType(TransactionType.EXPENSE)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="arrow-up-circle-outline"
                      size={16}
                      color={isExpense ? Palette.white : Palette.textSecondary}
                    />
                    <Text style={[styles.typeBtnText, isExpense && styles.typeBtnTextActive]}>
                      Expense
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.typeBtn, isIncome && styles.typeBtnIncome]}
                    onPress={() => setTxType(TransactionType.INCOME)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="arrow-down-circle-outline"
                      size={16}
                      color={isIncome ? Palette.white : Palette.textSecondary}
                    />
                    <Text style={[styles.typeBtnText, isIncome && styles.typeBtnTextActive]}>
                      Income
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.typeBtn}
                    onPress={handleOpenTransfer}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="swap-horizontal" size={16} color={Palette.textSecondary} />
                    <Text style={styles.typeBtnText}>Transfer</Text>
                  </TouchableOpacity>
                </View>

                {/* Amount Input */}
                <View style={styles.amountCard}>
                  <Text style={styles.fieldLabel}>AMOUNT ({currency})</Text>
                  <View style={styles.amountRow}>
                    <Text
                      style={[styles.currencyPrefix, { color: isExpense ? '#DC2626' : '#16A34A' }]}
                    >
                      {isExpense ? '-' : '+'}
                    </Text>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0"
                      placeholderTextColor={Palette.textMuted}
                      keyboardType="numeric"
                      value={amountText}
                      onChangeText={setAmountText}
                      autoFocus
                    />
                    <Text style={styles.currencySuffix}>{currency}</Text>
                  </View>

                  {/* Quick Amount Chips */}
                  <View style={styles.quickAmountsRow}>
                    {[1000, 5000, 10000, 25000].map((val) => (
                      <TouchableOpacity
                        key={val}
                        style={styles.quickChip}
                        onPress={() => handleQuickAmount(val)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.quickChipText}>+{val.toLocaleString()}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Account Selection */}
                <Text style={styles.fieldLabel}>
                  {isExpense ? 'PAY FROM ACCOUNT' : 'DEPOSIT INTO ACCOUNT'}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalChips}
                >
                  {activeAccounts.map((acc) => {
                    const isSelected = (selectedAccountId || activeAccounts[0]?.id) === acc.id;
                    return (
                      <TouchableOpacity
                        key={acc.id}
                        style={[styles.chipItem, isSelected && styles.chipItemActive]}
                        onPress={() => setSelectedAccountId(acc.id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name="card-outline"
                          size={14}
                          color={isSelected ? Palette.white : Palette.forestGreenDark}
                        />
                        <Text
                          style={[styles.chipText, isSelected && styles.chipTextActive]}
                          numberOfLines={1}
                        >
                          {acc.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Category Selection */}
                {categories.length > 0 && (
                  <>
                    <Text style={styles.fieldLabel}>CATEGORY (OPTIONAL)</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.horizontalChips}
                    >
                      {categories.map((cat) => {
                        const isSelected = selectedCategorySlug === cat.slug;
                        return (
                          <TouchableOpacity
                            key={cat.id}
                            style={[styles.chipItem, isSelected && styles.chipItemActive]}
                            onPress={() =>
                              setSelectedCategorySlug(isSelected ? undefined : cat.slug)
                            }
                            activeOpacity={0.7}
                          >
                            <Ionicons
                              name={(cat.icon as any) || 'pricetag-outline'}
                              size={14}
                              color={isSelected ? Palette.white : Palette.forestGreenDark}
                            />
                            <Text
                              style={[styles.chipText, isSelected && styles.chipTextActive]}
                              numberOfLines={1}
                            >
                              {cat.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </>
                )}

                {/* Contact Person (Optional) */}
                {people.length > 0 && (
                  <>
                    <Text style={styles.fieldLabel}>PERSON (OPTIONAL)</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.horizontalChips}
                    >
                      {people.map((p) => {
                        const isSelected = selectedPersonId === p.id;
                        return (
                          <TouchableOpacity
                            key={p.id}
                            style={[styles.chipItem, isSelected && styles.chipItemActive]}
                            onPress={() => setSelectedPersonId(isSelected ? undefined : p.id)}
                            activeOpacity={0.7}
                          >
                            <Ionicons
                              name="person-outline"
                              size={14}
                              color={isSelected ? Palette.white : Palette.forestGreenDark}
                            />
                            <Text
                              style={[styles.chipText, isSelected && styles.chipTextActive]}
                              numberOfLines={1}
                            >
                              {p.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </>
                )}

                {/* Note / Description */}
                <Text style={styles.fieldLabel}>NOTE / DESCRIPTION</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Lunch with team, Groceries, Client payment..."
                  placeholderTextColor={Palette.textMuted}
                  value={description}
                  onChangeText={setDescription}
                />

                {error && <Text style={styles.errorText}>{error}</Text>}

                {/* Submit Button */}
                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    isExpense ? styles.submitBtnExpense : styles.submitBtnIncome,
                    createTxMutation.isPending && styles.submitBtnDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={createTxMutation.isPending}
                  activeOpacity={0.8}
                >
                  {createTxMutation.isPending ? (
                    <ActivityIndicator size="small" color={Palette.white} />
                  ) : (
                    <>
                      <Ionicons
                        name={isExpense ? 'arrow-up-circle' : 'arrow-down-circle'}
                        size={20}
                        color={Palette.white}
                      />
                      <Text style={styles.submitBtnText}>
                        Record {isExpense ? 'Expense' : 'Income'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Palette.warmCream,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.cardBorder,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  typeSwitcher: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  typeBtnExpense: {
    backgroundColor: '#DC2626',
  },
  typeBtnIncome: {
    backgroundColor: '#16A34A',
  },
  typeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
  typeBtnTextActive: {
    color: Palette.white,
  },
  amountCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: 16,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  currencyPrefix: {
    fontSize: 28,
    fontWeight: '800',
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    paddingVertical: 0,
  },
  currencySuffix: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
  quickAmountsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Palette.warmCream,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  quickChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 12,
  },
  horizontalChips: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  chipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  chipItemActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  chipTextActive: {
    color: Palette.white,
  },
  textInput: {
    backgroundColor: Palette.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    fontSize: 14,
    color: Palette.forestGreenDark,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 10,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 16,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  submitBtnExpense: {
    backgroundColor: '#DC2626',
  },
  submitBtnIncome: {
    backgroundColor: Palette.forestGreen,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.white,
  },
});
