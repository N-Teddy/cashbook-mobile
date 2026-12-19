import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { api, type DebtSummary, type PageMeta, type Transaction } from '@/api';
import { Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { directionOf, usePerson } from '@/features/people';
import { DIRECTION_KEY, Identity, Line, PersonEntries, Stats } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

const PAGE = 20;

/** Every entry with one person and the running totals (design pHistory). */
export default function PersonHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { person } = usePerson(id);
  const [summary, setSummary] = useState<DebtSummary>();
  const [items, setItems] = useState<Transaction[]>();
  const [page, setPage] = useState({ current: 1, total: 1 });
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (n: number) => {
      setLoading(true);
      try {
        const r = await api.get('/people/{id}/transactions', {
          params: { id },
          query: { page: n, limit: PAGE },
        });
        const meta = r.meta as PageMeta | undefined;
        setItems((cur) => (n === 1 ? r.data : [...(cur ?? []), ...r.data]));
        setPage({ current: n, total: meta?.totalPages ?? 1 });
      } catch (e) {
        report(e);
      } finally {
        setLoading(false);
      }
    },
    [id],
  );
  useFocusEffect(
    useCallback(() => {
      load(1);
      api
        .get('/people/{id}/debt-summary', { params: { id } })
        .then((r) => setSummary(r.data))
        .catch(report);
    }, [id, load]),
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
      <SectionLine title={t('people.allEntries')} />
      {!items && <ActivityIndicator color={colors.green} style={{ marginTop: 30 }} />}
      {items?.length ? (
        <PersonEntries
          items={items}
          hidden={hidden}
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items ? (
        <EmptyState
          icon="list"
          title={t('people.noEntriesTitle')}
          text={t('people.noEntriesText')}
        />
      ) : null}
      {items && page.current < page.total ? (
        <View style={{ marginTop: 12 }}>
          <Button
            kind="secondary"
            label={t('accounts.loadMore')}
            loading={loading}
            onPress={() => load(page.current + 1)}
          />
        </View>
      ) : null}
    </Desk>
  );
}
