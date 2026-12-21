import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, Title } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { RoundButton } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import {
  filterQuery,
  monthOf,
  monthRange,
  useLedgerFilter,
  useTotals,
  useTransactions,
} from '@/features/transactions';
import { MonthStepper } from '@/features/transactions/months';
import { EntryList, FilterPill, FlowTotals } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Every entry of the profile, one month at a time, with what came in and went out (design ledger). */
export default function Ledger() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const [month, setMonth] = useState(monthOf);
  const query = { ...filterQuery(useLedgerFilter()), ...monthRange(month) };
  const list = useTransactions(query);
  const { totals, reload } = useTotals(query);
  // An empty month is not an empty ledger.
  const ever = useTotals({});
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([list.reload(), reload(), ever.reload()]);
    setRefreshing(false);
  };
  const started = ever.totals?.count !== 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 14,
        }}
      >
        <View style={{ flex: 1 }}>
          <Title text={t('tx.ledger')} style={{ fontSize: 29, letterSpacing: -1.3 }} />
        </View>
        {started ? (
          <RoundButton
            icon="search"
            label={t('tx.search')}
            onPress={() => router.push('/transactions/search')}
          />
        ) : null}
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 130 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!started ? (
          <EmptyState
            art="ledger"
            title={t('tx.emptyTitle')}
            text={t('tx.emptyText')}
            action={
              <Button
                icon="plus"
                label={t('tx.recordFirst')}
                onPress={() => router.push('/transactions/record')}
              />
            }
          />
        ) : (
          <>
            <MonthStepper value={month} onChange={setMonth} />
            <FlowTotals
              ledger
              spent={totals?.expense ?? 0}
              received={totals?.income ?? 0}
              currency={profile?.currency ?? ''}
              hidden={hidden}
            />
            <FilterPill />
            {!list.items && !list.failed ? (
              <ActivityIndicator color={colors.green} style={{ marginTop: 40 }} />
            ) : null}
            <EntryList
              list={list}
              query={query}
              none={{ title: t('labels.filter.noMatchTitle'), text: t('tx.emptyPeriod') }}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}
