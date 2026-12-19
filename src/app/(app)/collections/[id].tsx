import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { View } from 'react-native';
import { type ApiResult, api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState } from '@/components/ui';
import {
  isOpen,
  useCollection,
  useCollectionSummary,
  useFocusCollection,
} from '@/features/collections';
import { FocusFlow } from '@/features/collections/focus';
import { CollectionCover, FocusBadge, useDates } from '@/features/collections/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, RoundButton, SectionLine } from '@/features/home/ui';
import { Line, PersonConfirm, PersonOption, Stats } from '@/features/people/ui';
import { useCountText } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

type Ask = 'close' | 'cancel' | 'reopen' | 'archive' | 'restore' | 'delete' | 'blocked';

/**
 * Collection (design coDetail / coCreated / coClosed / coAdd / coMenu and its confirmations).
 * ?notice=created|focus shows the saved banner.
 */
export default function CollectionDetail() {
  const { id, notice } = useLocalSearchParams<{ id: string; notice?: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { collection: c, reload } = useCollection(id);
  const { focus, reload: reloadFocus } = useFocusCollection();
  const summary = useCollectionSummary(id);
  const { items, total } = useTransactions({ collectionId: id });
  const { submit, busy } = useSubmit();
  const count = useCountText();
  const dates = useDates();
  const [sheet, setSheet] = useState<'menu' | 'add' | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [focusing, setFocusing] = useState(false);

  if (!c)
    return (
      <Desk title={t('collections.one')} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  const open = isOpen(c);
  const archived = !!c.archivedAt;
  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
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
    const r = await submit(call, { inline: ['ERR_COLLECTION_HAS_TRANSACTIONS'] });
    if (!r.ok) {
      if (errorCode(r.error) === 'ERR_COLLECTION_HAS_TRANSACTIONS') setAsk('blocked');
      return;
    }
    setAsk(null);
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
  const archive: Confirm = {
    icon: 'archive',
    tint: 'gold',
    title: t('collections.confirm.archiveTitle', { name: c.name }),
    text: t('collections.confirm.archiveText'),
    action: t('collections.archive'),
    onConfirm: () => run(() => api.post('/collections/{id}/archive', { params: { id } }), 'back'),
  };
  const confirms: Record<Ask, Confirm> = {
    close: {
      icon: 'check',
      tint: 'mint',
      title: t('collections.confirm.closeTitle', { name: c.name }),
      text: t('collections.confirm.closeText'),
      action: t('collections.close'),
      onConfirm: status('closed'),
    },
    cancel: {
      icon: 'close',
      tint: 'rose',
      danger: true,
      title: t('collections.confirm.cancelTitle', { name: c.name }),
      text: t('collections.confirm.cancelText'),
      action: t('collections.cancel'),
      onConfirm: status('cancelled'),
    },
    reopen: {
      icon: 'restore',
      tint: 'mint',
      title: t('collections.confirm.reopenTitle', { name: c.name }),
      text: t('collections.confirm.reopenText'),
      action: t('collections.reopen'),
      onConfirm: status('active'),
    },
    archive,
    restore: {
      icon: 'archive',
      tint: 'mint',
      title: t('collections.confirm.restoreTitle', { name: c.name }),
      text: t('collections.confirm.restoreText'),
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
    blocked: archived
      ? {
          icon: 'warn',
          tint: 'gold',
          title: t('collections.confirm.blockedTitle'),
          text: `${t('collections.confirm.blockedText', { count: count(total), name: c.name })} ${t('collections.confirm.blockedArchived')}`,
          action: t('common.close'),
          onConfirm: () => setAsk(null),
        }
      : {
          ...archive,
          icon: 'warn',
          title: t('collections.confirm.blockedTitle'),
          text: `${t('collections.confirm.blockedText', { count: count(total), name: c.name })} ${t('collections.confirm.blockedArchive')}`,
        },
  };

  const banner =
    notice === 'created' || notice === 'focus'
      ? t(notice === 'focus' ? 'collections.createdFocus' : 'collections.created')
      : null;

  return (
    <Desk
      title={t(archived ? 'collections.archivedOne' : 'collections.one')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="more"
          label={t('collections.options')}
          onPress={() => setSheet('menu')}
        />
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
      {banner ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginTop: 6,
            marginBottom: 4,
            padding: 12,
            borderRadius: 16,
            backgroundColor: colors.tints.mint.bg,
          }}
        >
          <Icon name="check" color={colors.tints.mint.fg} size={18} />
          <AppText style={{ fontWeight: '700', color: colors.tints.mint.fg }}>{banner}</AppText>
        </View>
      ) : null}
      <View
        style={{
          marginTop: 10,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.paper,
          overflow: 'hidden',
        }}
      >
        <View>
          <CollectionCover c={c} height={136} radius={0} />
          {c.isFocus ? <FocusBadge /> : null}
        </View>
        <View style={{ padding: 15 }}>
          <AppText variant="heading" numberOfLines={2} style={{ fontSize: 20 }}>
            {c.name}
          </AppText>
          <AppText variant="small" style={{ marginTop: 2 }}>
            {open ? dates(c) : `${t(`collections.status.${c.status}`)} · ${dates(c)}`}
          </AppText>
          {c.description ? (
            <AppText tone="muted" style={{ marginTop: 8 }}>
              {c.description}
            </AppText>
          ) : null}
          {open && !archived ? (
            <View style={{ marginTop: 12 }}>
              <Button
                kind="secondary"
                icon="focus"
                label={t(c.isFocus ? 'collections.focus.end' : 'collections.focus.start')}
                onPress={() => setFocusing(true)}
              />
            </View>
          ) : null}
        </View>
      </View>

      {items?.length ? (
        <>
          <SectionLine
            title={count(total)}
            link={t('collections.breakdown')}
            onLink={() => router.push({ pathname: '/collections/breakdown', params: { id } })}
          />
          <Stats
            items={[
              { label: t('places.spent'), value: money(summary?.totalExpense ?? 0) },
              { label: t('places.received'), value: money(summary?.totalIncome ?? 0) },
            ]}
          />
          <Panel style={{ paddingHorizontal: 15, marginTop: 14 }}>
            <Line
              first
              label={t('places.net')}
              value={formatMoney(summary?.netAmount ?? 0, currency, lang, { hidden, signed: true })}
            />
          </Panel>
          <SectionLine
            title={t('places.recentTx')}
            link={t('funds.seeAll')}
            onLink={() => router.push({ pathname: '/collections/history', params: { id } })}
          />
          <EntryRows
            items={items.slice(0, 3)}
            hidden={hidden}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : items ? (
        <EmptyState
          icon="ledger"
          title={t('collections.noTxTitle')}
          text={t(open ? 'collections.noTxText' : 'collections.noTxClosed')}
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
              desc={t(c.isFocus ? 'collections.focusEndDesc' : 'collections.focusDesc')}
              onPress={() => leave(() => setFocusing(true))}
            />
            <PersonOption
              icon="plus"
              tint="sky"
              label={t('collections.addExisting')}
              desc={t('collections.addExistingDesc')}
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
              tint="rose"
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
            desc={t('collections.reopenDesc')}
            onPress={() => leave(() => setAsk('reopen'))}
          />
        ) : null}
        {archived ? (
          <PersonOption
            icon="archive"
            tint="mint"
            label={t('collections.restore')}
            desc={t('collections.restoreDesc')}
            onPress={() => leave(() => setAsk('restore'))}
          />
        ) : (
          <PersonOption
            icon="archive"
            tint="gold"
            label={t('collections.archive')}
            desc={t('collections.archiveDesc')}
            onPress={() => leave(() => setAsk('archive'))}
          />
        )}
        <PersonOption
          icon="bin"
          tint="rose"
          danger
          label={t('collections.delete')}
          desc={t('collections.deleteDesc')}
          onPress={() => leave(() => setAsk(total ? 'blocked' : 'delete'))}
        />
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'add'}
        onClose={() => setSheet(null)}
        title={t('collections.addTx')}
      >
        <AppText tone="muted" style={{ marginBottom: 10 }}>
          {t('collections.addTo', { name: c.name })}
        </AppText>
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

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
      {focusing ? (
        <FocusFlow
          c={c}
          current={focus}
          visible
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
