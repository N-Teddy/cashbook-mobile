import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { FundType } from '@/api';
import { BottomSheet, Button, EmptyState, Title } from '@/components/ui';
import { sumBalances, useAccounts } from '@/features/accounts';
import { HeroBar, HeroTile } from '@/features/accounts/hero';
import { ChoiceBox, Fab, MoneyTabs } from '@/features/accounts/ui';
import { HelpDot } from '@/features/help/dot';
import { guideSpot, useFirstVisit } from '@/features/help/guide';
import { useHomePrefs } from '@/features/home';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { FUND_TYPES, matchesFund, useFunds } from './index';
import { FundCard, FundHero, useAccountParts } from './ui';

/** The funds half of My money (design "funds", fTools, fFilter, fFirst). */
export function FundsHome() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden } = useHomePrefs();
  const { accounts, reload: reloadAccounts } = useAccounts();
  const { funds, failed, reload } = useFunds();
  const [refreshing, setRefreshing] = useState(false);
  const [tools, setTools] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [type, setType] = useState<FundType>();

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([reload(), reloadAccounts()]);
    setRefreshing(false);
  };
  const currency = profile?.currency ?? accounts?.[0]?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const total = sumBalances(accounts ?? []);
  const parts = (accounts ?? [])
    .map((account) => ({ account, amount: Number(account.allocatedBalance ?? 0) }))
    .filter((p) => p.amount > 0);
  const allocated = parts.reduce((s, p) => s + p.amount, 0);
  const shown = funds?.filter((f) => matchesFund(f, '', type)) ?? [];
  const create = () => router.push('/funds/form');
  const fromTools = (go: () => void) => {
    setTools(false);
    go();
  };
  const accountParts = useAccountParts();
  useFirstVisit('funds', !!funds);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Title
            text={t('accounts.title')}
            numberOfLines={1}
            style={{ fontSize: 28, lineHeight: 37 }}
          />
        </View>
        <RoundButton
          icon="search"
          label={t('funds.search')}
          onPress={() => router.push('/funds/search')}
        />
        <RoundButton icon="more" label={t('funds.tools')} onPress={() => setTools(true)} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 170 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!funds && !failed && <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />}
        {!funds && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
          />
        )}
        {funds && (
          <>
            <View {...guideSpot('funds')}>
              <FundHero
                art="funds"
                label={t('funds.allocated')}
                count={
                  funds.length === 1
                    ? t('funds.countOne')
                    : t('funds.countMany', { count: funds.length })
                }
                amount={allocated}
                currency={currency}
                hidden={hidden}
                more={accountParts(parts, t('funds.byAccount'), currency)}
              >
                <HeroBar
                  parts={allocated > 0 ? [{ id: 'all', color: '#94e6ba', amount: allocated }] : []}
                  rest={total > allocated ? total - allocated : allocated ? 0 : 1}
                />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <HeroTile label={t('accounts.total')} text={money(total)} currency={currency} />
                  <HeroTile
                    label={t('funds.unallocated')}
                    text={money(total - allocated)}
                    currency={currency}
                    mark={<HelpDot topic="unallocated" color="#f1f6e9" size={14} />}
                  />
                </View>
              </FundHero>
            </View>
            <MoneyTabs value="funds" />
            {funds.length ? (
              <>
                <SectionLine
                  title={t('funds.mine')}
                  link={type ? t(`funds.types.${type}`) : t('accounts.filter')}
                  linkIcon="sliders"
                  onLink={() => setFiltering(true)}
                />
                {shown.map((f) => (
                  <FundCard
                    key={f.id}
                    fund={f}
                    currency={currency}
                    hidden={hidden}
                    onPress={() => router.push({ pathname: '/funds/[id]', params: { id: f.id } })}
                  />
                ))}
                {!shown.length && (
                  <EmptyState
                    art="lens"
                    title={t('funds.noMatchTitle')}
                    text={t('funds.noMatchText')}
                  />
                )}
              </>
            ) : (
              <EmptyState
                art="envelopes"
                title={t('funds.firstTitle')}
                text={t('funds.firstText')}
                action={<Button label={t('funds.createFirst')} onPress={create} />}
              />
            )}
          </>
        )}
      </ScrollView>
      {funds?.length ? <Fab icon="coin" plus label={t('funds.create')} onPress={create} /> : null}

      <BottomSheet visible={tools} onClose={() => setTools(false)} title={t('funds.tools')}>
        <PersonOption
          first
          icon="plus"
          tint="mint"
          label={t('funds.create')}
          desc={t('funds.createDesc')}
          onPress={() => fromTools(create)}
        />
        <PersonOption
          icon="archive"
          tint="gold"
          label={t('funds.archived')}
          desc={t('funds.archivedDesc')}
          onPress={() => fromTools(() => router.push('/funds/archived'))}
        />
      </BottomSheet>

      <BottomSheet
        visible={filtering}
        onClose={() => setFiltering(false)}
        title={t('funds.filterTitle')}
      >
        <ChoiceBox
          items={['all', ...FUND_TYPES] as const}
          value={type ?? 'all'}
          label={(k) => (k === 'all' ? t('accounts.all') : t(`funds.types.${k}`))}
          onChange={(k) => {
            setType(k === 'all' ? undefined : k);
            setFiltering(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}
