import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import type { CollectionStatus } from '@/api';
import { AppText, BottomSheet, Button, EmptyState } from '@/components/ui';
import { Chips } from '@/features/accounts/ui';
import {
  ACTIVITY,
  type Activity,
  arrange,
  SORTS,
  type Sort,
  useCollections,
} from '@/features/collections';
import { CollectionCard, CollectionCover } from '@/features/collections/ui';
import { guideSpot, useFirstVisit } from '@/features/help/guide';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { ClearChip } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';

const STATUSES: CollectionStatus[] = ['active', 'closed', 'cancelled'];

/** Collections by status, or archived ones with ?archived=1 (design collections / coEmpty / coFilter / coClosed / coCancelled / coArchived). */
export default function Collections() {
  const archive = useLocalSearchParams<{ archived?: string }>().archived === '1';
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { collections, failed, reload } = useCollections(archive);
  const [status, setStatus] = useState<CollectionStatus>('active');
  const [activity, setActivity] = useState<Activity>('all');
  const [sort, setSort] = useState<Sort>('name');
  const [filtering, setFiltering] = useState(false);

  const list = collections?.filter((c) => (archive ? !!c.archivedAt : !c.archivedAt));
  const shown = list
    ? arrange(archive ? list : list.filter((c) => c.status === status), activity, sort)
    : undefined;
  useFirstVisit('collections', !archive && !!shown?.length);
  const add = () => router.push('/collections/presets');
  const showArchived = () => {
    setFiltering(false);
    router.push({ pathname: '/collections', params: { archived: '1' } });
  };

  return (
    <Desk
      title={t(archive ? 'collections.archivedTitle' : 'collections.title')}
      help={archive ? undefined : 'labels'}
      onBack={() => router.back()}
      right={
        archive ? undefined : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <RoundButton
              icon="search"
              label={t('collections.findTitle')}
              onPress={() => router.push('/collections/search')}
            />
            <RoundButton
              icon="sliders"
              label={t('collections.filterList')}
              onPress={() => setFiltering(true)}
            />
          </View>
        )
      }
      float
      footer={
        archive || !list ? undefined : (
          <Button
            icon={list.length ? 'plus' : undefined}
            label={t(list.length ? 'collections.new' : 'collections.createFirst')}
            onPress={add}
          />
        )
      }
    >
      {list && !list.length && !archive ? (
        <View style={{ alignItems: 'center', marginTop: 70 }}>
          <View
            style={{
              alignSelf: 'stretch',
              overflow: 'hidden',
              borderTopLeftRadius: 100,
              borderTopRightRadius: 100,
              borderBottomLeftRadius: 30,
              borderBottomRightRadius: 30,
            }}
          >
            <CollectionCover c={{ cover: 'travel', image: null }} height={178} radius={0} />
          </View>
          <AppText
            variant="title"
            center
            style={{ marginTop: 28, marginHorizontal: 22, fontSize: 25 }}
          >
            {t('collections.emptyTitle')}
          </AppText>
          <AppText center style={{ marginTop: 14, maxWidth: 310 }}>
            {t('collections.emptyText')}
          </AppText>
        </View>
      ) : list ? (
        <>
          {archive ? null : (
            <View style={{ marginTop: 6 }}>
              <Chips
                items={STATUSES}
                value={status}
                label={(k) => t(`collections.tabs.${k}`)}
                onChange={(k) => {
                  setStatus(k);
                  setActivity('all');
                }}
              />
            </View>
          )}
          {activity !== 'all' ? (
            <ClearChip
              text={t(`collections.activity.${activity}`)}
              onPress={() => setActivity('all')}
            />
          ) : null}
          {shown?.length ? (
            shown.map((c, i) => (
              <View
                key={c.id}
                {...(i || archive ? null : guideSpot('collections'))}
                style={{ marginTop: 14 }}
              >
                <CollectionCard
                  c={c}
                  currency={profile?.currency ?? ''}
                  hidden={hidden}
                  onPress={() =>
                    router.push({ pathname: '/collections/[id]', params: { id: c.id } })
                  }
                />
              </View>
            ))
          ) : (
            <EmptyState
              art={archive ? 'crate' : 'album'}
              title={t(archive ? 'collections.archivedEmpty' : 'collections.noneHere')}
              text={t(archive ? 'collections.archivedEmptyText' : 'collections.noneHereText')}
            />
          )}
          {archive || status === 'active' ? null : (
            <View style={{ marginTop: 14 }}>
              <Button kind="link" label={t('collections.archivedTitle')} onPress={showArchived} />
            </View>
          )}
        </>
      ) : failed ? (
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      ) : null}

      <BottomSheet
        visible={filtering}
        onClose={() => setFiltering(false)}
        title={t('collections.filterList')}
      >
        <AppText variant="label" style={{ marginBottom: 10 }}>
          {t('collections.activityTitle')}
        </AppText>
        <Chips
          items={ACTIVITY}
          value={activity}
          label={(k) => t(`collections.activity.${k}`)}
          onChange={setActivity}
        />
        <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
          {t('collections.sortTitle')}
        </AppText>
        <Chips
          items={SORTS}
          value={sort}
          label={(k) => t(`collections.sorts.${k}`)}
          onChange={setSort}
        />
        <View style={{ marginTop: 14 }}>
          <PersonOption
            first
            icon="archive"
            tint="gold"
            label={t('collections.archivedTitle')}
            desc={t('collections.archivedDesc')}
            onPress={showArchived}
          />
        </View>
        <View style={{ marginTop: 18, gap: 4 }}>
          <Button
            label={t('collections.show')}
            onPress={() => {
              if (activity === 'focus') setStatus('active');
              setFiltering(false);
            }}
          />
          <Button
            kind="link"
            label={t('places.reset')}
            onPress={() => {
              setActivity('all');
              setSort('name');
              setFiltering(false);
            }}
          />
        </View>
      </BottomSheet>
    </Desk>
  );
}
