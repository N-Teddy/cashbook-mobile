import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import type { Transaction } from '@/api';
import { SpotArt } from '@/art';
import type { IconName } from '@/components/icon';
import { AppText, Button, Title } from '@/components/ui';
import { type Tint, txLook, useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { percent, spendingOf, useReport } from '@/features/reports';
import { ReportWait, useEntriesText } from '@/features/reports/ui';
import { type Month, monthOf, monthRange, shiftMonth } from '@/features/transactions';
import { useMonthName } from '@/features/transactions/months';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';

/** The report of a month told as a few plain statements (design rpReview). */
export default function MonthReview() {
  const params = useLocalSearchParams<{ month?: Month }>();
  const month = params.month ?? monthOf();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { report, failed, reload } = useReport(monthRange(month));
  const before = useReport(monthRange(shiftMonth(month, -1))).report;
  const nameOf = useMonthName();
  const entries = useEntriesText();
  const money = (v: number) => formatMoney(Math.abs(v), profile?.currency ?? '', lang, { hidden });

  const note = (icon: IconName, tint: Tint, label: string, text?: string) =>
    text ? (
      <Panel
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 13,
          marginBottom: 10,
          paddingVertical: 13,
          paddingHorizontal: 15,
          borderRadius: 20,
        }}
      >
        <Token icon={icon} tint={tint} size={43} round />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="small" style={{ fontSize: 12 }}>
            {label}
          </AppText>
          <AppText variant="bodyStrong" style={{ fontSize: 15 }}>
            {text}
          </AppText>
        </View>
      </Panel>
    ) : null;

  const statements = () => {
    if (!report) return null;
    const { netSavings: net, totalExpense: spent, savingsRate } = report.cashFlow;
    const big = report.biggestExpense;
    const most = spendingOf(report)[0];
    const place = [...report.places].sort((a, b) => b.count - a.count)[0];
    const change = spent - (before?.cashFlow.totalExpense ?? 0);
    const bigName =
      big &&
      txLook(
        {
          type: 'expense',
          description: big.description,
          category: big.category ? { name: big.category } : null,
        } as Transaction,
        t,
      ).title;
    return (
      <>
        <View style={{ alignItems: 'center', marginTop: -14, marginBottom: 22 }}>
          <SpotArt name="review" size="done" />
          <Title
            center
            text={t('reports.review.title', { month: nameOf(month, 'name') })}
            style={{ fontSize: 27, lineHeight: 36, letterSpacing: -1.1 }}
          />
          <AppText center style={{ marginTop: 10 }}>
            {net < 0
              ? t('reports.review.over')
              : hidden
                ? t('reports.review.keptPart')
                : t('reports.review.kept', { pct: Math.round(savingsRate) })}
          </AppText>
        </View>
        {note(
          net >= 0 ? 'grow' : 'warn',
          net >= 0 ? 'mint' : 'rose',
          t(net >= 0 ? 'reports.review.keptLabel' : 'reports.review.overLabel'),
          money(net),
        )}
        {note(
          'outgoing',
          'gold',
          t('reports.review.biggest'),
          big ? `${bigName} · ${money(big.amount)}` : undefined,
        )}
        {note(
          'grid',
          'lilac',
          t('reports.review.most'),
          most &&
            t('reports.review.mostText', {
              name: most.slug ? most.name : t('labels.filter.uncategorized'),
              pct: percent(most.amount, spent),
            }),
        )}
        {note(
          'place',
          'sky',
          t('reports.review.visited'),
          place &&
            t(place.count === 1 ? 'reports.review.visitOne' : 'reports.review.visits', {
              name: place.name,
              n: place.count,
            }),
        )}
        {note(
          'calendar',
          'stone',
          t('reports.review.busiest'),
          report.busiestDay
            ? `${formatDate(report.busiestDay.date, lang, 'short')} · ${entries(report.busiestDay.count)}`
            : undefined,
        )}
        {note(
          change > 0 ? 'outgoing' : 'incoming',
          change > 0 ? 'rose' : 'mint',
          t('reports.review.compared'),
          before?.count
            ? change
              ? t(change > 0 ? 'reports.review.more' : 'reports.review.less', {
                  amount: money(change),
                })
              : t('reports.review.same')
            : undefined,
        )}
      </>
    );
  };

  return (
    <Desk
      title=""
      onBack={() => router.back()}
      float
      footer={<Button label={t('reports.review.full')} onPress={() => router.back()} />}
    >
      {statements() ?? <ReportWait failed={failed} reload={reload} />}
    </Desk>
  );
}
