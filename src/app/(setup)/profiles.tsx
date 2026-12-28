import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import type { Profile } from '@/api';
import { Icon } from '@/components/icon';
import { Button, EmptyState, Heading, ListRow, Screen, TopBar } from '@/components/ui';
import { WithEmail } from '@/features/auth';
import { fetchProfiles, openProfile, resetDraft, useLoad } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { getSession, signOut, useSession } from '@/session';
import { useTheme } from '@/theme';

/** Profile picker (design "picker"): entry of the setup group. No profiles yet = straight to step 1. */
export default function Profiles() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { session } = useSession();
  const { data: profiles, error, reload } = useLoad(fetchProfiles);
  const [opening, setOpening] = useState<string>();
  // Just signed in: one profile opens by itself, so the list is not shown until that is ruled out.
  const [auto, setAuto] = useState(() => getSession().fresh);

  useEffect(() => {
    // An open profile still without an account (app restarted mid-setup) resumes at step 3.
    const s = getSession();
    if (s.profileId && s.needsAccount) router.replace('/resume');
  }, []);

  const open = async (p: Profile) => {
    setOpening(p.id);
    try {
      await openProfile(p);
      // Locked → the guard shows the PIN screen; ready → Home. Still in setup = no account yet.
      if (getSession().needsAccount && !getSession().locked) router.push('/resume');
    } catch (e) {
      report(e);
    } finally {
      setOpening(undefined);
      setAuto(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once, when the list arrives
  useEffect(() => {
    if (!profiles || getSession().profileId) return;
    if (profiles.length === 0) {
      resetDraft();
      router.push('/profile');
    } else if (auto && profiles.length === 1) open(profiles[0]);
  }, [profiles]);

  const create = () => {
    resetDraft();
    router.push('/profile');
  };

  if (auto && !error && (!profiles || profiles.length === 1))
    return (
      <Screen>
        <ActivityIndicator color={colors.green} style={{ marginTop: 120 }} />
      </Screen>
    );

  const lockLabel = (p: Profile) =>
    t(
      p.isBiometricEnabled
        ? 'profiles.lockBio'
        : p.isLockEnabled
          ? 'profiles.lockPin'
          : 'profiles.lockNone',
    );

  return (
    <Screen>
      <TopBar
        right={<Button kind="link" label={t('profiles.signOut')} onPress={() => signOut()} />}
      />
      <Heading
        title={t('profiles.chooseTitle')}
        lead={
          session.email ? <WithEmail k="profiles.signedInAs" email={session.email} /> : undefined
        }
      />
      {!profiles && !error && <ActivityIndicator color={colors.green} style={{ marginTop: 40 }} />}
      {error && (
        <EmptyState
          icon="warn"
          title={t('common.retry')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      )}
      {profiles?.map((p) => (
        <ListRow
          key={p.id}
          title={p.name}
          subtitle={
            p.isDefault ? `${lockLabel(p)} · ${t('profiles.defaultProfile')}` : lockLabel(p)
          }
          leading={<Avatar profile={p} />}
          trailing={
            opening === p.id ? (
              <ActivityIndicator color={colors.green} />
            ) : (
              <Icon name={p.isLockEnabled ? 'lock' : 'next'} color={colors.muted} size={20} />
            )
          }
          disabled={!!opening}
          onPress={() => open(p)}
        />
      ))}
      {profiles && (
        <View style={{ marginTop: 18 }}>
          <Button kind="outline" icon="plus" label={t('profiles.createProfile')} onPress={create} />
        </View>
      )}
    </Screen>
  );
}
