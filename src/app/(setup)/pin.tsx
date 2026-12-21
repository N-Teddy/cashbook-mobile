import { router, useLocalSearchParams } from 'expo-router';
import { createProfileFromDraft, goToStep3, updateDraft, useDraft } from '@/features/profiles';
import { PinSetup } from '@/features/profiles/pin-setup';
import { Steps } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';

/** Create + confirm the profile PIN (design set/confirm, setbio/confirmbio, six…, mismatch). */
export default function SetPin() {
  const { t } = useI18n();
  const { mode } = useLocalSearchParams<{ mode: 'pin' | 'bio' }>();
  const { name } = useDraft();
  const bio = mode === 'bio';
  const vars = { name: name.trim() };

  return (
    <PinSetup
      art={bio ? 'finger' : 'lock'}
      right={(confirming) => (
        <Steps n={2} part={bio ? (confirming ? 0.6 : 0.4) : confirming ? 0.75 : 0.45} />
      )}
      title={t(bio ? 'setup.backupPin' : 'setup.createPin')}
      lead={bio ? t('setup.backupPinLead') : t('setup.createPinLead', vars)}
      lead6={bio ? undefined : t('setup.createPin6Lead', vars)}
      confirmLead={t('setup.confirmPinLead')}
      onBack={() => router.back()}
      onDone={async (pin) => {
        try {
          await createProfileFromDraft(pin);
        } catch (e) {
          report(e);
          return false;
        }
        // The setup steps behind are done: step 3 (or the fingerprint offer) becomes the only screen.
        if (bio) {
          updateDraft({ pin });
          router.dismissAll();
          router.replace('/fingerprint');
        } else goToStep3();
        return true;
      }}
    />
  );
}
