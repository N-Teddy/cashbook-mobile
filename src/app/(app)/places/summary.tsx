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
import { Line, Stats } from '@/features/people/ui';
import { usePlace, usePlaceSummary } from '@/features/places';
import { PlaceTitle } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

const PERIODS: Period[] = ['all', 'month', 'lastMonth'];

/** Financial summary of a place for a period (design plSummary). */
export default function PlaceSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { place } = usePlace(id);
  const [period, setPeriod] = useState<Period>('all');
  const summary = usePlaceSummary(id, period);
  const categories = useCategories();
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
  const spent = summary?.byCategory ?? [];
  const top = Math.max(1, ...spent.map((c) => c.amount));

  return (
    <Desk
      title={t('places.summaryTitle')}
      onBack={() => router.back()}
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
        spread
      />
      <Stats
        items={[
          { label: t('places.spent'), value: money(summary?.totalExpense ?? 0) },
          { label: t('places.received'), value: money(summary?.totalIncome ?? 0) },
        ]}
      />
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
        <Panel style={{ paddingHorizontal: 15, paddingVertical: 6 }}>
          {spent.map((c) => (
            <View key={c.categorySlug ?? 'none'} style={{ paddingVertical: 9 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 14 }}>
                  {c.categorySlug
                    ? (categories.items?.find((x) => x.slug === c.categorySlug)?.name ??
                      c.categorySlug)
                    : t('places.uncategorized')}
                </AppText>
                <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
                  {money(c.amount)}
                </AppText>
              </View>
              <View
                style={{
                  height: 7,
                  marginTop: 7,
                  borderRadius: 4,
                  backgroundColor: colors.line,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: `${(100 * c.amount) / top}%`,
                    height: '100%',
                    borderRadius: 4,
                    backgroundColor: colors.green,
                  }}
                />
              </View>
            </View>
          ))}
        </Panel>
      ) : summary ? (
        <AppText tone="muted">{t('places.noSpending')}</AppText>
      ) : null}
    </Desk>
  );
}
