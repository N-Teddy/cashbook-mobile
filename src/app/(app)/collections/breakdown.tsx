import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { useCollection, useCollectionSummary } from '@/features/collections';
import { CollectionTitle } from '@/features/collections/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { useCategories } from '@/features/labels';
import { usePlaces } from '@/features/places';
import { Bars } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { FlowTotals } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Where a collection's money went (design coBreakdown): by category, account, place, income. */
export default function CollectionBreakdown() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { collection } = useCollection(id);
  const summary = useCollectionSummary(id);
  const categories = useCategories();
  const { accounts } = useAccounts(true);
  const { places } = usePlaces(true);
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
  const account = (aid: string | null) =>
    accounts?.find((a) => a.id === aid)?.name ?? t('collections.noAccount');

  const sections = [
    {
      title: t('places.byCategory'),
      rows: (summary?.byCategory ?? []).map((r) => ({
        key: r.categorySlug ?? 'none',
        label: r.categorySlug
          ? (categories.items?.find((x) => x.slug === r.categorySlug)?.name ?? r.categorySlug)
          : t('places.uncategorized'),
        amount: r.amount,
      })),
    },
    {
      title: t('collections.byAccount'),
      rows: (summary?.byAccount ?? []).map((r) => ({
        key: r.accountId ?? 'none',
        label: account(r.accountId),
        amount: r.amount,
      })),
    },
    {
      title: t('collections.byPlace'),
      rows: (summary?.byPlace ?? []).map((r) => ({
        key: r.placeId ?? 'none',
        label: places?.find((p) => p.id === r.placeId)?.name ?? t('collections.noPlace'),
        amount: r.amount,
      })),
    },
    {
      title: t('collections.incomeByAccount'),
      rows: (summary?.incomeByAccount ?? []).map((r) => ({
        key: r.accountId ?? 'none',
        label: account(r.accountId),
        amount: r.amount,
      })),
    },
  ];

  return (
    <Desk
      title={t('collections.breakdownTitle')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t('shared.viewHistory')}
          onPress={() => router.push({ pathname: '/collections/history', params: { id } })}
        />
      }
    >
      {collection ? <CollectionTitle c={collection} /> : null}
      {summary ? (
        <FlowTotals
          spent={summary.totalExpense}
          received={summary.totalIncome}
          currency={profile?.currency ?? ''}
          hidden={hidden}
        />
      ) : null}
      {sections.map((s) =>
        s.rows.length ? (
          <View key={s.title}>
            <SectionLine title={s.title} />
            <Bars rows={s.rows} money={money} />
          </View>
        ) : null,
      )}
    </Desk>
  );
}
