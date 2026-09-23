import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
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
import { DeviceContactsModal } from '@/features/people/components/device-contacts-modal';
import { useCreatePerson } from '@/features/people/hooks/use-people';
import type { DeviceContactItem } from '@/features/people/types/people.types';
import { requestAndFetchDeviceContacts } from '@/features/people/utils/device-contacts';
import { appAlert } from '@/providers/alert-provider';

const RELATIONSHIPS = [
  'Friend',
  'Family',
  'Customer',
  'Supplier',
  'Colleague',
  'Church Member',
  'Other',
];

export default function NewPersonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const createMutation = useCreatePerson();

  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Friend');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Device Contacts State
  const [deviceContacts, setDeviceContacts] = useState<DeviceContactItem[]>([]);
  const [isContactsModalOpen, setIsContactsModalOpen] = useState(false);
  const [isFetchingContacts, setIsFetchingContacts] = useState(false);

  const handleImportContacts = async () => {
    setError(null);
    setIsFetchingContacts(true);
    try {
      const res = await requestAndFetchDeviceContacts();
      if (!res.granted) {
        appAlert({
          title: 'Permission Required',
          message:
            'Please grant contacts permission in your device settings to import contacts automatically.',
        });
        return;
      }
      if (res.contacts.length === 0) {
        appAlert({
          title: 'No Contacts Found',
          message: 'No contacts could be found on this device.',
        });
        return;
      }
      setDeviceContacts(res.contacts);
      setIsContactsModalOpen(true);
    } catch (_err) {
      setError('Failed to access device contacts.');
    } finally {
      setIsFetchingContacts(false);
    }
  };

  const handleSelectDeviceContact = (contact: DeviceContactItem) => {
    setName(contact.name);
    const details = [
      contact.phoneNumber ? `Phone: ${contact.phoneNumber}` : null,
      contact.email ? `Email: ${contact.email}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    if (details) {
      setNotes((prev) => (prev ? `${prev}\n${details}` : details));
    }
  };

  const handleSave = async () => {
    setError(null);
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Contact name is required.');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: trimmedName,
        relationship: relationship || undefined,
        notes: notes.trim() || undefined,
      });

      appAlert({
        title: 'Contact Created',
        message: `${trimmedName} was added to your People ledger.`,
      });
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create contact. Please try again.');
      }
    }
  };

  const initials = (name.trim() || 'New Contact')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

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
          <Text style={styles.headerTitle}>New Contact</Text>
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

          {/* Avatar Preview & Import Button */}
          <View style={styles.avatarCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>

            <TouchableOpacity
              style={styles.importButton}
              onPress={handleImportContacts}
              disabled={isFetchingContacts}
              activeOpacity={0.8}
            >
              {isFetchingContacts ? (
                <ActivityIndicator size="small" color={Palette.forestGreenDark} />
              ) : (
                <>
                  <Ionicons
                    name="people-circle-outline"
                    size={18}
                    color={Palette.forestGreenDark}
                  />
                  <Text style={styles.importButtonText}>Import from Phone Contacts</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Details Form Card */}
          <View style={styles.formCard}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>FULL NAME *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. John Doe"
                placeholderTextColor={Palette.textSecondary}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.divider} />

            {/* Relationship Chips */}
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>RELATIONSHIP</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.relationshipChipsRow}
              >
                {RELATIONSHIPS.map((rel) => {
                  const isSelected = relationship === rel;
                  return (
                    <TouchableOpacity
                      key={rel}
                      style={[styles.relChip, isSelected && styles.relChipActive]}
                      onPress={() => setRelationship(rel)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.relChipText, isSelected && styles.relChipTextActive]}>
                        {rel}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.divider} />

            {/* Notes / Phone / Details */}
            <View style={styles.inputGroup}>
              <Text style={styles.fieldLabel}>NOTES / PHONE / DETAILS (OPTIONAL)</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add phone numbers, meeting place, or notes..."
                placeholderTextColor={Palette.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSave}
            disabled={createMutation.isPending}
            activeOpacity={0.85}
          >
            {createMutation.isPending ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <>
                <Ionicons name="person-add" size={18} color={Palette.white} />
                <Text style={styles.submitButtonText}>Save Contact</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>

        {/* Device Contacts Picker Modal */}
        <DeviceContactsModal
          visible={isContactsModalOpen}
          contacts={deviceContacts}
          onSelect={handleSelectDeviceContact}
          onClose={() => setIsContactsModalOpen(false)}
        />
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
  avatarCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    marginBottom: Spacing.three,
    gap: Spacing.three,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 26,
    fontWeight: '700',
    color: Palette.forestGreenDark,
  },
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    gap: 8,
  },
  importButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  formCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
  },
  inputGroup: {
    paddingVertical: Spacing.two,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.6,
    marginBottom: Spacing.two,
  },
  input: {
    fontSize: 16,
    color: Palette.forestGreenDark,
    paddingVertical: 6,
  },
  multilineInput: {
    minHeight: 64,
    paddingTop: 4,
  },
  relationshipChipsRow: {
    flexDirection: 'row',
  },
  relChip: {
    backgroundColor: Palette.warmCream,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  relChipActive: {
    backgroundColor: Palette.forestGreenDark,
    borderColor: Palette.forestGreenDark,
  },
  relChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreenDark,
  },
  relChipTextActive: {
    color: Palette.white,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.cardBorder,
  },
  submitButton: {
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
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.white,
  },
});
