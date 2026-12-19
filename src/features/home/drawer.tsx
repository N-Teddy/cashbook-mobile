import { router } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Profile } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { Logo } from '@/components/logo';
import { AppText, Button, Heading, Toggle } from '@/components/ui';
import { fetchProfiles, loadCountries, openProfile, useLoad } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { LANGS, type TKey } from '@/i18n/translate';
import { clearProfile, getSession, selectProfile, signOut, useSession } from '@/session';
import { useTheme } from '@/theme';
import { setHomePrefs, useHomePrefs } from './index';
import { closeMenu, menuProgress, menuWidth, openMenu, useMenuOpen } from './menu';
import { RoundButton } from './ui';

type PanelId = 'main' | 'switch' | 'language' | 'appearance' | 'help';

/**
 * The personal menu (design "drawer" and its panels). Always mounted over the tabs; `menuProgress`
 * slides it in, so a swipe on Home can drag it open and a swipe left on it drags it closed.
 */
export function Drawer() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const open = useMenuOpen();
  const [panel, setPanel] = useState<PanelId>('main');
  const [confirmOut, setConfirmOut] = useState(false);
  const drawer = menuWidth(width);

  // Each opening starts on the main panel.
  useEffect(() => {
    if (open) {
      setPanel('main');
      setConfirmOut(false);
    }
  }, [open]);

  const back = useCallback(() => {
    if (confirmOut) setConfirmOut(false);
    else if (panel !== 'main') setPanel('main');
    else closeMenu();
  }, [confirmOut, panel]);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [open, back]);

  const close = Gesture.Pan()
    .activeOffsetX(-15)
    .failOffsetY([-14, 14])
    .onUpdate((e) => {
      menuProgress.value = Math.min(1, Math.max(0, 1 + e.translationX / drawer));
    })
    .onEnd((e) => {
      if (menuProgress.value < 0.65 || e.velocityX < -500) closeMenu();
      else openMenu();
    });

  const scrim = useAnimatedStyle(() => ({ opacity: menuProgress.value }));
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (menuProgress.value - 1) * drawer }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrim]}>
        <Pressable
          style={{ flex: 1 }}
          onPress={() => closeMenu()}
          accessibilityRole="button"
          accessibilityLabel={t('menu.close')}
        />
      </Animated.View>
      <GestureDetector gesture={close}>
        <Animated.View
          accessibilityViewIsModal
          style={[
            {
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: drawer,
              backgroundColor: colors.bg,
              borderTopRightRadius: 29,
              borderBottomRightRadius: 29,
              overflow: 'hidden',
            },
            slide,
          ]}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingTop: insets.top + 18,
              paddingBottom: insets.bottom + 26,
              paddingHorizontal: 20,
            }}
          >
            {open && panel === 'main' && (
              <MainPanel open={setPanel} onSignOut={() => setConfirmOut(true)} />
            )}
            {panel === 'switch' && <SwitchPanel onBack={back} />}
            {panel === 'language' && <LanguagePanel onBack={back} />}
            {panel === 'appearance' && <AppearancePanel onBack={back} />}
            {panel === 'help' && <HelpPanel onBack={back} />}
          </ScrollView>
        </Animated.View>
      </GestureDetector>
      {confirmOut && <SignOutTray onCancel={() => setConfirmOut(false)} />}
    </View>
  );
}

/* ---------- Rows ---------- */

/** Menu row: green icon, label, then a value, toggle, check or chevron (design .choice). */
function Choice({
  icon,
  label,
  onPress,
  value,
  tail,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  value?: string;
  tail?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 6,
        borderRadius: 12,
        backgroundColor: pressed ? colors.pressedBg : 'transparent',
      })}
    >
      <Icon name={icon} color={colors.link} size={22} />
      <AppText variant="label" style={{ flex: 1, fontSize: 15 }}>
        {label}
      </AppText>
      {value ? <AppText variant="small">{value}</AppText> : null}
      {tail === undefined ? <Icon name="next" color={colors.muted} size={17} /> : tail}
    </Pressable>
  );
}

function Section({ title }: { title: string }) {
  return (
    <AppText
      variant="small"
      style={{
        marginTop: 22,
        marginBottom: 7,
        marginHorizontal: 5,
        fontSize: 12,
        letterSpacing: 1.2,
        textTransform: 'uppercase',
      }}
    >
      {title}
    </AppText>
  );
}

/** Profile card: avatar, name, "Country · currency" (design .profileCard). */
function ProfileCard({
  profile,
  subtitle,
  tail,
  other,
  onPress,
}: {
  profile?: Profile;
  subtitle: string;
  tail: ReactNode;
  other?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        paddingVertical: 16,
        paddingHorizontal: 14,
        borderRadius: 20,
        marginTop: other ? 10 : 0,
        borderWidth: other ? 1 : 0,
        borderColor: colors.line,
        backgroundColor: pressed ? colors.pressedBg : other ? colors.paper : colors.drawerCard,
      })}
    >
      <Avatar profile={profile} size={53} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ fontSize: 17 }} numberOfLines={1}>
          {profile?.name ?? ''}
        </AppText>
        <AppText variant="small">{subtitle}</AppText>
      </View>
      {tail}
    </Pressable>
  );
}

function PanelHead({ title, onBack }: { title: string; onBack: () => void }) {
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 18 }}>
      <RoundButton icon="back" label={t('menu.back')} onPress={onBack} />
      <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 22 }}>
        {title}
      </AppText>
    </View>
  );
}

/** Profiles of this account and country names, for the cards. */
function useProfiles() {
  const { session } = useSession();
  const { data: profiles } = useLoad(fetchProfiles);
  const { data: countries } = useLoad(loadCountries);
  const active = profiles?.find((p) => p.id === session.profileId);
  const place = (p?: Profile) =>
    p ? `${countries?.find((c) => c.code === p.country)?.name ?? p.country} · ${p.currency}` : '';
  return { profiles, active, place };
}

/* ---------- Panels ---------- */

function MainPanel({ open, onSignOut }: { open: (p: PanelId) => void; onSignOut: () => void }) {
  const onClose = closeMenu;
  const { t, preference } = useI18n();
  const { appearance, colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { active, place } = useProfiles();
  const [focusName, setFocusName] = useState<string | null>(null);
  useEffect(() => {
    api.get('/collections/focus').then((r) => setFocusName(r.data?.name ?? null), report);
  }, []);
  const soon = (title: TKey) => {
    onClose();
    router.push({ pathname: '/soon', params: { title } });
  };
  const lock = () => {
    onClose();
    const id = getSession().profileId;
    if (id) selectProfile(id, true); // the guard shows the PIN screen
  };
  const languageName =
    preference === 'system' ? t('settings.languageSystem') : t(`languages.${preference}`);
  const appearanceName = t(
    appearance === 'system'
      ? 'settings.appearanceSystem'
      : appearance === 'light'
        ? 'settings.appearanceLight'
        : 'settings.appearanceDark',
  );
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <Logo />
        <RoundButton icon="close" label={t('menu.close')} onPress={onClose} plain />
      </View>
      <ProfileCard
        profile={active}
        subtitle={place(active)}
        tail={<Icon name="next" color={colors.muted} size={18} />}
        onPress={() => open('switch')}
      />
      <Choice
        icon="focus"
        label={t('collections.focusMode')}
        value={focusName ?? t('collections.focusOff')}
        onPress={() => {
          onClose();
          router.push('/collections/focus');
        }}
      />
      <Section title={t('menu.preferences')} />
      <Choice
        icon="globe"
        label={t('settings.language')}
        value={languageName}
        onPress={() => open('language')}
      />
      <Choice
        icon="theme"
        label={t('settings.appearance')}
        value={appearanceName}
        onPress={() => open('appearance')}
      />
      <Choice
        icon="hide"
        label={t('menu.hideBalances')}
        onPress={() => setHomePrefs({ hideBalances: !hidden })}
        tail={
          <Toggle
            value={hidden}
            label={t('menu.hideBalances')}
            onChange={(v) => setHomePrefs({ hideBalances: v })}
          />
        }
      />
      <Section title={t('menu.security')} />
      <Choice
        icon="shield"
        label={t('menu.profileSecurity')}
        onPress={() => soon('menu.profileSecurity')}
      />
      {active?.isLockEnabled && (
        <Choice icon="lock" label={t('menu.lockProfile')} onPress={lock} tail={null} />
      )}
      <Section title={t('menu.general')} />
      <Choice icon="gear" label={t('menu.settings')} onPress={() => soon('menu.settings')} />
      <Choice icon="help" label={t('menu.help')} onPress={() => open('help')} />
      <View style={{ marginTop: 'auto', paddingTop: 18 }}>
        <Pressable
          accessibilityRole="button"
          onPress={onSignOut}
          style={({ pressed }) => ({
            minHeight: 54,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            paddingHorizontal: 17,
            borderRadius: 16,
            backgroundColor: colors.exit.bg,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Icon name="out" color={colors.exit.fg} size={22} />
          <AppText variant="bodyStrong" style={{ color: colors.exit.fg }}>
            {t('menu.signOut')}
          </AppText>
        </Pressable>
      </View>
    </>
  );
}

function SwitchPanel({ onBack }: { onBack: () => void }) {
  const onClose = closeMenu;
  const { t } = useI18n();
  const { colors } = useTheme();
  const { profiles, active, place } = useProfiles();
  const [opening, setOpening] = useState<string>();
  const others = profiles?.filter((p) => p.id !== active?.id) ?? [];

  const lockLabel = (p: Profile) =>
    t(
      p.isBiometricEnabled
        ? 'profiles.lockBio'
        : p.isLockEnabled
          ? 'profiles.lockPin'
          : 'profiles.lockNone',
    );

  const open = async (p: Profile) => {
    setOpening(p.id);
    try {
      await openProfile(p); // locked → PIN screen; no account → setup step 3; else Home
      onClose();
    } catch (e) {
      report(e);
    } finally {
      setOpening(undefined);
    }
  };

  return (
    <>
      <PanelHead title={t('menu.switchTitle')} onBack={onBack} />
      <Section title={t('menu.currentProfile')} />
      <ProfileCard
        profile={active}
        subtitle={place(active)}
        tail={<Icon name="check" color={colors.link} size={22} />}
        onPress={onClose}
      />
      {!profiles && <ActivityIndicator color={colors.green} style={{ marginTop: 24 }} />}
      {others.length > 0 && <Section title={t('menu.otherProfiles')} />}
      {others.map((p) => (
        <ProfileCard
          key={p.id}
          other
          profile={p}
          subtitle={lockLabel(p)}
          tail={
            opening === p.id ? (
              <ActivityIndicator color={colors.green} />
            ) : (
              <Icon name={p.isLockEnabled ? 'lock' : 'next'} color={colors.muted} size={19} />
            )
          }
          onPress={opening ? undefined : () => open(p)}
        />
      ))}
      <View style={{ marginTop: 18 }}>
        <Button
          kind="outline"
          icon="plus"
          label={t('profiles.createProfile')}
          onPress={() => {
            onClose();
            clearProfile(); // back to the picker, where a new profile starts
          }}
        />
      </View>
    </>
  );
}

function OptionGroup<T extends string>({
  options,
  selected,
  onPick,
}: {
  options: { value: T; label: string; icon: IconName }[];
  selected: T;
  onPick: (v: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        marginTop: 20,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.paper,
        paddingVertical: 6,
        paddingHorizontal: 9,
      }}
    >
      {options.map((o, i) => (
        <View key={o.value} style={{ borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
          <Choice
            icon={o.icon}
            label={o.label}
            onPress={() => onPick(o.value)}
            tail={o.value === selected ? <Icon name="check" color={colors.link} size={20} /> : null}
          />
        </View>
      ))}
    </View>
  );
}

function LanguagePanel({ onBack }: { onBack: () => void }) {
  const { t, preference, setPreference } = useI18n();
  return (
    <>
      <PanelHead title={t('settings.language')} onBack={onBack} />
      <AppText>{t('menu.languageLead')}</AppText>
      <OptionGroup
        selected={preference}
        onPick={setPreference}
        options={[
          { value: 'system', label: t('settings.languageSystem'), icon: 'mobile' },
          ...LANGS.map((l) => ({ value: l, label: t(`languages.${l}`), icon: 'globe' as const })),
        ]}
      />
    </>
  );
}

function AppearancePanel({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const { appearance, setAppearance } = useTheme();
  return (
    <>
      <PanelHead title={t('settings.appearance')} onBack={onBack} />
      <AppText>{t('menu.appearanceLead')}</AppText>
      <OptionGroup
        selected={appearance}
        onPick={setAppearance}
        options={[
          { value: 'system', label: t('settings.appearanceSystem'), icon: 'mobile' },
          { value: 'light', label: t('settings.appearanceLight'), icon: 'sun' },
          { value: 'dark', label: t('settings.appearanceDark'), icon: 'moon' },
        ]}
      />
    </>
  );
}

function HelpPanel({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  return (
    <>
      <PanelHead title={t('menu.help')} onBack={onBack} />
      <Heading title={t('menu.helpTitle')} />
      <AppText style={{ marginTop: 14 }}>{t('menu.helpMenu')}</AppText>
      <AppText style={{ marginTop: 12 }}>{t('menu.helpShortcuts')}</AppText>
    </>
  );
}

/** "Sign out of Cashbook?" tray over the menu (design "signout"). */
function SignOutTray({ onCancel }: { onCancel: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  return (
    <View style={{ position: 'absolute', inset: 0, justifyContent: 'flex-end' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.cancel')}
        onPress={onCancel}
        style={{ position: 'absolute', inset: 0, backgroundColor: colors.scrim }}
      />
      <View
        style={{
          backgroundColor: colors.bg,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingTop: 33,
          paddingHorizontal: 22,
          paddingBottom: insets.bottom + 30,
          gap: 14,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 13,
            alignSelf: 'center',
            width: 40,
            height: 4,
            borderRadius: 6,
            backgroundColor: colors.handle,
          }}
        />
        <Heading center title={t('menu.signOutTitle')} lead={t('menu.signOutLead')} />
        <View style={{ height: 10 }} />
        <Button
          label={t('menu.signOut')}
          loading={busy}
          onPress={async () => {
            setBusy(true);
            await signOut(); // the guard returns to the welcome screen
          }}
        />
        <Button kind="link" label={t('common.cancel')} onPress={onCancel} />
      </View>
    </View>
  );
}
