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
import { useAccounts } from '@/features/accounts/hooks/use-accounts';
import { useCategories } from '@/features/categories/hooks/use-categories';
import { useCollection } from '@/features/collections/hooks/use-collections';
import { usePeople } from '@/features/people/hooks/use-people';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useCreateTransaction } from '@/features/transactions/hooks/use-transactions';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { TransactionType } from '@/types/enums';

export default function AddCollectionTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  const { data: collection, isLoading: isCollectionLoading } = useCollection(id);
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const { data: people = [] } = usePeople();
  const { data: profiles = [] } = useProfiles();

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ||
    profiles.find((p) => p.isDefault) ||
    profiles[0];
  const currency = activeProfile?.currency?.toUpperCase() || 'XAF';

  const createTxMutation = useCreateTransaction();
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
        collectionId: id,
        categorySlug: selectedCategorySlug || undefined,
        description: description.trim() || undefined,
        personIds: selectedPersonId ? [selectedPersonId] : undefined,
      });

      appAlert({
        title: 'Entry Recorded',
        message: `Successfully tagged ${amount.toLocaleString()} ${currency} to '${collection?.name}'.`,
      });

      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to record transaction.');
    }
  };

  if (isCollectionLoading || !collection) {
    return (
      <View style={[styles.container, styles.centerLoader, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>Add Event Entry</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Locked Collection Banner */}
        <View style={styles.collectionLockCard}>
          <View style={styles.lockIconCircle}>
            <Ionicons name="lock-closed" size={14} color={Palette.forestGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.lockLabel}>LINKED COLLECTION</Text>
            <Text style={styles.lockName} numberOfLines={1}>
              {collection.name}
            </Text>
          </View>
        </View>

        {/* Type Switcher (Expense / Income) */}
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
              Event Expense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.typeBtn, !isExpense && styles.typeBtnIncome]}
            onPress={() => setTxType(TransactionType.INCOME)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="arrow-down-circle-outline"
              size={16}
              color={!isExpense ? Palette.white : Palette.textSecondary}
            />
            <Text style={[styles.typeBtnText, !isExpense && styles.typeBtnTextActive]}>
              Event Funding / Income
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <View style={styles.amountCard}>
          <Text style={styles.fieldLabel}>AMOUNT ({currency})</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currencyPrefix, { color: isExpense ? '#DC2626' : '#16A34A' }]}>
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

          {/* Quick Amounts */}
          <View style={styles.quickAmountsRow}>
            {[2000, 5000, 15000, 50000].map((val) => (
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
          {isExpense ? 'PAID FROM ACCOUNT' : 'DEPOSITED INTO ACCOUNT'}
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
                    onPress={() => setSelectedCategorySlug(isSelected ? undefined : cat.slug)}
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

        {/* Person (Optional) */}
        {people.length > 0 && (
          <>
            <Text style={styles.fieldLabel}>PERSON INVOLVED (OPTIONAL)</Text>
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
          placeholder="e.g., Hotel booking, Team lunch, Decoration materials..."
          placeholderTextColor={Palette.textMuted}
          value={description}
          onChangeText={setDescription}
        />

        {error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>

      {/* Sticky Bottom Bar CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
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
            <Text style={styles.submitBtnText}>Record {isExpense ? 'Expense' : 'Funding'}</Text>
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
  centerLoader: {
    justifyContent: 'center',
    alignItems: 'center',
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
    gap: 12,
  },
  collectionLockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  lockIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.forestGreenLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
  },
  lockName: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: 1,
  },
  typeSwitcher: {
    flexDirection: 'row',
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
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
    backgroundColor: Palette.forestGreen,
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
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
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
    marginTop: 6,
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
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBtnExpense: {
    backgroundColor: '#DC2626',
  },
  submitBtnIncome: {
    backgroundColor: Palette.forestGreen,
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
