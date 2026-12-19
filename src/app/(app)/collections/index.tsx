import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { CollectionStatus } from '@/api';
import { Icon } from '@/components/icon';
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
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const STATUSES: CollectionStatus[] = ['active', 'closed', 'cancelled'];

/** Collections by status, or archived ones with ?archived=1 (design collections / coEmpty / coFilter / coClosed / coCancelled / coArchived). */
export default function Collections() {
  const archive = useLocalSearchParams<{ archived?: string }>().archived === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { collections } = useCollections(archive);
  const [status, setStatus] = useState<CollectionStatus>('active');
  const [activity, setActivity] = useState<Activity>('all');
  const [sort, setSort] = useState<Sort>('name');
  const [filtering, setFiltering] = useState(false);

  const list = collections?.filter((c) => (archive ? !!c.archivedAt : !c.archivedAt));
  const shown = list
    ? arrange(archive ? list : list.filter((c) => c.status === status), activity, sort)
    : undefined;
  const add = () => router.push('/collections/presets');
  const showArchived = () => {
    setFiltering(false);
    router.push({ pathname: '/collections', params: { archived: '1' } });
  };

  return (
    <Desk
      title={t(archive ? 'collections.archivedTitle' : 'collections.title')}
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
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <View style={{ alignSelf: 'stretch' }}>
            <CollectionCover c={{ cover: 'travel', image: null }} height={150} radius={24} />
          </View>
          <AppText variant="heading" center style={{ marginTop: 18, fontSize: 21 }}>
            {t('collections.emptyTitle')}
          </AppText>
          <AppText center tone="muted" style={{ marginTop: 6, maxWidth: 310 }}>
            {t('collections.emptyText')}
          </AppText>
        </View>
      ) : list ? (
        <>
          {archive ? null : (
            <Chips
              items={STATUSES}
              value={status}
              label={(k) => t(`collections.tabs.${k}`)}
              onChange={(k) => {
                setStatus(k);
                setActivity('all');
              }}
              spread
            />
          )}
          {activity !== 'all' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('places.clearFilter')}
              onPress={() => setActivity('all')}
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
                {t(`collections.activity.${activity}`)}
              </AppText>
              <Icon name="close" color={colors.tints.mint.fg} size={15} />
            </Pressable>
          ) : null}
          {shown?.length ? (
            shown.map((c) => (
              <CollectionCard
                key={c.id}
                c={c}
                currency={profile?.currency ?? ''}
                hidden={hidden}
                onPress={() => router.push({ pathname: '/collections/[id]', params: { id: c.id } })}
              />
            ))
          ) : (
            <EmptyState
              icon={archive ? 'archive' : 'folder'}
              title={t(archive ? 'collections.archivedEmpty' : 'collections.noneHere')}
              text={t(archive ? 'collections.archivedEmptyText' : 'collections.noneHereText')}
            />
          )}
          {archive ? null : (
            <View style={{ marginTop: 14 }}>
              <Button kind="link" label={t('collections.archivedTitle')} onPress={showArchived} />
            </View>
          )}
        </>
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
