import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppText, BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccounts } from '@/features/accounts';
import { Chips, ChoiceBox } from '@/features/accounts/ui';
import { balanceOf, useFund } from '@/features/funds';
import { FundLine, fundLook } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, TransactionDays } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { filterQuery, useLedgerFilter, useTransactions } from '@/features/transactions';
import { FilterPill } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

// What the ledger can tell apart: money in (a contribution), an expense, money moved out.
const TYPES = ['all', 'contribution', 'expense', 'transfer'] as const;
type Filter = (typeof TYPES)[number];
const ALL = 'all';

/** Fund statement (design fHistory / fFilters): every entry of one fund, newest first. */
export default function FundStatement() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund } = useFund(id);
  const { accounts } = useAccounts(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [period, setPeriod] = useState<Period>('all');
  const [accountId, setAccountId] = useState(ALL);
  const [picking, setPicking] = useState(false);
  const labels = filterQuery(useLedgerFilter(`fund-${id}`));
  const search = {
    fundId: id,
    ...(query.trim() ? { search: query.trim() } : {}),
    ...(filter === 'all' ? {} : { type: filter }),
    ...(accountId === ALL ? {} : { accountId }),
    ...periodRange(period),
    ...labels,
  };
  const { items, loading, hasMore, failed, more, reload } = useTransactions(search);
  const filtered =
    !!query.trim() ||
    filter !== 'all' ||
    period !== 'all' ||
    accountId !== ALL ||
    Object.keys(labels).length > 0;

  return (
    <Desk
      title={t('funds.statementTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="sliders"
          label={t('funds.filterStatement')}
          onPress={() => setPicking(true)}
        />
      }
    >
      {fund && (
        <FundLine
          fund={fund}
          amount={formatMoney(balanceOf(fund), profile?.currency ?? '', lang, { hidden })}
          currency={profile?.currency}
        />
      )}
      <View style={{ marginTop: 16 }}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('funds.searchActivity')}
        />
      </View>
      <FilterPill list={`fund-${id}`} />
      <SectionLine title={t(`funds.entryTypes.${filter}`)} />
      {!items && !failed ? (
        <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />
      ) : null}
      {!items && failed ? (
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      ) : null}
      {items?.length ? (
        <TransactionDays
          items={items}
          hidden={hidden}
          more={hasMore}
          query={search}
          look={fundLook(t)}
          trail
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && filtered ? (
        <EmptyState
          art="lens"
          title={t('funds.noMatchingTitle')}
          text={t('funds.noMatchingText')}
        />
      ) : items ? (
        <EmptyState
          art="sprout"
          title={t('funds.noEntriesTitle')}
          text={t('funds.noEntriesText')}
        />
      ) : null}
      {hasMore ? (
        <Button kind="secondary" label={t('accounts.loadMore')} loading={loading} onPress={more} />
      ) : null}

      <BottomSheet
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('funds.filterStatement')}
      >
        <AppText variant="bodyStrong" style={{ fontSize: 14, marginBottom: 10 }}>
          {t('accounts.account')}
        </AppText>
        <Chips
          items={[ALL, ...(accounts ?? []).map((a) => a.id)]}
          value={accountId}
          label={(k) =>
            k === ALL ? t('accounts.all') : (accounts?.find((a) => a.id === k)?.name ?? '')
          }
          onChange={setAccountId}
        />
        <AppText variant="bodyStrong" style={{ fontSize: 14, marginTop: 20, marginBottom: 10 }}>
          {t('accounts.periodTitle')}
        </AppText>
        <ChoiceBox
          items={PERIODS}
          value={period}
          label={(k) => t(`accounts.periods.${k}`)}
          onChange={setPeriod}
        />
        <AppText variant="bodyStrong" style={{ fontSize: 14, marginTop: 20, marginBottom: 10 }}>
          {t('funds.entryType')}
        </AppText>
        <ChoiceBox
          items={TYPES}
          value={filter}
          label={(k) => t(`funds.entryTypes.${k}`)}
          onChange={setFilter}
        />
        <View style={{ marginTop: 24 }}>
          <Button label={t('funds.showEntries')} onPress={() => setPicking(false)} />
        </View>
      </BottomSheet>
    </Desk>
  );
}
