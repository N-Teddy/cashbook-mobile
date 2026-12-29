import { router } from 'expo-router';
import { AppText, BottomSheet } from '@/components/ui';
import { useI18n } from '@/i18n';
import { PersonOption } from './ui';

/** "Add a person": from the phone's contacts or by hand (design pSource). */
export function AddPersonSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const go = (path: '/people/contacts' | '/people/form') => {
    onClose();
    router.push(path);
  };
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
        {t('people.addTitle')}
      </AppText>
      <PersonOption
        first
        icon="address"
        tint="mint"
        label={t('people.fromContacts')}
        desc={t('people.fromContactsDesc')}
        onPress={() => go('/people/contacts')}
      />
      <PersonOption
        icon="edit"
        tint="gold"
        label={t('people.addManually')}
        desc={t('people.addManuallyDesc')}
        onPress={() => go('/people/form')}
      />
    </BottomSheet>
  );
}
