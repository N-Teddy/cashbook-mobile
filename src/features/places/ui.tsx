import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Place } from '@/api';
import { placeCoverXml } from '@/art/place';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  PickRow,
  SearchField,
  sink,
} from '@/components/ui';
import { Panel, SectionLine } from '@/features/home/ui';
import { Mark } from '@/features/labels/ui';
import { useI18n } from '@/i18n';
import { CARD_SHADOW, useTheme } from '@/theme';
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
        style={{ width: size, height: size, borderRadius: size / 2 }}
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
        borderRadius: 20,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        boxShadow: CARD_SHADOW,
        ...sink(pressed),
      })}
    >
      <View style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' }}>
        <PlaceCover place={place} height={82} radius={0} />
      </View>
      <View style={{ paddingHorizontal: 13, paddingTop: 10, paddingBottom: 13 }}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {place.name}
        </AppText>
        <AppText variant="small" style={{ marginTop: 2, fontSize: 12 }}>
          {count(place.transactionCount ?? 0)}
        </AppText>
      </View>
    </Pressable>
  );
}

/** Amounts as bars, each a share of them all (design .plBar), for summaries and breakdowns. */
export function Bars({
  rows,
  money,
}: {
  rows: { key: string; label: string; amount: number }[];
  money: (v: number) => string;
}) {
  const { colors } = useTheme();
  const total = rows.reduce((n, r) => n + r.amount, 0) || 1;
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
                width: `${(100 * r.amount) / total}%`,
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
        gap: 11,
        marginTop: 8,
        marginBottom: 16,
      }}
    >
      <PlaceMark place={place} size={46} />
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
  return (p: Place, withCount?: boolean) =>
    [
      t(`places.types.${typeOf(p)}`),
      p.archivedAt ? t('places.archived') : '',
      withCount ? count(p.transactionCount ?? 0) : '',
    ]
      .filter(Boolean)
      .join(' · ');
}

/** Places in one box, to open or choose (design box(row(mark…))). */
export function PlaceRows({
  items,
  withCount,
  chosen,
  onPress,
}: {
  items: Place[];
  withCount?: boolean;
  chosen?: string;
  onPress: (p: Place) => void;
}) {
  const line = usePlaceLine();
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((p, i) => (
        <PickRow
          key={p.id}
          first={!i}
          leading={<PlaceMark place={p} size={46} />}
          title={p.name}
          sub={line(p, withCount)}
          on={p.id === chosen}
          onPress={() => onPress(p)}
        />
      ))}
    </Panel>
  );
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
  const { places } = usePlaces(filtering);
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
      <SectionLine title={t(query.trim() ? 'places.results' : 'places.all')} />
      {shown.length ? (
        <PlaceRows items={shown} chosen={selected?.id} onPress={pick} />
      ) : places ? (
        <EmptyState
          art="lens"
          title={t('places.noneFound')}
          text={t(filtering ? 'places.noneFoundFilter' : 'places.noneFoundText')}
        />
      ) : null}
      <View style={{ marginTop: 12, gap: 4 }}>
        {filtering ? null : (
          <Button
            kind="secondary"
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
