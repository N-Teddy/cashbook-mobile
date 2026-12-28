import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  type Account,
  api,
  type Category,
  type CollectionPolicy,
  type Fund,
  type Person,
  type Tag,
  type Template,
  type TemplateKind,
} from '@/api';
import { isOpen } from '@/features/collections';
import { type Labels, NO_LABELS } from '@/features/labels/fields';
import { report } from '@/feedback';
import { toAmount } from '@/lib/format';

/** The two steps of a new template, for FlowHead. */
export const FORM_STEPS = ['templates.steps.type', 'templates.steps.details'] as const;
export const KINDS: TemplateKind[] = ['expense', 'income', 'gift', 'transfer'];
export const POLICIES: CollectionPolicy[] = ['focus', 'specific', 'none'];

/** What a template form edits, and what one use of a template records. */
export type Draft = {
  name: string;
  kind: TemplateKind;
  received: boolean;
  /** Typed text; empty means "enter amount each time". */
  amount: string;
  account: Account | null;
  to: Account | null;
  person: Person | null;
  fund: Fund | null;
  labels: Labels;
  policy: CollectionPolicy;
  note: string;
  favorite: boolean;
};

export const freshDraft = (kind: TemplateKind = 'expense'): Draft => ({
  name: '',
  kind,
  received: false,
  amount: '',
  account: null,
  to: null,
  person: null,
  fund: null,
  labels: NO_LABELS,
  policy: kind === 'transfer' ? 'none' : 'focus',
  note: '',
  favorite: false,
});

export const isIncoming = (d: Pick<Draft, 'kind' | 'received'>) =>
  d.kind === 'income' || (d.kind === 'gift' && d.received);
/** The categories that fit: transfers have none of their own. */
export const entryOf = (d: Pick<Draft, 'kind' | 'received'>) =>
  d.kind === 'transfer' ? undefined : isIncoming(d) ? 'income' : 'expense';
export const amountOf = (d: Pick<Draft, 'amount'>) => toAmount(d.amount || '0');

/** A template keeps its tags' slugs only: the tags themselves, as far as they are known. */
export const namedTags = (slugs: string[] | null | undefined, tags?: Tag[]) =>
  (slugs ?? []).map(
    (slug) => tags?.find((x) => x.slug === slug) ?? { slug, name: slug, color: null },
  );

type Lists = { accounts?: Account[]; people?: Person[]; funds?: Fund[]; tags?: Tag[] };

/** A template as a draft, with the freshest account, person, fund and tag rows. */
export function draftOf(t: Template, lists: Lists): Draft {
  const find = <T extends { id: string }>(
    list: T[] | undefined,
    id: string | null,
    row: T | null,
  ) => (id && list?.find((x) => x.id === id)) || row;
  return {
    name: t.name,
    kind: t.type,
    received: t.received,
    amount: t.amount && Number(t.amount) ? String(Number(t.amount)) : '',
    account: find(lists.accounts, t.accountId, t.account),
    to: find(lists.accounts, t.toAccountId, t.toAccount),
    person: find(lists.people, t.personId, t.person),
    fund: find(lists.funds, t.fundId, t.fund),
    labels: {
      category: t.category,
      tags: namedTags(t.tagSlugs, lists.tags),
      place: t.place,
      collection: t.collectionPolicy === 'specific' ? t.collection : null,
    },
    policy: t.collectionPolicy,
    note: t.description ?? '',
    favorite: t.favorite,
  };
}

/** POST / PATCH /templates. */
export function templateBody(d: Draft) {
  const transfer = d.kind === 'transfer';
  const specific = d.policy === 'specific' && !!d.labels.collection;
  return {
    name: d.name.trim(),
    type: d.kind,
    amount: amountOf(d) || null,
    accountId: d.account?.id ?? null,
    toAccountId: transfer ? (d.to?.id ?? null) : null,
    personId: d.kind === 'gift' ? (d.person?.id ?? null) : null,
    received: d.kind === 'gift' && d.received,
    fundId: transfer ? null : (d.fund?.id ?? null),
    categorySlug: transfer ? null : (d.labels.category?.slug ?? null),
    tagSlugs: d.labels.tags.map((x) => x.slug),
    placeId: d.labels.place?.id ?? null,
    collectionId: specific ? (d.labels.collection?.id ?? null) : null,
    collectionPolicy: specific ? 'specific' : d.policy === 'specific' ? 'none' : d.policy,
    description: d.note.trim() || null,
    favorite: d.favorite,
  };
}

/** POST /templates/{id}/execute: everything chosen on the entry form, for this use only. */
export function executeBody(d: Draft, date: string) {
  return {
    amount: amountOf(d),
    date,
    accountId: d.account?.id,
    ...(d.kind === 'transfer' ? { toAccountId: d.to?.id } : {}),
    ...(d.kind === 'gift' ? { personId: d.person?.id, received: d.received } : {}),
    fundId: d.fund?.id ?? null,
    categorySlug: d.labels.category?.slug ?? null,
    tagSlugs: d.labels.tags.map((x) => x.slug),
    placeId: d.labels.place?.id ?? null,
    collectionId: d.labels.collection?.id ?? null,
    ...(d.note.trim() ? { description: d.note.trim() } : {}),
  };
}

/** Everything a use needs before it can be reviewed. */
export const ready = (d: Draft) =>
  amountOf(d) > 0 &&
  !!d.account &&
  (d.kind !== 'transfer' || (!!d.to && d.to.id !== d.account.id)) &&
  (d.kind !== 'gift' || !!d.person);

export type Problem = {
  key: 'account' | 'to' | 'person' | 'fund' | 'place' | 'category' | 'collection' | 'tag';
  name: string;
  slug?: string;
};

/** Saved details that can no longer be used (design tpFix). */
export function problems(d: Draft, categories?: Category[], tags?: Tag[]): Problem[] {
  const out: Problem[] = [];
  for (const key of ['account', 'to', 'person', 'fund'] as const) {
    const x = d[key];
    if (x?.archivedAt) out.push({ key, name: x.name });
  }
  if (d.labels.place?.archivedAt) out.push({ key: 'place', name: d.labels.place.name });
  const category = d.labels.category && categories?.find((c) => c.slug === d.labels.category?.slug);
  if (d.labels.category && categories && (!category || category.archivedAt || category.hidden))
    out.push({ key: 'category', name: d.labels.category.name });
  if (d.labels.collection && !isOpen(d.labels.collection))
    out.push({ key: 'collection', name: d.labels.collection.name });
  for (const tag of d.labels.tags) {
    const full = tags?.find((x) => x.slug === tag.slug);
    if (tags && (!full || full.archivedAt))
      out.push({ key: 'tag', name: tag.name, slug: tag.slug });
  }
  return out;
}

/** The draft without one unavailable detail. */
export function without(d: Draft, p: Problem): Draft {
  if (p.key === 'tag')
    return { ...d, labels: { ...d.labels, tags: d.labels.tags.filter((x) => x.slug !== p.slug) } };
  if (p.key === 'place' || p.key === 'category' || p.key === 'collection')
    return { ...d, labels: { ...d.labels, [p.key]: null } };
  return { ...d, [p.key]: null };
}

/** What each fund holds in each account (fundId -> accountId -> amount). */
export type Shares = Record<string, Record<string, number>>;
/** What a use can spend: the fund's money in the account, or the account's balance. */
export const heldFor = (d: Draft, shares?: Shares) =>
  d.fund && d.account && shares
    ? (shares[d.fund.id]?.[d.account.id] ?? 0)
    : Number(d.account?.currentBalance ?? 0);
/** How much more than that the amount is (incoming money never is). */
export const short = (d: Draft, shares?: Shares) => {
  const held = heldFor(d, shares);
  return !isIncoming(d) && d.account && amountOf(d) > held ? amountOf(d) - held : 0;
};

export const TYPES = ['all', ...KINDS] as const;
export type TypeFilter = (typeof TYPES)[number];
export const SORTS = ['recent', 'used', 'name'] as const;
export type Sort = (typeof SORTS)[number];
export type Filters = {
  type: TypeFilter;
  sort: Sort;
  favorite: boolean;
  accountId: string | null;
  categorySlug: string | null;
  tagSlug: string | null;
};
export const NO_FILTERS: Filters = {
  type: 'all',
  sort: 'recent',
  favorite: false,
  accountId: null,
  categorySlug: null,
  tagSlug: null,
};

/** The list as filtered, searched by name, category or tag (`tags` gives the slugs their names). */
export function arrange(
  list: Template[],
  f: Filters,
  query = '',
  tags?: Pick<Tag, 'slug' | 'name'>[],
) {
  const q = query.trim().replace(/^#/, '').toLocaleLowerCase();
  const tagNames = (t: Template) =>
    (t.tagSlugs ?? []).map((slug) => tags?.find((x) => x.slug === slug)?.name ?? slug);
  const out = list.filter(
    (t) =>
      (f.type === 'all' || t.type === f.type) &&
      (!f.favorite || t.favorite) &&
      (!f.accountId || t.accountId === f.accountId) &&
      (!f.categorySlug || t.categorySlug === f.categorySlug) &&
      (!f.tagSlug || t.tagSlugs?.includes(f.tagSlug)) &&
      [t.name, t.category?.name ?? '', ...tagNames(t)].join('\n').toLocaleLowerCase().includes(q),
  );
  if (f.sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  if (f.sort === 'used') out.sort((a, b) => (b.useCount ?? 0) - (a.useCount ?? 0));
  return out;
}

/** The chooser's "Frequently used": favorites first, then the most used. */
export const frequent = (list: Template[], n = 3) =>
  list
    .filter((t) => !t.archivedAt && (t.favorite || (t.useCount ?? 0) > 0))
    .sort(
      (a, b) => Number(b.favorite) - Number(a.favorite) || (b.useCount ?? 0) - (a.useCount ?? 0),
    )
    .slice(0, n);

/** Starting points (design tpIdeas); categories are matched by slug when the profile has them. */
export const IDEAS = [
  { key: 'transport', kind: 'expense', category: 'transportation', specific: false },
  { key: 'breakfast', kind: 'expense', category: 'food', specific: false },
  { key: 'lunch', kind: 'expense', category: 'food', specific: false },
  { key: 'rent', kind: 'expense', category: 'rent', specific: true },
  { key: 'internet', kind: 'expense', category: 'utilities', specific: true },
  { key: 'salary', kind: 'income', category: 'salary', specific: true },
] as const;
export type IdeaKey = (typeof IDEAS)[number]['key'];

/* "Already recorded?" (design tpDuplicate): the last use, kept while the app runs. */
type Last = {
  id: string;
  amount: number;
  accountId: string;
  day: string;
  at: number;
  txId: string;
};
let last: Last | undefined;
export const remember = (id: string, d: Draft, day: string, txId: string, now = Date.now()) => {
  last = { id, amount: amountOf(d), accountId: d.account?.id ?? '', day, at: now, txId };
};
/** The entry just recorded from the same template with the same amount, account and day. */
export const repeated = (id: string, d: Draft, day: string, now = Date.now()) =>
  last &&
  last.id === id &&
  last.amount === amountOf(d) &&
  last.accountId === d.account?.id &&
  last.day === day &&
  now - last.at < 120_000
    ? last.txId
    : undefined;

export function useTemplates(archived = false) {
  // Opens on the saved copy while the fresh one is on its way.
  const [templates, setTemplates] = useState(() => {
    const all = api.peek('/templates', { query: { includeArchived: archived } });
    return archived ? all?.filter((t) => t.archivedAt) : all;
  });
  const load = useCallback(async () => {
    try {
      const all = (await api.get('/templates', { query: { includeArchived: archived } })).data;
      setTemplates(archived ? all.filter((t) => t.archivedAt) : all);
    } catch (e) {
      report(e);
    }
  }, [archived]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { templates, reload: load };
}

export function useTemplate(id: string, saved = false) {
  // `saved`: open on the saved copy or the list's row. Only for pages that show: a form or a
  // money screen starts from the fresh record, so nothing old is saved over new.
  const [template, setTemplate] = useState(() =>
    saved
      ? (api.peek('/templates/{id}', { params: { id } }) ??
        api.peek('/templates', { query: { includeArchived: false } })?.find((t) => t.id === id))
      : undefined,
  );
  const load = useCallback(async () => {
    try {
      setTemplate((await api.get('/templates/{id}', { params: { id } })).data);
    } catch (e) {
      report(e);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { template, reload: load };
}
