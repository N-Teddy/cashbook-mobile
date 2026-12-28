import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, type Collection, type CollectionSummary } from '@/api';
import { COVERS, type Cover } from '@/art/collection';
import { type Period, periodRange } from '@/features/accounts';
import { report, useRetryOnline } from '@/feedback';
import type { Lang, TKey } from '@/i18n';
import { formatDate, toIsoDate } from '@/lib/format';

/** What an entry keeps of its collection. */
export type CollectionRef = Pick<
  Collection,
  'id' | 'name' | 'cover' | 'color' | 'image' | 'status' | 'archivedAt' | 'startDate' | 'endDate'
>;

/** The six colours of the collection form (design `colors`), green first as the default. */
export const COLLECTION_COLORS = {
  green: '#19765d',
  rose: '#ad485f',
  clay: '#ba6028',
  blue: '#4167ac',
  purple: '#8154a7',
  teal: '#327d83',
} as const;

export const coverOf = (c: Pick<Collection, 'cover'>): Cover =>
  COVERS.includes(c.cover as Cover) ? (c.cover as Cover) : 'custom';
export const colorOf = (c: Pick<Collection, 'color'>) => c.color || COLLECTION_COLORS.green;
/** Takes new entries and can be in focus. */
export const isOpen = (c: Pick<Collection, 'status' | 'archivedAt'>) =>
  c.status === 'active' && !c.archivedAt;

/** The calendar day of an API date, "2026-12-11", whatever the time zone. */
export const dayOf = (v: string | null | undefined) => (v ? v.slice(0, 10) : '');

/** "11 Dec – 22 Dec 2026", "From 5 Dec 2026", "Until …", or null when no dates are set. */
export function datesText(
  c: Pick<Collection, 'startDate' | 'endDate'>,
  lang: Lang,
  t: (key: 'collections.from' | 'collections.until', v: { date: string }) => string,
) {
  const day = (v: string) => formatDate(`${dayOf(v)}T12:00:00`, lang, 'medium');
  const short = (v: string) => formatDate(`${dayOf(v)}T12:00:00`, lang, 'short');
  const { startDate: s, endDate: e } = c;
  if (s && e)
    return `${dayOf(s).slice(0, 4) === dayOf(e).slice(0, 4) ? short(s) : day(s)} – ${day(e)}`;
  if (s) return t('collections.from', { date: day(s) });
  if (e) return t('collections.until', { date: day(e) });
  return null;
}

/** The steps of a new collection; the last one only when it goes in focus (design presetGrid(), form()). */
export const FORM_STEPS = [
  'collections.steps.cover',
  'collections.steps.details',
  'collections.steps.focus',
] as const satisfies readonly TKey[];

export const matchesCollection = (c: Collection, query: string) =>
  `${c.name} ${c.description ?? ''}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());

export const ACTIVITY = ['all', 'focus', 'used', 'unused'] as const;
export type Activity = (typeof ACTIVITY)[number];
export const SORTS = ['name', 'spent'] as const;
export type Sort = (typeof SORTS)[number];

/** The list for one status tab: activity filter, focus first, then by name or spending. */
export function arrange(list: Collection[], activity: Activity, sort: Sort) {
  return list
    .filter(
      (c) =>
        activity === 'all' ||
        (activity === 'focus'
          ? c.isFocus
          : activity === 'used'
            ? (c.transactionCount ?? 0) > 0
            : !c.transactionCount),
    )
    .sort(
      (a, b) =>
        Number(b.isFocus) - Number(a.isFocus) ||
        (sort === 'spent' ? (b.spent ?? 0) - (a.spent ?? 0) : 0) ||
        a.name.localeCompare(b.name),
    );
}

/** How long Focus Mode lasts (design `until`). */
export type Duration = 'off' | 'today' | 'end' | 'date';
/** The end of the chosen day as the API's `until`; none for "until I turn it off". */
export function focusUntil(d: Duration, endDate: string | null, day: string, now = new Date()) {
  const last = (iso: string) => new Date(`${iso}T23:59:59`).toISOString();
  if (d === 'today') return last(toIsoDate(now));
  if (d === 'end' && endDate) return last(dayOf(endDate));
  if (d === 'date') return last(day);
  return undefined;
}

export function useCollections(includeArchived = false) {
  // Opens on the saved copy while the fresh one is on its way.
  const [collections, setCollections] = useState(() =>
    api.peek('/collections', { query: { includeArchived } }),
  );
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setCollections((await api.get('/collections', { query: { includeArchived } })).data);
      setFailed(false);
    } catch (e) {
      report(e);
      setFailed(true);
    }
  }, [includeArchived]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useRetryOnline(load);
  return { collections, failed, reload: load };
}

export function useCollection(id: string, saved = false) {
  // `saved`: open on the saved copy or the list's row. Only for pages that show: a form or a
  // money screen starts from the fresh record, so nothing old is saved over new.
  const [collection, setCollection] = useState(() =>
    saved
      ? (api.peek('/collections/{id}', { params: { id } }) ??
        api.peek('/collections', { query: { includeArchived: false } })?.find((c) => c.id === id))
      : undefined,
  );
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setCollection((await api.get('/collections/{id}', { params: { id } })).data);
      setFailed(false);
    } catch (e) {
      report(e);
      setFailed(true);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useRetryOnline(load);
  return { collection, failed, reload: load };
}

/** The collection in focus, or null; undefined while loading. */
export function useFocusCollection() {
  const [focus, setFocus] = useState<Collection | null>();
  const load = useCallback(async () => {
    try {
      setFocus((await api.get('/collections/focus')).data ?? null);
    } catch (e) {
      report(e);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { focus, reload: load };
}

export function useCollectionSummary(id: string, period: Period = 'all') {
  const [summary, setSummary] = useState<CollectionSummary>();
  useFocusEffect(
    useCallback(() => {
      api
        .get('/collections/{id}/summary', { params: { id }, query: periodRange(period) })
        .then((r) => setSummary(r.data), report);
    }, [id, period]),
  );
  return summary;
}

/* A collection created from the entry picker, handed back to the form that opened it. */
let created: Collection | undefined;
export const handBackCollection = (c: Collection) => {
  created = c;
};
export function takeCreatedCollection() {
  const c = created;
  created = undefined;
  return c;
}
