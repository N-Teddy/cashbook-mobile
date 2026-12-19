import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { View } from 'react-native';
import { type ApiResult, api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { PersonConfirm, PersonOption, Stats } from '@/features/people/ui';
import { typeOf, usePlace, usePlaceSummary } from '@/features/places';
import { PlaceCover, PlaceMark, useCountText } from '@/features/places/ui';
import { useActiveProfile } from '@/features/profiles';
import { useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

type Ask = 'archive' | 'restore' | 'delete' | 'blocked';

/** Place (design plDetail / plCreated / plInactive / plAdd / plMenu and its confirmations). */
export default function PlaceDetail() {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { place, reload } = usePlace(id);
  const summary = usePlaceSummary(id);
  const { items, total } = useTransactions({ placeId: id });
  const { submit, busy } = useSubmit();
  const count = useCountText();
  const [sheet, setSheet] = useState<'menu' | 'add' | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);

  if (!place)
    return (
      <Desk title={t('places.detailTitle')} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  const archived = !!place.archivedAt;
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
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
          text: `${t('places.confirm.blockedText', { count: count(total), name: place.name })} ${t('places.confirm.blockedArchived')}`,
          action: t('common.close'),
          onConfirm: () => setAsk(null),
        }
      : {
          ...archive,
          icon: 'warn',
          title: t('places.confirm.blockedTitle'),
          text: `${t('places.confirm.blockedText', { count: count(total), name: place.name })} ${t('places.confirm.blockedArchive')}`,
        },
  };

  return (
    <Desk
      title={t(archived ? 'places.archivedOne' : 'places.detailTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('places.options')} onPress={() => setSheet('menu')} />
      }
      footer={
        archived ? (
          <Button label={t('places.restore')} onPress={() => setAsk('restore')} />
        ) : (
          <Button icon="plus" label={t('places.addTx')} onPress={() => setSheet('add')} />
        )
      }
    >
      {created === '1' ? (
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
          <AppText style={{ fontWeight: '700', color: colors.tints.mint.fg }}>
            {t('places.added')}
          </AppText>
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
        <PlaceCover place={place} height={124} radius={0} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
          <PlaceMark place={{ ...place, image: null }} size={46} />
          <View style={{ flex: 1 }}>
            <AppText variant="heading" numberOfLines={2} style={{ fontSize: 19 }}>
              {place.name}
            </AppText>
            <AppText variant="small" numberOfLines={2}>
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
          <Stats
            items={[
              { label: t('places.spent'), value: money(summary?.totalExpense ?? 0) },
              { label: t('places.received'), value: money(summary?.totalIncome ?? 0) },
            ]}
          />
          <SectionLine
            title={t('places.recentTx')}
            link={t('funds.seeAll')}
            onLink={() => router.push({ pathname: '/places/history', params: { id } })}
          />
          <EntryRows
            items={items.slice(0, 3)}
            hidden={hidden}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : items ? (
        <EmptyState icon="ledger" title={t('places.noTxTitle')} text={t('places.noTxText')} />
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
          label={t('places.delete')}
          desc={t('places.deleteDesc')}
          onPress={() => leave(() => setAsk(total ? 'blocked' : 'delete'))}
        />
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'add'}
        onClose={() => setSheet(null)}
        title={t('places.addTx')}
      >
        <AppText tone="muted" style={{ marginBottom: 10 }}>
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
      </BottomSheet>

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
