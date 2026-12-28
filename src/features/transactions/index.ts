import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { api, type PageMeta, type Transaction, type TransactionSummary } from '@/api';
import { report, useRetryOnline } from '@/feedback';
import { toDate, toIsoDate } from '@/lib/format';

/** What the record screen can create (POST /transactions); other types have their own flows. */
export type EntryKind = 'income' | 'expense';
export const entryKind = (v: unknown): EntryKind => (v === 'income' ? 'income' : 'expense');

// A plain income or expense: not a transfer leg and not the entry that undoes another.
const plain = (tx: Transaction) =>
  (tx.type === 'income' || tx.type === 'expense') &&
  !tx.linkedTransactionId &&
  !tx.reversesTransactionId;

/**
 * Details (the note for now) can change on entries the user typed in. System entries keep their
 * description because the app reads it to name them (transfer fee, reversal...).
 */
export const canEdit = (tx: Transaction) =>
  plain(tx) && !tx.isReversed && tx.description !== 'Transfer fee';

/** Income, expenses and transfers can be undone here; the API reverses both legs of a transfer. */
export const canReverse = (tx: Transaction) =>
  !tx.isReversed &&
  !tx.reversesTransactionId &&
  (plain(tx) || tx.type === 'transfer' || !!tx.linkedTransactionId);

/* ---------- Months: the period of the ledger and of the reports ---------- */

/** "2026-12", or every entry there is. */
export type Month = string;
export const ALL_TIME: Month = 'all';
export const monthOf = (d = new Date()): Month => toIsoDate(d).slice(0, 7);

/** The month `by` months after `m` (before it when negative). */
export function shiftMonth(m: Month, by: number): Month {
  const [year, month] = m.split('-').map(Number);
  return monthOf(new Date(year, month - 1 + by, 1));
}
/** Its first and last day, the shape GET /transactions and the reports take. */
export function monthRange(m: Month): { startDate?: string; endDate?: string } {
  if (m === ALL_TIME) return {};
  const [year, month] = m.split('-').map(Number);
  return { startDate: `${m}-01`, endDate: toIsoDate(new Date(year, month, 0)) };
}

const PAGE = 20;

/** The list filters the app uses (query of GET /transactions and of its summary). */
export type TxQuery = {
  personId?: string;
  fundId?: string;
  accountId?: string;
  type?: Transaction['type'];
  search?: string;
  categorySlug?: string;
  placeId?: string;
  collectionId?: string;
  templateId?: string;
  tagSlug?: string;
  tagSlugs?: string[];
  uncategorized?: boolean;
  untagged?: boolean;
  startDate?: string;
  endDate?: string;
};

/**
 * The profile's entries, newest first, one page at a time, narrowed by `query`. Reloads when the
 * screen comes back and when the query changes.
 */
export function useTransactions(query: TxQuery = {}) {
  const [items, setItems] = useState<Transaction[]>();
  const [page, setPage] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  // Only the latest request may write: a slow page 2 must not land after a reload.
  const latest = useRef(0);
  const key = JSON.stringify(query);
  // The query the entries on screen answer.
  const shown = useRef<string>(undefined);
  // What the list is of. Words being typed narrow the same list, so its rows stay until the answer.
  const scope = JSON.stringify({ ...query, search: undefined });
  const [shownScope, setShownScope] = useState<string>();

  const load = useCallback(
    async (n: number) => {
      const mine = ++latest.current;
      setLoading(true);
      try {
        const r = await api.get('/transactions', {
          query: { ...(JSON.parse(key) as TxQuery), page: n, limit: PAGE },
        });
        if (mine !== latest.current) return;
        const meta = r.meta as PageMeta | undefined;
        shown.current = key;
        setShownScope(scope);
        setItems((cur) => (n === 1 ? r.data : [...(cur ?? []), ...r.data]));
        setPage({
          current: n,
          pages: meta?.totalPages ?? 1,
          total: meta?.totalItems ?? r.data.length,
        });
        setFailed(false);
      } catch (e) {
        if (mine !== latest.current) return;
        report(e);
        // Entries of another period or filter must not pass for this one's: better none than wrong.
        if (shown.current !== key) setItems(undefined);
        setFailed(true);
      } finally {
        if (mine === latest.current) setLoading(false);
      }
    },
    [key, scope],
  );

  useFocusEffect(
    useCallback(() => {
      load(1);
    }, [load]),
  );
  useRetryOnline(() => load(1));

  return {
    // Another month's or filter's entries are not shown under this one's name: the list waits.
    items: shownScope === scope ? items : undefined,
    total: page.total,
    hasMore: page.current < page.pages,
    loading,
    failed,
    more: () => load(page.current + 1),
    reload: () => load(1),
  };
}

/** How many entries match, and what came in and went out in them. Reloads with the screen. */
export function useTotals(query: TxQuery) {
  const key = JSON.stringify(query);
  const [state, setState] = useState<{ key: string; data: TransactionSummary }>();
  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/transactions/summary', {
        query: JSON.parse(key) as TxQuery,
      });
      setState({ key, data });
    } catch (e) {
      report(e);
    }
  }, [key]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useRetryOnline(load);
  // Another period's totals are never shown under this one's name.
  return { totals: state?.key === key ? state.data : undefined, reload: load };
}

const NONE: Transaction[] = [];

/** Every entry of the last day in a list that was cut short (`more`); empty until it is known. */
export function useLastDay(items: Transaction[], more: boolean, query?: TxQuery) {
  const [found, setFound] = useState({ key: '', all: NONE });
  const last = items.at(-1);
  const start = toDate(last?.date ?? 0);
  start.setHours(0, 0, 0, 0); // midnight here, not in UTC
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const key = JSON.stringify({
    ...query,
    startDate: start.toISOString(),
    endDate: new Date(+end - 1).toISOString(),
  } satisfies TxQuery);
  // `items` is a dependency so that a refreshed list refreshes the total too.
  useEffect(() => {
    if (!more || !items.length) return;
    let live = true;
    api.get('/transactions', { query: { ...(JSON.parse(key) as TxQuery), limit: 100 } }).then(
      (r) => {
        const total = (r.meta as PageMeta | undefined)?.totalItems ?? r.data.length;
        // shortcut: a day with over 100 entries shows no total, until the API returns day totals
        if (live) setFound({ key, all: total > r.data.length ? NONE : r.data });
      },
      () => {}, // the list is still right without this total
    );
    return () => {
      live = false;
    };
  }, [items, more, key]);
  return found.key === key ? found.all : NONE;
}

/* ---------- The history's category and tag filter (design txFilters) ---------- */

type CategoryRef = NonNullable<Transaction['category']>;
type TagRef = NonNullable<Transaction['tags']>[number];
type PlaceRef = NonNullable<Transaction['place']>;
type CollectionRef = NonNullable<Transaction['collection']>;
export type LedgerFilter = {
  category: CategoryRef | null;
  tags: TagRef[];
  place: PlaceRef | null;
  collection: CollectionRef | null;
  noCategory: boolean;
  noTags: boolean;
};
export const NO_FILTER: LedgerFilter = {
  category: null,
  tags: [],
  place: null,
  collection: null,
  noCategory: false,
  noTags: false,
};

// One filter per list: the ledger's, and one for each person's history (`list` is their id).
let filters: Record<string, LedgerFilter> = {};
const watchers = new Set<() => void>();
export function setLedgerFilter(next: LedgerFilter, list = 'ledger') {
  filters = { ...filters, [list]: next };
  for (const w of watchers) w();
}
/** Kept while the app runs, so the history stays filtered when coming back from an entry. */
export const useLedgerFilter = (list = 'ledger') =>
  useSyncExternalStore(
    (w) => {
      watchers.add(w);
      return () => watchers.delete(w);
    },
    () => filters[list] ?? NO_FILTER,
  );

export const filterQuery = (f: LedgerFilter): TxQuery => ({
  ...(f.category ? { categorySlug: f.category.slug } : {}),
  ...(f.tags.length ? { tagSlugs: f.tags.map((x) => x.slug) } : {}),
  ...(f.noCategory ? { uncategorized: true } : {}),
  ...(f.noTags ? { untagged: true } : {}),
  ...(f.place ? { placeId: f.place.id } : {}),
  ...(f.collection ? { collectionId: f.collection.id } : {}),
});

/** What the filter narrows by, for the pill above the history; empty when nothing is set. */
export const filterNames = (f: LedgerFilter, uncategorized: string, noTags: string) =>
  [
    f.category?.name,
    ...f.tags.map((x) => `#${x.name}`),
    f.noCategory ? uncategorized : '',
    f.noTags ? noTags : '',
    f.place?.name,
    f.collection?.name,
  ].filter(Boolean) as string[];
