import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { AppText, BottomSheet, Button, EmptyState, ListOutline, Notice } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { ChoiceBox } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import {
  enableBiometrics,
  knownPinLength,
  learnPin,
  useActiveProfile,
  wantPinReset,
} from '@/features/profiles';
import { PinSetup } from '@/features/profiles/pin-setup';
import { RELOCKS } from '@/features/settings';
import { AskPin, SettingCard, SettingRow } from '@/features/settings/ui';
import { report, showToast } from '@/feedback';
import { useI18n } from '@/i18n';
import { biometricsAvailable, forgetPin, rememberPin } from '@/lib/device';
import { readPrefs, writePrefs } from '@/lib/prefs';
import { selectProfile } from '@/session';

/** What the current PIN is being asked for. */
type Ask = 'change' | 'bio' | 'remove';
type Step = 'list' | 'ask' | 'newPin';

const RELOCK_KEY = {
  now: 'settings.relock.now',
  '1': 'settings.relock.oneMinute',
  '5': 'settings.relock.fiveMinutes',
  manual: 'settings.relock.manual',
} as const;

/** The open profile's lock (design stLock, stRelock, stLockOff): its PIN, the fingerprint, when it locks again. */
export default function LockSettings() {
  const { t } = useI18n();
  const { profile, reload } = useActiveProfile();
  const [step, setStep] = useState<Step>('list');
  const [ask, setAsk] = useState<Ask>('change');
  const [oldPin, setOldPin] = useState<string>();
  const [canScan, setCanScan] = useState(false);
  const [relock, setRelock] = useState(() => readPrefs().relock);
  const [choosing, setChoosing] = useState(false);
  useEffect(() => {
    biometricsAvailable().then(setCanScan);
  }, []);

  const toList = () => {
    setOldPin(undefined);
    setStep('list');
    reload();
  };
  useStepBack(step !== 'list', toList);

  const title = t('settings.lock');
  if (!profile)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );
  const params = { id: profile.id };
  const { name } = profile;

  if (step === 'ask')
    return (
      <AskPin
        profileId={profile.id}
        lead={t('settings.currentPinLead')}
        onBack={toList}
        onPin={async (pin) => {
          if (ask === 'change') {
            setOldPin(pin);
            return setStep('newPin');
          }
          try {
            if (ask === 'remove') {
              await api.post('/profiles/{id}/remove-pin', { params, body: { pin } });
              // The fingerprint copy holds the removed PIN, and the session no longer needs an unlock.
              await forgetPin(profile.id);
              learnPin(profile.id, null);
              selectProfile(profile.id, false);
              showToast(t('settings.pinRemoved'));
            } else if (!(await enableBiometrics(profile.id, pin)))
              showToast(t('settings.fingerprintFailed'), 'error');
          } catch (e) {
            report(e);
          }
          toList();
        }}
      />
    );

  if (step === 'newPin')
    return (
      <PinSetup
        title={t('profiles.newPinTitle')}
        lead={t('profiles.newPinLead', { name })}
        confirmLead={t('setup.confirmPinLead')}
        onBack={toList}
        onDone={async (pin) => {
          try {
            await api.post('/profiles/{id}/change-pin', {
              params,
              body: { newPin: pin, ...(oldPin ? { oldPin } : {}) },
            });
            learnPin(profile.id, pin);
            // Fingerprint unlock sends the stored PIN: keep it in step, or the next scan fails.
            if (profile.isBiometricEnabled) await rememberPin(profile.id, pin);
            // The profile is locked from now on: open it with the new PIN so this session goes on.
            const v = await api.post('/profiles/{id}/verify-pin', { params, body: { pin } });
            selectProfile(profile.id, true, false, v.data.unlockToken ?? null);
            showToast(t('settings.pinSaved'));
            toList();
            return true;
          } catch (e) {
            report(e);
            toList();
            return false;
          }
        }}
      />
    );

  if (!profile.isLockEnabled)
    return (
      <Desk
        title={title}
        onBack={() => router.back()}
        float
        footer={<Button label={t('settings.pinSet')} onPress={() => setStep('newPin')} />}
      >
        <EmptyState
          art="lock"
          title={t('settings.openTitle', { name })}
          text={t('settings.openText')}
        />
        <Notice icon="finger" text={t('settings.openNotice')} />
      </Desk>
    );

  const scan = async () => {
    if (!profile.isBiometricEnabled) {
      setAsk('bio');
      return setStep('ask');
    }
    try {
      await api.patch('/profiles/{id}', { params, body: { isBiometricEnabled: false } });
      await forgetPin(profile.id);
    } catch (e) {
      report(e);
    }
    reload();
  };
  const digits = knownPinLength(profile.id);

  return (
    <Desk title={title} onBack={() => router.back()}>
      <Notice text={t('settings.pinOnText', { name })} />
      <SettingCard top={14}>
        <SettingRow
          icon="lock"
          tint="mint"
          title={t('settings.pinChange')}
          text={digits ? t('settings.digits', { count: digits }) : undefined}
          onPress={() => {
            setAsk('change');
            setStep('ask');
          }}
        />
        {canScan ? (
          <SettingRow
            icon="finger"
            tint="mint"
            title={t('settings.fingerprint')}
            text={t('settings.fingerprintText')}
            toggle={!!profile.isBiometricEnabled}
            onPress={scan}
          />
        ) : null}
        <SettingRow
          icon="timer"
          tint="mint"
          title={t('settings.relock.title')}
          text={t('settings.relock.text')}
          value={t(RELOCK_KEY[relock])}
          onPress={() => setChoosing(true)}
        />
      </SettingCard>
      <SettingCard top={14}>
        <SettingRow
          icon="open"
          tint="rose"
          title={t('settings.pinRemove')}
          text={t('settings.pinRemoveText', { name })}
          onPress={() => {
            setAsk('remove');
            setStep('ask');
          }}
        />
      </SettingCard>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 5,
          marginTop: 12,
          marginHorizontal: 2,
        }}
      >
        <AppText variant="small">{t('settings.forgot')}</AppText>
        <Button
          kind="link"
          label={t('settings.forgotReset')}
          onPress={() => wantPinReset(profile.id)}
        />
      </View>
      <BottomSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        title={t('settings.relock.sheet', { name })}
      >
        <ChoiceBox
          items={RELOCKS}
          value={relock}
          label={(k) => t(RELOCK_KEY[k])}
          desc={(k) =>
            k === 'now'
              ? t('settings.relock.nowHint')
              : k === 'manual'
                ? t('settings.relock.manualHint')
                : undefined
          }
          onChange={(k) => {
            writePrefs({ relock: k });
            setRelock(k);
            setChoosing(false);
          }}
        />
      </BottomSheet>
    </Desk>
  );
}
