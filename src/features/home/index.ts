import { router } from 'expo-router';
import { useSyncExternalStore } from 'react';
import type { Transaction } from '@/api';
import type { IconName } from '@/components/icon';
import { setMoneyTab } from '@/features/funds/tab';
import type { TKey, TParams } from '@/i18n/translate';
import { toDate } from '@/lib/format';
import { type Prefs, readPrefs, writePrefs } from '@/lib/prefs';

export type Tint = 'gold' | 'mint' | 'sky' | 'lilac' | 'rose' | 'stone';

/** Tools that can sit in Quick access (design home.js `modules`). */
export const MODULES = {
  funds: { icon: 'coin', tint: 'gold' },
  collections: { icon: 'folder', tint: 'sky' },
  reports: { icon: 'chart', tint: 'mint' },
  templates: { icon: 'list', tint: 'lilac' },
  shared: { icon: 'shared', tint: 'rose' },
  accounts: { icon: 'wallet', tint: 'mint' },
  categories: { icon: 'grid', tint: 'sky' },
  tags: { icon: 'tag', tint: 'gold' },
  places: { icon: 'place', tint: 'rose' },
} satisfies Record<string, { icon: IconName; tint: Tint }>;
export type ModuleId = keyof typeof MODULES;
/** Spots for tools in Quick access. */
export const SHORTCUTS = 5;
export const TOOL_GROUPS: { title: TKey; ids: ModuleId[] }[] = [
  { title: 'tools.money', ids: ['accounts', 'funds', 'shared', 'reports'] },
  {
    title: 'tools.organization',
    ids: ['collections', 'templates', 'categories', 'tags', 'places'],
  },
];
export const isModule = (id: string): id is ModuleId => id in MODULES;

/** Tint per account type for the cards on Home (design rail). */
export const ACCOUNT_TINT: Record<string, Tint> = {
  momo: 'gold',
  cash: 'mint',
  bank: 'sky',
  wallet: 'mint',
  savings: 'lilac',
  credit_card: 'rose',
  investment: 'stone',
};

/* ---------- Transactions on Home ---------- */

// The API writes this description on the opening-balance entry of a new account.
const OPENING = 'Starting Balance';
// …and this prefix on reconciliation adjustments: "Balance Reconciliation (-500.00): note".
const RECONCILED = 'Balance Reconciliation';
// …and this one on the entry that undoes another: "Reversal of transaction <id>".
const REVERSAL = 'Reversal of transaction';
// The expense a transfer fee creates (api TRANSFER_FEE_DESCRIPTION).
const TRANSFER_FEE = 'Transfer fee';
// The first money of a fund: "Initial capital allocation for fund 'X'", "Initial funding transfer from …".
const FUND_START = /^Initial (capital allocation|funding transfer) /;

// Names the API gives an entry recorded without a note, always in English.
const WRITTEN: [RegExp, TKey][] = [
  [/^Lent money to (.+)$/, 'tx.written.lent'],
  [/^Borrowed money from (.+)$/, 'tx.written.borrowed'],
  [/^Repayment received from (.+)$/, 'tx.written.repaid'],
  [/^Repayment paid to (.+)$/, 'tx.written.repaidTo'],
  [/^Gift given to (.+)$/, 'tx.written.gaveGift'],
  [/^Gift received from (.+)$/, 'tx.written.gotGift'],
  [/^Overpayment from (.+) kept as a gift$/, 'tx.written.keptExtra'],
  [/^Overpayment to (.+) given as a gift$/, 'tx.written.gaveExtra'],
  [/^Deposit to fund '(.+)'$/, 'tx.written.deposit'],
  [/^Expense from fund '(.+)'$/, 'tx.written.spent'],
  [/^Money set aside in fund '(.+)'$/, 'tx.written.setAside'],
  [/^Money released from fund '(.+)'$/, 'tx.written.released'],
  [/^Purpose transfer from (?:fund )?'(.+)' to '(.+)'$/, 'tx.written.fundToFund'],
  [/^Fund '(.+)' moved from '.+' to '(.+)'$/, 'tx.written.fundMoved'],
  [/^Transfer to (.+)$/, 'tx.written.transferTo'],
  [/^Transfer from (.+)$/, 'tx.written.transferFrom'],
];
/** The user's own note on an entry; empty when the API named it. */
export const noteOf = (tx: Pick<Transaction, 'description'>) => {
  const text = tx.description ?? '';
  const named =
    text === OPENING ||
    text === TRANSFER_FEE ||
    text.startsWith(RECONCILED) ||
    text.startsWith(REVERSAL) ||
    FUND_START.test(text) ||
    WRITTEN.some(([pattern]) => pattern.test(text));
  return named ? '' : text;
};
function written(text: string, t: (k: TKey, params?: TParams) => string) {
  for (const [pattern, key] of WRITTEN) {
    const found = pattern.exec(text);
    if (found) return t(key, { a: found[1], b: found[2] ?? '' });
  }
  return text;
}

export type TxLook = { icon: IconName; tint: Tint; sign: 1 | -1 | 0; title: string };

/**
 * Icon, tint, sign and title for a row. A `transfer` row is the outgoing half (the API records the
 * incoming half as income); adjustments carry their own sign in the amount.
 */
export function txLook(tx: Transaction, t: (k: TKey, params?: TParams) => string): TxLook {
  const title =
    tx.description === OPENING
      ? t('tx.openingBalance')
      : tx.description?.startsWith(RECONCILED)
        ? t('tx.adjustment')
        : tx.description?.startsWith(REVERSAL)
          ? t('tx.reversal')
          : tx.description === TRANSFER_FEE
            ? t('tx.transferFee')
            : FUND_START.test(tx.description ?? '')
              ? t('funds.startingMoney')
              : written(tx.description ?? '', t) || tx.category?.name || '';
  switch (tx.type) {
    case 'income':
      // The arriving half of a move between the user's own accounts or funds: not money earned.
      if (tx.linkedTransactionId)
        return { icon: 'swap', tint: 'sky', sign: 1, title: title || t('tx.transfer') };
      return { icon: 'incoming', tint: 'mint', sign: 1, title: title || t('quickAdd.income') };
    case 'expense':
      return { icon: 'outgoing', tint: 'rose', sign: -1, title: title || t('quickAdd.expense') };
    case 'transfer':
      return { icon: 'swap', tint: 'sky', sign: -1, title: title || t('tx.transfer') };
    case 'adjustment':
      if (tx.description === OPENING) return { icon: 'wallet', tint: 'mint', sign: 1, title };
      return {
        icon: 'sliders',
        tint: 'stone',
        sign: Number(tx.amount) < 0 ? -1 : 1,
        title: title || t('tx.adjustment'),
      };
    case 'contribution':
      // A fund deposit brings money into the account (the ledger counts it as an inflow).
      return { icon: 'coin', tint: 'gold', sign: 1, title };
    case 'debt':
      // Lent is a positive amount (money out), borrowed a negative one (money in).
      return Number(tx.amount) > 0
        ? { icon: 'outgoing', tint: 'gold', sign: -1, title }
        : { icon: 'incoming', tint: 'mint', sign: 1, title };
    case 'gift':
      // Given is positive (money out), received negative (money in).
      return { icon: 'gift', tint: 'lilac', sign: Number(tx.amount) > 0 ? -1 : 1, title };
    case 'write_off':
      return { icon: 'edit', tint: 'stone', sign: 0, title };
    default:
      return { icon: 'bin', tint: 'stone', sign: 0, title };
  }
}

/** Group by local day, newest first: "today", "yesterday", or the date. */
export function groupByDay<T extends { date: string }>(items: T[], now = new Date()) {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const today = key(now);
  const yesterday = key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const days: { key: string; when: 'today' | 'yesterday' | Date; items: T[] }[] = [];
  for (const item of items) {
    const d = toDate(item.date);
    const k = key(d);
    let day = days.find((x) => x.key === k);
    if (!day) {
      day = { key: k, when: k === today ? 'today' : k === yesterday ? 'yesterday' : d, items: [] };
      days.push(day);
    }
    day.items.push(item);
  }
  return days;
}

/**
 * Net of a day's money movements; null when there are none or they are in several currencies.
 * An opening balance and an undone entry (with the entry that undid it) moved nothing that day.
 */
export function dayTotal(
  items: Transaction[],
  look: (tx: Transaction) => { sign: number } = (tx) => txLook(tx, (k) => k),
): number | null {
  const moved = items.filter(
    (tx) => !tx.isReversed && !tx.reversesTransactionId && tx.description !== OPENING,
  );
  if (!moved.length || moved.some((tx) => tx.currency !== moved[0].currency)) return null;
  return moved.reduce((n, tx) => n + Math.abs(Number(tx.amount)) * look(tx).sign, 0);
}

/* ---------- Home prefs (hide balances, shortcuts), shared by Home and the menu ---------- */

let prefs = readPrefs();
const listeners = new Set<() => void>();

export function setHomePrefs(patch: Partial<Pick<Prefs, 'hideBalances' | 'shortcuts'>>) {
  try {
    prefs = writePrefs(patch);
  } catch {
    prefs = { ...prefs, ...patch }; // keep it for this run if storage fails
  }
  for (const l of listeners) l();
}

export function useHomePrefs() {
  const p = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => prefs,
  );
  return { hidden: p.hideBalances, shortcuts: p.shortcuts.filter(isModule).slice(0, SHORTCUTS) };
}

/**
 * Where a tool shortcut goes. Inside the tabs, `jump` switches tab through the tab navigator, like the tab bar: router.navigate from a
 * tab page left that page unable to take touches afterwards.
 */
export function openModule(id: ModuleId | 'tools', jump?: (tab: 'accounts') => void) {
  if (id === 'tools') router.push('/tools');
  else if (id === 'accounts' || id === 'funds' || id === 'shared') {
    setMoneyTab(id);
    if (jump) jump('accounts');
    else router.navigate('/accounts');
  } else if (id === 'categories' || id === 'tags')
    router.push({ pathname: '/labels', params: { kind: id === 'tags' ? 'tag' : 'category' } });
  else if (id === 'places') router.push('/places');
  else if (id === 'collections') router.push('/collections');
  else if (id === 'templates') router.push('/templates');
  else router.push('/reports');
}
