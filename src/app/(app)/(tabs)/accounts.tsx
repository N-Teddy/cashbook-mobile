import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AccountType } from '@/api';
import { BottomSheet, Button, EmptyState, Title } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { BalanceHero } from '@/features/accounts/hero';
import { AccountCard, ChoiceBox, Fab, MoneyTabs } from '@/features/accounts/ui';
import { balanceOf, fundParts, useFunds } from '@/features/funds';
import { FundsHome } from '@/features/funds/overview';
import { useMoneyTab } from '@/features/funds/tab';
import { useHomePrefs } from '@/features/home';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { ACCOUNT_KINDS, useActiveProfile } from '@/features/profiles';
import { SharedHome } from '@/features/shared/overview';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** My money: the accounts half or the funds half (design moneyTabs). */
export default function MyMoney() {
  const tab = useMoneyTab();
  return tab === 'funds' ? <FundsHome /> : tab === 'shared' ? <SharedHome /> : <AccountsHome />;
}

/** Design "accounts": total, Accounts / Funds / Shared funds, account cards. */
function AccountsHome() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden } = useHomePrefs();
  const { accounts, failed, reload } = useAccounts();
  const { funds, reload: reloadFunds } = useFunds();
  const [refreshing, setRefreshing] = useState(false);
  const [tools, setTools] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [type, setType] = useState<AccountType>();

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([reload(), reloadFunds()]);
    setRefreshing(false);
  };
  const shown = accounts?.filter((a) => !type || a.type === type) ?? [];
  const currency = profile?.currency ?? accounts?.[0]?.currency ?? '';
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
        <View style={{ flex: 1 }}>
          <Title
            text={t('accounts.title')}
            numberOfLines={1}
            style={{ fontSize: 28, lineHeight: 37 }}
          />
        </View>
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
            {accounts.length ? (
              <BalanceHero
                accounts={accounts}
                currency={currency}
                parts={fundParts(funds ?? [], balanceOf)}
                hidden={hidden}
              />
            ) : null}
            <MoneyTabs value="accounts" />
            {accounts.length ? (
              <>
                <SectionLine
                  title={t('accounts.mine')}
                  link={type ? t(`accountTypes.${type}`) : t('accounts.filter')}
                  linkIcon="sliders"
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
                {!shown.length && (
                  <EmptyState
                    art="lens"
                    title={t('accounts.noMatch')}
                    text={t('accounts.noneOfType')}
                    action={
                      <Button
                        kind="link"
                        label={t('accounts.clearFilter')}
                        onPress={() => setType(undefined)}
                      />
                    }
                  />
                )}
              </>
            ) : (
              <EmptyState
                art="jar"
                title={t('accounts.emptyTitle')}
                text={t('accounts.emptyText')}
                action={
                  <View style={{ gap: 6 }}>
                    <Button
                      label={t('accounts.add')}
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
        <Fab
          icon="wallet"
          plus
          label={t('accounts.add')}
          onPress={() => router.push('/accounts/new')}
        />
      ) : null}

      <BottomSheet visible={tools} onClose={() => setTools(false)} title={t('accounts.tools')}>
        <PersonOption
          first
          icon="wallet"
          tint="mint"
          label={t('accounts.add')}
          desc={t('accounts.addDesc')}
          onPress={() => fromTools(() => router.push('/accounts/new'))}
        />
        <PersonOption
          icon="swap"
          tint="sky"
          label={t('accounts.transfer')}
          desc={t('accounts.transferDesc')}
          onPress={() => fromTools(() => router.push('/accounts/transfer'))}
        />
        <PersonOption
          icon="archive"
          tint="gold"
          label={t('accounts.archived')}
          desc={t('accounts.archivedDesc')}
          onPress={() => fromTools(() => router.push('/accounts/archived'))}
        />
        <Button kind="link" label={t('common.cancel')} onPress={() => setTools(false)} />
      </BottomSheet>

      <BottomSheet
        visible={filtering}
        onClose={() => setFiltering(false)}
        title={t('accounts.filterTitle')}
      >
        <ChoiceBox
          items={['all', ...ACCOUNT_KINDS.map((k) => k.type)] as const}
          value={type ?? 'all'}
          label={(k) => (k === 'all' ? t('accounts.all') : t(`accountTypes.${k}`))}
          onChange={(k) => {
            setType(k === 'all' ? undefined : k);
            setFiltering(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}
