import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { LogoMark } from '@/components/logo';
import { AppText, Button, Notice, PickerSheet } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { hourLabel, REMIND_HOURS } from '@/features/settings';
import { planReminder } from '@/features/settings/away';
import { SettingCard, SettingRow } from '@/features/settings/ui';
import { useI18n } from '@/i18n';
import { type Prefs, readPrefs, writePrefs } from '@/lib/prefs';
import { allowReminders } from '@/lib/reminder';

/** Daily reminder (design stReminder): what arrives, whether it does, when, and which days it skips. */
export default function ReminderSettings() {
  const { t, lang } = useI18n();
  const [prefs, setPrefs] = useState(readPrefs);
  const [refused, setRefused] = useState(false);
  const [picking, setPicking] = useState(false);

  const change = (patch: Partial<Prefs>) => {
    setPrefs(writePrefs(patch));
    planReminder();
  };
  const flip = async () => {
    if (prefs.remind) return change({ remind: false });
    // The phone asks here, the first time.
    const allowed = await allowReminders().catch(() => false);
    setRefused(!allowed);
    if (allowed) change({ remind: true });
  };

  return (
    <Desk title={t('settings.reminder.title')} onBack={() => router.back()}>
      {/* What arrives, as the phone shows it (design .stPreview). */}
      <Panel style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 20, marginTop: 6 }}>
        <LogoMark size={34} />
        <View style={{ flex: 1 }}>
          <AppText variant="small" style={{ fontSize: 11.5 }}>
            {t('settings.reminder.from')}
          </AppText>
          <AppText variant="bodyStrong" style={{ fontSize: 14.5 }}>
            {t('settings.reminder.notifTitle')}
          </AppText>
          <AppText variant="small">{t('settings.reminder.notifBody')}</AppText>
        </View>
      </Panel>
      <SettingCard top={14}>
        <SettingRow
          icon="bell"
          tint="sky"
          title={t('settings.reminder.daily')}
          toggle={prefs.remind}
          onPress={flip}
        />
        <SettingRow
          icon="clock"
          tint="sky"
          title={t('settings.reminder.time')}
          value={hourLabel(prefs.remindAt, lang)}
          onPress={() => setPicking(true)}
        />
        <SettingRow
          icon="check"
          tint="sky"
          title={t('settings.reminder.skip')}
          toggle={prefs.remindSkip}
          onPress={() => change({ remindSkip: !prefs.remindSkip })}
        />
      </SettingCard>
      {refused ? (
        <>
          <Notice kind="error" text={t('settings.reminder.refused')} />
          <Button
            kind="link"
            label={t('settings.reminder.openSettings')}
            onPress={() => Linking.openSettings()}
          />
        </>
      ) : (
        <Notice icon="bell" text={t('settings.reminder.first')} />
      )}
      <PickerSheet
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('settings.reminder.time')}
        items={REMIND_HOURS}
        keyOf={(h) => `${h}`}
        labelOf={(h) => hourLabel(h, lang)}
        selected={`${prefs.remindAt}`}
        onPick={(h) => {
          change({ remindAt: h });
          setPicking(false);
        }}
      />
    </Desk>
  );
}
