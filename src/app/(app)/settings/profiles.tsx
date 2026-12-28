import { router } from 'expo-router';
import { useState } from 'react';
import { api, type Profile } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, BottomSheet, Button } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { DefaultBadge } from '@/features/accounts/ui';
import type { Tint } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { learnPin, lockKey, openProfile, useProfiles } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { holds } from '@/features/settings';
import { AskPin, SettingCard, SettingRow } from '@/features/settings/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { forgetPin } from '@/lib/device';
import { clearProfile, getSession, useSession } from '@/session';
import { useTheme } from '@/theme';

type Option = {
  icon: IconName;
  tint: Tint;
  label: string;
  desc: string;
  onPress?: () => void;
  danger?: boolean;
  locked?: boolean;
};

/** The account's profiles (design stProfiles, stProfileMenu, stProfileDelete): switch, make default, delete, create. */
export default function ProfilesSettings() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { session } = useSession();
  const { profiles, active, reload } = useProfiles();
  const { submit, busy } = useSubmit();
  const [chosen, setChosen] = useState<Profile>();
  const [sheet, setSheet] = useState<'menu' | 'delete' | null>(null);
  /** Typing the PIN of the profile to delete. */
  const [asking, setAsking] = useState(false);
  useStepBack(asking, () => setAsking(false));
  const close = () => setSheet(null);

  const switchTo = async (p: Profile) => {
    close();
    try {
      await openProfile(p); // locked → PIN screen; no account → setup step 3
      // Still in the app: leave the settings of the profile that was open.
      if (!p.isLockEnabled && !getSession().needsAccount) router.dismissAll();
    } catch (e) {
      report(e);
    }
  };

  const makeDefault = async (p: Profile) => {
    close();
    const r = await submit(() => api.post('/profiles/{id}/set-default', { params: { id: p.id } }));
    if (r.ok) reload();
  };

  /** `unlockToken`: what the profile's PIN earned, which the API asks for to delete a locked one. */
  const erase = async (p: Profile, unlockToken?: string) => {
    const r = await submit(() =>
      api.delete('/profiles/{id}', {
        params: { id: p.id },
        ...(unlockToken ? { headers: { 'X-Profile-Unlock': unlockToken } } : {}),
      }),
    );
    setAsking(false);
    close();
    if (!r.ok) return;
    await forgetPin(p.id);
    learnPin(p.id, null);
    if (p.id === active?.id)
      clearProfile(); // the guard goes back to the picker
    else reload();
  };

  if (asking && chosen)
    return (
      <AskPin
        profileId={chosen.id}
        lead={t('settings.deletePinLead', { name: chosen.name })}
        onBack={() => setAsking(false)}
        onPin={(_pin, unlockToken) => erase(chosen, unlockToken)}
      />
    );

  const name = chosen?.name ?? '';
  const only = (profiles?.length ?? 0) < 2;
  const options: Option[] = chosen
    ? [
        ...(chosen.id === active?.id
          ? []
          : [
              {
                icon: 'swap',
                tint: 'sky',
                label: t('settings.switchTo', { name }),
                desc: t(chosen.isLockEnabled ? 'settings.switchLocked' : 'settings.switchOpen'),
                onPress: () => switchTo(chosen),
              } as const,
            ]),
        ...(chosen.isDefault
          ? []
          : [
              {
                icon: 'star',
                tint: 'gold',
                label: t('settings.makeDefault'),
                desc: t('settings.makeDefaultText'),
                onPress: () => makeDefault(chosen),
              } as const,
            ]),
        {
          icon: 'bin',
          tint: 'rose',
          label: t('settings.deleteProfile'),
          desc: t(only ? 'settings.lastProfile' : 'settings.deleteProfileText'),
          onPress: () => setSheet('delete'),
          danger: true,
          locked: only,
        },
      ]
    : [];
  const held = chosen ? holds(chosen, t) : null;

  return (
    <Desk
      title={t('settings.profiles')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          kind="secondary"
          icon="plus"
          label={t('profiles.createProfile')}
          onPress={() => clearProfile()} // back to the picker, where a new profile starts
        />
      }
    >
      <AppText style={{ marginHorizontal: 2, marginBottom: 16 }}>
        {t('settings.profilesLead', { email: session.email ?? '' })}
      </AppText>
      <SettingCard>
        {profiles?.map((p) => (
          <SettingRow
            key={p.id}
            leading={<Avatar profile={p} size={44} />}
            title={p.name}
            text={t(lockKey(p))}
            tail={
              <>
                {p.isDefault ? <DefaultBadge /> : null}
                <Icon name="more" color={colors.muted} size={19} />
              </>
            }
            onPress={() => {
              setChosen(p);
              setSheet('menu');
            }}
          />
        ))}
      </SettingCard>
      <BottomSheet visible={sheet === 'menu'} onClose={close} title={name}>
        {options.map((o, i) => (
          <PersonOption key={o.icon} first={!i} {...o} />
        ))}
        <Button kind="link" label={t('common.cancel')} onPress={close} />
      </BottomSheet>
      <PersonConfirm
        visible={sheet === 'delete'}
        icon="bin"
        tint="rose"
        danger
        busy={busy}
        title={t('settings.deleteProfileTitle', { name })}
        text={[
          held ? t('settings.erased', held) : t('settings.erasedPlain'),
          t('settings.othersKept'),
          chosen?.isLockEnabled ? t('settings.confirmWithPin') : '',
        ]
          .filter(Boolean)
          .join(' ')}
        action={t('settings.deleteProfileAction', { name })}
        onConfirm={() => {
          if (!chosen) return;
          if (!chosen.isLockEnabled) return erase(chosen);
          close();
          setAsking(true);
        }}
        onClose={close}
      />
    </Desk>
  );
}
