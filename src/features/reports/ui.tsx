import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { ReportSummary } from '@/api';
import { AppText, Button, DashedLine, EmptyState, rowTint } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { AccountStamp } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { useCategories, useTags } from '@/features/labels';
import { LabelMark } from '@/features/labels/ui';
import { usePlaces } from '@/features/places';
import { PlaceMark } from '@/features/places/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { accountsOf, percent, ringParts, spendingOf } from './index';

/** Money in and out in the charts, told apart by colour-blind readers in both themes (design --rp-in, --rp-out). */
export function useChartColors() {
  return useTheme().scheme === 'dark'
    ? { in: '#52b08a', out: '#b0802c' }
    : { in: '#0e8052', out: '#d9952a' };
}

/** One compared figure: mark, name and amount over a bar, then a small line (design .rpRow). */
export function ReportRow({
  mark,
  name,
  value,
  share,
  note,
  first,
  onPress,
}: {
  mark: ReactNode;
  name: string;
  value: string;
  /** Length of the bar, 0 to 1; no bar when left out. */
  share?: number;
  note: ReactNode;
  first?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const chart = useChartColors();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 13,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      {mark}
      <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
          <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5, flexShrink: 1 }}>
            {name}
          </AppText>
          <AppText variant="bodyStrong" style={{ fontSize: 14.5, fontVariant: ['tabular-nums'] }}>
            {value}
          </AppText>
        </View>
        {share === undefined ? null : (
          <View style={{ height: 6, borderRadius: 4, backgroundColor: `${colors.ink}14` }}>
            <View
              style={{
                width: `${100 * Math.min(1, share)}%`,
                minWidth: 4,
                height: 6,
                borderRadius: 4,
                backgroundColor: chart.in,
              }}
            />
          </View>
        )}
        {typeof note === 'string' ? (
          <AppText variant="small" style={{ fontSize: 12 }}>
            {note}
          </AppText>
        ) : (
          note
        )}
      </View>
    </Pressable>
  );
}

/** Box of ReportRows. */
export function ReportBox({ children }: { children: ReactNode }) {
  return (
    <Panel style={{ paddingHorizontal: 15, paddingVertical: 2, borderRadius: 22 }}>
      {children}
    </Panel>
  );
}

/** Where the spending went, category by category (design categoryShares()). `max` keeps the first few. */
export function CategoryBars({
  report,
  currency,
  max,
  onPress,
}: {
  report: ReportSummary;
  currency: string;
  max?: number;
  onPress?: (slug: string | null) => void;
}) {
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { items } = useCategories();
  const all = spendingOf(report);
  const total = report.cashFlow.totalExpense;
  return (
    <ReportBox>
      {all.slice(0, max).map((c, i) => {
        const category = items?.find((x) => x.slug === c.slug);
        return (
          <ReportRow
            key={c.slug ?? ''}
            first={!i}
            mark={
              c.slug ? (
                <LabelMark
                  item={category ?? { slug: c.slug, icon: null, color: null }}
                  size={40}
                  iconSize={20}
                />
              ) : (
                <Token icon="ledger" tint="stone" size={40} round />
              )
            }
            name={c.slug ? c.name : t('labels.filter.uncategorized')}
            value={formatMoney(c.amount, currency, lang, { hidden })}
            share={c.amount / all[0].amount}
            note={`${t(c.count === 1 ? 'reports.expenseOne' : 'reports.expenseMany', { count: c.count })} · ${percent(c.amount, total)}%`}
            onPress={onPress && (() => onPress(c.slug))}
          />
        );
      })}
    </ReportBox>
  );
}

/** Its loading and "could not load" states, in place of a report that is not there yet. */
export function ReportWait({ failed, reload }: { failed: boolean; reload: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return failed ? (
    <EmptyState
      icon="warn"
      title={t('home.loadFailed')}
      action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
    />
  ) : (
    <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />
  );
}

export const useEntriesText = () => {
  const { t } = useI18n();
  return (n: number) => t(n === 1 ? 'tx.oneEntry' : 'tx.entries', { n });
};

const RING = 2 * Math.PI * 28;
/** An account's picture inside money in and money out as two arcs of one ring (design .rpRing). */
function FlowRing({ into, out, children }: { into: number; out: number; children: ReactNode }) {
  const chart = useChartColors();
  const { from, size, gap } = ringParts(into, out);
  const arc = (color: string, start: number, length: number) =>
    length ? (
      <Circle
        cx={32}
        cy={32}
        r={28}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeDasharray={`${((length - gap) / 100) * RING} ${RING}`}
        strokeDashoffset={(-(start + gap / 2) / 100) * RING}
      />
    ) : null;
  return (
    <View style={{ width: 62, height: 62, alignItems: 'center', justifyContent: 'center' }}>
      <Svg
        width={62}
        height={62}
        viewBox="0 0 64 64"
        style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}
      >
        {arc(chart.in, 0, size)}
        {arc(chart.out, from, 100 - size)}
      </Svg>
      {children}
    </View>
  );
}

/** What came into each account and left it (design accountRow()). */
export function AccountFlows({
  report,
  currency,
  max,
}: {
  report: ReportSummary;
  currency: string;
  max?: number;
}) {
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { accounts } = useAccounts(true);
  const chart = useChartColors();
  const money = (v: number, signed = false) => formatMoney(v, currency, lang, { hidden, signed });
  const flow = (color: string, text: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <AppText variant="small" style={{ fontSize: 12, fontVariant: ['tabular-nums'] }}>
        {text}
      </AppText>
    </View>
  );
  return (
    <ReportBox>
      {accountsOf(report)
        .slice(0, max)
        .map((a, i) => (
          <ReportRow
            key={a.accountId}
            first={!i}
            mark={
              <FlowRing into={a.income} out={a.expense}>
                <AccountStamp
                  account={
                    accounts?.find((x) => x.id === a.accountId) ?? {
                      type: 'cash',
                      icon: null,
                      color: null,
                    }
                  }
                  size={42}
                />
              </FlowRing>
            }
            name={a.name}
            value={money(a.net, true)}
            note={
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 2 }}>
                {flow(chart.in, t('reports.in', { amount: money(a.income) }))}
                {flow(chart.out, t('reports.out', { amount: money(a.expense) }))}
              </View>
            }
          />
        ))}
    </ReportBox>
  );
}

/** Spending by place, or by tag (design placeRow(), tagRow()). An entry with two tags is in both. */
export function SpendingBars({
  report,
  by,
  currency,
  max,
}: {
  report: ReportSummary;
  by: 'places' | 'tags';
  currency: string;
  max?: number;
}) {
  const { lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { places } = usePlaces(true);
  const tags = useTags().items;
  const entries = useEntriesText();
  const rows =
    by === 'places'
      ? report.places.map((p) => {
          const place = places?.find((x) => x.id === p.placeId);
          return {
            key: p.placeId,
            name: p.name,
            amount: p.totalSpent,
            note: `${entries(p.count)} · ${percent(p.totalSpent, report.cashFlow.totalExpense)}%`,
            mark: place ? (
              <PlaceMark place={place} size={40} />
            ) : (
              <Token icon="place" tint="sky" size={40} round />
            ),
          };
        })
      : report.tags.map((x) => {
          const tag = tags?.find((y) => y.slug === x.slug);
          return {
            key: x.slug,
            name: `#${tag?.name ?? x.slug}`,
            amount: x.amount,
            note: entries(x.count),
            mark: <LabelMark item={tag ?? { slug: x.slug, color: null }} size={40} iconSize={20} />,
          };
        });
  rows.sort((a, b) => b.amount - a.amount);
  return (
    <ReportBox>
      {rows.slice(0, max).map((r, i) => (
        <ReportRow
          key={r.key}
          first={!i}
          mark={r.mark}
          name={r.name}
          value={formatMoney(r.amount, currency, lang, { hidden })}
          share={r.amount / rows[0].amount}
          note={r.note}
        />
      ))}
    </ReportBox>
  );
}
