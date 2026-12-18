import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Dashboard } from '@/api';
import { AppText, Button, EmptyState } from '@/components/ui';
import { MODULES, openModule, setHomePrefs, useHomePrefs } from '@/features/home';
import { Drawer } from '@/features/home/drawer';
import {
  AccountCard,
  BalanceCard,
  NewCard,
  Panel,
  RoundButton,
  SectionLine,
  Shortcut,
  TransactionDays,
} from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/theme';

/** Home (design "daily" / "home"): balance, accounts, quick access, recent transactions. */
export default function Home() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden, shortcuts } = useHomePrefs();
  const [data, setData] = useState<Dashboard>();
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [menu, setMenu] = useState(false);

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

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const soonEntry = () => router.push({ pathname: '/soon', params: { title: 'nav.ledger' } });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 13,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 12,
        }}
      >
        <RoundButton icon="menu" label={t('home.openMenu')} onPress={() => setMenu(true)} />
        <View style={{ flex: 1 }}>
          <AppText variant="heading" numberOfLines={1} style={{ fontSize: 21 }}>
            {profile?.name ?? ' '}
          </AppText>
          <AppText variant="small" style={{ marginTop: 2 }}>
            {formatDate(new Date(), lang, 'full')}
          </AppText>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!data && !failed && <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />}
        {!data && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={load} />}
          />
        )}
        {data && (
          <>
            <BalanceCard
              data={data}
              hidden={hidden}
              currency={profile?.currency ?? data.accounts[0]?.currency ?? ''}
              onToggle={() => setHomePrefs({ hideBalances: !hidden })}
            />
            <SectionLine
              title={t('home.myAccounts')}
              link={t('home.add')}
              onLink={() => openModule('accounts')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -20 }}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
            >
              {data.accounts.map((a) => (
                <AccountCard
                  key={a.id}
                  account={a}
                  hidden={hidden}
                  onPress={() => openModule('accounts')}
                />
              ))}
              <NewCard label={t('home.addAccount')} onPress={() => openModule('accounts')} />
            </ScrollView>
            <SectionLine title={t('home.quickAccess')} />
            <Panel
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                rowGap: 17,
                paddingVertical: 17,
                paddingHorizontal: 7,
              }}
            >
              {shortcuts.map((id) => (
                <Shortcut
                  key={id}
                  icon={MODULES[id].icon}
                  tint={MODULES[id].tint}
                  label={t(`modules.${id}`)}
                  onPress={() => openModule(id)}
                />
              ))}
              <Shortcut
                icon="grid"
                tint="stone"
                label={t('modules.tools')}
                onPress={() => openModule('tools')}
              />
            </Panel>
            <SectionLine
              title={t('home.recent')}
              link={data.recentTransactions.length ? t('home.seeAll') : undefined}
              onLink={() => router.navigate('/ledger')}
            />
            {data.recentTransactions.length ? (
              <TransactionDays
                items={data.recentTransactions}
                hidden={hidden}
                onPress={soonEntry}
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
      <Drawer visible={menu} onClose={() => setMenu(false)} />
    </View>
  );
}
