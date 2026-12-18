import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AccountType } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow } from '@/components/ui';
import { sumBalances, useAccounts } from '@/features/accounts';
import {
  AccountCard,
  AllocationBar,
  Fab,
  MoneyCard,
  onCard,
  SheetOption,
} from '@/features/accounts/ui';
import { setHomePrefs, useHomePrefs } from '@/features/home';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

/** My money (design "accounts"): total, Accounts / Funds / Shared funds, account cards. */
export default function MyMoney() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden } = useHomePrefs();
  const { accounts, failed, reload } = useAccounts();
  const [refreshing, setRefreshing] = useState(false);
  const [tools, setTools] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [type, setType] = useState<AccountType>();

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };
  const shown = accounts?.filter((a) => !type || a.type === type) ?? [];
  const types = [...new Set(accounts?.map((a) => a.type))];
  const currency = profile?.currency ?? accounts?.[0]?.currency ?? '';
  const allocated = accounts?.reduce((sum, a) => sum + (a.allocatedBalance ?? 0), 0) ?? 0;
  const fromTools = (go: () => void) => {
    setTools(false);
    go();
  };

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
        <AppText variant="title" accessibilityRole="header" style={{ fontSize: 26, flex: 1 }}>
          {t('accounts.title')}
        </AppText>
        <RoundButton
          icon="search"
          label={t('common.search')}
          onPress={() => router.push('/accounts/search')}
        />
        <RoundButton icon="more" label={t('accounts.tools')} onPress={() => setTools(true)} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 170 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!accounts && !failed && (
          <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />
        )}
        {!accounts && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
          />
        )}
        {accounts && (
          <>
            <MoneyCard>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <AppText variant="label" style={{ color: onCard.soft, flex: 1 }}>
                  {t('accounts.total')}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(hidden ? 'accounts.showBalances' : 'accounts.hideBalances')}
                  onPress={() => setHomePrefs({ hideBalances: !hidden })}
                  hitSlop={10}
                >
                  <Icon name={hidden ? 'hide' : 'eye'} color={onCard.soft} size={20} />
                </Pressable>
              </View>
              <AppText
                variant="display"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.4}
                style={{ color: onCard.strong, fontSize: 34, lineHeight: 44, marginTop: 6 }}
              >
                {formatMoney(sumBalances(accounts), currency, lang, { hidden })}
              </AppText>
              <AppText variant="small" style={{ color: onCard.soft, marginTop: 2 }}>
                {accounts.length === 1
                  ? t('accounts.countOne')
                  : t('accounts.countMany', { count: accounts.length })}
              </AppText>
              {allocated > 0 && !hidden ? (
                <AllocationBar
                  total={sumBalances(accounts)}
                  allocated={allocated}
                  label={(v) => formatMoney(v, currency, lang)}
                />
              ) : null}
            </MoneyCard>
            <Segments />
            {accounts.length ? (
              <>
                <SectionLine
                  title={t('accounts.mine')}
                  link={accounts.length > 1 ? t('accounts.filter') : undefined}
                  onLink={() => setFiltering(true)}
                />
                {shown.map((a) => (
                  <AccountCard
                    key={a.id}
                    account={a}
                    hidden={hidden}
                    onPress={() =>
                      router.push({ pathname: '/accounts/[id]', params: { id: a.id } })
                    }
                  />
                ))}
                {!shown.length && <EmptyState icon="filter" title={t('accounts.noneOfType')} />}
              </>
            ) : (
              <EmptyState
                icon="wallet"
                title={t('accounts.emptyTitle')}
                text={t('accounts.emptyText')}
                action={
                  <View style={{ gap: 6, alignItems: 'center' }}>
                    <Button
                      label={t('accounts.add')}
                      icon="plus"
                      onPress={() => router.push('/accounts/new')}
                    />
                    <Button
                      kind="link"
                      label={t('accounts.viewArchived')}
                      onPress={() => router.push('/accounts/archived')}
                    />
                  </View>
                }
              />
            )}
          </>
        )}
      </ScrollView>
      {accounts?.length ? (
        <Fab label={t('accounts.add')} onPress={() => router.push('/accounts/new')} />
      ) : null}

      <BottomSheet visible={tools} onClose={() => setTools(false)} title={t('accounts.tools')}>
        <SheetOption
          icon="plus"
          label={t('accounts.add')}
          onPress={() => fromTools(() => router.push('/accounts/new'))}
        />
        <SheetOption
          icon="swap"
          label={t('accounts.transfer')}
          onPress={() => fromTools(() => router.push('/accounts/transfer'))}
        />
        <SheetOption
          icon="archive"
          label={t('accounts.archived')}
          onPress={() => fromTools(() => router.push('/accounts/archived'))}
        />
      </BottomSheet>

      <BottomSheet
        visible={filtering}
        onClose={() => setFiltering(false)}
        title={t('accounts.filterTitle')}
      >
        {[undefined, ...types].map((k) => (
          <ListRow
            key={k ?? 'all'}
            title={k ? t(`accountTypes.${k}`) : t('accounts.all')}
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

/** Accounts / Funds / Shared funds (design moneyTabs). Funds open their modules once built. */
function Segments() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const tabs = [
    { key: 'accounts', label: t('accounts.tabs.accounts') },
    { key: 'funds', label: t('accounts.tabs.funds') },
    { key: 'shared', label: t('accounts.tabs.shared') },
  ] as const;
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        marginTop: 16,
        padding: 4,
        borderRadius: 16,
        backgroundColor: colors.paper,
        borderWidth: 1,
        borderColor: colors.line,
      }}
    >
      {tabs.map((tab) => {
        const on = tab.key === 'accounts';
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={
              on
                ? undefined
                : () => router.push({ pathname: '/soon', params: { title: `modules.${tab.key}` } })
            }
            style={{
              flex: 1,
              height: 38,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.green : 'transparent',
            }}
          >
            <AppText
              variant="label"
              numberOfLines={1}
              style={{ fontSize: 13, color: on ? colors.onGreen : colors.muted }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
