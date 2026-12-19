import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { PlaceType } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, SearchField } from '@/components/ui';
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
import { PlaceCard, PlaceCover, PlaceMark, usePlaceLine } from '@/features/places/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Places, or the archived ones with ?archived=1 (design places / plEmpty / plSearch / plFilter / plArchived). */
export default function Places() {
  const archive = useLocalSearchParams<{ archived?: string }>().archived === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { places } = usePlaces(archive);
  const line = usePlaceLine();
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
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <View style={{ alignSelf: 'stretch' }}>
            <PlaceCover place={{ type: 'custom', color: null, image: null }} height={130} />
          </View>
          <View style={{ marginTop: -26 }}>
            <Token icon={archive ? 'archive' : 'place'} tint="mint" size={52} round />
          </View>
          <AppText variant="heading" center style={{ marginTop: 12, fontSize: 20 }}>
            {t(archive ? 'places.archivedEmptyTitle' : 'places.emptyTitle')}
          </AppText>
          <AppText center tone="muted" style={{ marginTop: 6, maxWidth: 300 }}>
            {t(archive ? 'places.archivedEmptyText' : 'places.emptyText')}
          </AppText>
        </View>
      ) : list ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <SearchField
                value={query}
                onChangeText={setQuery}
                placeholder={t('places.searchHint')}
              />
            </View>
            <RoundButton
              icon="sliders"
              label={t('places.filterType')}
              onPress={() => {
                setPending(type);
                setFiltering(true);
              }}
            />
          </View>
          {type ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('places.clearFilter')}
              onPress={() => setType(null)}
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
                {t(`places.types.${type}`)}
              </AppText>
              <Icon name="close" color={colors.tints.mint.fg} size={15} />
            </Pressable>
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
              <View style={{ marginTop: -14 }}>
                {items.map((p) => (
                  <ListRow
                    key={p.id}
                    leading={<PlaceMark place={p} />}
                    title={p.name}
                    subtitle={line(p)}
                    trailing={<Icon name="next" color={colors.muted} size={17} />}
                    onPress={() => open(p.id)}
                  />
                ))}
              </View>
            </>
          ) : (
            <EmptyState
              icon="search"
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
          <ListRow
            key={k ?? 'all'}
            leading={<Token icon={k ? TYPE_ICON[k] : 'grid'} tint="mint" size={38} />}
            title={k ? t(`places.types.${k}`) : t('places.allTypes')}
            trailing={
              pending === k ? <Icon name="check" color={colors.green} size={19} /> : undefined
            }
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
