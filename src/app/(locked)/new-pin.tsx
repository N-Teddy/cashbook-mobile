import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/api';
import { CODE_ERRORS } from '@/features/auth';
import { rejectCode } from '@/features/auth/otp-screen';
import { unlockWithPin } from '@/features/profiles';
import { PinSetup } from '@/features/profiles/pin-setup';
import { errorCode, report } from '@/feedback';
import { useI18n } from '@/i18n';
import { forgetPin } from '@/lib/device';
import { getSession } from '@/session';

/** New profile PIN after the email code (design "newpin", "repeat"); then the profile opens. */
export default function NewPin() {
  const { t } = useI18n();
  const { code, name } = useLocalSearchParams<{ code: string; name: string }>();

  return (
    <PinSetup
      title={t('profiles.newPinTitle')}
      lead={t('profiles.newPinLead', { name })}
      confirmLead={t('profiles.repeatPinLead', { name })}
      onBack={() => router.back()}
      onDone={async (pin) => {
        const id = getSession().profileId ?? '';
        try {
          await api.post('/profiles/{id}/reset-pin', {
            params: { id },
            body: { code, newPin: pin },
          });
          // The fingerprint copy holds the old PIN.
          await forgetPin(id);
          await unlockWithPin(id, pin);
          return true;
        } catch (e) {
          // A bad or expired code: back to the code screen, which clears its boxes and says why.
          const failure = errorCode(e);
          if (failure && CODE_ERRORS.includes(failure)) {
            rejectCode((e as Error).message);
            router.back();
          } else report(e);
          return false;
        }
      }}
    />
  );
}
