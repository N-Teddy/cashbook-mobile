import { router, useLocalSearchParams } from 'expo-router';
import { AppText, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { BREAKDOWNS, type Breakdown, spendingOf, useReport } from '@/features/reports';
import { AccountFlows, CategoryBars, ReportWait, SpendingBars } from '@/features/reports/ui';
import { type Month, monthOf, monthRange } from '@/features/transactions';
import { useMonthName } from '@/features/transactions/months';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

const ONE = { accounts: 'accountOne', places: 'placeOne', tags: 'tagOne' } as const;

/** Every row of one part of the report (design rpCategories, rpAccounts, rpPlaces, rpTags). */
export default function ReportBreakdown() {
  const params = useLocalSearchParams<{ by?: string; month?: Month }>();
  const by: Breakdown = BREAKDOWNS.find((b) => b === params.by) ?? 'categories';
  const month = params.month ?? monthOf();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const currency = profile?.currency ?? '';
  const { report, failed, reload } = useReport(monthRange(month));
  const nameOf = useMonthName();
  const n = !report ? 0 : by === 'categories' ? spendingOf(report).length : report[by].length;
  const lead =
    by === 'categories'
      ? t('reports.lead.categories', {
          amount: formatMoney(report?.cashFlow.totalExpense, currency, lang, { hidden }),
        })
      : t(`reports.lead.${n === 1 ? ONE[by] : by}`, { n });
  return (
    <Desk title={t(`reports.pages.${by}`)} onBack={() => router.back()}>
      {report ? (
        <>
          <AppText style={{ fontSize: 13.5, marginBottom: 14 }}>
            {`${nameOf(month)} · ${lead}`}
          </AppText>
          {!n ? (
            <EmptyState
              art="calendar"
              title={t('reports.noneTitle')}
              text={t('reports.noneText')}
            />
          ) : by === 'categories' ? (
            <CategoryBars report={report} currency={currency} />
          ) : by === 'accounts' ? (
            <AccountFlows report={report} currency={currency} />
          ) : (
            <SpendingBars by={by} report={report} currency={currency} />
          )}
        </>
      ) : (
        <ReportWait failed={failed} reload={reload} />
      )}
    </Desk>
  );
}
