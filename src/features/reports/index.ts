import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { api, type ReportSummary } from '@/api';
import { report as reportError } from '@/feedback';

export type ReportQuery = { startDate?: string; endDate?: string; fundId?: string };

/** The money report of a period, for the profile or one fund; reloads when the screen comes back. */
export function useReport(query: ReportQuery) {
  const key = JSON.stringify(query);
  const [state, setState] = useState<{ key: string; data: ReportSummary }>();
  const [failed, setFailed] = useState(false);
  // Only the latest request may write: a slow month must not land over the one chosen after it.
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const mine = ++latest.current;
    // The saved figures of this period show while the fresh ones are on their way.
    const saved = api.peek('/reports/summary', { query: JSON.parse(key) });
    if (saved) setState((s) => (s?.key === key ? s : { key, data: saved }));
    try {
      const { data } = await api.get('/reports/summary', { query: JSON.parse(key) });
      if (mine !== latest.current) return;
      setState({ key, data });
      setFailed(false);
    } catch (e) {
      if (mine !== latest.current) return;
      reportError(e);
      setFailed(true);
    }
  }, [key]);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );
  // Another period's figures are never shown under this one's name.
  return { report: state?.key === key ? state.data : undefined, failed, reload };
}

/** Spending by category, largest first; `slug` is null for what has none. */
export function spendingOf(r: ReportSummary) {
  return [
    ...r.categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      amount: c.totalAmount,
      count: c.count,
    })),
    ...(r.uncategorized.count
      ? [
          {
            slug: null,
            name: '',
            amount: r.uncategorized.totalAmount,
            count: r.uncategorized.count,
          },
        ]
      : []),
  ].sort((a, b) => b.amount - a.amount);
}

/** `part` of `whole` as a whole percent. */
export const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((100 * part) / whole) : 0;

/** The accounts that moved money, the busiest first. */
export const accountsOf = (r: ReportSummary) =>
  [...r.accounts].sort((a, b) => b.income + b.expense - (a.income + a.expense));

/** Money in and out as parts of a ring, in percent: a small side keeps a sliver that can be seen. */
export function ringParts(into: number, out: number) {
  const both = into > 0 && out > 0;
  const size = both ? Math.max(5, Math.min(95, (100 * into) / (into + out))) : into > 0 ? 100 : 0;
  return { size, from: size, gap: both ? 2 : 0 };
}

export const BREAKDOWNS = ['categories', 'accounts', 'places', 'tags'] as const;
export type Breakdown = (typeof BREAKDOWNS)[number];
