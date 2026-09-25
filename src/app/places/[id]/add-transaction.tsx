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
import { usePeople } from '@/features/people/hooks/use-people';
import { usePlace } from '@/features/places/hooks/use-places';
import { useProfiles } from '@/features/profiles/hooks/use-profiles';
import { useCreateTransaction } from '@/features/transactions/hooks/use-transactions';
import { appAlert } from '@/providers/alert-provider';
import { useAuth } from '@/providers/auth-provider';
import { TransactionType } from '@/types/enums';

export default function AddPlaceTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeProfileId } = useAuth();

  const { data: place, isLoading: isPlaceLoading } = usePlace(id);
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
        placeId: id,
        categorySlug: selectedCategorySlug || undefined,
        description: description.trim() || undefined,
        personIds: selectedPersonId ? [selectedPersonId] : undefined,
      });

      appAlert({
        title: 'Entry Recorded',
        message: `Successfully tagged ${amount.toLocaleString()} ${currency} to '${place?.name}'.`,
      });

      router.back();
    } catch (err: any) {
      setError(err?.message || 'Failed to record transaction.');
    }
  };

  if (isPlaceLoading && !place) {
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
        <View style={styles.topBarTitleArea}>
          <Text style={styles.topBarTitle}>Log at Location</Text>
          <Text style={styles.topBarSubtitle} numberOfLines={1}>
            {place?.name}
          </Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Type Toggle: Expense vs Income */}
        <View style={styles.typeToggle}>
          <TouchableOpacity
            style={[styles.typeButton, isExpense && styles.typeButtonExpenseActive]}
            onPress={() => setTxType(TransactionType.EXPENSE)}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-up" size={16} color={isExpense ? '#FFFFFF' : '#DC2626'} />
            <Text
              style={[
                styles.typeButtonText,
                isExpense ? styles.typeButtonTextActive : { color: '#DC2626' },
              ]}
            >
              Expense (Spent)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.typeButton, !isExpense && styles.typeButtonIncomeActive]}
            onPress={() => setTxType(TransactionType.INCOME)}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-down" size={16} color={!isExpense ? '#FFFFFF' : '#16A34A'} />
            <Text
              style={[
                styles.typeButtonText,
                !isExpense ? styles.typeButtonTextActive : { color: '#16A34A' },
              ]}
            >
              Income / Inflow
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input Card */}
        <View style={styles.formCard}>
          <Text style={styles.cardLabel}>AMOUNT ({currency}) *</Text>
          <View style={styles.amountInputRow}>
            <Text style={styles.currencyPrefix}>{currency}</Text>
            <TextInput
              style={styles.amountInput}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor="#BBB"
              value={amountText}
              onChangeText={(text) => {
                setAmountText(text);
                if (error) setError(null);
              }}
              autoFocus
            />
          </View>

          {/* Quick Add Chips */}
          <View style={styles.quickAddRow}>
            {[1000, 5000, 10000, 25000].map((val) => (
              <TouchableOpacity
                key={val}
                style={styles.quickAddChip}
                onPress={() => handleQuickAmount(val)}
              >
                <Text style={styles.quickAddText}>+{val.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Account Selector */}
        <View style={styles.formCard}>
          <Text style={styles.cardLabel}>ACCOUNT SOURCE *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            <View style={styles.chipsRow}>
              {activeAccounts.map((acc) => {
                const isSelected = (selectedAccountId || activeAccounts[0]?.id) === acc.id;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => setSelectedAccountId(acc.id)}
                  >
                    <Ionicons
                      name="wallet-outline"
                      size={14}
                      color={isSelected ? '#FFFFFF' : Palette.forestGreenDark}
                    />
                    <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                      {acc.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Category Selector */}
        <View style={styles.formCard}>
          <Text style={styles.cardLabel}>CATEGORY (OPTIONAL)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            <View style={styles.chipsRow}>
              {categories.map((cat) => {
                const isSelected = selectedCategorySlug === cat.slug;
                return (
                  <TouchableOpacity
                    key={cat.slug}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => setSelectedCategorySlug(isSelected ? undefined : cat.slug)}
                  >
                    <Ionicons
                      name={(cat.icon as any) || 'pricetag-outline'}
                      size={14}
                      color={isSelected ? '#FFFFFF' : Palette.forestGreenDark}
                    />
                    <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Person Selector */}
        {people.length > 0 && (
          <View style={styles.formCard}>
            <Text style={styles.cardLabel}>PERSON / BENEFICIARY (OPTIONAL)</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsScroll}
            >
              <View style={styles.chipsRow}>
                {people.map((person) => {
                  const isSelected = selectedPersonId === person.id;
                  return (
                    <TouchableOpacity
                      key={person.id}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() => setSelectedPersonId(isSelected ? undefined : person.id)}
                    >
                      <Ionicons
                        name="person-outline"
                        size={14}
                        color={isSelected ? '#FFFFFF' : Palette.forestGreenDark}
                      />
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {person.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Description / Notes */}
        <View style={styles.formCard}>
          <Text style={styles.cardLabel}>NOTE / DESCRIPTION</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Household electricity token, office repairs"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Save Footer */}
      <View style={[styles.bottomFooter, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.submitButton, createTxMutation.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={createTxMutation.isPending}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Record transaction"
        >
          {createTxMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Record Entry</Text>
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
  centerLoader: {
    justifyContent: 'center',
    alignItems: 'center',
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
  topBarTitleArea: {
    flex: 1,
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Palette.forestGreenDark,
  },
  topBarSubtitle: {
    fontSize: 12,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  typeToggle: {
    flexDirection: 'row',
    backgroundColor: '#EBE5DE',
    borderRadius: 14,
    padding: 4,
    gap: 6,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  typeButtonExpenseActive: {
    backgroundColor: '#DC2626',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButtonIncomeActive: {
    backgroundColor: Palette.forestGreen,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  typeButtonTextActive: {
    color: '#FFFFFF',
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
  cardLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 2,
    borderBottomColor: Palette.forestGreen,
    paddingBottom: 8,
  },
  currencyPrefix: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '800',
    color: '#1E2928',
  },
  quickAddRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  quickAddChip: {
    backgroundColor: '#FAF7F2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ECE7E1',
  },
  quickAddText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  chipsScroll: {
    marginHorizontal: -4,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8E2D9',
  },
  chipSelected: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E2928',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  textInput: {
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8E2D9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1E2928',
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
