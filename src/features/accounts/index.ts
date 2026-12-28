import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';
import { type Account, type AccountType, api, type Transaction } from '@/api';
import type { IconName } from '@/components/icon';
import { ICON_PATHS } from '@/components/icon-paths';
import { ACCOUNT_TINT, type Tint, txLook } from '@/features/home';
import { artFor } from '@/features/profiles';
import { report, useRetryOnline } from '@/feedback';
import type { TKey } from '@/i18n/translate';
import { toIsoDate } from '@/lib/format';

export const TINTS: Tint[] = ['mint', 'gold', 'sky', 'rose', 'lilac', 'stone'];

/** Icons offered in the appearance sheet (design aStyle / oIcons). */
export const ACCOUNT_ICONS: IconName[] = [
  'wallet',
  'mobile',
  'bank',
  'cash',
  'card',
  'bag',
  'grow',
  'coin',
  'shield',
  'home',
  'book',
  'plane',
];

/** The two steps of Add account (design flowHead()). */
export const ADD_STEPS: readonly TKey[] = ['accounts.stepType', 'accounts.stepDetails'];

/** Tint and icon of an account: its own choice when set, else the defaults for its type. */
export function lookOf(a: Pick<Account, 'type' | 'icon' | 'color'>): {
  tint: Tint;
  icon: IconName;
} {
  const tint = TINTS.includes(a.color as Tint)
    ? (a.color as Tint)
    : (ACCOUNT_TINT[a.type] ?? 'mint');
  const icon = a.icon && a.icon in ICON_PATHS ? (a.icon as IconName) : (artFor(a.type) as IconName);
  return { tint, icon };
}

/** "Mobile money · •••• 4821" */
export function kindLine(a: Pick<Account, 'type' | 'accountNumber'>, t: (k: TKey) => string) {
  const digits = a.accountNumber?.replace(/\D/g, '').slice(-4);
  return digits ? `${t(`accountTypes.${a.type}`)} · •••• ${digits}` : t(`accountTypes.${a.type}`);
}

/** Label of the optional provider field, per type (design: Mobile provider, Bank, …). */
export const providerKey = (type: AccountType): TKey => `accounts.provider.${type}` as TKey;

/** Why the API would refuse to archive or delete this account, checked before asking. */
export function blockedReason(a: Account): 'default' | 'balance' | null {
  if (a.isDefault) return 'default';
  if (Number(a.currentBalance ?? 0) !== 0) return 'balance';
  return null;
}

/** Matches name, provider or the last digits (design aSearch). */
export function matches(a: Account, query: string) {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return true;
  return [a.name, a.institutionName ?? '', a.accountNumber ?? '']
    .join(' ')
    .toLocaleLowerCase()
    .includes(q);
}

/** The profile's accounts, reloaded each time the screen comes into view. */
export function useAccounts(includeArchived = false) {
  // Opens on the saved copy while the fresh one is on its way.
  const [accounts, setAccounts] = useState(() =>
    api.peek('/accounts', { query: { includeArchived } }),
  );
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setAccounts((await api.get('/accounts', { query: { includeArchived } })).data);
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
  return { accounts, failed, reload: load };
}

/** One account, reloaded on focus (after editing, reconciling, transferring). */
export function useAccount(id: string, saved = false) {
  // `saved`: open on the saved copy or the list's row. Only for pages that show: a form or a
  // money screen starts from the fresh record, so nothing old is saved over new.
  const [account, setAccount] = useState(() =>
    saved
      ? (api.peek('/accounts/{id}', { params: { id } }) ??
        api.peek('/accounts', { query: { includeArchived: false } })?.find((a) => a.id === id))
      : undefined,
  );
  const load = useCallback(async () => {
    try {
      setAccount((await api.get('/accounts/{id}', { params: { id } })).data);
    } catch (e) {
      report(e);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { account, reload: load };
}

export const sumBalances = (list: Account[]) =>
  list.reduce((s, a) => s + Number(a.currentBalance ?? 0), 0);

/** Android back steps within a screen (review → form) instead of leaving it, while `active`. */
export function useStepBack(active: boolean, back: () => void) {
  useFocusEffect(
    useCallback(() => {
      if (!active) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        back();
        return true;
      });
      return () => sub.remove();
    }, [active, back]),
  );
}

/** What an entry is, in a list where they are all in one account; empty when its title says it. */
export function entryType(tx: Transaction, t: (k: TKey) => string) {
  const type =
    tx.type === 'transfer' || tx.linkedTransactionId
      ? t('tx.transfer')
      : tx.type === 'income' || tx.type === 'expense'
        ? t(`quickAdd.${tx.type}`)
        : tx.type === 'adjustment'
          ? t('tx.adjustment')
          : '';
  return type === txLook(tx, t).title ? '' : type;
}

export const PERIODS = ['all', 'month', 'lastMonth', 'quarter'] as const;
export type Period = (typeof PERIODS)[number];

/** Statement date filter: inclusive local dates, the shape GET /transactions takes. */
export function periodRange(
  period: Period,
  now = new Date(),
): { startDate?: string; endDate?: string } {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (period === 'month') return { startDate: toIsoDate(new Date(y, m, 1)) };
  if (period === 'lastMonth')
    return { startDate: toIsoDate(new Date(y, m - 1, 1)), endDate: toIsoDate(new Date(y, m, 0)) };
  if (period === 'quarter') return { startDate: toIsoDate(new Date(y, m - 2, 1)) };
  return {};
}
