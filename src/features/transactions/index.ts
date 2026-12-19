import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { api, type PageMeta, type Transaction } from '@/api';
import { report } from '@/feedback';

/** What the record screen can create (POST /transactions); other types have their own flows. */
export type EntryKind = 'income' | 'expense';
export const entryKind = (v: unknown): EntryKind => (v === 'income' ? 'income' : 'expense');

// A plain income or expense: not a transfer leg and not the entry that undoes another.
const plain = (tx: Transaction) =>
  (tx.type === 'income' || tx.type === 'expense') &&
  !tx.linkedTransactionId &&
  !tx.reversesTransactionId;

/**
 * Details (the note for now) can change on entries the user typed in. System entries keep their
 * description because the app reads it to name them (transfer fee, reversal...).
 */
export const canEdit = (tx: Transaction) =>
  plain(tx) && !tx.isReversed && tx.description !== 'Transfer fee';

/** Income, expenses and transfers can be undone here; the API reverses both legs of a transfer. */
export const canReverse = (tx: Transaction) =>
  !tx.isReversed &&
  !tx.reversesTransactionId &&
  (plain(tx) || tx.type === 'transfer' || !!tx.linkedTransactionId);

const PAGE = 20;

/** The profile's entries, newest first, one page at a time. Reloads when the screen comes back. */
export function useTransactions() {
  const [items, setItems] = useState<Transaction[]>();
  const [page, setPage] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  // Only the latest request may write: a slow page 2 must not land after a reload.
  const latest = useRef(0);

  const load = useCallback(async (n: number) => {
    const mine = ++latest.current;
    setLoading(true);
    try {
      const r = await api.get('/transactions', { query: { page: n, limit: PAGE } });
      if (mine !== latest.current) return;
      const meta = r.meta as PageMeta | undefined;
      setItems((cur) => (n === 1 ? r.data : [...(cur ?? []), ...r.data]));
      setPage({
        current: n,
        pages: meta?.totalPages ?? 1,
        total: meta?.totalItems ?? r.data.length,
      });
      setFailed(false);
    } catch (e) {
      if (mine !== latest.current) return;
      report(e);
      setFailed(true);
    } finally {
      if (mine === latest.current) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(1);
    }, [load]),
  );

  return {
    items,
    total: page.total,
    hasMore: page.current < page.pages,
    loading,
    failed,
    more: () => load(page.current + 1),
    reload: () => load(1),
  };
}
