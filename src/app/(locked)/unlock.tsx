import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppText, Badge, Button, Heading, Screen, TopBar } from '@/components/ui';
import { knownPinLength, takePinReset, unlockWithPin, useActiveProfile } from '@/features/profiles';
import { Avatar, PinScreen } from '@/features/profiles/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { recallPin } from '@/lib/device';
import { clearProfile, getSession } from '@/session';

const WRONG = 'ERR_PROFILE_PIN_INCORRECT';
const LOCKED_OUT = 'ERR_PROFILE_PIN_ATTEMPTS_EXCEEDED';

/** PIN unlock (design "unlock", "incorrect", "locked"), with the fingerprint key when enabled. */
export default function Unlock() {
  const { t } = useI18n();
  const { profile } = useActiveProfile();
  const { submit, busy } = useSubmit();
  const profileId = getSession().profileId ?? '';
  const known = knownPinLength(profileId);
  const [length, setLength] = useState(known ?? 4);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const [lockedOut, setLockedOut] = useState(false);

  const name = profile?.name ?? '';
  const leave = () => clearProfile(); // the guard returns to the picker

  const tryPin = async (pin: string) => {
    const r = await submit(() => unlockWithPin(profileId, pin), { inline: [WRONG, LOCKED_OUT] });
    if (r.ok) return; // unlocked: the guard moves on
    const code = errorCode(r.error);
    setValue('');
    if (code === LOCKED_OUT) setLockedOut(true);
    else if (code === WRONG) setWrong(true);
  };

  const biometric = async () => {
    const pin = await recallPin(profileId);
    if (pin) tryPin(pin);
  };

  // "Forgot the PIN?" in Settings lands here: go on to the reset.
  const [resetting] = useState(takePinReset);
  useEffect(() => {
    if (resetting) router.push('/pin-help');
  }, [resetting]);

  // Fingerprint first when it is on, like the design's "scan" screen; the PIN pad stays underneath.
  const bioOn = !!profile?.isBiometricEnabled;
  // biome-ignore lint/correctness/useExhaustiveDependencies: prompt once, when the profile has loaded
  useEffect(() => {
    if (bioOn && !resetting) biometric();
  }, [bioOn]);

  if (lockedOut)
    return (
      <Screen
        footer={
          <>
            <Button label={t('profiles.resetPin')} onPress={() => router.push('/pin-help')} />
            <Button kind="link" label={t('profiles.switchProfile')} onPress={leave} />
          </>
        }
      >
        <TopBar back={leave} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Badge icon="clock" center />
          <Heading
            center
            title={t('profiles.lockedTitle', { name })}
            lead={t('profiles.lockedLead')}
          />
        </View>
      </Screen>
    );

  return (
    <PinScreen
      back={leave}
      top={
        <View style={{ marginBottom: 20 }}>
          <Avatar profile={profile} size={62} />
        </View>
      }
      title={t('profiles.unlockTitle', { name })}
      lead={t('profiles.unlockLead')}
      value={value}
      length={length}
      error={wrong}
      onChange={(v) => {
        if (busy) return;
        setWrong(false);
        setValue(v);
        if (v.length === length) tryPin(v);
      }}
      onBiometric={profile?.isBiometricEnabled ? biometric : undefined}
      below={
        wrong ? (
          <AppText variant="small" tone="warn" accessibilityRole="alert">
            {t('profiles.incorrectPin')}
          </AppText>
        ) : known ? null : (
          // This device has not seen the PIN yet, so its length is unknown.
          <Button
            kind="link"
            label={t(length === 4 ? 'setup.use6' : 'setup.use4')}
            onPress={() => {
              setLength(length === 4 ? 6 : 4);
              setValue('');
            }}
          />
        )
      }
      footer={
        <Button
          kind="link"
          label={t('profiles.forgotPin')}
          onPress={() => router.push('/pin-help')}
        />
      }
    />
  );
}
