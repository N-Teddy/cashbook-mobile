import { router, useFocusEffect, useNavigation } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { api, type Profile } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Button, EmptyState, fade, ListOutline, sink, Title } from '@/components/ui';
import { useFocusCollection } from '@/features/collections';
import { FocusHome } from '@/features/collections/ui';
import { guideSpot, useFirstVisit } from '@/features/help/guide';
import { MODULES, openModule, setHomePrefs, useHomePrefs } from '@/features/home';
import { openMenu, openSwitch } from '@/features/home/menu';
import {
  AccountCard,
  BalanceCard,
  NewCard,
  RoundButton,
  SectionLine,
  Shortcut,
  TransactionDays,
} from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { report, useRetryOnline } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/theme';

/** The dashboard returns at most this many recent transactions. */
const RECENT = 5;

/** Home (design "daily" / "home"): balance, accounts, quick access, recent transactions. */
export default function Home() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden, shortcuts } = useHomePrefs();
  // Opens on the saved copy while the fresh one is on its way.
  const [data, setData] = useState(() => api.peek('/dashboard'));
  const { focus } = useFocusCollection();
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  // Switch tab the way the tab bar does (see openModule).
  const navigation = useNavigation();
  const jump = (tab: 'accounts' | 'ledger') => navigation.navigate(tab as never);

  const load = useCallback(async () => {
    try {
      setData((await api.get('/dashboard')).data);
      setFailed(false);
    } catch (e) {
      report(e);
      setFailed(true);
    }
  }, []);

  // Fresh numbers every time Home comes back into view (after adding an entry elsewhere).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useRetryOnline(load);

  const page = useRef<ScrollView>(null);
  useFirstVisit('tour', !!data, () => page.current?.scrollTo({ y: 0, animated: false }));

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScrollView
        ref={page}
        overScrollMode="always"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 110,
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        <Greeting profile={profile} focus={focus?.name} />
        {!data && !failed && <ListOutline onRetry={load} />}
        {!data && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={load} />}
          />
        )}
        {data && (
          <>
            <View {...guideSpot('balance')}>
              <BalanceCard
                data={data}
                hidden={hidden}
                currency={profile?.currency ?? data.accounts[0]?.currency ?? ''}
                onToggle={() => setHomePrefs({ hideBalances: !hidden })}
              />
            </View>
            {focus ? (
              <FocusHome c={focus} currency={profile?.currency ?? ''} hidden={hidden} />
            ) : null}
            {/* One way to add from here: the dashed card that ends the rail. */}
            <SectionLine title={t('home.myAccounts')} />
            <View {...guideSpot('accounts')} style={{ marginHorizontal: -20 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
              >
                {data.accounts.map((a) => (
                  <AccountCard
                    key={a.id}
                    account={a}
                    hidden={hidden}
                    onPress={() =>
                      router.push({ pathname: '/accounts/[id]', params: { id: a.id } })
                    }
                  />
                ))}
                <NewCard
                  label={t('home.addAccount')}
                  onPress={() => router.push('/accounts/new')}
                />
              </ScrollView>
            </View>
            <SectionLine title={t('home.quickAccess')} />
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                rowGap: 11,
                paddingTop: 4,
              }}
            >
              {shortcuts.map((id) => (
                <Shortcut
                  key={id}
                  size={58}
                  icon={MODULES[id].icon}
                  tint={MODULES[id].tint}
                  label={t(`modules.${id}`)}
                  onPress={() => openModule(id, jump)}
                />
              ))}
              <Shortcut
                bare
                size={58}
                icon="grid"
                tint="stone"
                label={t('modules.tools')}
                onPress={() => openModule('tools')}
              />
            </View>
            <SectionLine
              title={t('home.recent')}
              link={data.recentTransactions.length ? t('home.seeAll') : undefined}
              onLink={() => jump('ledger')}
            />
            {data.recentTransactions.length ? (
              <TransactionDays
                items={data.recentTransactions}
                hidden={hidden}
                more={data.recentTransactions.length >= RECENT}
                onPress={(tx) =>
                  router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })
                }
              />
            ) : (
              <EmptyState
                icon="list"
                title={t('home.noTransactions')}
                text={t('home.noTransactionsText')}
              />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

/** Menu, welcome with the open profile and the date, and Focus Mode (design .greeting). */
function Greeting({ profile, focus }: { profile?: Profile; focus?: string }) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { dial } = colors;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 17 }}>
      <View {...guideSpot('menu')}>
        <RoundButton icon="menu" label={t('home.openMenu')} onPress={() => openMenu()} />
      </View>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <Title
          text={t('home.welcome')}
          style={{ fontSize: 21, lineHeight: 26, letterSpacing: -0.85 }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 }}>
          {profile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.switchProfile', { name: profile.name })}
              hitSlop={12}
              onPress={openSwitch}
              style={({ pressed }) => ({
                flexShrink: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                ...fade(pressed),
              })}
            >
              <Avatar profile={profile} size={18} />
              <AppText
                variant="small"
                numberOfLines={1}
                style={{ flexShrink: 1, fontWeight: '700' }}
              >
                {profile.name}
              </AppText>
            </Pressable>
          ) : null}
          <AppText variant="small">
            {profile ? '· ' : ''}
            {formatDate(new Date(), lang, 'day')}
          </AppText>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('collections.focusMode')}: ${focus ?? t('collections.focusOff')}`}
        hitSlop={6}
        onPress={() => router.push('/collections/focus')}
        style={({ pressed }) => ({
          width: 43,
          height: 43,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focus ? dial.on : 'transparent',
          boxShadow: focus ? '0 0 0 4px #ffca6240, 0 3px 0 #c37227' : undefined,
          ...sink(pressed, 0.93),
        })}
      >
        {focus ? null : (
          // Drawn: Android's own dashed border has much coarser dashes.
          <Svg width={43} height={43} style={StyleSheet.absoluteFill}>
            <Circle
              cx={21.5}
              cy={21.5}
              r={20.8}
              fill="none"
              stroke={dial.line}
              strokeWidth={1.4}
              strokeDasharray="4.2 2.8"
            />
          </Svg>
        )}
        <Icon name="focus" color={focus ? dial.onFg : dial.fg} size={21} />
      </Pressable>
    </View>
  );
}
