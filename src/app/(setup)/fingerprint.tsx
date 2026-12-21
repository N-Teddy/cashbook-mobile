import { useState } from 'react';
import { View } from 'react-native';
import { SpotArt } from '@/art';
import { Button, Heading, Screen, TopBar } from '@/components/ui';
import { enableBiometrics, goToStep3, updateDraft, useDraft } from '@/features/profiles';
import { Steps } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { biometricsAvailable } from '@/lib/device';
import { getSession } from '@/session';

/** Offer fingerprint unlock after the backup PIN (design "enable", "unavailable"). */
export default function Fingerprint() {
  const { t } = useI18n();
  const { name, pin } = useDraft();
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);

  const done = () => {
    updateDraft({ pin: undefined });
    goToStep3();
  };

  const enable = async () => {
    const profileId = getSession().profileId;
    if (!pin || !profileId) return done();
    setBusy(true);
    try {
      if (!(await biometricsAvailable())) return setUnavailable(true);
      if (await enableBiometrics(profileId, pin)) done();
      else setUnavailable(true);
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label={t(unavailable ? 'setup.continueWithPin' : 'setup.enableBio')}
            loading={busy}
            onPress={unavailable ? done : enable}
          />
          <Button
            kind="link"
            label={t(unavailable ? 'setup.tryAgain' : 'setup.keepPin')}
            onPress={unavailable ? enable : done}
          />
        </>
      }
    >
      <TopBar right={<Steps n={2} part={0.85} />} />
      {unavailable ? (
        <>
          <SpotArt name="finger" sun />
          <Heading title={t('setup.bioUnavailableTitle')} lead={t('setup.bioUnavailableLead')} />
        </>
      ) : (
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <SpotArt name="finger" size="center" />
          <Heading
            center
            title={t('setup.bioTitle')}
            lead={t('setup.bioLead', { name: name.trim() })}
          />
        </View>
      )}
    </Screen>
  );
}
