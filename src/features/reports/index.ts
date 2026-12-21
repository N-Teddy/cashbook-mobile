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
