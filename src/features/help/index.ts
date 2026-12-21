import type { SpotName } from '@/art';
import type { IconName } from '@/components/icon';
import type { Tint } from '@/features/home';
import type { en } from '@/i18n/en';
import { type Lang, type TKey, translate } from '@/i18n/translate';
import { readPrefs, writePrefs } from '@/lib/prefs';

export type TopicId = keyof (typeof en)['help']['topics'];
/** The groups of the Help centre (design help.js `groups`). */
export const GROUPS = ['money', 'aside', 'people', 'order'] as const;
export type GroupId = (typeof GROUPS)[number];

type Topic = {
  group: GroupId;
  art: SpotName;
  /** The idea as a picture: one balance by purpose, or one entry with its labels. */
  show?: 'split' | 'labels';
  /** Icon and tint of each point; its words are at `help.topics.<id>.p1`, `p1Text`… */
  points: [IconName, Tint][];
  related: TopicId[];
};

/** Help topics (design help.js `topics`), in the order of their group. */
export const TOPICS: Record<TopicId, Topic> = {
  accounts: {
    group: 'money',
    art: 'safe',
    points: [
      ['wallet', 'mint'],
      ['shield', 'sky'],
      ['star', 'gold'],
    ],
    related: ['transfer', 'reconcile'],
  },
  record: {
    group: 'money',
    art: 'ledger',
    points: [
      ['outgoing', 'gold'],
      ['incoming', 'mint'],
      ['list', 'lilac'],
    ],
    related: ['labels', 'templates'],
  },
  transfer: {
    group: 'money',
    art: 'swap',
    points: [
      ['swap', 'sky'],
      ['chart', 'mint'],
      ['coin', 'gold'],
    ],
    related: ['accounts', 'reconcile'],
  },
  reconcile: {
    group: 'money',
    art: 'scale',
    points: [
      ['eye', 'sky'],
      ['edit', 'gold'],
      ['ledger', 'mint'],
    ],
    related: ['accounts', 'record'],
  },
  funds: {
    group: 'aside',
    art: 'envelopes',
    show: 'split',
    points: [
      ['coin', 'gold'],
      ['outgoing', 'rose'],
      ['grow', 'mint'],
    ],
    related: ['unallocated', 'shared', 'split'],
  },
  unallocated: {
    group: 'aside',
    art: 'sprout',
    show: 'split',
    points: [
      ['shield', 'mint'],
      ['wallet', 'stone'],
      ['open', 'gold'],
    ],
    related: ['funds', 'split'],
  },
  split: {
    group: 'aside',
    art: 'abacus',
    points: [
      ['outgoing', 'gold'],
      ['plus', 'mint'],
      ['lock', 'stone'],
    ],
    related: ['funds', 'unallocated'],
  },
  lending: {
    group: 'people',
    art: 'loan',
    points: [
      ['outgoing', 'gold'],
      ['incoming', 'mint'],
      ['swap', 'sky'],
      ['chart', 'lilac'],
    ],
    related: ['writeoff', 'shared'],
  },
  writeoff: {
    group: 'people',
    art: 'check',
    points: [
      ['edit', 'stone'],
      ['swap', 'sky'],
      ['clock', 'mint'],
    ],
    related: ['lending'],
  },
  shared: {
    group: 'people',
    art: 'pot',
    points: [
      ['incoming', 'mint'],
      ['outgoing', 'gold'],
      ['refund', 'lilac'],
      ['shield', 'sky'],
    ],
    related: ['funds', 'lending'],
  },
  labels: {
    group: 'order',
    art: 'label',
    show: 'labels',
    points: [
      ['grid', 'sky'],
      ['hashtag', 'gold'],
      ['folder', 'mint'],
    ],
    related: ['collections', 'record'],
  },
  collections: {
    group: 'order',
    art: 'album',
    points: [
      ['plus', 'mint'],
      ['chart', 'sky'],
      ['check', 'gold'],
    ],
    related: ['focus', 'labels'],
  },
  focus: {
    group: 'order',
    art: 'target',
    points: [
      ['focus', 'gold'],
      ['clock', 'sky'],
      ['close', 'stone'],
    ],
    related: ['collections'],
  },
  templates: {
    group: 'order',
    art: 'slips',
    points: [
      ['list', 'lilac'],
      ['check', 'mint'],
      ['star', 'gold'],
    ],
    related: ['record'],
  },
  profiles: {
    group: 'order',
    art: 'devices',
    points: [
      ['user', 'mint'],
      ['swap', 'sky'],
      ['lock', 'gold'],
    ],
    related: ['archive'],
  },
  archive: {
    group: 'order',
    art: 'crate',
    points: [
      ['archive', 'gold'],
      ['open', 'mint'],
      ['bin', 'rose'],
    ],
    related: ['accounts', 'profiles'],
  },
};
export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];
export const POPULAR: TopicId[] = ['unallocated', 'reconcile', 'labels', 'archive'];

/** Title and text of the point `i` (from 0) of a topic. Topics have three or four. */
export const pointKeys = (id: TopicId, i: number): [TKey, TKey] => [
  `help.topics.${id}.p${i + 1}` as TKey,
  `help.topics.${id}.p${i + 1}Text` as TKey,
];

/* ---------- Search ---------- */

const split = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
// Words that say nothing about the topic, so a whole question can be typed.
const FILLER: Record<Lang, Set<string>> = {
  en: new Set(
    split(
      'an the my me you your is are was do does did how what why when where which to of in on for from and or with can cant can’t could it this that have',
    ),
  ),
  fr: new Set(
    split(
      'le la les un une des du de mon ma mes je tu vous votre vos est sont ai ce cet cette ça que qui quoi quel quelle comment pourquoi quand où dans sur pour par avec et ou en au aux puis peux peut ne pas il elle on se qu’est',
    ),
  ),
};
const plain = (text: string, lang: Lang) =>
  split(text).filter((w) => w.length > 1 && !FILLER[lang].has(w));

/** Letters added, missing, changed or swapped between two words. */
function typos(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
// A longer ending counts (accounts, lending), another word does not (passé, passeport).
const same = (w: string, token: string) =>
  token.includes(w) || (token.length > 3 && w.startsWith(token) && w.length - token.length <= 3);
/** Short words must be exact; the start of a longer word counts, so results hold while typing. */
const distance = (w: string, token: string) =>
  w.length < 4 || token.length < 4
    ? 9
    : Math.min(typos(w, token), w.length > 4 ? typos(w, token.slice(0, w.length)) : 9);

type Entry = { id: TopicId; title: string[]; text: string[] };
const indexes: Partial<Record<Lang, Entry[]>> = {};
function indexOf(lang: Lang) {
  indexes[lang] ??= TOPIC_IDS.map((id) => {
    const words = (...keys: TKey[]) => plain(keys.map((k) => translate(lang, k)).join(' '), lang);
    const points = TOPICS[id].points.flatMap((_, i) => pointKeys(id, i));
    return {
      id,
      title: words(`help.topics.${id}.title`),
      text: words(`help.topics.${id}.lead`, `help.topics.${id}.words`, ...points),
    };
  });
  return indexes[lang];
}

/**
 * Topics matching the most words of a question, titles first. A word found nowhere is read as its
 * nearest spelling, and then `exact` is false. `ids` is null when the question has no word to look for.
 */
export function findTopics(q: string, lang: Lang): { ids: TopicId[] | null; exact: boolean } {
  const words = plain(q, lang);
  if (!words.length) return { ids: null, exact: true };
  const index = indexOf(lang);
  let exact = true;
  const hits = new Map<TopicId, { count: number; score: number }>();
  for (const w of words) {
    const look = (test: (w: string, token: string) => boolean) =>
      index
        .map((t) => ({
          id: t.id,
          score: t.title.some((x) => test(w, x)) ? 3 : t.text.some((x) => test(w, x)) ? 1 : 0,
        }))
        .filter((r) => r.score);
    let found = look(same);
    if (!found.length) {
      // Only the nearest spelling, or "ammount" would also bring up "account".
      const nearest = Math.min(
        ...index.flatMap((t) => [...t.title, ...t.text]).map((x) => distance(w, x)),
      );
      if (nearest <= (w.length < 7 ? 1 : 2)) found = look((a, b) => distance(a, b) === nearest);
      exact = false;
    }
    for (const { id, score } of found) {
      const hit = hits.get(id) ?? { count: 0, score: 0 };
      hits.set(id, { count: hit.count + 1, score: hit.score + score });
    }
  }
  const best = Math.max(0, ...[...hits.values()].map((h) => h.count));
  const ids = [...hits]
    .filter(([, h]) => h.count === best)
    .sort((a, b) => b[1].score - a[1].score)
    .map(([id]) => id);
  return { ids, exact: exact && best === words.length };
}

/* ---------- What was already shown once ---------- */

export type Seen = 'tour' | 'funds' | 'shared' | 'collections' | 'templates';

export const hasSeen = (what: Seen) => readPrefs().seen.includes(what);

export function markSeen(what: Seen) {
  if (hasSeen(what)) return;
  try {
    writePrefs({ seen: [...readPrefs().seen, what] });
  } catch {
    // Shown again next time.
  }
}

/* ---------- Contact ---------- */

/** Where support answers, from the build's settings (.env.example); a way that is not set is not offered. */
export const SUPPORT = {
  email: process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? '',
  whatsapp: process.env.EXPO_PUBLIC_SUPPORT_WHATSAPP ?? '',
};
