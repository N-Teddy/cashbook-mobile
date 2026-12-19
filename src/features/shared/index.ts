import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, type SharedEntry, type SharedFund } from '@/api';
import type { IconName } from '@/components/icon';
import type { Tint } from '@/features/home';
import { report } from '@/feedback';

export type EntryKind = SharedEntry['type'];

/** Looks offered for a shared fund (design looks / sfStyle). */
export const SHARED_LOOKS: { icon: IconName; color: Tint }[] = [
  { icon: 'plane', color: 'sky' },
  { icon: 'folder', color: 'lilac' },
  { icon: 'bag', color: 'rose' },
  { icon: 'star', color: 'gold' },
  { icon: 'shield', color: 'mint' },
  { icon: 'wallet', color: 'stone' },
];

/** What FundMark needs to draw a shared fund. */
export const markOf = (f: Pick<SharedFund, 'icon' | 'color'>) => ({
  type: 'custom' as const,
  icon: f.icon ?? 'star',
  color: f.color ?? 'gold',
});

export const isClosed = (f: Pick<SharedFund, 'status'>) => f.status !== 'open';
export const goalOf = (f: Pick<SharedFund, 'targetAmount'>) => Number(f.targetAmount ?? 0);
/** Money raised after refunds, what the target is measured against (design progress()). */
export const raisedOf = (f: SharedFund) => f.totalCollected - f.totalRefunded;
export const amountOf = (e: SharedEntry) => Math.abs(Number(e.amount));

/** Who an entry is about. `key` tells contributors apart; typed names match without case. */
export type Who = {
  key: string;
  name: string;
  image: string | null;
  temporary: boolean;
  personId?: string;
  contributorProfileId?: string;
  tempContributorName?: string;
};

export function whoOf(e: SharedEntry): Who | null {
  if (e.personId)
    return {
      key: `c:${e.personId}`,
      name: e.person?.name ?? '',
      image: e.person?.image ?? null,
      temporary: false,
      personId: e.personId,
    };
  if (e.contributorProfileId)
    return {
      key: `p:${e.contributorProfileId}`,
      name: e.contributorProfile?.name ?? '',
      image: e.contributorProfile?.avatarUrl ?? null,
      temporary: false,
      contributorProfileId: e.contributorProfileId,
    };
  const name = e.tempContributorName?.trim();
  return name
    ? {
        key: `t:${name.toLowerCase()}`,
        name,
        image: null,
        temporary: true,
        tempContributorName: name,
      }
    : null;
}

/** The body fields that name a person in a contribution, withdrawal or refund. */
export const whoBody = (w: Who) =>
  w.personId
    ? { personId: w.personId }
    : w.contributorProfileId
      ? { contributorProfileId: w.contributorProfileId }
      : { tempContributorName: w.tempContributorName ?? w.name };

export type Member = Who & {
  count: number;
  paid: number;
  returned: number;
  /** Refundable: paid minus refunded. */
  left: number;
  entries: SharedEntry[];
};

/** Everyone who contributed, in order of their latest entry, with their totals (design summary()). */
export function membersOf(f: SharedFund): Member[] {
  const byKey = new Map<string, Member>();
  for (const e of f.contributions) {
    const who = whoOf(e);
    if (!who || e.type === 'withdrawal') continue;
    const m = byKey.get(who.key) ?? {
      ...who,
      count: 0,
      paid: 0,
      returned: 0,
      left: 0,
      entries: [],
    };
    m.entries.push(e);
    if (e.type === 'contribution') {
      m.count += 1;
      m.paid += amountOf(e);
    } else m.returned += amountOf(e);
    m.left = m.paid - m.returned;
    byKey.set(who.key, m);
  }
  return [...byKey.values()].filter((m) => m.count > 0);
}

export const matchText = (text: (string | null | undefined)[], q: string) =>
  text.join(' ').toLowerCase().includes(q.trim().toLowerCase());

export const matchesFund = (f: SharedFund, q: string) =>
  matchText([f.name, f.description, ...membersOf(f).map((m) => m.name)], q);

/** The profile's shared funds, newest first, reloaded each time the screen comes into view. */
export function useSharedFunds(includeArchived = false) {
  const [funds, setFunds] = useState<SharedFund[]>();
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setFunds((await api.get('/shared-funds', { query: { includeArchived } })).data);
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
  return { funds, failed, reload: load };
}

/** One shared fund with all its entries, newest first, reloaded on focus. */
export function useSharedFund(id: string) {
  const [fund, setFund] = useState<SharedFund>();
  const load = useCallback(async () => {
    try {
      setFund((await api.get('/shared-funds/{id}', { params: { id } })).data);
    } catch (e) {
      report(e);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { fund, reload: load };
}
