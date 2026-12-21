import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { api, type Collection, type Transaction } from '@/api';
import { AppText, BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccounts, useStepBack } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { isOpen, matchesCollection, useCollection, useCollections } from '@/features/collections';
import {
  CollectionRows,
  CollectionTitle,
  InCollection,
  useCountText,
  useDates,
} from '@/features/collections/ui';
import { txLook, useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, TransactionDays } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import {
  filterQuery,
  type TxQuery,
  useLedgerFilter,
  useTransactions,
} from '@/features/transactions';
import { ClearChip, FilterPill, FlowTotals, SelectMark } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const KINDS = ['all', 'expense', 'income'] as const;
type Kind = (typeof KINDS)[number];
const ALL = 'all';
type Filters = { period: Period; kind: Kind; accountId: string };
const NONE: Filters = { period: 'all', kind: 'all', accountId: ALL };
type Sheet = 'manage' | 'move' | 'confirmMove' | 'remove' | 'conflict' | null;

/**
 * A collection's entries (design coHistory / coFilter / coSelect / coManage / coMove / coRemove),
 * or with ?adding=1 the other entries to add to it (design coAddExisting / coReview / coConflict).
 */
export default function CollectionHistory() {
  const { id, adding } = useLocalSearchParams<{ id: string; adding?: string }>();
  const add = adding === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { collection } = useCollection(id);
  const { collections } = useCollections();
  const { accounts } = useAccounts(true);
  const count = useCountText();
  const dates = useDates();
  const { submit, busy } = useSubmit();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(NONE);
  const [pending, setPending] = useState<Filters | null>(null);
  const [selecting, setSelecting] = useState(add);
  const [picked, setPicked] = useState<Map<string, Transaction>>(new Map());
  const [step, setStep] = useState<Sheet>(null);
  const [reviewing, setReviewing] = useState(false);
  const [find, setFind] = useState('');
  const stopReview = useCallback(() => setReviewing(false), []);
  useStepBack(reviewing, stopReview);
  const labelList = `collection:${add ? 'adding' : id}`;
  const labels = useLedgerFilter(labelList);
  const [target, setTarget] = useState<Collection>();
  const wanted: TxQuery = {
    ...filterQuery(labels),
    ...(add ? {} : { collectionId: id }),
    ...(query.trim() ? { search: query.trim() } : {}),
    ...(filters.kind === 'all' ? {} : { type: filters.kind }),
    ...(filters.accountId === ALL ? {} : { accountId: filters.accountId }),
    ...periodRange(filters.period),
  };
  const { items, total, loading, hasMore, more } = useTransactions(wanted);
  // shortcut: adding mode filters the loaded pages; "Load more" fetches further entries.
  const shown = add ? items?.filter((tx) => tx.collectionId !== id) : items;
  const chosen = [
    filters.period === 'all' ? '' : t(`accounts.periods.${filters.period}`),
    filters.kind === 'all' ? '' : t(`places.${filters.kind}`),
    filters.accountId === ALL
      ? ''
      : (accounts?.find((a) => a.id === filters.accountId)?.name ?? ''),
  ].filter(Boolean);
  const list = [...picked.values()];
  const conflicts = list.filter((tx) => tx.collectionId && tx.collectionId !== id);
  const sum = (kind: 'expense' | 'income', from = list) =>
    from.filter((tx) => tx.type === kind).reduce((s, tx) => s + Math.abs(Number(tx.amount)), 0);
  const targets = (collections ?? []).filter(
    (c) => isOpen(c) && c.id !== id && matchesCollection(c, find),
  );

  const toggle = (tx: Transaction) => {
    const next = new Map(picked);
    if (next.has(tx.id)) next.delete(tx.id);
    else next.set(tx.id, tx);
    setPicked(next);
  };
  /** Back on the collection, which says what was done to how many entries. */
  const finish = (notice: 'added' | 'moved' | 'removed', n: number) =>
    router.dismissTo({ pathname: '/collections/[id]', params: { id, notice, n } });
  const send = async (to: string, txs: Transaction[], notice: 'added' | 'moved' | 'removed') => {
    const body = { transactionIds: txs.map((tx) => tx.id) };
    const r = await submit(
      () =>
        notice === 'removed'
          ? api.post('/collections/{id}/transactions/remove', { params: { id: to }, body })
          : api.post('/collections/{id}/transactions', { params: { id: to }, body }),
      { quiet: true },
    );
    if (!r.ok) return;
    setStep(null);
    finish(notice, txs.length);
  };
  const open = (tx: Transaction) =>
    router.push({ pathname: '/transactions/[id]', params: { id: tx.id } });
  const elsewhere = (tx: Transaction) =>
    tx.collection && tx.collectionId !== id ? <InCollection name={tx.collection.name} /> : null;

  if (reviewing && collection)
    return (
      <Desk
        title={t('collections.reviewTitle')}
        onBack={stopReview}
        float
        footer={
          <Button
            label={t('collections.addTo')}
            loading={busy}
            onPress={() => (conflicts.length ? setStep('conflict') : send(id, list, 'added'))}
          />
        }
      >
        <CollectionTitle c={collection} />
        <SectionLine title={count(list.length)} />
        <FlowTotals
          spent={sum('expense')}
          received={sum('income')}
          currency={profile?.currency ?? ''}
          hidden={hidden}
        />
        <AppText style={{ marginVertical: 14 }}>{t('collections.onlyCollection')}</AppText>
        <TransactionDays
          items={newestFirst(list)}
          hidden={hidden}
          more={false}
          trail={elsewhere}
          onPress={open}
        />
        <BottomSheet
          visible={step === 'conflict'}
          onClose={() => setStep(null)}
          title={t('collections.conflictTitle')}
        >
          <AppText center style={{ marginBottom: 14 }}>
            {t('collections.conflictText', { name: collection.name })}
          </AppText>
          <TransactionDays
            items={newestFirst(conflicts)}
            hidden={hidden}
            more={false}
            trail={elsewhere}
            onPress={() => {}}
          />
          <View style={{ marginTop: 8, gap: 8 }}>
            <Button
              label={t('collections.moveAll')}
              loading={busy}
              onPress={() => send(id, list, 'added')}
            />
            {conflicts.length < list.length ? (
              <Button
                kind="secondary"
                label={t('collections.skipConflicts')}
                onPress={() =>
                  send(
                    id,
                    list.filter((tx) => !conflicts.includes(tx)),
                    'added',
                  )
                }
              />
            ) : null}
            <Button kind="link" label={t('common.cancel')} onPress={() => setStep(null)} />
          </View>
        </BottomSheet>
      </Desk>
    );

  return (
    <Desk
      title={t(add ? 'collections.addExistingTitle' : 'collections.historyTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="sliders"
          label={t('places.filterHistory')}
          onPress={() => setPending(filters)}
        />
      }
      float
      footer={
        selecting ? (
          <Button
            label={t(add ? 'collections.reviewN' : 'collections.manageN', { n: picked.size })}
            disabled={!picked.size}
            onPress={() => (add ? setReviewing(true) : setStep('manage'))}
          />
        ) : undefined
      }
    >
      {collection ? <CollectionTitle c={collection} /> : null}
      <SearchField value={query} onChangeText={setQuery} placeholder={t('places.searchTx')} />
      <FilterPill list={labelList} />
      {chosen.length ? (
        <View style={{ marginTop: -14 }}>
          <ClearChip text={chosen.join(' · ')} onPress={() => setFilters(NONE)} />
        </View>
      ) : null}
      <SectionLine
        title={selecting ? t('collections.selectedN', { n: picked.size }) : count(total)}
        link={add ? undefined : t(selecting ? 'common.done' : 'collections.select')}
        onLink={() => {
          setSelecting(!selecting);
          setPicked(new Map());
        }}
      />
      {shown?.length ? (
        <TransactionDays
          items={shown}
          hidden={hidden}
          // shortcut: while adding, a last day cut by the page counts entries already in here too.
          more={hasMore}
          query={wanted}
          look={
            selecting
              ? (tx) => ({ ...txLook(tx, t), mark: <SelectMark on={picked.has(tx.id)} /> })
              : undefined
          }
          trail={add ? elsewhere : undefined}
          onPress={selecting ? toggle : open}
        />
      ) : shown && !loading ? (
        <EmptyState
          art="lens"
          title={t('places.noTxHere')}
          text={t(add ? 'collections.noOtherText' : 'places.noTxHereText')}
        />
      ) : null}
      {loading && <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />}
      {hasMore && !loading && (
        <View style={{ marginTop: 12 }}>
          <Button kind="secondary" label={t('accounts.loadMore')} onPress={more} />
        </View>
      )}

      <BottomSheet
        visible={!!pending}
        onClose={() => setPending(null)}
        title={t('places.filterHistory')}
      >
        {pending ? (
          <>
            <AppText variant="label" style={{ marginBottom: 10 }}>
              {t('accounts.periodTitle')}
            </AppText>
            <Chips
              items={PERIODS}
              value={pending.period}
              label={(k) => t(`accounts.periods.${k}`)}
              onChange={(period) => setPending({ ...pending, period })}
            />
            <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
              {t('places.type')}
            </AppText>
            <Chips
              items={KINDS}
              value={pending.kind}
              label={(k) => t(k === 'all' ? 'places.allTypes' : `places.${k}`)}
              onChange={(kind) => setPending({ ...pending, kind })}
            />
            <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
              {t('accounts.account')}
            </AppText>
            <Chips
              items={[ALL, ...(accounts ?? []).map((a) => a.id)]}
              value={pending.accountId}
              label={(k) =>
                k === ALL ? t('accounts.all') : (accounts?.find((a) => a.id === k)?.name ?? '')
              }
              onChange={(accountId) => setPending({ ...pending, accountId })}
            />
            <View style={{ marginTop: 24, gap: 4 }}>
              <Button
                label={t('places.applyFilters')}
                onPress={() => {
                  setFilters(pending);
                  setPending(null);
                }}
              />
              <Button kind="link" label={t('places.reset')} onPress={() => setPending(NONE)} />
            </View>
          </>
        ) : null}
      </BottomSheet>

      <BottomSheet
        visible={step === 'manage'}
        onClose={() => setStep(null)}
        title={count(picked.size)}
      >
        <PersonOption
          first
          icon="folder"
          tint="mint"
          label={t('collections.moveTo')}
          onPress={() => setStep('move')}
        />
        <PersonOption
          icon="close"
          tint="gold"
          label={t('collections.removeFrom')}
          desc={t('collections.removeDesc')}
          onPress={() => setStep('remove')}
        />
      </BottomSheet>

      <BottomSheet
        visible={step === 'move'}
        onClose={() => {
          setStep(null);
          setFind('');
        }}
        title={t('collections.chooseTarget')}
      >
        <SearchField value={find} onChangeText={setFind} placeholder={t('collections.search')} />
        <SectionLine title={t('collections.activeOnes')} />
        {targets.length ? (
          <CollectionRows
            items={targets}
            sub={dates}
            onPress={(c) => {
              setTarget(c);
              setStep('confirmMove');
            }}
          />
        ) : (
          <AppText>{t(find ? 'collections.noMatchText' : 'collections.noTargets')}</AppText>
        )}
      </BottomSheet>

      {step === 'confirmMove' && target ? (
        <PersonConfirm
          visible
          onClose={() => setStep(null)}
          busy={busy}
          icon="folder"
          tint="mint"
          title={t('collections.confirm.moveTitle', { name: target.name })}
          text={t('collections.confirm.stayText', { count: count(picked.size) })}
          action={t('collections.move')}
          onConfirm={() => send(target.id, list, 'moved')}
        />
      ) : null}
      {step === 'remove' && collection ? (
        <PersonConfirm
          visible
          onClose={() => setStep(null)}
          busy={busy}
          icon="close"
          tint="gold"
          title={t('collections.confirm.removeTitle', { name: collection.name })}
          text={t('collections.confirm.stayText', { count: count(picked.size) })}
          action={t('collections.removeFrom')}
          onConfirm={() => send(id, list, 'removed')}
        />
      ) : null}
    </Desk>
  );
}

const newestFirst = (list: Transaction[]) =>
  [...list].sort((a, b) => +new Date(b.date) - +new Date(a.date));
