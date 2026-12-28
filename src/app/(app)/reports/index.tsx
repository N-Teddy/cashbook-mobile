import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { View } from 'react-native';
import { AppText, EmptyState } from '@/components/ui';
import { HeroTile, HeroTop, MoneyCard, onCard } from '@/features/accounts/hero';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { AmberCard, Amount, RoundButton, SectionLine } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { type Breakdown, spendingOf, useReport } from '@/features/reports';
import {
  AccountFlows,
  CategoryBars,
  ReportWait,
  SpendingBars,
  useEntriesText,
} from '@/features/reports/ui';
import { ALL_TIME, monthOf, monthRange } from '@/features/transactions';
import { MonthStepper, useMonthName } from '@/features/transactions/months';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** What came in, what went out and where, for a month or for all time (design reports, rpDeficit). */
export default function Reports() {
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const currency = profile?.currency ?? '';
  const [month, setMonth] = useState(monthOf);
  const [choosing, setChoosing] = useState(false);
  const { report, failed, reload } = useReport(monthRange(month));
  const nameOf = useMonthName();
  const entries = useEntriesText();
  const money = (v: number, signed = false) => formatMoney(v, currency, lang, { hidden, signed });

  const section = (by: Breakdown, count: number, max: number, rows: ReactNode) =>
    count ? (
      <>
        <SectionLine
          title={t(`reports.sections.${by}`)}
          link={count > max ? t('reports.seeAll') : undefined}
          linkIcon="next"
          onLink={() => router.push({ pathname: '/reports/breakdown', params: { by, month } })}
        />
        {rows}
      </>
    ) : null;

  const flow = report?.cashFlow;
  const kept = (flow?.netSavings ?? 0) >= 0;
  const pct = Math.round(Math.max(0, Math.min(100, flow?.savingsRate ?? 0)));
  return (
    <Desk
      title={t('reports.title')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="calendar"
          label={t('tx.choosePeriod')}
          onPress={() => setChoosing(true)}
        />
      }
    >
      <View style={{ height: 4 }} />
      <MonthStepper value={month} onChange={setMonth} open={choosing} onOpen={setChoosing} />
      {!report || !flow ? (
        <ReportWait failed={failed} reload={reload} />
      ) : !report.count ? (
        <EmptyState
          art="calendar"
          title={
            month === ALL_TIME
              ? t('reports.emptyEver')
              : t('reports.emptyIn', { month: nameOf(month, 'inline') })
          }
          text={t('reports.emptyText')}
        />
      ) : (
        <>
          <MoneyCard>
            <HeroTop
              // With no income at all (a new profile living on its opening balance), "spent more
              // than received" reads as a reproach: just say what was spent.
              label={t(
                kept ? 'reports.kept' : flow.totalIncome ? 'reports.over' : 'reports.spentOnly',
              )}
              hidden={hidden}
              right={entries(report.count)}
            />
            <View style={{ marginTop: 6 }}>
              <Amount
                text={kept ? money(flow.netSavings) : money(flow.netSavings, true)}
                currency={currency}
                size={34}
                unit={17}
                color={onCard.strong}
              />
            </View>
            {hidden ? null : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
                <View style={{ flex: 1, height: 6, borderRadius: 6, backgroundColor: '#ffffff33' }}>
                  <View
                    style={{
                      width: `${pct}%`,
                      height: 6,
                      borderRadius: 6,
                      backgroundColor: '#ffc965',
                    }}
                  />
                </View>
                <AppText
                  variant="small"
                  style={{ color: '#ecf9ed', fontSize: 12.5, fontWeight: '600' }}
                >
                  {kept
                    ? t('reports.keptOf', { pct })
                    : t(flow.totalIncome ? 'reports.nothingKept' : 'reports.noIncome')}
                </AppText>
              </View>
            )}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <HeroTile
                label={t('tx.moneyIn')}
                text={money(flow.totalIncome)}
                currency={currency}
                dot="#86e2b5"
              />
              <HeroTile
                label={t('tx.moneyOut')}
                text={money(flow.totalExpense)}
                currency={currency}
                dot="#ffcb75"
              />
            </View>
          </MoneyCard>
          {month === ALL_TIME ? null : (
            <View style={{ marginTop: 14 }}>
              <AmberCard
                icon="star"
                title={t('reports.invite', { month: nameOf(month, 'name') })}
                text={t('reports.inviteText')}
                onPress={() => router.push({ pathname: '/reports/review', params: { month } })}
              />
            </View>
          )}
          {section(
            'categories',
            spendingOf(report).length,
            4,
            <CategoryBars report={report} currency={currency} max={4} />,
          )}
          {section(
            'accounts',
            report.accounts.length,
            3,
            <AccountFlows report={report} currency={currency} max={3} />,
          )}
          {section(
            'places',
            report.places.length,
            3,
            <SpendingBars by="places" report={report} currency={currency} max={3} />,
          )}
          {section(
            'tags',
            report.tags.length,
            3,
            <SpendingBars by="tags" report={report} currency={currency} max={3} />,
          )}
        </>
      )}
    </Desk>
  );
}
