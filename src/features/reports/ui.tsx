import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { ReportSummary } from '@/api';
import { AppText, DashedLine, rowTint } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { useCategories } from '@/features/labels';
import { LabelMark } from '@/features/labels/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { percent, spendingOf } from './index';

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
