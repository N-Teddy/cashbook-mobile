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
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { api, type Profile } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { Logo } from '@/components/logo';
import { AppText, BottomSheet, Button, Heading, sink, Toggle } from '@/components/ui';
import { fetchProfiles, loadCountries, openProfile, useLoad } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { LANGS, type TKey } from '@/i18n/translate';
import { clearProfile, getSession, selectProfile, signOut, useSession } from '@/session';
import { useTheme } from '@/theme';
import { setHomePrefs, useHomePrefs } from './index';
import {
  closeMenu,
  dragMenu,
  dropMenu,
  firstPanel,
  menuProgress,
  menuWidth,
  resetMenu,
  useMenuOpen,
} from './menu';
import { RoundButton } from './ui';

type PanelId = 'switch' | 'language' | 'appearance' | 'help';

/** Same pace as a screen being pushed. */
const PUSH = { duration: 320, easing: Easing.bezier(0.2, 0.8, 0.2, 1) };

/** Drag on the open menu or on the page beside it: left closes, right pulls a little further. */
function useMenuDrag(width: number) {
  const from = useSharedValue(1);
  return {
    start: () => {
      'worklet';
      from.value = menuProgress.value;
    },
    move: (dx: number) => {
      'worklet';
      dragMenu(from.value, dx, width);
    },
    end: (velocityX: number) => {
      'worklet';
      dropMenu(velocityX, width);
    },
  };
}

/**
 * Everything beside the menu, tab bar included. Opening slides it aside to uncover the menu under it;
 * the part left on screen is dimmed, and a tap or a swipe on it closes the menu.
 */
export function MenuPage({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const menu = menuWidth(useWindowDimensions().width);
  const open = useMenuOpen();
  const drag = useMenuDrag(menu);
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-14, 14])
    .onStart(() => drag.start())
    .onUpdate((e) => drag.move(e.translationX))
    .onEnd((e) => drag.end(e.velocityX));
  const slide = useAnimatedStyle(() => ({
    borderRadius: 32 * Math.min(1, menuProgress.value * 3),
    transform: [{ translateX: menuProgress.value * menu }],
  }));
  const round = useAnimatedStyle(() => ({
    borderRadius: 32 * Math.min(1, menuProgress.value * 3),
  }));
  const dim = useAnimatedStyle(() => ({ opacity: Math.min(1, menuProgress.value) }));
  return (
    <Animated.View
      style={[{ flex: 1, backgroundColor: colors.bg, boxShadow: '-6px 0 28px #0a261e26' }, slide]}
    >
      <Animated.View style={[{ flex: 1, overflow: 'hidden' }, round]}>
        <View
          style={{ flex: 1 }}
          importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}
          accessibilityElementsHidden={open}
        >
          {children}
        </View>
        <GestureDetector gesture={pan}>
          <Animated.View
            pointerEvents={open ? 'auto' : 'none'}
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, dim]}
          >
            <Pressable
              style={{ flex: 1 }}
              onPress={() => closeMenu()}
              accessibilityRole="button"
              accessibilityLabel={t('menu.close')}
            />
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * The personal menu (design "drawer" and its panels), under the page: see MenuPage. A panel slides
 * over the main list like a pushed screen, and a swipe right takes it back off.
 */
export function Drawer() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const open = useMenuOpen();
  const menu = menuWidth(width);
  const profiles = useProfiles();
  const { reload } = profiles;
  /** Kept until it has slid off. */
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [confirmOut, setConfirmOut] = useState(false);
  /** 0 = the main list, 1 = the panel fully over it. */
  const push = useSharedValue(0);

  // Each opening starts on the main list, or on Switch profile from Home.
  useEffect(() => {
    if (open) reload();
    const start = open && firstPanel() === 'switch' ? 'switch' : null;
    setPanel(start);
    push.set(start ? 1 : 0);
  }, [open, reload, push]);

  const show = (id: PanelId) => {
    setPanel(id);
    push.set(withTiming(1, PUSH));
  };

  const back = useCallback(() => {
    if (!panel) return closeMenu();
    push.set(
      withTiming(0, PUSH, (finished) => {
        if (finished) scheduleOnRN(setPanel, null);
      }),
    );
  }, [panel, push]);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [open, back]);

  const drag = useMenuDrag(menu);
  const onPanel = useSharedValue(false);
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-14, 14])
    .onStart((e) => {
      onPanel.value = push.value > 0.99 && e.velocityX > 0;
      drag.start();
    })
    .onUpdate((e) => {
      if (onPanel.value) push.value = Math.min(1, Math.max(0, 1 - e.translationX / menu));
      else drag.move(e.translationX);
    })
    .onEnd((e) => {
      if (!onPanel.value) return drag.end(e.velocityX);
      if (push.value - (e.velocityX / menu) * 0.15 > 0.5) push.value = withTiming(1, PUSH);
      else
        push.value = withTiming(0, PUSH, (finished) => {
          if (finished) scheduleOnRN(setPanel, null);
        });
    });

  // The menu drifts in behind the page, more slowly than the page leaves.
  const drift = useAnimatedStyle(() => ({
    transform: [{ translateX: (Math.min(1, menuProgress.value) - 1) * menu * 0.3 }],
  }));
  const under = useAnimatedStyle(() => ({
    opacity: 1 - 0.5 * push.value,
    transform: [{ translateX: -0.3 * menu * push.value }],
  }));
  const over = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - push.value) * menu }],
  }));
  const inside = {
    flexGrow: 1,
    paddingTop: insets.top + 18,
    paddingBottom: insets.bottom + 26,
    paddingHorizontal: 20,
  };

  return (
    <View
      style={[StyleSheet.absoluteFill, { width: menu, overflow: 'hidden' }]}
      pointerEvents={open ? 'auto' : 'none'}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      accessibilityElementsHidden={!open}
    >
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ flex: 1, backgroundColor: colors.bg }, drift]}>
          <Animated.View
            style={[{ flex: 1 }, under]}
            importantForAccessibility={panel ? 'no-hide-descendants' : 'auto'}
            accessibilityElementsHidden={!!panel}
          >
            <ScrollView contentContainerStyle={inside}>
              <MainPanel profiles={profiles} show={show} onSignOut={() => setConfirmOut(true)} />
            </ScrollView>
          </Animated.View>
          {panel ? (
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.bg, boxShadow: '-6px 0 24px #0a261e1f' },
                over,
              ]}
            >
              <ScrollView contentContainerStyle={inside}>
                {panel === 'switch' && <SwitchPanel profiles={profiles} onBack={back} />}
                {panel === 'language' && <LanguagePanel onBack={back} />}
                {panel === 'appearance' && <AppearancePanel onBack={back} />}
                {panel === 'help' && <HelpPanel onBack={back} />}
              </ScrollView>
            </Animated.View>
          ) : null}
        </Animated.View>
      </GestureDetector>
      <SignOutSheet visible={confirmOut} onClose={() => setConfirmOut(false)} />
    </View>
  );
}

/** Open a screen from the menu: it slides over the menu, which is closed once out of sight. */
function leaveTo(open: () => void) {
  open();
  setTimeout(resetMenu, 500);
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
        minHeight: 48,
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
      {value ? (
        <AppText variant="small" numberOfLines={1} style={{ maxWidth: '40%' }}>
          {value}
        </AppText>
      ) : null}
      {tail === undefined ? <Icon name="next" color={colors.muted} size={17} /> : tail}
    </Pressable>
  );
}

function Section({ title }: { title: string }) {
  return (
    <AppText
      variant="small"
      style={{
        marginTop: 16,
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
  const { data: profiles, reload } = useLoad(fetchProfiles);
  const { data: countries } = useLoad(loadCountries);
  const active = profiles?.find((p) => p.id === session.profileId);
  const place = (p?: Profile) =>
    p ? `${countries?.find((c) => c.code === p.country)?.name ?? p.country} · ${p.currency}` : '';
  return { profiles, active, place, reload };
}
type Profiles = ReturnType<typeof useProfiles>;

/* ---------- Panels ---------- */

function MainPanel({
  profiles: { active, place },
  show,
  onSignOut,
}: {
  profiles: Profiles;
  show: (p: PanelId) => void;
  onSignOut: () => void;
}) {
  const open = useMenuOpen();
  const { t, preference } = useI18n();
  const { appearance, colors } = useTheme();
  const { hidden } = useHomePrefs();
  const [focusName, setFocusName] = useState<string | null>(null);
  useEffect(() => {
    if (open) api.get('/collections/focus').then((r) => setFocusName(r.data?.name ?? null), report);
  }, [open]);
  const soon = (title: TKey) =>
    leaveTo(() => router.push({ pathname: '/soon', params: { title } }));
  const lock = () => {
    closeMenu();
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
        <RoundButton icon="close" label={t('menu.close')} onPress={() => closeMenu()} plain />
      </View>
      <ProfileCard
        profile={active}
        subtitle={place(active)}
        tail={<Icon name="next" color={colors.muted} size={18} />}
        onPress={() => show('switch')}
      />
      <View style={{ height: 12 }} />
      <Choice
        icon="focus"
        label={t('collections.focusMode')}
        value={focusName ?? t('collections.focusOff')}
        onPress={() => leaveTo(() => router.push('/collections/focus'))}
      />
      <Section title={t('menu.preferences')} />
      <Choice
        icon="globe"
        label={t('settings.language')}
        value={languageName}
        onPress={() => show('language')}
      />
      <Choice
        icon="theme"
        label={t('settings.appearance')}
        value={appearanceName}
        onPress={() => show('appearance')}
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
      <Section title={t('menu.general')} />
      {active?.isLockEnabled && (
        <Choice icon="lock" label={t('menu.lockProfile')} onPress={lock} tail={null} />
      )}
      <Choice icon="gear" label={t('menu.settings')} onPress={() => soon('menu.settings')} />
      <Choice icon="help" label={t('menu.help')} onPress={() => show('help')} />
      <Choice icon="idea" label={t('menu.suggestions')} onPress={() => soon('menu.suggestions')} />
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
            ...sink(pressed),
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

function SwitchPanel({
  profiles: { profiles, active, place },
  onBack,
}: {
  profiles: Profiles;
  onBack: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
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
      closeMenu();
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
        onPress={() => closeMenu()}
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
            resetMenu();
            clearProfile(); // back to the picker, where a new profile starts
          }}
        />
        <View style={{ height: 10 }} />
        <Button
          kind="link"
          label={t('menu.manageProfiles')}
          onPress={() =>
            leaveTo(() => router.push({ pathname: '/soon', params: { title: 'menu.settings' } }))
          }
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
        gap: 6,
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

/** "Sign out of Cashbook?" (design "signout"). */
function SignOutSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ gap: 14 }}>
        <Heading center title={t('menu.signOutTitle')} lead={t('menu.signOutLead')} />
        <View style={{ height: 10 }} />
        <Button
          kind="danger"
          label={t('menu.signOut')}
          loading={busy}
          onPress={async () => {
            setBusy(true);
            await signOut(); // the guard returns to the welcome screen
            resetMenu();
          }}
        />
        <Button kind="link" label={t('common.cancel')} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}
