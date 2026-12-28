import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { AppText, Button, Notice, TextField } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { useProfiles } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { holds } from '@/features/settings';
import { SettingCard, SettingLabel, SettingRow } from '@/features/settings/ui';
import { showToast, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { writePrefs } from '@/lib/prefs';
import { signOut } from '@/session';

/**
 * Delete the account (design stDelete): what goes, a way to keep a copy first, then the password
 * again, since a phone left unlocked must not be enough.
 */
export default function DeleteAccount() {
  const { t } = useI18n();
  const { profiles } = useProfiles();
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
      onBack={() => router.back()}
      float
      footer={
        <Button kind="danger" label={t('settings.deleteConfirm')} loading={busy} onPress={erase} />
      }
    >
      <Notice kind="error" text={t('settings.deleteWarning')} />
      {profiles?.length ? (
        <>
          <SettingLabel title={t('settings.erasedTitle')} />
          <SettingCard>
            {profiles.map((p) => {
              const held = holds(p, t);
              return (
                <SettingRow
                  key={p.id}
                  leading={<Avatar profile={p} size={44} />}
                  title={p.name}
                  text={held ? `${held.accounts} · ${held.entries}` : undefined}
                />
              );
            })}
          </SettingCard>
        </>
      ) : null}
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
        <AppText variant="small">{t('settings.keepCopy')}</AppText>
        <Button
          kind="link"
          label={t('settings.exportFirst')}
          onPress={() => router.push('/settings/export')}
        />
      </View>
      <TextField
        label={t('settings.yourPassword')}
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
