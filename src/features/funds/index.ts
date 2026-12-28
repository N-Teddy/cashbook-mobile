import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { type Account, api, type Fund, type FundBreakdown, type FundType } from '@/api';
import type { IconName } from '@/components/icon';
import { ICON_PATHS } from '@/components/icon-paths';
import { TINTS } from '@/features/accounts';
import type { Tint } from '@/features/home';
import { report } from '@/feedback';

/** Fund types offered when creating, with their default icon and tint (design `kinds`). */
export const FUND_TYPES = [
  'personal',
  'restricted',
  'project',
  'travel',
  'business',
  'custom',
] as const;

const KIND: Record<FundType, { icon: IconName; tint: Tint }> = {
  personal: { icon: 'wallet', tint: 'mint' },
  restricted: { icon: 'shield', tint: 'gold' },
  project: { icon: 'folder', tint: 'lilac' },
  travel: { icon: 'plane', tint: 'sky' },
  business: { icon: 'bag', tint: 'rose' },
  custom: { icon: 'star', tint: 'mint' },
  shared: { icon: 'shared', tint: 'sky' },
};
export const kindLook = (type: FundType) => KIND[type] ?? KIND.custom;

/** Icons offered in the appearance sheet (design fStyle). */
export const FUND_ICONS: IconName[] = [
  'shield',
  'home',
  'plane',
  'book',
  'bag',
  'car',
  'basket',
  'gift',
  'star',
  'wallet',
  'folder',
  'coin',
];

/** Tint and icon of a fund: its own choice when set, else the defaults of its type. */
export function lookOf(f: Pick<Fund, 'type' | 'icon' | 'color'>): { tint: Tint; icon: IconName } {
  const kind = kindLook(f.type);
  return {
    tint: TINTS.includes(f.color as Tint) ? (f.color as Tint) : kind.tint,
    icon: f.icon && f.icon in ICON_PATHS ? (f.icon as IconName) : kind.icon,
  };
}

export const balanceOf = (f: Pick<Fund, 'currentBalance'>) => Number(f.currentBalance ?? 0);
export const goalOf = (f: Pick<Fund, 'goalAmount'>) => Number(f.goalAmount ?? 0);

/** Share of the savings target reached, 0 to 100, rounded down so 100 means reached. */
export const goalPercent = (balance: number, goal: number) =>
  goal > 0 ? Math.min(100, Math.max(0, Math.floor((100 * balance) / goal))) : 0;

const SWATCHES = ['#86e2b5', '#ffcb75', '#9ccaff', '#f69a89', '#d8b6fd', '#efbce3', '#a9dded'];

/**
 * The funds that hold money, largest first, for the balance cards of My money (design balanceCard()).
 * A fund's colour follows its place among all funds, so it is the same on every card.
 */
export const fundParts = (funds: Fund[], held: (f: Fund) => number) =>
  funds
    .map((f, i) => ({
      id: f.id,
      name: f.name,
      icon: lookOf(f).icon,
      color: SWATCHES[i % SWATCHES.length],
      amount: held(f),
    }))
    .filter((p) => p.amount > 0)
    .sort((a, b) => b.amount - a.amount);
export type FundPart = ReturnType<typeof fundParts>[number];

export function matchesFund(f: Fund, query: string, type?: FundType) {
  return (
    (!type || f.type === type) &&
    f.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
  );
}

/** Why a fund cannot be archived or deleted yet, in the order the design asks (fund:remove). */
export function removeStep(
  f: Fund,
  others: number,
  want: 'archive' | 'delete',
  entries: number,
): 'replace' | 'remaining' | 'used' | 'archive' | 'delete' {
  if (f.isDefault && others > 0) return 'replace';
  if (balanceOf(f) !== 0) return 'remaining';
  if (want === 'archive') return 'archive';
  return entries ? 'used' : 'delete';
}

/** What a movement does with money (design `actions`). */
export const MOVES = ['allocate', 'deposit', 'spend', 'transfer', 'shift', 'release'] as const;
export type Move = (typeof MOVES)[number];
export const moveOf = (v: unknown): Move => (MOVES.includes(v as Move) ? (v as Move) : 'allocate');

/** Money of an account that no fund holds. */
export const freeIn = (a: Account) =>
  Number(a.currentBalance ?? 0) - Number(a.allocatedBalance ?? 0);

/** The profile's funds, default first, reloaded each time the screen comes into view. */
export function useFunds(includeArchived = false) {
  // Opens on the saved copy while the fresh one is on its way.
  const [funds, setFunds] = useState(() => api.peek('/funds', { query: { includeArchived } }));
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setFunds((await api.get('/funds', { query: { includeArchived } })).data);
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

const held = (b?: FundBreakdown) => b?.accountBreakdown.filter((p) => p.allocatedAmount > 0);

/** One fund and the accounts that hold its money, reloaded on focus. */
export function useFund(id: string, saved = false) {
  // `saved`: open on the saved copy or the list's row. Only for pages that show: a form or a
  // money screen starts from the fresh record, so nothing old is saved over new.
  const [fund, setFund] = useState(() =>
    saved
      ? (api.peek('/funds/{id}', { params: { id } }) ??
        api.peek('/funds', { query: { includeArchived: false } })?.find((f) => f.id === id))
      : undefined,
  );
  const [parts, setParts] = useState(() =>
    saved ? held(api.peek('/funds/{id}/breakdown', { params: { id } })) : undefined,
  );
  const load = useCallback(async () => {
    try {
      const [f, b] = await Promise.all([
        api.get('/funds/{id}', { params: { id } }),
        api.get('/funds/{id}/breakdown', { params: { id } }),
      ]);
      setFund(f.data);
      setParts(held(b.data));
    } catch (e) {
      report(e);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { fund, parts, reload: load };
}

/**
 * Active funds and what each holds in every account (fundId -> accountId -> amount).
 * shortcut: one breakdown call per fund, fine for a handful; add an API route if profiles keep many funds.
 */
export function useFundShares() {
  const { funds } = useFunds();
  const [shares, setShares] = useState<Record<string, Record<string, number>>>();
  useEffect(() => {
    if (!funds) return;
    let live = true;
    Promise.all(funds.map((f) => api.get('/funds/{id}/breakdown', { params: { id: f.id } }))).then(
      (rs) => {
        if (!live) return;
        setShares(
          Object.fromEntries(
            funds.map((f, i) => [
              f.id,
              Object.fromEntries(
                rs[i].data.accountBreakdown.map((p) => [p.accountId, p.allocatedAmount]),
              ),
            ]),
          ),
        );
      },
      report,
    );
    return () => {
      live = false;
    };
  }, [funds]);
  return { funds, shares };
}
