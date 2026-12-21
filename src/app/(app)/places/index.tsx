import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import type { PlaceType } from '@/api';
import { AppText, BottomSheet, Button, EmptyState, PickRow, SearchField } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, Token } from '@/features/home/ui';
import {
  byName,
  matchesPlace,
  PLACE_TYPES,
  recentPlaces,
  TYPE_ICON,
  usePlaces,
} from '@/features/places';
import { PlaceCard, PlaceCover, PlaceRows } from '@/features/places/ui';
import { Ring } from '@/features/profiles/ui';
import { ClearChip } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Places, or the archived ones with ?archived=1 (design places / plEmpty / plSearch / plFilter / plArchived). */
export default function Places() {
  const archive = useLocalSearchParams<{ archived?: string }>().archived === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { places } = usePlaces(archive);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<PlaceType | null>(null);
  const [pending, setPending] = useState<PlaceType | null>(null);
  const [filtering, setFiltering] = useState(false);

  const list = places?.filter((p) => !!p.archivedAt === archive);
  const items = list?.filter((p) => matchesPlace(p, query, type)).sort(byName);
  const narrowed = !!query.trim() || !!type;
  const recent = !archive && !narrowed && list ? recentPlaces(list) : [];
  const open = (id: string) => router.push({ pathname: '/places/[id]', params: { id } });
  const add = () => router.push('/places/form');
  const clear = () => {
    setQuery('');
    setType(null);
  };

  return (
    <Desk
      title={t(archive ? 'places.archivedTitle' : 'places.title')}
      onBack={() => router.back()}
      right={
        archive ? undefined : (
          <RoundButton
            icon="archive"
            label={t('places.archivedTitle')}
            onPress={() => router.push({ pathname: '/places', params: { archived: '1' } })}
          />
        )
      }
      float
      footer={
        archive || !list ? undefined : (
          <Button
            icon="plus"
            label={t(list.length ? 'places.add' : 'places.addFirst')}
            onPress={add}
          />
        )
      }
    >
      {list && !list.length ? (
        <View style={{ alignItems: 'center', marginTop: 84 }}>
          <View
            style={{
              width: 290,
              maxWidth: '100%',
              overflow: 'hidden',
              borderTopLeftRadius: 120,
              borderTopRightRadius: 120,
              borderBottomLeftRadius: 36,
              borderBottomRightRadius: 36,
            }}
          >
            <PlaceCover
              place={{ type: 'custom', color: null, image: null }}
              height={185}
              radius={0}
            />
          </View>
          <View style={{ marginTop: -32, borderRadius: 40, backgroundColor: colors.bg }}>
            <Ring color="#90b396" gap={5}>
              <Token icon={archive ? 'archive' : 'place'} tint="mint" size={58} round />
            </Ring>
          </View>
          <AppText variant="title" center style={{ marginTop: 22, fontSize: 25 }}>
            {t(archive ? 'places.archivedEmptyTitle' : 'places.emptyTitle')}
          </AppText>
          <AppText center style={{ marginTop: 12, marginHorizontal: 21 }}>
            {t(archive ? 'places.archivedEmptyText' : 'places.emptyText')}
          </AppText>
        </View>
      ) : list ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <View style={{ flex: 1 }}>
              <SearchField
                value={query}
                onChangeText={setQuery}
                placeholder={t('places.searchHint')}
              />
            </View>
            <RoundButton
              square
              icon="sliders"
              label={t('places.filterType')}
              onPress={() => {
                setPending(type);
                setFiltering(true);
              }}
            />
          </View>
          {type ? (
            <ClearChip text={t(`places.types.${type}`)} onPress={() => setType(null)} />
          ) : null}
          {recent.length ? (
            <>
              <SectionLine title={t('places.recent')} />
              <View style={{ flexDirection: 'row', gap: 12 }}>
                {recent.map((p) => (
                  <PlaceCard key={p.id} place={p} onPress={() => open(p.id)} />
                ))}
                {recent.length === 1 ? <View style={{ flex: 1 }} /> : null}
              </View>
            </>
          ) : null}
          {items?.length ? (
            <>
              <SectionLine
                title={t(
                  narrowed ? 'places.results' : archive ? 'places.archivedList' : 'places.all',
                )}
              />
              <PlaceRows items={items} withCount onPress={(p) => open(p.id)} />
            </>
          ) : (
            <EmptyState
              art="lens"
              title={t('places.noneFound')}
              text={t(archive ? 'places.noneFoundFilter' : 'places.noneFoundText')}
              action={<Button kind="link" label={t('places.clearAll')} onPress={clear} />}
            />
          )}
        </>
      ) : null}

      <BottomSheet
        visible={filtering}
        onClose={() => setFiltering(false)}
        title={t('places.typeTitle')}
      >
        {[null, ...PLACE_TYPES].map((k) => (
          <PickRow
            key={k ?? 'all'}
            first={!k}
            stays
            leading={<Token icon={k ? TYPE_ICON[k] : 'grid'} tint="mint" size={44} round />}
            title={k ? t(`places.types.${k}`) : t('places.allTypes')}
            on={pending === k}
            onPress={() => setPending(k)}
          />
        ))}
        <View style={{ marginTop: 16 }}>
          <Button
            label={t('places.showPlaces')}
            onPress={() => {
              setType(pending);
              setFiltering(false);
            }}
          />
        </View>
      </BottomSheet>
    </Desk>
  );
}
