import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, BottomSheet, Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import { addFromContacts } from './index';
import { FacesArt, PersonOption } from './ui';

export type AddStep = 'source' | 'access';

/** "Add a person" choice, then the contacts explanation (design pSource / pAccess). */
export function AddPersonSheets({
  step,
  onStep,
}: {
  step: AddStep | null;
  onStep: (s: AddStep | null) => void;
}) {
  const { t } = useI18n();
  const manual = () => {
    onStep(null);
    router.push('/people/form');
  };
  return (
    <>
      <BottomSheet visible={step === 'source'} onClose={() => onStep(null)}>
        <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
          {t('people.addTitle')}
        </AppText>
        <PersonOption
          first
          icon="address"
          tint="mint"
          label={t('people.fromContacts')}
          desc={t('people.fromContactsDesc')}
          onPress={() => onStep('access')}
        />
        <PersonOption
          icon="edit"
          tint="gold"
          label={t('people.addManually')}
          desc={t('people.addManuallyDesc')}
          onPress={manual}
        />
      </BottomSheet>
      <BottomSheet visible={step === 'access'} onClose={() => onStep(null)}>
        <FacesArt />
        <AppText variant="heading" center style={{ fontSize: 23, marginBottom: 12 }}>
          {t('people.accessTitle')}
        </AppText>
        <AppText center style={{ marginBottom: 20 }}>
          {t('people.contactsText')}
        </AppText>
        <View style={{ gap: 6 }}>
          <Button
            label={t('people.chooseContacts')}
            onPress={() => {
              onStep(null);
              addFromContacts();
            }}
          />
          <Button kind="link" label={t('people.manualInstead')} onPress={manual} />
        </View>
      </BottomSheet>
    </>
  );
}
