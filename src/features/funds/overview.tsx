import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { FundType } from '@/api';
import { FundArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, Title } from '@/components/ui';
import { sumBalances, useAccounts } from '@/features/accounts';
import { MoneyTabs, onCard } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { FUND_TYPES, matchesFund, useFunds } from './index';
import { accountParts, FundCard, FundHero } from './ui';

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
  const legend = (label: string, value: number) => (
    <View style={{ flex: 1 }}>
      <AppText variant="small" style={{ color: onCard.soft, fontSize: 12 }}>
        {label}
      </AppText>
      <AppText
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: onCard.strong, fontSize: 16, fontWeight: '700', marginTop: 2 }}
      >
        {formatMoney(value, currency, lang)}
      </AppText>
    </View>
  );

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
            <FundHero
              label={t('funds.allocated')}
              count={
                funds.length === 1
                  ? t('funds.countOne')
                  : t('funds.countMany', { count: funds.length })
              }
              amount={allocated}
              currency={currency}
              hidden={hidden}
              breakdown={accountParts(parts, t('funds.byAccount'), currency)}
            >
              <View
                style={{
                  height: 8,
                  borderRadius: 4,
                  overflow: 'hidden',
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  marginTop: 13,
                  marginBottom: 11,
                }}
              >
                <View
                  style={{
                    width: `${total > 0 ? Math.min(100, (100 * allocated) / total) : 0}%`,
                    height: 8,
                    backgroundColor: '#94e6ba',
                  }}
                />
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                {legend(t('accounts.total'), total)}
                {legend(t('funds.unallocated'), total - allocated)}
              </View>
            </FundHero>
            <MoneyTabs value="funds" />
            {funds.length ? (
              <>
                <SectionLine
                  title={t('funds.mine')}
                  link={type ? t(`funds.types.${type}`) : t('accounts.filter')}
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
                    icon="search"
                    title={t('funds.noMatchTitle')}
                    text={t('funds.noMatchText')}
                  />
                )}
              </>
            ) : (
              <View style={{ alignItems: 'center', paddingTop: 11, paddingBottom: 15 }}>
                <FundArt name="empty" size={124} style={{ width: 194, marginBottom: 9 }} />
                <AppText variant="heading" center style={{ fontSize: 20 }}>
                  {t('funds.firstTitle')}
                </AppText>
                <AppText center tone="muted" style={{ marginTop: 6, marginBottom: 16 }}>
                  {t('funds.firstText')}
                </AppText>
                <View style={{ alignSelf: 'stretch' }}>
                  <Button label={t('funds.createFirst')} onPress={create} />
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
      {funds?.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('funds.create')}
          onPress={create}
          style={({ pressed }) => ({
            position: 'absolute',
            right: 20,
            bottom: insets.bottom + 96,
            width: 58,
            height: 58,
            borderRadius: 19,
            backgroundColor: pressed ? colors.greenPressed : colors.green,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 4,
          })}
        >
          <Icon name="coin" color={colors.onGreen} size={25} />
          <View style={{ position: 'absolute', right: 9, top: 9 }}>
            <Icon name="plus" color={colors.onGreen} size={15} />
          </View>
        </Pressable>
      ) : null}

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
        {[undefined, ...FUND_TYPES].map((k) => (
          <ListRow
            key={k ?? 'all'}
            title={k ? t(`funds.types.${k}`) : t('accounts.all')}
            trailing={k === type ? <Icon name="check" color={colors.credit} size={20} /> : <View />}
            onPress={() => {
              setType(k);
              setFiltering(false);
            }}
          />
        ))}
      </BottomSheet>
    </View>
  );
}
