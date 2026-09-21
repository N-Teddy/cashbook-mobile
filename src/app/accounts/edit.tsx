import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { useAccount, useUpdateAccount } from '@/features/accounts/hooks/use-accounts';
import { appAlert } from '@/providers/alert-provider';

export default function EditAccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: account, isLoading, error: fetchError } = useAccount(id || '');
  const updateMutation = useUpdateAccount();

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (account) {
      setName(account.name);
      setNotes(account.notes || '');
    }
  }, [account]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Account name is required');
      return;
    }
    if (!account) return;

    setError(null);
    try {
      await updateMutation.mutateAsync({
        id: account.id,
        payload: {
          name: name.trim(),
          notes: notes.trim() || undefined,
        },
      });

      appAlert({
        title: 'Account Updated',
        message: `Changes to "${name.trim()}" have been saved.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to update account');
      }
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Palette.forestGreen} />
        <Text style={styles.loadingText}>Loading account...</Text>
      </View>
    );
  }

  if (fetchError || !account) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.errorTitle}>Account Not Found</Text>
        <TouchableOpacity style={styles.goBackButton} onPress={() => router.back()}>
          <Text style={styles.goBackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Top Header */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={24} color={Palette.forestGreenDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Account</Text>
          <View style={styles.headerRightSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
          showsVerticalScrollIndicator={false}
        >
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color="#DC2626" />
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

          {/* Form Card */}
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Account Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Account name"
                placeholderTextColor={Palette.textSecondary}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add helpful details..."
                placeholderTextColor={Palette.textSecondary}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Locked fields info */}
          <View style={styles.lockedInfoCard}>
            <Ionicons name="lock-closed-outline" size={16} color={Palette.textSecondary} />
            <Text style={styles.lockedInfoText}>
              Account currency ({account.currency}) and opening balance are locked to protect
              financial ledger integrity.
            </Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={updateMutation.isPending}
            activeOpacity={0.85}
          >
            {updateMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="checkmark-outline" size={20} color={Palette.white} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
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
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  loadingText: {
    marginTop: Spacing.three,
    fontSize: 14,
    color: Palette.textSecondary,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.forestGreenDark,
    marginTop: Spacing.three,
  },
  goBackButton: {
    backgroundColor: Palette.forestGreenDark,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: Spacing.four,
  },
  goBackText: {
    color: Palette.white,
    fontWeight: '600',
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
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
  formCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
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
    paddingVertical: 6,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  lockedInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  lockedInfoText: {
    fontSize: 12,
    color: Palette.textSecondary,
    flex: 1,
    lineHeight: 16,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.forestGreenDark,
    paddingVertical: 15,
    borderRadius: 16,
    gap: 8,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
});
