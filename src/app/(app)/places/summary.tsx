import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import type { Period } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, SectionLine } from '@/features/home/ui';
import { useCategories } from '@/features/labels';
import { Line } from '@/features/people/ui';
import { usePlace, usePlaceSummary } from '@/features/places';
import { Bars, PlaceTitle } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { FlowTotals } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

const PERIODS: Period[] = ['all', 'month', 'lastMonth'];

/** Financial summary of a place for a period (design plSummary). */
export default function PlaceSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { place } = usePlace(id);
  const [period, setPeriod] = useState<Period>('all');
  const summary = usePlaceSummary(id, period);
  const categories = useCategories();
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
  const spent = summary?.byCategory ?? [];

  return (
    <Desk
      title={t('places.summaryTitle')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t('places.viewHistory')}
          onPress={() => router.push({ pathname: '/places/history', params: { id } })}
        />
      }
    >
      {place ? <PlaceTitle place={place} /> : null}
      <Chips
        items={PERIODS}
        value={period}
        label={(k) => t(`accounts.periods.${k}`)}
        onChange={setPeriod}
      />
      <View style={{ marginTop: 18 }}>
        <FlowTotals
          bare
          spent={summary?.totalExpense ?? 0}
          received={summary?.totalIncome ?? 0}
          currency={profile?.currency ?? ''}
          hidden={hidden}
        />
      </View>
      <Panel style={{ paddingHorizontal: 15, marginTop: 14 }}>
        <Line
          first
          label={t('places.net')}
          value={formatMoney(summary?.netAmount ?? 0, profile?.currency ?? '', lang, {
            hidden,
            signed: true,
          })}
        />
        <Line label={t('places.transactions')} value={String(summary?.transactionCount ?? 0)} />
      </Panel>
      <SectionLine title={t('places.byCategory')} />
      {spent.length ? (
        <Bars
          money={money}
          rows={spent.map((c) => ({
            key: c.categorySlug ?? 'none',
            label: c.categorySlug
              ? (categories.items?.find((x) => x.slug === c.categorySlug)?.name ?? c.categorySlug)
              : t('places.uncategorized'),
            amount: c.amount,
          }))}
        />
      ) : summary ? (
        <AppText tone="muted">{t('places.noSpending')}</AppText>
      ) : null}
    </Desk>
  );
}
