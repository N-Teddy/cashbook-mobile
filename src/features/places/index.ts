import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, type Place, type PlaceSummary, type PlaceType } from '@/api';
import type { IconName } from '@/components/icon';
import { type Period, periodRange } from '@/features/accounts';
import { report } from '@/feedback';

/** What an entry keeps of its place. */
export type PlaceRef = Pick<Place, 'id' | 'name' | 'type' | 'color' | 'image' | 'archivedAt'>;

export const PLACE_TYPES: PlaceType[] = ['home', 'work', 'travel', 'custom'];
export const TYPE_ICON: Record<PlaceType, IconName> = {
  home: 'home',
  work: 'bag',
  travel: 'plane',
  custom: 'place',
};
/** The six colours of the place form (design `colors`), Forest first as the default. */
export const PLACE_COLORS = {
  forest: '#1e7756',
  ocean: '#346cb0',
  plum: '#8352ac',
  berry: '#b44566',
  clay: '#bd522a',
  honey: '#966512',
} as const;

export const typeOf = (p: Pick<Place, 'type'>): PlaceType => p.type ?? 'custom';
export const colorOf = (p: Pick<Place, 'color'>) => p.color || PLACE_COLORS.forest;

export function matchesPlace(p: Place, query: string, type?: PlaceType | null) {
  const q = query.trim().toLocaleLowerCase();
  return (
    (!type || typeOf(p) === type) &&
    `${p.name} ${p.description ?? ''}`.toLocaleLowerCase().includes(q)
  );
}

/** The two active places used most recently (design "Recently used"). */
export const recentPlaces = (places: Place[]) =>
  places
    .filter((p) => !p.archivedAt && p.lastUsedAt)
    .sort((a, b) => String(b.lastUsedAt).localeCompare(String(a.lastUsedAt)))
    .slice(0, 2);

export const byName = (a: Place, b: Place) => a.name.localeCompare(b.name);

/** The profile's places with how often each was used, reloaded on focus. */
export function usePlaces(includeArchived = false) {
  // Opens on the saved copy while the fresh one is on its way.
  const [places, setPlaces] = useState(() => api.peek('/places', { query: { includeArchived } }));
  const load = useCallback(async () => {
    try {
      setPlaces((await api.get('/places', { query: { includeArchived } })).data);
    } catch (e) {
      report(e);
    }
  }, [includeArchived]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { places, reload: load };
}

export function usePlace(id: string, saved = false) {
  // `saved`: open on the saved copy or the list's row. Only for pages that show: a form or a
  // money screen starts from the fresh record, so nothing old is saved over new.
  const [place, setPlace] = useState(() =>
    saved
      ? (api.peek('/places/{id}', { params: { id } }) ??
        api.peek('/places', { query: { includeArchived: false } })?.find((p) => p.id === id))
      : undefined,
  );
  const load = useCallback(async () => {
    try {
      setPlace((await api.get('/places/{id}', { params: { id } })).data);
    } catch (e) {
      report(e);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { place, reload: load };
}

/** Totals and spending by category at a place for a period, reloaded on focus. */
export function usePlaceSummary(id: string, period: Period = 'all') {
  const [summary, setSummary] = useState<PlaceSummary>();
  useFocusEffect(
    useCallback(() => {
      api
        .get('/places/{id}/summary', { params: { id }, query: periodRange(period) })
        .then((r) => setSummary(r.data), report);
    }, [id, period]),
  );
  return summary;
}

/* A place created from the entry picker, handed back to the form that opened it. */
let created: Place | undefined;
export const handBackPlace = (p: Place) => {
  created = p;
};
export function takeCreatedPlace() {
  const p = created;
  created = undefined;
  return p;
}
