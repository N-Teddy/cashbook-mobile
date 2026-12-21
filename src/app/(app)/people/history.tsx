import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { api, type DebtSummary } from '@/api';
import { Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine, TransactionDays } from '@/features/home/ui';
import { directionOf, usePerson } from '@/features/people';
import { DIRECTION_KEY, Identity, Line, personLook, Stats } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { filterQuery, useLedgerFilter, useTransactions } from '@/features/transactions';
import { FilterPill } from '@/features/transactions/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

/** Every entry with one person, by day, and the running totals (design pHistory). */
export default function PersonHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { person } = usePerson(id);
  const [summary, setSummary] = useState<DebtSummary>();
  const filter = useLedgerFilter(id);
  const query = { personId: id, ...filterQuery(filter) };
  const { items, hasMore, loading, failed, more, reload } = useTransactions(query);

  useFocusEffect(
    useCallback(() => {
      api
        .get('/people/{id}/debt-summary', { params: { id } })
        .then((r) => setSummary(r.data))
        .catch(report);
    }, [id]),
  );

  const money = (v: number) => formatMoney(Math.abs(v), profile?.currency ?? '', lang, { hidden });
  const net = summary?.netBalance ?? person?.netBalance ?? 0;
  const stats = summary
    ? ([
        ['people.lent', summary.totalLent],
        ['people.borrowed', summary.totalBorrowed],
        ['people.repaid', Math.abs(summary.totalRepaid)],
        ['people.writtenOff', Math.abs(summary.totalWrittenOff)],
      ] as const)
    : [];

  return (
    <Desk title={t('people.history')} onBack={() => router.back()}>
      {person ? (
        <View style={{ flexDirection: 'row', marginTop: 8, marginBottom: 12 }}>
          <Identity person={person} />
        </View>
      ) : null}
      <Line
        first
        label={t('people.balance')}
        value={net ? `${t(DIRECTION_KEY[directionOf(net)])} · ${money(net)}` : t('people.settled')}
      />
      {summary ? (
        <Stats items={stats.map(([key, v]) => ({ label: t(key), value: money(v) }))} />
      ) : null}
      <View style={{ height: 8 }} />
      <FilterPill list={id} />
      <SectionLine title={t('people.allEntries')} />
      {!items && !failed ? (
        <ActivityIndicator color={colors.green} style={{ marginTop: 30 }} />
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
          query={query}
          look={personLook(t)}
          trail
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && Object.keys(filterQuery(filter)).length ? (
        <EmptyState
          art="lens"
          title={t('labels.filter.noMatchTitle')}
          text={t('labels.filter.noMatchText')}
        />
      ) : items ? (
        <EmptyState
          art="gift"
          title={t('people.noEntriesTitle')}
          text={t('people.noEntriesText')}
        />
      ) : null}
      {hasMore ? (
        <Button kind="secondary" label={t('accounts.loadMore')} loading={loading} onPress={more} />
      ) : null}
    </Desk>
  );
}
