import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { api, type PageMeta } from '@/api';
import { Button, EmptyState } from '@/components/ui';
import { type Period, periodRange, useAccounts } from '@/features/accounts';
import { HeroTile } from '@/features/accounts/hero';
import { AccountStamp, Chips } from '@/features/accounts/ui';
import { balanceOf, useFund } from '@/features/funds';
import { FundDisc, FundHero, fundLook } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine, TransactionDays } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { percent, useReport } from '@/features/reports';
import { CategoryBars, ReportBox, ReportRow } from '@/features/reports/ui';
import { type TxQuery, useTransactions } from '@/features/transactions';
import { report as reportError } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

const PERIODS = ['month', 'lastMonth', 'all'] as const satisfies readonly Period[];

/** What came into the fund with these filters: every page of its contributions, reversed ones left out. */
async function addedTo(query: TxQuery) {
  let sum = 0;
  for (let page = 1; ; page++) {
    const { data, meta } = await api.get('/transactions', {
      query: { ...query, type: 'contribution', page, limit: 100 },
    });
    for (const tx of data) if (!tx.isReversed) sum += Math.abs(Number(tx.amount));
    if (page >= ((meta as PageMeta | undefined)?.totalPages ?? 1)) return sum;
  }
}

/** Fund spending (design fSpending): what the fund paid for, month by month. */
export default function FundSpending() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund } = useFund(id);
  const { accounts } = useAccounts(true);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('month');
  const query = { fundId: id, ...periodRange(period) };
  const { report, failed, reload } = useReport(query);
  const list = useTransactions({ ...query, type: 'expense' });
  const [added, setAdded] = useState({ key: '', sum: 0 });
  const key = JSON.stringify(query);
  // `report` is a dependency so that a refreshed page refreshes this figure too.
  useEffect(() => {
    if (!report) return;
    let live = true;
    addedTo(JSON.parse(key)).then((sum) => live && setAdded({ key, sum }), reportError);
    return () => {
      live = false;
    };
  }, [key, report]);

  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() - (period === 'lastMonth' ? 1 : 0), 1);
  const monthOf = (d: Date) => {
    const name = new Intl.DateTimeFormat(lang, { month: 'long' }).format(d);
    return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
  };
  const expenses = (n: number) =>
    t(n === 1 ? 'reports.expenseOne' : 'reports.expenseMany', { count: n });
  const paid = report?.accounts.filter((a) => a.expense > 0).sort((a, b) => b.expense - a.expense);
  const spent = report?.cashFlow.totalExpense ?? 0;
  const times = paid?.reduce((n, a) => n + a.expenseCount, 0) ?? 0;

  return (
    <Desk title={t('funds.spendingTitle')} onBack={() => router.back()}>
      <View style={{ marginTop: 6, marginBottom: 14 }}>
        <Chips
          items={PERIODS}
          value={period}
          label={(k) =>
            k === 'all'
              ? t('labels.allTime')
              : monthOf(
                  new Date(now.getFullYear(), now.getMonth() - (k === 'lastMonth' ? 1 : 0), 1),
                )
          }
          onChange={setPeriod}
        />
      </View>
      {!report && failed ? (
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      ) : null}
      {!report && !failed ? (
        <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />
      ) : null}
      {report && fund ? (
        <>
          <FundHero
            who={{
              mark: <FundDisc fund={fund} />,
              name: fund.name,
              sub: period === 'all' ? t('funds.sinceCreated') : formatDate(first, lang, 'month'),
              onPress: () => router.back(),
            }}
            label={t('funds.spent')}
            count={expenses(times)}
            amount={spent}
            currency={currency}
            hidden={hidden}
          >
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <HeroTile
                label={t('funds.added')}
                text={added.key === key ? money(added.sum) : '…'}
                currency={currency}
              />
              <HeroTile
                label={t('funds.leftIn')}
                text={money(balanceOf(fund))}
                currency={currency}
              />
            </View>
          </FundHero>
          {spent > 0 ? (
            <>
              <SectionLine title={t('reports.byCategory')} />
              <CategoryBars report={report} currency={currency} />
              <SectionLine title={t('reports.byAccount')} />
              <ReportBox>
                {paid?.map((a, i) => (
                  <ReportRow
                    key={a.accountId}
                    first={!i}
                    mark={
                      <AccountStamp
                        account={
                          accounts?.find((x) => x.id === a.accountId) ?? {
                            type: 'cash',
                            icon: null,
                            color: null,
                          }
                        }
                        size={40}
                      />
                    }
                    name={a.name}
                    value={money(a.expense)}
                    share={a.expense / paid[0].expense}
                    note={`${expenses(a.expenseCount)} · ${percent(a.expense, spent)}%`}
                  />
                ))}
              </ReportBox>
              <SectionLine title={t('reports.expenses')} />
              {list.items ? (
                <TransactionDays
                  items={list.items}
                  hidden={hidden}
                  more={list.hasMore}
                  query={{ ...query, type: 'expense' }}
                  look={fundLook(t)}
                  trail
                  onPress={(tx) =>
                    router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })
                  }
                />
              ) : null}
              {list.hasMore ? (
                <Button
                  kind="secondary"
                  label={t('accounts.loadMore')}
                  loading={list.loading}
                  onPress={list.more}
                />
              ) : null}
            </>
          ) : (
            <EmptyState
              art="calendar"
              title={
                period === 'all'
                  ? t('funds.nothingSpent')
                  : t('funds.nothingSpentIn', { month: monthOf(first) })
              }
              text={t('funds.nothingSpentText', { name: fund.name })}
            />
          )}
        </>
      ) : null}
    </Desk>
  );
}
