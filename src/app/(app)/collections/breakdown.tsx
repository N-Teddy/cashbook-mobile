import { router, useLocalSearchParams } from 'expo-router';
import { AppText } from '@/components/ui';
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
import { useTransactions } from '@/features/transactions';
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
  // shortcut: largest expenses come from the first page only; fine for event-sized collections.
  const { items } = useTransactions({ collectionId: id, type: 'expense' });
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
    {
      title: t('collections.largest'),
      rows: [...(items ?? [])]
        .sort((a, b) => Number(b.amount) - Number(a.amount))
        .slice(0, 5)
        .map((tx) => ({
          key: tx.id,
          label: tx.description || tx.category?.name || t('places.expense'),
          amount: Number(tx.amount),
        })),
    },
  ];

  return (
    <Desk title={t('collections.breakdown')} onBack={() => router.back()}>
      {collection ? <CollectionTitle c={collection} /> : null}
      {sections.map((s) => (
        <SectionBlock
          key={s.title}
          title={s.title}
          rows={s.rows}
          money={money}
          loaded={!!summary}
        />
      ))}
    </Desk>
  );
}

function SectionBlock({
  title,
  rows,
  money,
  loaded,
}: {
  title: string;
  rows: { key: string; label: string; amount: number }[];
  money: (v: number) => string;
  loaded: boolean;
}) {
  const { t } = useI18n();
  return (
    <>
      <SectionLine title={title} />
      {rows.length ? (
        <Bars rows={rows} money={money} />
      ) : loaded ? (
        <AppText tone="muted">{t('collections.nothingYet')}</AppText>
      ) : null}
    </>
  );
}
