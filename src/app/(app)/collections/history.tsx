import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { api, type Collection, type Transaction } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, SearchField } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccounts } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { isOpen, useCollection, useCollections } from '@/features/collections';
import { CollectionThumb, CollectionTitle, useDates } from '@/features/collections/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useCountText } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

const KINDS = ['all', 'expense', 'income'] as const;
type Kind = (typeof KINDS)[number];
const ALL = 'all';
type Filters = { period: Period; kind: Kind; accountId: string };
const NONE: Filters = { period: 'all', kind: 'all', accountId: ALL };
type Step = 'manage' | 'move' | 'confirmMove' | 'remove' | 'review' | 'conflict' | null;

/**
 * A collection's entries (design coHistory / coFilter / coSelect / coManage / coMove / coRemove),
 * or with ?adding=1 the other entries to add to it (design coAddExisting / coReview / coConflict).
 */
export default function CollectionHistory() {
  const { id, adding } = useLocalSearchParams<{ id: string; adding?: string }>();
  const add = adding === '1';
  const { t, lang } = useI18n();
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
  const [step, setStep] = useState<Step>(null);
  const [target, setTarget] = useState<Collection>();
  const { items, total, loading, hasMore, more, reload } = useTransactions({
    ...(add ? {} : { collectionId: id }),
    ...(query.trim() ? { search: query.trim() } : {}),
    ...(filters.kind === 'all' ? {} : { type: filters.kind }),
    ...(filters.accountId === ALL ? {} : { accountId: filters.accountId }),
    ...periodRange(filters.period),
  });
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
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
  const sum = (kind: 'expense' | 'income', from = list) =>
    from.filter((tx) => tx.type === kind).reduce((s, tx) => s + Math.abs(Number(tx.amount)), 0);
  const targets = (collections ?? []).filter((c) => isOpen(c) && c.id !== id);

  const toggle = (tx: Transaction) => {
    const next = new Map(picked);
    if (next.has(tx.id)) next.delete(tx.id);
    else next.set(tx.id, tx);
    setPicked(next);
  };
  const finish = () => {
    setStep(null);
    setPicked(new Map());
    if (add) router.back();
    else {
      setSelecting(false);
      reload();
    }
  };
  const send = async (to: string, txs: Transaction[], remove = false) => {
    if (!txs.length) return finish();
    const body = { transactionIds: txs.map((tx) => tx.id) };
    const r = await submit(() =>
      remove
        ? api.post('/collections/{id}/transactions/remove', { params: { id: to }, body })
        : api.post('/collections/{id}/transactions', { params: { id: to }, body }),
    );
    if (r.ok) finish();
  };

  return (
    <Desk
      title={t(
        add
          ? 'collections.addExisting'
          : selecting
            ? 'collections.selectTitle'
            : 'collections.historyTitle',
      )}
      onBack={() => router.back()}
      right={
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {!add ? (
            <RoundButton
              icon={selecting ? 'close' : 'check'}
              label={t(selecting ? 'common.cancel' : 'collections.select')}
              onPress={() => {
                setSelecting(!selecting);
                setPicked(new Map());
              }}
            />
          ) : null}
          <RoundButton
            icon="sliders"
            label={t('places.filterHistory')}
            onPress={() => setPending(filters)}
          />
        </View>
      }
      footer={
        selecting ? (
          <Button
            label={
              picked.size
                ? t(add ? 'collections.reviewN' : 'collections.manageN', { n: picked.size })
                : t('collections.selectSome')
            }
            onPress={() => (picked.size ? setStep(add ? 'review' : 'manage') : undefined)}
          />
        ) : undefined
      }
    >
      {collection ? <CollectionTitle c={collection} /> : null}
      <SearchField value={query} onChangeText={setQuery} placeholder={t('places.searchTx')} />
      {chosen.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('places.clearFilter')}
          onPress={() => setFilters(NONE)}
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            marginTop: 12,
            paddingVertical: 7,
            paddingHorizontal: 13,
            borderRadius: 20,
            backgroundColor: colors.tints.mint.bg,
          }}
        >
          <AppText style={{ fontSize: 13, fontWeight: '700', color: colors.tints.mint.fg }}>
            {chosen.join(' · ')}
          </AppText>
          <Icon name="close" color={colors.tints.mint.fg} size={15} />
        </Pressable>
      ) : null}
      <SectionLine title={add ? t('collections.otherEntries') : count(total)} />
      {shown?.length ? (
        <EntryRows
          items={shown}
          hidden={hidden}
          selected={selecting ? (tx) => picked.has(tx.id) : undefined}
          onPress={(tx) =>
            selecting
              ? toggle(tx)
              : router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })
          }
        />
      ) : shown && !loading ? (
        <EmptyState
          icon="ledger"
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
        title={t('collections.manageN', { n: picked.size })}
      >
        <PersonOption
          first
          icon="swap"
          tint="sky"
          label={t('collections.moveTo')}
          desc={t('collections.moveDesc')}
          onPress={() => setStep('move')}
        />
        <PersonOption
          icon="close"
          tint="rose"
          danger
          label={t('collections.removeFrom')}
          desc={t('collections.removeDesc')}
          onPress={() => setStep('remove')}
        />
      </BottomSheet>

      <BottomSheet
        visible={step === 'move'}
        onClose={() => setStep(null)}
        title={t('collections.chooseTarget')}
      >
        {targets.length ? (
          targets.map((c) => (
            <ListRow
              key={c.id}
              leading={<CollectionThumb c={c} size={40} />}
              title={c.name}
              subtitle={dates(c)}
              trailing={<Icon name="next" color={colors.muted} size={17} />}
              onPress={() => {
                setTarget(c);
                setStep('confirmMove');
              }}
            />
          ))
        ) : (
          <AppText tone="muted">{t('collections.noTargets')}</AppText>
        )}
      </BottomSheet>

      {step === 'confirmMove' && target ? (
        <PersonConfirm
          visible
          onClose={() => setStep(null)}
          busy={busy}
          icon="swap"
          tint="sky"
          title={t('collections.confirm.moveTitle', {
            count: count(picked.size),
            name: target.name,
          })}
          text={t('collections.onlyCollection')}
          action={t('collections.move')}
          onConfirm={() => send(target.id, list)}
        />
      ) : null}
      {step === 'remove' && collection ? (
        <PersonConfirm
          visible
          onClose={() => setStep(null)}
          busy={busy}
          icon="close"
          tint="rose"
          danger
          title={t('collections.confirm.removeTitle', {
            count: count(picked.size),
            name: collection.name,
          })}
          text={t('collections.confirm.removeText')}
          action={t('collections.remove')}
          onConfirm={() => send(id, list, true)}
        />
      ) : null}

      <BottomSheet
        visible={step === 'review'}
        onClose={() => setStep(null)}
        title={t('collections.reviewTitle')}
      >
        <AppText tone="muted" style={{ marginBottom: 12 }}>
          {t('collections.reviewText', { count: count(picked.size), name: collection?.name ?? '' })}
        </AppText>
        <ListRow
          leading={<Icon name="outgoing" color={colors.ink} size={20} />}
          title={t('places.spent')}
          trailing={<AppText variant="bodyStrong">{money(sum('expense'))}</AppText>}
        />
        <ListRow
          leading={<Icon name="incoming" color={colors.ink} size={20} />}
          title={t('places.received')}
          trailing={<AppText variant="bodyStrong">{money(sum('income'))}</AppText>}
        />
        <AppText variant="small" style={{ marginTop: 12 }}>
          {t('collections.onlyCollection')}
        </AppText>
        <View style={{ marginTop: 16, gap: 4 }}>
          <Button
            label={t('collections.addN', { count: count(picked.size) })}
            loading={busy}
            onPress={() => (conflicts.length ? setStep('conflict') : send(id, list))}
          />
          <Button kind="link" label={t('common.cancel')} onPress={() => setStep(null)} />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={step === 'conflict'}
        onClose={() => setStep(null)}
        title={t('collections.conflictTitle')}
      >
        <AppText tone="muted" style={{ marginBottom: 12 }}>
          {t('collections.conflictText', { n: conflicts.length })}
        </AppText>
        <PersonOption
          first
          icon="swap"
          tint="sky"
          label={t('collections.moveAll')}
          desc={t('collections.moveAllDesc')}
          onPress={() => send(id, list)}
        />
        <PersonOption
          icon="next"
          tint="gold"
          label={t('collections.skipConflicts')}
          desc={t('collections.skipConflictsDesc')}
          onPress={() =>
            send(
              id,
              list.filter((tx) => !conflicts.includes(tx)),
            )
          }
        />
      </BottomSheet>
    </Desk>
  );
}
