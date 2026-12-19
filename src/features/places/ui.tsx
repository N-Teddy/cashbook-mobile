import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Place } from '@/api';
import { placeCoverXml } from '@/art/place';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, SearchField } from '@/components/ui';
import { Mark } from '@/features/labels/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import {
  byName,
  colorOf,
  matchesPlace,
  type PlaceRef,
  TYPE_ICON,
  typeOf,
  usePlaces,
} from './index';

type Look = Pick<Place, 'type' | 'color' | 'image'>;

/** A place's icon in its colour, or its photo (design .plMark). */
export function PlaceMark({ place, size = 42 }: { place: Look; size?: number }) {
  if (place.image)
    return (
      <Image
        source={{ uri: place.image }}
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.345) }}
      />
    );
  return <Mark icon={TYPE_ICON[typeOf(place)]} color={colorOf(place)} size={size} />;
}

/** The illustrated landscape of a place type, or its photo (design .plArt). */
export function PlaceCover({
  place,
  height = 98,
  radius = 18,
}: {
  place: Look & { photo?: string | null };
  height?: number;
  radius?: number;
}) {
  const photo = place.photo ?? place.image;
  return (
    <View style={{ height, borderRadius: radius, overflow: 'hidden' }}>
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} />
      ) : (
        <SvgXml xml={placeCoverXml(typeOf(place), colorOf(place))} width="100%" height="100%" />
      )}
    </View>
  );
}

export function useCountText() {
  const { t } = useI18n();
  return (n: number) => t(n === 1 ? 'places.countOne' : 'places.countMany', { n });
}

/** Recently used place (design .plCard). */
export function PlaceCard({ place, onPress }: { place: Place; onPress: () => void }) {
  const { colors } = useTheme();
  const count = useCountText();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        padding: 8,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
      })}
    >
      <PlaceCover place={place} height={78} radius={15} />
      <AppText variant="bodyStrong" numberOfLines={1} style={{ marginTop: 9, marginHorizontal: 4 }}>
        {place.name}
      </AppText>
      <AppText variant="small" style={{ marginHorizontal: 4, marginBottom: 3 }}>
        {count(place.transactionCount ?? 0)}
      </AppText>
    </Pressable>
  );
}

/** Amounts as bars scaled to the largest (design .plBar), for summaries and breakdowns. */
export function Bars({
  rows,
  money,
}: {
  rows: { key: string; label: string; amount: number }[];
  money: (v: number) => string;
}) {
  const { colors } = useTheme();
  const top = Math.max(1, ...rows.map((r) => r.amount));
  return (
    <View
      style={{
        backgroundColor: colors.paper,
        borderRadius: 23,
        borderWidth: 1,
        borderColor: colors.line,
        paddingHorizontal: 15,
        paddingVertical: 6,
      }}
    >
      {rows.map((r) => (
        <View key={r.key} style={{ paddingVertical: 9 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
            <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 14 }}>
              {r.label}
            </AppText>
            <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
              {money(r.amount)}
            </AppText>
          </View>
          <View
            style={{
              height: 7,
              marginTop: 7,
              borderRadius: 4,
              backgroundColor: colors.line,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: `${(100 * r.amount) / top}%`,
                height: '100%',
                borderRadius: 4,
                backgroundColor: colors.green,
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Mark and name above a place's summary and history (design .plTitle). */
export function PlaceTitle({ place }: { place: Place }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 6,
        marginBottom: 14,
      }}
    >
      <PlaceMark place={place} size={36} />
      <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 16 }}>
        {place.name}
      </AppText>
    </View>
  );
}

/** "Type · Archived · n transactions" under a place's name. */
export function usePlaceLine() {
  const { t } = useI18n();
  const count = useCountText();
  return (p: Place, withCount = true) =>
    [
      t(`places.types.${typeOf(p)}`),
      p.archivedAt ? t('places.archived') : '',
      withCount ? count(p.transactionCount ?? 0) : '',
    ]
      .filter(Boolean)
      .join(' · ');
}

/**
 * Choose the place of an entry, or of a filter (design plPicker / plMissing). Creating opens the
 * place form, which hands the new place back to the entry (takeCreatedPlace).
 */
export function PlacePicker({
  visible,
  onClose,
  selected,
  filtering,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  selected: PlaceRef | null;
  filtering?: boolean;
  onPick: (place: PlaceRef | null) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { places } = usePlaces(filtering);
  const line = usePlaceLine();
  const [query, setQuery] = useState('');
  const shown = places?.filter((p) => matchesPlace(p, query)).sort(byName) ?? [];
  const pick = (p: PlaceRef | null) => {
    onPick(p);
    setQuery('');
    onClose();
  };
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t(filtering ? 'places.filterTitle' : 'places.chooseTitle')}
    >
      <SearchField value={query} onChangeText={setQuery} placeholder={t('places.searchHint')} />
      <View style={{ marginTop: 6 }}>
        {shown.map((p) => (
          <ListRow
            key={p.id}
            leading={<PlaceMark place={p} size={40} />}
            title={p.name}
            subtitle={line(p, false)}
            trailing={
              <Icon
                name={selected?.id === p.id ? 'check' : 'next'}
                color={selected?.id === p.id ? colors.green : colors.muted}
                size={17}
              />
            }
            onPress={() => pick(p)}
          />
        ))}
        {places && !shown.length ? (
          <EmptyState
            icon="search"
            title={t('places.noneFound')}
            text={t(filtering ? 'places.noneFoundFilter' : 'places.noneFoundText')}
          />
        ) : null}
      </View>
      <View style={{ marginTop: 12, gap: 4 }}>
        {filtering ? null : (
          <Button
            icon="plus"
            label={t('places.createNew')}
            onPress={() => {
              onClose();
              router.push({
                pathname: '/places/form',
                params: { inline: '1', name: query.trim() },
              });
              setQuery('');
            }}
          />
        )}
        <Button
          kind="link"
          label={t(filtering ? 'places.all' : selected ? 'places.remove' : 'places.none')}
          onPress={() => pick(null)}
        />
      </View>
    </BottomSheet>
  );
}
