import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Profile } from '@/api';
import { AppText, Button, ListRow, Notice, TextField, Tile, ToggleRow } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { isValidPassword } from '@/features/auth';
import { Desk, DeskSection } from '@/features/home/desk';
import { enableBiometrics, knownPinLength, learnPin, useActiveProfile } from '@/features/profiles';
import { PinSetup } from '@/features/profiles/pin-setup';
import { PinScreen } from '@/features/profiles/ui';
import { errorCode, report, showToast, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { biometricsAvailable, forgetPin, rememberPin } from '@/lib/device';
import { writePrefs } from '@/lib/prefs';
import { selectProfile, signOut, useSession } from '@/session';

/** What the current PIN is being asked for. */
type Ask = 'change' | 'bio' | 'remove';
type Step = 'list' | 'name' | 'ask' | 'newPin' | 'password' | 'delete';

/**
 * Settings of the active profile and the signed-in account. No design exists for it: built from
 * the list and form parts of the other pages.
 */
export default function Settings() {
  const { t } = useI18n();
  const { session } = useSession();
  const { profile, reload } = useActiveProfile();
  const [step, setStep] = useState<Step>('list');
  const [ask, setAsk] = useState<Ask>('change');
  const [oldPin, setOldPin] = useState<string>();
  const [canScan, setCanScan] = useState(false);
  useEffect(() => {
    biometricsAvailable().then(setCanScan);
  }, []);

  const toList = () => {
    setOldPin(undefined);
    setStep('list');
    reload();
  };
  useStepBack(step !== 'list', toList);

  if (!profile)
    return (
      <Desk title={t('menu.settings')} onBack={() => router.back()}>
        {null}
      </Desk>
    );
  const params = { id: profile.id };

  if (step === 'name') return <NameForm profile={profile} onDone={toList} />;
  if (step === 'password') return <PasswordForm onBack={toList} />;
  if (step === 'delete') return <DeleteForm onBack={toList} />;

  if (step === 'ask')
    return (
      <CurrentPin
        profileId={profile.id}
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
        lead={t('profiles.newPinLead', { name: profile.name })}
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

  const scan = async (on: boolean) => {
    if (on) {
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

  return (
    <Desk title={t('menu.settings')} onBack={() => router.back()}>
      <DeskSection title={t('settings.profile')} />
      <ListRow
        leading={<Tile icon="user" />}
        title={profile.name}
        subtitle={t('settings.rename')}
        onPress={() => setStep('name')}
      />
      <DeskSection title={t('settings.security')} />
      <ListRow
        leading={<Tile icon="lock" />}
        title={t(profile.isLockEnabled ? 'settings.pinChange' : 'settings.pinSet')}
        subtitle={t(profile.isLockEnabled ? 'settings.pinOn' : 'settings.pinOff')}
        onPress={() => {
          setAsk('change');
          setStep(profile.isLockEnabled ? 'ask' : 'newPin');
        }}
      />
      {profile.isLockEnabled && canScan ? (
        <ToggleRow
          card
          icon="shield"
          title={t('settings.fingerprint')}
          text={t('settings.fingerprintText')}
          value={!!profile.isBiometricEnabled}
          onChange={scan}
        />
      ) : null}
      {profile.isLockEnabled ? (
        <ListRow
          leading={<Tile icon="lock" shade="tilePlain" />}
          title={t('settings.pinRemove')}
          subtitle={t('settings.pinRemoveText')}
          onPress={() => {
            setAsk('remove');
            setStep('ask');
          }}
        />
      ) : null}
      <DeskSection title={t('settings.account')} />
      <ListRow
        leading={<Tile icon="mail" shade="tilePlain" />}
        title={session.email ?? ''}
        subtitle={t('settings.signedIn')}
      />
      <ListRow
        leading={<Tile icon="key" shade="tilePlain" />}
        title={t('settings.password')}
        onPress={() => setStep('password')}
      />
      <ListRow
        leading={<Tile icon="bin" shade="tilePlain" />}
        title={t('settings.deleteAccount')}
        onPress={() => setStep('delete')}
      />
      <AppText variant="small" style={{ marginTop: 26, textAlign: 'center' }}>
        {t('settings.version', { version: Constants.expoConfig?.version ?? '' })}
      </AppText>
    </Desk>
  );
}

function NameForm({ profile, onDone }: { profile: Profile; onDone: () => void }) {
  const { t } = useI18n();
  const { submit, busy, fieldError } = useSubmit();
  const [name, setName] = useState(profile.name);
  const [checked, setChecked] = useState(false);
  const save = async () => {
    setChecked(true);
    if (!name.trim()) return;
    const r = await submit(() =>
      api.patch('/profiles/{id}', { params: { id: profile.id }, body: { name: name.trim() } }),
    );
    if (r.ok) onDone();
  };
  return (
    <Desk
      title={t('settings.rename')}
      onBack={onDone}
      float
      footer={<Button label={t('common.save')} loading={busy} onPress={save} />}
    >
      <TextField
        label={t('settings.name')}
        value={name}
        onChangeText={setName}
        autoFocus
        maxLength={40}
        error={checked && !name.trim() ? t('settings.nameRequired') : fieldError('name')}
        onSubmitEditing={save}
      />
    </Desk>
  );
}

function PasswordForm({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const { submit, busy, fieldError } = useSubmit();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [checked, setChecked] = useState(false);
  const nextOk = isValidPassword(next);
  const save = async () => {
    setChecked(true);
    if (!current || !nextOk) return;
    const r = await submit(
      () =>
        api.post('/auth/change-password', {
          body: { currentPassword: current, newPassword: next },
        }),
      { quiet: true },
    );
    if (!r.ok) return;
    // The API ends every session when the password changes, this one included.
    showToast(t('settings.passwordChanged'));
    signOut(false);
  };
  return (
    <Desk
      title={t('settings.password')}
      onBack={onBack}
      float
      footer={<Button label={t('common.save')} loading={busy} onPress={save} />}
    >
      <TextField
        label={t('settings.currentPassword')}
        icon="lock"
        password
        value={current}
        onChangeText={setCurrent}
        autoComplete="current-password"
        error={checked && !current ? t('auth.passwordRequired') : fieldError('currentPassword')}
      />
      <TextField
        label={t('settings.newPassword')}
        icon="lock"
        password
        value={next}
        onChangeText={setNext}
        autoComplete="new-password"
        invalid={checked && !nextOk}
        error={fieldError('newPassword')}
        onSubmitEditing={save}
      />
      <AppText
        variant="small"
        tone={checked && !nextOk ? 'warn' : undefined}
        style={{ marginTop: 9 }}
      >
        {t('auth.passwordRules')}
      </AppText>
    </Desk>
  );
}

/** Erasing the account asks for the password again: a phone left unlocked must not be enough. */
function DeleteForm({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const { submit, busy, fieldError } = useSubmit();
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const erase = async () => {
    setChecked(true);
    if (!password) return;
    const r = await submit(() => api.post('/auth/delete-account', { body: { password } }), {
      quiet: true,
    });
    if (!r.ok) return;
    showToast(t('settings.deleted'));
    writePrefs({ lastEmail: '' });
    // The API erased the sessions with the user.
    signOut(false);
  };
  return (
    <Desk
      title={t('settings.deleteAccount')}
      onBack={onBack}
      float
      footer={
        <Button kind="danger" label={t('settings.deleteConfirm')} loading={busy} onPress={erase} />
      }
    >
      <Notice kind="error" text={t('settings.deleteWarning')} />
      <TextField
        label={t('settings.currentPassword')}
        icon="lock"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        error={checked && !password ? t('auth.passwordRequired') : fieldError('password')}
      />
    </Desk>
  );
}

const WRONG = 'ERR_PROFILE_PIN_INCORRECT';

/** Ask for the profile's PIN and check it with the API before anything is changed. */
function CurrentPin({
  profileId,
  onBack,
  onPin,
}: {
  profileId: string;
  onBack: () => void;
  onPin: (pin: string) => void;
}) {
  const { t } = useI18n();
  const { submit, busy } = useSubmit();
  const known = knownPinLength(profileId);
  const [length, setLength] = useState(known ?? 4);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const check = async (pin: string) => {
    const r = await submit(
      () => api.post('/profiles/{id}/verify-pin', { params: { id: profileId }, body: { pin } }),
      { inline: [WRONG], quiet: true },
    );
    if (r.ok) return onPin(pin);
    setValue('');
    if (errorCode(r.error) === WRONG) setWrong(true);
    else onBack(); // too many tries or no connection: the toast says which
  };

  return (
    <PinScreen
      back={onBack}
      title={t('settings.currentPin')}
      lead={t('settings.currentPinLead')}
      value={value}
      length={length}
      error={wrong}
      onChange={(v) => {
        if (busy) return;
        setWrong(false);
        setValue(v);
        if (v.length === length) check(v);
      }}
      below={
        wrong ? (
          <AppText variant="small" tone="warn" accessibilityRole="alert">
            {t('profiles.incorrectPin')}
          </AppText>
        ) : known ? null : (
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
      footer={<View />}
    />
  );
}
