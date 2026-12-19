import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppText, BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccounts } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { balanceOf, useFund } from '@/features/funds';
import { FundLine, FundRows } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { useTransactions } from '@/features/transactions';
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
  const { items, loading, hasMore, more } = useTransactions({
    fundId: id,
    ...(query.trim() ? { search: query.trim() } : {}),
    ...(filter === 'all' ? {} : { type: filter }),
    ...(accountId === ALL ? {} : { accountId }),
    ...periodRange(period),
  });
  const filtered = !!query.trim() || filter !== 'all' || period !== 'all' || accountId !== ALL;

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
        />
      )}
      <View style={{ marginTop: 14 }}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('funds.searchActivity')}
        />
      </View>
      <SectionLine title={t(`funds.entryTypes.${filter}`)} />
      {items?.length ? (
        <FundRows items={items} hidden={hidden} trail />
      ) : items && !loading ? (
        filtered ? (
          <EmptyState
            icon="ledger"
            title={t('funds.noMatchingTitle')}
            text={t('funds.noMatchingText')}
          />
        ) : (
          <EmptyState
            icon="ledger"
            title={t('funds.noEntriesTitle')}
            text={t('funds.noEntriesText')}
          />
        )
      ) : null}
      {loading && <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />}
      {hasMore && !loading && (
        <View style={{ marginTop: 12 }}>
          <Button kind="secondary" label={t('accounts.loadMore')} onPress={more} />
        </View>
      )}

      <BottomSheet
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('funds.filterStatement')}
      >
        <AppText variant="label" style={{ marginBottom: 10 }}>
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
        <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
          {t('accounts.periodTitle')}
        </AppText>
        <Chips
          items={PERIODS}
          value={period}
          label={(k) => t(`accounts.periods.${k}`)}
          onChange={setPeriod}
        />
        <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
          {t('funds.entryType')}
        </AppText>
        <Chips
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
