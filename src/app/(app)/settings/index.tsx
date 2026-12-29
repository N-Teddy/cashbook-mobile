import Constants from 'expo-constants';
import { getLocales } from 'expo-localization';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { api } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, BottomSheet, fade, sink } from '@/components/ui';
import { ChoiceBox } from '@/features/accounts/ui';
import { setHomePrefs, useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SignOutSheet } from '@/features/home/drawer';
import { STITCH } from '@/features/home/ui';
import { PersonConfirm } from '@/features/people/ui';
import { lockKey, useProfiles } from '@/features/profiles';
import { Avatar, HeroPanel } from '@/features/profiles/ui';
import { hourLabel, LEGAL } from '@/features/settings';
import { SettingCard, SettingLabel, SettingRow } from '@/features/settings/ui';
import { showToast, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { LANGS, toLang } from '@/i18n/translate';
import { readPrefs } from '@/lib/prefs';
import { signOut, useSession } from '@/session';
import { useTheme } from '@/theme';

type Sheet = 'language' | 'appearance' | 'everywhere' | 'out';

// On the green card, which is the same in both themes.
const ON_HERO = { bg: '#ffffff1c', alert: '#ffca62', alertFg: '#4a2b05' };
const APPEARANCES = ['system', 'light', 'dark'] as const;
const APPEARANCE_KEY = {
  system: 'settings.appearanceSystem',
  light: 'settings.appearanceLight',
  dark: 'settings.appearanceDark',
} as const;

/**
 * Settings (design stHub): the profile's own corner on the green card, then what belongs to this
 * phone, to the account and to the data, each row showing its current value.
 */
export default function Settings() {
  const { t, lang, preference, setPreference } = useI18n();
  const { appearance, setAppearance, colors } = useTheme();
  const { session } = useSession();
  const { profiles, active: profile, place, reload } = useProfiles();
  const { hidden, shortcuts } = useHomePrefs();
  const { submit, busy } = useSubmit();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [prefs, setPrefs] = useState(readPrefs);
  // Back from a sub-screen: the name, the lock or the reminder may have changed.
  useFocusEffect(
    useCallback(() => {
      reload();
      setPrefs(readPrefs());
    }, [reload]),
  );

  const email = session.email ?? '';
  const locked = !!profile?.isLockEnabled;
  const close = () => setSheet(null);
  const languageName = (v: typeof preference) =>
    v === 'system' ? t('settings.languageSystem') : t(`languages.${v}`);
  const open = (url: string) =>
    Linking.openURL(url).catch(() => showToast(t('settings.cannotOpen'), 'error'));

  return (
    <Desk title={t('menu.settings')} onBack={() => router.back()}>
      <HeroPanel
        round={24}
        stitch={STITCH}
        style={{ paddingTop: 17, paddingHorizontal: 14, paddingBottom: 14 }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 13,
            marginHorizontal: 4,
            marginBottom: 15,
          }}
        >
          <Avatar profile={profile} size={54} />
          <View style={{ flex: 1 }}>
            <AppText
              variant="bodyStrong"
              numberOfLines={1}
              style={{ color: colors.hero.fg, fontSize: 20 }}
            >
              {profile?.name ?? ''}
            </AppText>
            <AppText
              variant="small"
              numberOfLines={1}
              style={{ color: colors.hero.sub, fontSize: 12, marginTop: 2 }}
            >
              {[place(profile), profile?.isDefault ? t('profiles.defaultProfile') : '']
                .filter(Boolean)
                .join(' · ')}
            </AppText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <HeroButton
            icon="edit"
            title={t('settings.namePhoto')}
            text={t('settings.change')}
            onPress={() => router.push('/settings/profile')}
          />
          <HeroButton
            icon={locked ? 'shield' : 'open'}
            alert={!!profile && !locked}
            title={t('settings.lock')}
            text={profile ? t(locked ? lockKey(profile) : 'settings.notLocked') : ''}
            onPress={() => router.push('/settings/lock')}
          />
        </View>
      </HeroPanel>

      <SettingLabel title={t('settings.thisPhone')} hint={t('settings.thisPhoneHint')} />
      <SettingCard>
        <SettingRow
          icon="globe"
          tint="sky"
          title={t('settings.language')}
          value={languageName(preference)}
          onPress={() => setSheet('language')}
        />
        <SettingRow
          icon="theme"
          tint="sky"
          title={t('settings.appearance')}
          value={t(APPEARANCE_KEY[appearance])}
          onPress={() => setSheet('appearance')}
        />
        <SettingRow
          icon="hide"
          tint="sky"
          title={t('menu.hideBalances')}
          text={t('settings.hideText')}
          toggle={hidden}
          onPress={() => setHomePrefs({ hideBalances: !hidden })}
        />
        <SettingRow
          icon="grid"
          tint="sky"
          title={t('settings.shortcuts')}
          value={t('settings.shortcutsChosen', { count: shortcuts.length })}
          onPress={() => router.push('/customize')}
        />
        <SettingRow
          icon="bell"
          tint="sky"
          title={t('settings.reminder.title')}
          value={prefs.remind ? hourLabel(prefs.remindAt, lang) : t('settings.off')}
          onPress={() => router.push('/settings/reminder')}
        />
      </SettingCard>

      <SettingLabel title={t('settings.yourAccount')} hint={email} />
      <SettingCard>
        <SettingRow
          icon="people"
          tint="gold"
          title={t('settings.profiles')}
          value={profiles ? `${profiles.length}` : undefined}
          onPress={() => router.push('/settings/profiles')}
        />
        <SettingRow
          icon="key"
          tint="gold"
          title={t('settings.passwordRow')}
          value={t('settings.change')}
          onPress={() => router.push('/settings/password')}
        />
        <SettingRow
          icon="out"
          tint="gold"
          title={t('settings.everywhere')}
          text={t('settings.everywhereText')}
          onPress={() => setSheet('everywhere')}
        />
      </SettingCard>

      <SettingLabel title={t('settings.yourData')} />
      <SettingCard>
        <SettingRow
          icon="download"
          tint="lilac"
          title={t('settings.export.title')}
          text={t('settings.export.text')}
          onPress={() => router.push('/settings/export')}
        />
      </SettingCard>

      <SettingLabel title={t('settings.helpAbout')} />
      <SettingCard>
        <SettingRow icon="help" title={t('menu.help')} onPress={() => router.push('/help')} />
        <SettingRow
          icon="idea"
          title={t('menu.suggestions')}
          onPress={() => router.push('/feedback')}
        />
        {LEGAL.privacy ? (
          <SettingRow
            icon="page"
            title={t('settings.privacy')}
            tail={<Icon name="outside" color={colors.muted} size={17} />}
            onPress={() => open(LEGAL.privacy)}
          />
        ) : null}
        {LEGAL.terms ? (
          <SettingRow
            icon="page"
            title={t('settings.terms')}
            tail={<Icon name="outside" color={colors.muted} size={17} />}
            onPress={() => open(LEGAL.terms)}
          />
        ) : null}
      </SettingCard>

      {/* The way out sits at the very end, below everything that can be changed. */}
      <View style={{ marginTop: 28, marginBottom: 6, alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setSheet('out')}
          style={({ pressed }) => ({
            alignSelf: 'stretch',
            height: 54,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            borderRadius: 16,
            backgroundColor: colors.exit.bg,
            ...sink(pressed),
          })}
        >
          <Icon name="out" color={colors.exit.fg} size={22} />
          <AppText variant="bodyStrong" style={{ color: colors.exit.fg }}>
            {t('menu.signOut')}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.push('/settings/delete')}
          style={({ pressed }) => ({ minHeight: 40, justifyContent: 'center', ...fade(pressed) })}
        >
          <AppText variant="label" tone="debit" style={{ fontSize: 14 }}>
            {t('settings.deleteAccount')}
          </AppText>
        </Pressable>
        <AppText variant="small" style={{ fontSize: 12 }}>
          {t('settings.version', { version: Constants.expoConfig?.version ?? '' })}
        </AppText>
      </View>

      <BottomSheet visible={sheet === 'language'} onClose={close} title={t('settings.language')}>
        <ChoiceBox
          items={['system', ...LANGS] as const}
          value={preference}
          label={languageName}
          desc={(v) =>
            v === 'system'
              ? t('settings.languageSystemHint', {
                  language: t(`languages.${toLang(getLocales()[0]?.languageCode)}`),
                })
              : undefined
          }
          onChange={(v) => {
            setPreference(v);
            close();
          }}
        />
      </BottomSheet>
      <BottomSheet
        visible={sheet === 'appearance'}
        onClose={close}
        title={t('settings.appearance')}
      >
        <ChoiceBox
          items={APPEARANCES}
          value={appearance}
          label={(v) => t(APPEARANCE_KEY[v])}
          desc={(v) => (v === 'system' ? t('settings.appearanceSystemHint') : undefined)}
          onChange={(v) => {
            setAppearance(v);
            close();
          }}
        />
      </BottomSheet>
      <PersonConfirm
        visible={sheet === 'everywhere'}
        icon="out"
        tint="gold"
        title={t('settings.everywhereTitle')}
        text={t('settings.everywhereLead', { email })}
        action={t('settings.everywhere')}
        danger
        busy={busy}
        onConfirm={async () => {
          const r = await submit(() => api.post('/auth/logout-all'));
          // The API ended every session, this one included.
          if (r.ok) signOut(false);
        }}
        onClose={close}
      />
      <SignOutSheet visible={sheet === 'out'} onClose={close} />
    </Desk>
  );
}

/** One of the two settings of the profile, on its green card (design .stPair). */
function HeroButton({
  icon,
  title,
  text,
  alert,
  onPress,
}: {
  icon: IconName;
  title: string;
  text: string;
  /** Amber: something here wants attention. */
  alert?: boolean;
  onPress: () => void;
}) {
  const { hero } = useTheme().colors;
  const fg = alert ? ON_HERO.alertFg : hero.fg;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        padding: 11,
        borderRadius: 15,
        backgroundColor: alert ? ON_HERO.alert : ON_HERO.bg,
        ...sink(pressed),
      })}
    >
      <Icon name={icon} color={fg} size={18} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ color: fg, fontSize: 13 }}>
          {title}
        </AppText>
        <AppText
          variant="small"
          numberOfLines={1}
          style={{ color: alert ? fg : hero.sub, fontSize: 12 }}
        >
          {text}
        </AppText>
      </View>
    </Pressable>
  );
}
