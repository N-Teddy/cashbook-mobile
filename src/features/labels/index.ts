import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, type Category, type Tag } from '@/api';
import type { IconName } from '@/components/icon';
import { ICON_PATHS } from '@/components/icon-paths';
import { report } from '@/feedback';

/** Categories and tags share their screens (design organize.js); `kind` says which one. */
export type Kind = 'category' | 'tag';
export const kindOf = (v: unknown): Kind => (v === 'tag' ? 'tag' : 'category');
export type Label = Category | Tag;
export const isCategory = (x: Label): x is Category => 'purpose' in x;
export const pathOf = (kind: Kind) => (kind === 'category' ? '/categories' : '/tags');

/** The design's twelve colours; the first five show in the short palette. */
export const COLORS = [
  '#197654',
  '#3577BE',
  '#8056BC',
  '#CE6837',
  '#BB466A',
  '#A47214',
  '#21878B',
  '#5B7050',
  '#955835',
  '#C04138',
  '#505EB6',
  '#456072',
];

export const ICONS: IconName[] = [
  'basket',
  'cutlery',
  'coffee',
  'home',
  'car',
  'bag',
  'cash',
  'wallet',
  'book',
  'health',
  'film',
  'plane',
  'wifi',
  'bolt',
  'gift',
  'camera',
  'cart',
  'mobile',
  'bank',
  'card',
  'grow',
  'people',
  'shared',
  'place',
  'clock',
  'sun',
  'globe',
  'folder',
  'star',
  'user',
];

// The API's default categories were seeded with another icon set's names.
const SEEDED: Record<string, IconName> = {
  utensils: 'cutlery',
  zap: 'bolt',
  'heart-pulse': 'health',
  'shopping-bag': 'cart',
  'trending-up': 'grow',
};

export function iconOf(category: Pick<Category, 'icon'>): IconName {
  const name = category.icon ? (SEEDED[category.icon] ?? category.icon) : 'grid';
  return name in ICON_PATHS ? (name as IconName) : 'grid';
}

export const isHex = (v: string) => /^#[a-f0-9]{6}$/i.test(v);

/** The label's colour; tags without one (defaults, older tags) get a steady pick from the palette. */
export function colorOf(x: { slug: string; color?: string | null }): string {
  if (x.color && isHex(x.color)) return x.color;
  let sum = 0;
  for (const c of x.slug) sum += c.charCodeAt(0);
  return COLORS[sum % COLORS.length];
}

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** `share` of colour a over colour b (CSS color-mix in srgb), both as #rrggbb. */
export function mix(a: string, b: string, share: number): string {
  const [x, y] = [channels(a), channels(b)];
  return `#${x
    .map((v, i) =>
      Math.round(v * share + y[i] * (1 - share))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

// The spectrum of "Custom colour": hues from left to right, light to dark from top to bottom.
const SATURATION = 0.65;
const [LIGHT, DARK] = [0.85, 0.15];

/** The colour at a point of the spectrum, both from 0 to 1. */
export function spectrumColor(x: number, y: number): string {
  const l = LIGHT - (LIGHT - DARK) * y;
  const a = SATURATION * Math.min(l, 1 - l);
  return `#${[0, 8, 4]
    .map((n) => {
      const k = (n + x * 12) % 12;
      const v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(v * 255)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

/** Where a colour sits on the spectrum. */
export function spectrumSpot(hex: string): { x: number; y: number } {
  const [r, g, b] = channels(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const hue = !d
    ? 0
    : max === r
      ? ((g - b) / d + 6) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  const y = (LIGHT - (max - d / 2)) / (LIGHT - DARK);
  return { x: hue / 6, y: Math.min(1, Math.max(0, y)) };
}

/** Background and ink of a mark or chip from its accent (design .oIcon / .oChip, light and night). */
export const markColors = (accent: string, dark: boolean, paper: string) =>
  dark
    ? { bg: mix(accent, '#22362e', 0.25), fg: mix(accent, '#ffffff', 0.35) }
    : { bg: mix(accent, paper, 0.14), fg: mix(accent, '#102922', 0.83) };

export const isDefault = (x: Label) => !x.profileId;
/** Offered for new entries: not archived and not hidden in this profile. */
export const isActive = (x: Label) => !x.archivedAt && !x.hidden;
export const statusOf = (x: Label) =>
  x.archivedAt ? 'archived' : x.hidden ? 'hidden' : isDefault(x) ? 'default' : 'custom';
export const uses = (x: Label) => x.transactionCount ?? 0;

export const norm = (v: string) => v.trim().toLocaleLowerCase();
export const matchesName = (x: Label, q: string) => norm(x.name).includes(norm(q));

/** Another label with the same name, whatever its state (design save(): match → duplicate). */
export function findDuplicate<T extends Label>(list: T[], name: string, except?: string) {
  return list.find((x) => norm(x.name) === norm(name) && x.slug !== except);
}

/** A category is offered for an entry unless it is for the other direction only. */
export const offeredFor = (c: Category, entry: 'income' | 'expense') =>
  c.purpose === 'both' || c.purpose === entry;

/** The most used first, unused ones left out (design "Frequently used"). */
export function frequent<T extends Label>(list: T[], max = 3): T[] {
  return list
    .filter((x) => uses(x) > 0)
    .sort((a, b) => uses(b) - uses(a))
    .slice(0, max);
}

/** Categories used most recently (design "Recently used" in the picker). */
export function recent(list: Category[], max = 3): Category[] {
  return list
    .filter((c) => c.lastUsedAt)
    .sort((a, b) => String(b.lastUsedAt).localeCompare(String(a.lastUsedAt)))
    .slice(0, max);
}

/** The month `back` months before `now`, as the dates the transaction filters take. */
export function monthRange(back: number, now = new Date()) {
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const first = new Date(now.getFullYear(), now.getMonth() - back, 1);
  const last = new Date(now.getFullYear(), now.getMonth() - back + 1, 0);
  return { first, startDate: iso(first), endDate: iso(last) };
}

const loadCategories = () =>
  api.get('/categories', { query: { includeArchived: true } }).then((r) => r.data);
const loadTags = () => api.get('/tags', { query: { includeArchived: true } }).then((r) => r.data);
const savedCategories = () => api.peek('/categories', { query: { includeArchived: true } });
const savedTags = () => api.peek('/tags', { query: { includeArchived: true } });

function useList<T>(load: () => Promise<T[]>, saved: () => T[] | undefined) {
  // Opens on the saved copy while the fresh one is on its way.
  const [items, setItems] = useState(saved);
  const [failed, setFailed] = useState(false);
  const reload = useCallback(async () => {
    try {
      const data = await load();
      setItems(data);
      setFailed(false);
      return data;
    } catch (e) {
      report(e);
      setFailed(true);
      return undefined;
    }
  }, [load]);
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );
  return { items, failed, reload };
}

/** Every category the profile can see, archived and hidden ones included; reloads on focus. */
export const useCategories = () => useList<Category>(loadCategories, savedCategories);
export const useTags = () => useList<Tag>(loadTags, savedTags);
/** The list of one kind, for the screens both kinds share. */
export const useLabels = (kind: Kind) =>
  useList<Label>(
    kind === 'category' ? loadCategories : loadTags,
    kind === 'category' ? savedCategories : savedTags,
  );

/** Archive, restore, hide or show a label. */
export const setState = (
  kind: Kind,
  slug: string,
  action: 'archive' | 'unarchive' | 'hide' | 'unhide',
) => api.post(`${pathOf(kind)}/{slug}/${action}`, { params: { slug } });

/** Make an archived or hidden label usable again (design "Restore and use" / "Show and use"). */
export async function revive<T extends Label>(kind: Kind, x: T): Promise<T> {
  if (x.archivedAt) await setState(kind, x.slug, 'unarchive');
  if (x.hidden) await setState(kind, x.slug, 'unhide');
  return { ...x, archivedAt: null, hidden: false };
}

/* ---------- A label created from a picker, handed back to the screen that opened it ---------- */

let created: Category | undefined;
export const handBack = (category: Category) => {
  created = category;
};
/** The category created during entry, once. */
export function takeCreated() {
  const c = created;
  created = undefined;
  return c;
}
