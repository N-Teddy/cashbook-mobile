import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { api, type Person, type Transaction } from '@/api';
import { report } from '@/feedback';

/** Positive net: they owe you; negative: you owe them. */
export type Direction = 'owed' | 'owing' | 'settled';
export const directionOf = (net = 0): Direction =>
  net > 0 ? 'owed' : net < 0 ? 'owing' : 'settled';

export const FILTERS = ['all', 'owed', 'owing', 'settled'] as const;
export type Filter = (typeof FILTERS)[number];

/** Search over name and relationship, plus the balance filter (people without entries only match "all"). */
export function matchesPerson(p: Person, query: string, filter: Filter = 'all') {
  if (filter !== 'all' && (!p.transactionCount || directionOf(p.netBalance) !== filter))
    return false;
  const q = query.trim().toLocaleLowerCase();
  return !q || `${p.name} ${p.relationship ?? ''}`.toLocaleLowerCase().includes(q);
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** The money actions of the record screen (design pLend / pBorrow / pRepay / pGift / pWrite). */
export const KINDS = ['lend', 'borrow', 'repay', 'gift', 'write'] as const;
export type Kind = (typeof KINDS)[number];

/** Repayments and write-offs only make sense while someone owes. */
export const kindsFor = (net = 0): Kind[] =>
  KINDS.filter((k) => net !== 0 || (k !== 'repay' && k !== 'write'));

/** Money comes into your account (borrowing, being repaid, receiving a gift). */
export function isIncoming(kind: Kind, net: number, received: boolean) {
  if (kind === 'borrow') return true;
  if (kind === 'repay') return net > 0;
  if (kind === 'gift') return received;
  return false;
}

export type Overpayment = 'gift' | 'new_debt';

/** Balance with the person after the entry (mirrors people-transactions.service.ts). */
export function netAfter(
  net: number,
  kind: Kind,
  amount: number,
  overpayment?: Overpayment,
): number {
  switch (kind) {
    case 'lend':
      return net + amount;
    case 'borrow':
      return net - amount;
    case 'gift':
      return net;
    case 'write':
      return net - Math.sign(net) * Math.min(amount, Math.abs(net));
    case 'repay': {
      const sign = Math.sign(net);
      if (amount <= Math.abs(net)) return net - sign * amount;
      // Over-repaid: the extra is a gift (settled) or a debt the other way.
      return overpayment === 'new_debt' ? net - sign * amount : 0;
    }
  }
}

/** Part of a repayment above what is owed. */
export const excessOf = (net: number, kind: Kind, amount: number) =>
  kind === 'repay' ? Math.max(0, amount - Math.abs(net)) : 0;

export type EntryLabel =
  | 'lent'
  | 'borrowed'
  | 'repaidIn'
  | 'repaidOut'
  | 'giftIn'
  | 'giftOut'
  | 'writeOff';

/**
 * What a person's ledger row was, from its type and the API's sign conventions:
 * debt +lent / −borrowed, adjustment +received / −paid, gift +given / −received.
 * `sign` is the effect on your account (write-offs move no money).
 */
export function personEntry(tx: Pick<Transaction, 'type' | 'amount'>): {
  label: EntryLabel;
  sign: 1 | -1 | 0;
} {
  const positive = Number(tx.amount) > 0;
  switch (tx.type) {
    case 'debt':
      return positive ? { label: 'lent', sign: -1 } : { label: 'borrowed', sign: 1 };
    case 'gift':
      return positive ? { label: 'giftOut', sign: -1 } : { label: 'giftIn', sign: 1 };
    case 'write_off':
      return { label: 'writeOff', sign: 0 };
    default:
      return positive ? { label: 'repaidIn', sign: 1 } : { label: 'repaidOut', sign: -1 };
  }
}

/** Active (or all) people, reloaded each time the screen comes into view. */
export function usePeople(includeArchived = false) {
  // Opens on the saved copy while the fresh one is on its way.
  const [people, setPeople] = useState(() => api.peek('/people', { query: { includeArchived } }));
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setPeople((await api.get('/people', { query: { includeArchived } })).data);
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
  return { people, failed, reload: load };
}

/** One person with their balance, reloaded on focus. */
export function usePerson(id: string, saved = false) {
  // `saved`: open on the saved copy or the list's row. Only for pages that show: a form or a
  // money screen starts from the fresh record, so nothing old is saved over new.
  const [person, setPerson] = useState(() =>
    saved
      ? (api.peek('/people/{id}', { params: { id } }) ??
        api.peek('/people', { query: { includeArchived: false } })?.find((p) => p.id === id))
      : undefined,
  );
  const load = useCallback(async () => {
    if (!id) return; // the add form has no person
    try {
      setPerson((await api.get('/people/{id}', { params: { id } })).data);
    } catch (e) {
      report(e);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  return { person, reload: load };
}

const digits = (phone?: string | null) => phone?.replace(/\D/g, '') ?? '';

/** The same number, written with or without its country code ("+237 670…" and "670…"). */
export function samePhone(a?: string | null, b?: string | null) {
  const [short, long] = [digits(a), digits(b)].sort((x, y) => x.length - y.length);
  return short.length > 7 && long.endsWith(short.replace(/^0+/, ''));
}
