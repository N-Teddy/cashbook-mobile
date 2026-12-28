import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { View } from 'react-native';
import { type ApiResult, api } from '@/api';
import { AppText, BottomSheet, Button, EmptyState, ListOutline } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, TransactionDays } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { typeOf, usePlace, usePlaceSummary } from '@/features/places';
import { PlaceCover, PlaceMark, useCountText } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { useTransactions } from '@/features/transactions';
import { FlowTotals, SavedNote } from '@/features/transactions/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { CARD_SHADOW, useTheme } from '@/theme';

type Ask = 'archive' | 'restore' | 'delete' | 'blocked';

/** Place (design plDetail / plCreated / plInactive / plAdd / plMenu and its confirmations). */
export default function PlaceDetail() {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { place, reload } = usePlace(id, true);
  const summary = usePlaceSummary(id);
  const { items, total } = useTransactions({ placeId: id });
  const { submit, busy } = useSubmit();
  const count = useCountText();
  const [sheet, setSheet] = useState<'menu' | 'add' | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);

  if (!place)
    return (
      <Desk title={t('places.detailTitle')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const archived = !!place.archivedAt;
  // Entries the profile no longer lists still keep the place from being deleted.
  const used = Math.max(total, place.transactionCount ?? 0);
  const cancel = (
    <View style={{ marginTop: 10 }}>
      <Button kind="link" label={t('common.cancel')} onPress={() => setSheet(null)} />
    </View>
  );
  const leave = (go: () => void) => {
    setSheet(null);
    go();
  };
  const record = (kind: 'expense' | 'income') =>
    leave(() =>
      router.push({ pathname: '/transactions/record', params: { kind, placeId: place.id } }),
    );

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: 'back' | 'reload') => {
    const r = await submit(call, { inline: ['ERR_PLACE_DELETE_HAS_TRANSACTIONS'] });
    if (!r.ok) {
      if (errorCode(r.error) === 'ERR_PLACE_DELETE_HAS_TRANSACTIONS') setAsk('blocked');
      return;
    }
    setAsk(null);
    if (after === 'back') router.back();
    else reload();
  };

  type Confirm = Omit<ComponentProps<typeof PersonConfirm>, 'visible' | 'onClose' | 'busy'>;
  const archive: Confirm = {
    icon: 'archive',
    tint: 'gold',
    title: t('places.confirm.archiveTitle', { name: place.name }),
    text: t('places.confirm.archiveText'),
    action: t('places.archive'),
    onConfirm: () => run(() => api.post('/places/{id}/archive', { params: { id } }), 'back'),
  };
  const confirms: Record<Ask, Confirm> = {
    archive,
    restore: {
      icon: 'archive',
      tint: 'mint',
      title: t('places.confirm.restoreTitle', { name: place.name }),
      text: t('places.confirm.restoreText'),
      action: t('places.restore'),
      onConfirm: () => run(() => api.post('/places/{id}/unarchive', { params: { id } }), 'reload'),
    },
    delete: {
      icon: 'bin',
      tint: 'rose',
      danger: true,
      title: t('places.confirm.deleteTitle', { name: place.name }),
      text: t('places.confirm.deleteText'),
      action: t('places.delete'),
      onConfirm: () => run(() => api.delete('/places/{id}', { params: { id } }), 'back'),
    },
    // Archived already: nothing more to offer than closing (design plBlocked).
    blocked: archived
      ? {
          icon: 'warn',
          tint: 'gold',
          title: t('places.confirm.blockedTitle'),
          text: `${t('places.confirm.blockedText', { count: count(used), name: place.name })} ${t('places.confirm.blockedArchived')}`,
          action: t('common.close'),
          onConfirm: () => setAsk(null),
        }
      : {
          ...archive,
          icon: 'warn',
          title: t('places.confirm.blockedTitle'),
          text: `${t('places.confirm.blockedText', { count: count(used), name: place.name })} ${t('places.confirm.blockedArchive')}`,
        },
  };

  return (
    <Desk
      title={t(archived ? 'places.archivedOne' : 'places.detailTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('places.options')} onPress={() => setSheet('menu')} />
      }
      float
      footer={
        archived ? (
          <Button label={t('places.restore')} onPress={() => setAsk('restore')} />
        ) : (
          <Button icon="plus" label={t('places.addTx')} onPress={() => setSheet('add')} />
        )
      }
    >
      {created === '1' ? <SavedNote text={t('places.added')} /> : null}
      <View
        style={{
          marginTop: 8,
          borderRadius: 20,
          backgroundColor: colors.paper,
          boxShadow: CARD_SHADOW,
        }}
      >
        <View style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' }}>
          <PlaceCover place={place} height={133} radius={0} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15 }}>
          <PlaceMark place={{ ...place, image: null }} size={48} />
          <View style={{ flex: 1 }}>
            <AppText
              variant="heading"
              numberOfLines={2}
              accessibilityRole="header"
              style={{ fontSize: 20 }}
            >
              {place.name}
            </AppText>
            <AppText variant="small" numberOfLines={2} style={{ marginTop: 3 }}>
              {[t(`places.types.${typeOf(place)}`), place.description].filter(Boolean).join(' · ')}
            </AppText>
          </View>
        </View>
      </View>

      {items?.length ? (
        <>
          <SectionLine
            title={t('places.allTime')}
            link={t('places.summary')}
            onLink={() => router.push({ pathname: '/places/summary', params: { id } })}
          />
          <FlowTotals
            bare
            spent={summary?.totalExpense}
            received={summary?.totalIncome}
            currency={profile?.currency ?? ''}
            hidden={hidden}
          />
          <SectionLine
            title={t('places.recentTx')}
            link={t('funds.seeAll')}
            onLink={() => router.push({ pathname: '/places/history', params: { id } })}
          />
          <TransactionDays
            items={items.slice(0, 3)}
            hidden={hidden}
            more={total > 3}
            query={{ placeId: id }}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : items ? (
        <EmptyState art="pin" title={t('places.noTxTitle')} text={t('places.noTxText')} />
      ) : null}

      <BottomSheet visible={sheet === 'menu'} onClose={() => setSheet(null)} title={place.name}>
        <PersonOption
          first
          icon="edit"
          tint="sky"
          label={t('places.edit')}
          desc={t('places.editDesc')}
          onPress={() => leave(() => router.push({ pathname: '/places/form', params: { id } }))}
        />
        {archived ? (
          <PersonOption
            icon="archive"
            tint="mint"
            label={t('places.restore')}
            desc={t('places.restoreDesc')}
            onPress={() => leave(() => setAsk('restore'))}
          />
        ) : (
          <PersonOption
            icon="archive"
            tint="gold"
            label={t('places.archive')}
            desc={t('places.archiveDesc')}
            onPress={() => leave(() => setAsk('archive'))}
          />
        )}
        <PersonOption
          icon="bin"
          tint="rose"
          danger
          locked={!!used}
          label={t('places.delete')}
          desc={
            used
              ? t(archived ? 'places.lockedKept' : 'places.lockedUsed', { count: count(used) })
              : t('places.deleteUnused')
          }
          onPress={() => leave(() => setAsk('delete'))}
        />
        {cancel}
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'add'}
        onClose={() => setSheet(null)}
        title={t('places.addTx')}
      >
        <AppText center style={{ marginBottom: 10 }}>
          {t('places.at', { name: place.name })}
        </AppText>
        <PersonOption
          first
          icon="outgoing"
          tint="gold"
          label={t('places.expense')}
          desc={t('places.expenseDesc')}
          onPress={() => record('expense')}
        />
        <PersonOption
          icon="incoming"
          tint="mint"
          label={t('places.income')}
          desc={t('places.incomeDesc')}
          onPress={() => record('income')}
        />
        {cancel}
      </BottomSheet>

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
