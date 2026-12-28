import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type ApiResult, api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, sink } from '@/components/ui';
import {
  dayOf,
  isOpen,
  useCollection,
  useCollectionSummary,
  useFocusCollection,
} from '@/features/collections';
import { FocusFlow } from '@/features/collections/focus';
import { CollectionTitle, CoverCard, useCountText, useDates } from '@/features/collections/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, TransactionDays } from '@/features/home/ui';
import { mix } from '@/features/labels';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useTransactions } from '@/features/transactions';
import { FlowTotals, SavedNote } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { toIsoDate } from '@/lib/format';
import { useTheme } from '@/theme';

type Notice = 'created' | 'focus' | 'added' | 'moved' | 'removed';
type Ask = 'close' | 'cancel' | 'reopen' | 'archive' | 'restore' | 'delete';

/**
 * Collection (design coDetail / coCreated / coClosed / coAdd / coMenu and its confirmations).
 * ?notice= says what was just done here or in the history, `n` entries of it.
 */
export default function CollectionDetail() {
  const { id, notice, n } = useLocalSearchParams<{ id: string; notice?: Notice; n?: string }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { collection: c, failed, reload } = useCollection(id, true);
  const { focus, reload: reloadFocus } = useFocusCollection();
  const summary = useCollectionSummary(id);
  const { items, total } = useTransactions({ collectionId: id });
  const { submit, busy } = useSubmit();
  const count = useCountText();
  const dates = useDates();
  const [sheet, setSheet] = useState<'menu' | 'add' | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [focusing, setFocusing] = useState(false);
  const [keepOn, setKeepOn] = useState(false);

  if (!c)
    return (
      <Desk title={t('collections.one')} onBack={() => router.back()}>
        {failed ? (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
          />
        ) : null}
      </Desk>
    );

  const open = isOpen(c);
  const archived = !!c.archivedAt;
  // In focus after its last day: say so once per visit (design focusExpiry).
  const expired = c.isFocus && !keepOn && !!c.endDate && dayOf(c.endDate) < toIsoDate(new Date());
  const currency = profile?.currency ?? '';
  const leave = (go: () => void) => {
    setSheet(null);
    go();
  };
  const record = (kind: 'expense' | 'income') =>
    leave(() =>
      router.push({ pathname: '/transactions/record', params: { kind, collectionId: c.id } }),
    );
  const addExisting = () =>
    leave(() => router.push({ pathname: '/collections/history', params: { id, adding: '1' } }));

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: 'back' | 'reload') => {
    const r = await submit(call);
    if (!r.ok) return;
    setAsk(null);
    router.setParams({ notice: undefined, n: undefined }); // it was about the step before
    if (after === 'back') router.back();
    else {
      reload();
      reloadFocus();
    }
  };
  const status = (s: 'active' | 'closed' | 'cancelled') => () =>
    run(
      () => api.patch('/collections/{id}', { params: { id }, body: { status: s } as never }),
      'reload',
    );

  type Confirm = Omit<ComponentProps<typeof PersonConfirm>, 'visible' | 'onClose' | 'busy'>;
  const ends = c.isFocus ? ` ${t('collections.confirm.focusEnds')}` : '';
  const back = { label: t('collections.confirm.goBack'), onPress: () => setAsk(null) };
  const archive: Confirm = {
    icon: 'archive',
    tint: 'gold',
    title: t('collections.confirm.archiveTitle', { name: c.name }),
    text: t('collections.confirm.archiveText') + ends,
    action: t('collections.archive'),
    onConfirm: () => run(() => api.post('/collections/{id}/archive', { params: { id } }), 'back'),
  };
  const confirms: Record<Ask, Confirm> = {
    close: {
      icon: 'folder',
      tint: 'gold',
      title: t('collections.confirm.closeTitle', { name: c.name }),
      text: t('collections.confirm.closeText') + ends,
      action: t('collections.close'),
      onConfirm: status('closed'),
    },
    cancel: {
      icon: 'folder',
      tint: 'gold',
      title: t('collections.confirm.cancelTitle', { name: c.name }),
      text: t('collections.confirm.cancelText') + ends,
      action: t('collections.cancel'),
      onConfirm: status('cancelled'),
    },
    reopen: {
      icon: 'folder',
      tint: 'gold',
      title: t('collections.confirm.reopenTitle', { name: c.name }),
      text: t('collections.confirm.reopenText'),
      action: t('collections.reopen'),
      onConfirm: status('active'),
    },
    archive,
    restore: {
      icon: 'archive',
      tint: 'gold',
      title: t('collections.confirm.restoreTitle', { name: c.name }),
      text: t('collections.confirm.restoreText', { status: t(`collections.status.${c.status}`) }),
      action: t('collections.restore'),
      onConfirm: () =>
        run(() => api.post('/collections/{id}/unarchive', { params: { id } }), 'reload'),
    },
    delete: {
      icon: 'bin',
      tint: 'rose',
      danger: true,
      title: t('collections.confirm.deleteTitle', { name: c.name }),
      text: t('collections.confirm.deleteText'),
      action: t('collections.delete'),
      onConfirm: () => run(() => api.delete('/collections/{id}', { params: { id } }), 'back'),
    },
  };

  const said =
    notice === 'created' || notice === 'focus'
      ? t(`collections.notice.${notice}`)
      : notice
        ? t(`collections.notice.${notice}`, { count: count(Number(n)) })
        : null;
  const history = () => router.push({ pathname: '/collections/history', params: { id } });

  return (
    <Desk
      title={t(
        archived
          ? 'collections.archivedOne'
          : open
            ? 'collections.one'
            : `collections.finished.${c.status}`,
      )}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="more"
          label={t('collections.options')}
          onPress={() => setSheet('menu')}
        />
      }
      float
      link={
        open && !archived && items && !items.length
          ? { label: t('collections.addExisting'), onPress: addExisting }
          : undefined
      }
      footer={
        archived ? (
          <Button label={t('collections.restore')} onPress={() => setAsk('restore')} />
        ) : open ? (
          <Button icon="plus" label={t('collections.addTx')} onPress={() => setSheet('add')} />
        ) : (
          <Button label={t('collections.reopen')} onPress={() => setAsk('reopen')} />
        )
      }
    >
      {said ? <SavedNote text={said} /> : null}
      <View style={{ marginTop: 6 }}>
        <CoverCard c={c}>
          <View style={{ alignItems: 'center', paddingTop: 12, paddingHorizontal: 15 }}>
            <AppText
              variant="heading"
              center
              numberOfLines={2}
              style={{ fontSize: 21, letterSpacing: -0.8 }}
            >
              {c.name}
            </AppText>
            <AppText variant="small" center style={{ marginTop: 1 }}>
              {dates(c)}
            </AppText>
            {c.description ? (
              <AppText center style={{ marginTop: 4, fontSize: 13, lineHeight: 20 }}>
                {c.description}
              </AppText>
            ) : null}
            <View style={{ height: 14 }} />
            {open && !archived ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setFocusing(true)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 9,
                  marginTop: -4,
                  marginBottom: 14,
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: 17,
                  backgroundColor: mix(colors.green, colors.paper, 0.09),
                  ...sink(pressed),
                })}
              >
                <Icon name="focus" color={colors.link} size={18} />
                <AppText variant="link" style={{ fontSize: 13, color: colors.link }}>
                  {t(c.isFocus ? 'collections.focus.end' : 'collections.focus.start')}
                </AppText>
              </Pressable>
            ) : null}
          </View>
        </CoverCard>
      </View>

      {items?.length ? (
        <>
          <SectionLine
            title={count(total)}
            link={t('collections.breakdown')}
            onLink={() => router.push({ pathname: '/collections/breakdown', params: { id } })}
          />
          <FlowTotals
            spent={summary?.totalExpense}
            received={summary?.totalIncome}
            currency={currency}
            hidden={hidden}
          />
          <SectionLine
            title={t('places.recentTx')}
            link={t('collections.viewAll')}
            onLink={history}
          />
          <TransactionDays
            items={items.slice(0, 3)}
            hidden={hidden}
            more={total > 3}
            query={{ collectionId: id }}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : items ? (
        <EmptyState
          art="album"
          title={t('collections.noTxTitle')}
          text={t(open && !archived ? 'collections.noTxText' : 'collections.noTxClosed')}
        />
      ) : null}

      <BottomSheet visible={sheet === 'menu'} onClose={() => setSheet(null)} title={c.name}>
        <PersonOption
          first
          icon="edit"
          tint="sky"
          label={t('collections.edit')}
          desc={t('collections.editDesc')}
          onPress={() =>
            leave(() => router.push({ pathname: '/collections/form', params: { id } }))
          }
        />
        {open && !archived ? (
          <>
            <PersonOption
              icon="focus"
              tint="mint"
              label={t(c.isFocus ? 'collections.focus.end' : 'collections.focus.start')}
              onPress={() => leave(() => setFocusing(true))}
            />
            <PersonOption
              icon="ledger"
              tint="mint"
              label={t('collections.addExisting')}
              onPress={addExisting}
            />
            <PersonOption
              icon="check"
              tint="mint"
              label={t('collections.close')}
              desc={t('collections.closeDesc')}
              onPress={() => leave(() => setAsk('close'))}
            />
            <PersonOption
              icon="close"
              tint="gold"
              label={t('collections.cancel')}
              desc={t('collections.cancelDesc')}
              onPress={() => leave(() => setAsk('cancel'))}
            />
          </>
        ) : !archived ? (
          <PersonOption
            icon="restore"
            tint="mint"
            label={t('collections.reopen')}
            onPress={() => leave(() => setAsk('reopen'))}
          />
        ) : null}
        {archived ? (
          <PersonOption
            icon="archive"
            tint="gold"
            label={t('collections.restore')}
            onPress={() => leave(() => setAsk('restore'))}
          />
        ) : (
          <PersonOption
            icon="archive"
            tint="gold"
            label={t('collections.archive')}
            onPress={() => leave(() => setAsk('archive'))}
          />
        )}
        <PersonOption
          icon="bin"
          tint="rose"
          locked={total > 0}
          label={t('collections.delete')}
          desc={
            total
              ? t(archived ? 'collections.keptArchived' : 'collections.kept', {
                  count: count(total),
                })
              : t('collections.deleteDesc')
          }
          onPress={() => leave(() => setAsk('delete'))}
        />
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'add'}
        onClose={() => setSheet(null)}
        title={t('collections.addTx')}
      >
        <CollectionTitle c={c} />
        <PersonOption
          first
          icon="outgoing"
          tint="gold"
          label={t('places.expense')}
          desc={t('collections.expenseDesc')}
          onPress={() => record('expense')}
        />
        <PersonOption
          icon="incoming"
          tint="mint"
          label={t('places.income')}
          desc={t('collections.incomeDesc')}
          onPress={() => record('income')}
        />
        <PersonOption
          icon="ledger"
          tint="sky"
          label={t('collections.addExisting')}
          desc={t('collections.addExistingDesc')}
          onPress={addExisting}
        />
      </BottomSheet>

      {ask && (
        <PersonConfirm
          visible
          onClose={() => setAsk(null)}
          busy={busy}
          other={back}
          {...confirms[ask]}
        />
      )}
      <BottomSheet
        visible={expired}
        onClose={() => setKeepOn(true)}
        title={t('collections.expired.title')}
      >
        <CollectionTitle c={c} />
        <AppText center style={{ marginBottom: 18 }}>
          {t('collections.expired.text')}
        </AppText>
        <View style={{ gap: 7 }}>
          <Button
            label={t('collections.focus.end')}
            loading={busy}
            onPress={() =>
              run(() => api.post('/collections/{id}/unfocus', { params: { id } }), 'reload')
            }
          />
          <Button
            kind="secondary"
            label={t('collections.expired.extend')}
            onPress={() => {
              setKeepOn(true);
              router.push({ pathname: '/collections/form', params: { id } });
            }}
          />
          <Button
            kind="link"
            label={t('collections.close')}
            onPress={() => {
              setKeepOn(true);
              setAsk('close');
            }}
          />
          <Button
            kind="link"
            label={t('collections.expired.keep')}
            onPress={() => setKeepOn(true)}
          />
        </View>
      </BottomSheet>
      {focusing ? (
        <FocusFlow
          c={c}
          current={focus}
          onClose={() => setFocusing(false)}
          onDone={() => {
            setFocusing(false);
            reload();
            reloadFocus();
          }}
        />
      ) : null}
    </Desk>
  );
}
