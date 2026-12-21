import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Collection } from '@/api';
import { type Cover, collectionCoverXml } from '@/art/collection';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, SearchField } from '@/components/ui';
import { mix } from '@/features/labels';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import {
  type CollectionRef,
  colorOf,
  coverOf,
  datesText,
  isOpen,
  matchesCollection,
  useCollections,
} from './index';

type Look = Pick<Collection, 'cover' | 'image'> & { photo?: string | null };

/** The cover illustration, or the photo (design .coArt). */
export function CollectionCover({
  c,
  height,
  radius = 18,
}: {
  c: Look;
  height: number;
  radius?: number;
}) {
  const photo = c.photo ?? c.image;
  return (
    <View style={{ height, borderRadius: radius, overflow: 'hidden' }}>
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} />
      ) : (
        <SvgXml xml={collectionCoverXml(coverOf(c))} width="100%" height="100%" />
      )}
    </View>
  );
}

/** Square crop of the cover for rows and fields (design .coThumb). */
export function CollectionThumb({ c, size = 44 }: { c: Look; size?: number }) {
  return (
    <View style={{ width: size }}>
      <CollectionCover c={c} height={size} radius={Math.round(size * 0.3)} />
    </View>
  );
}

export function FocusBadge() {
  const { t } = useI18n();
  return (
    <View
      style={{
        position: 'absolute',
        left: 10,
        top: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 14,
        backgroundColor: '#ffffffee',
      }}
    >
      <Icon name="focus" color="#174e46" size={15} />
      <AppText style={{ fontSize: 12, fontWeight: '800', color: '#174e46' }}>
        {t('collections.inFocus')}
      </AppText>
    </View>
  );
}

export function useDates() {
  const { t, lang } = useI18n();
  return (c: Pick<Collection, 'startDate' | 'endDate'>) =>
    datesText(c, lang, t) ?? t('collections.noDates');
}

export function useCountText() {
  const { t } = useI18n();
  return (n: number) => t(n === 1 ? 'places.countOne' : 'places.countMany', { n });
}

/** A collection in the list (design .coCard): cover, colour dot, dates, count and spending. */
export function CollectionCard({
  c,
  currency,
  hidden,
  onPress,
}: {
  c: Collection;
  currency: string;
  hidden: boolean;
  onPress: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const dates = useDates();
  const count = useCountText();
  const n = c.transactionCount ?? 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        marginTop: 14,
        padding: 8,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
      })}
    >
      <View>
        <CollectionCover c={c} height={112} radius={18} />
        {c.isFocus ? <FocusBadge /> : null}
      </View>
      <View style={{ padding: 8, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colorOf(c) }} />
          <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 16 }}>
            {c.name}
          </AppText>
          <Icon name="next" color={colors.muted} size={17} />
        </View>
        <AppText variant="small" style={{ marginTop: 2 }}>
          {dates(c)}
        </AppText>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <AppText variant="small">{count(n)}</AppText>
          {n ? (
            <AppText variant="bodyStrong" style={{ fontSize: 13 }}>
              {t('collections.spentAmount', {
                amount: formatMoney(c.spent ?? 0, currency, lang, { hidden }),
              })}
            </AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/** Thumb, name and dates above a collection's sub-pages (design .coTitle). */
export function CollectionTitle({ c }: { c: Collection }) {
  const dates = useDates();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        marginTop: 6,
        marginBottom: 14,
      }}
    >
      <CollectionThumb c={c} size={44} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 16 }}>
          {c.name}
        </AppText>
        <AppText variant="small">{dates(c)}</AppText>
      </View>
    </View>
  );
}

/** A collection's status line in pickers: In focus, Archived, its status, or its dates. */
export function useCollectionLine() {
  const { t } = useI18n();
  const dates = useDates();
  return (c: Collection, statusFirst = false) =>
    c.archivedAt
      ? t('collections.archived')
      : c.isFocus
        ? t('collections.inFocus')
        : statusFirst || c.status !== 'active'
          ? t(`collections.status.${c.status}`)
          : dates(c);
}

/**
 * Choose the collection of an entry or of a filter (design coPicker). Only open collections take
 * entries; creating one opens the new-collection flow, which hands it back (takeCreatedCollection).
 */
export function CollectionPicker({
  visible,
  onClose,
  selected,
  filtering,
  focusing,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  selected: CollectionRef | null;
  filtering?: boolean;
  /** Focus Mode is on: picking none means "no collection this time". */
  focusing?: boolean;
  onPick: (c: CollectionRef | null) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { collections } = useCollections(filtering);
  const line = useCollectionLine();
  const [query, setQuery] = useState('');
  const shown =
    collections?.filter((c) => (filtering || isOpen(c)) && matchesCollection(c, query)) ?? [];
  const pick = (c: CollectionRef | null) => {
    onPick(c);
    setQuery('');
    onClose();
  };
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t(filtering ? 'collections.filterTitle' : 'collections.chooseTitle')}
    >
      <SearchField value={query} onChangeText={setQuery} placeholder={t('collections.search')} />
      <View style={{ marginTop: 6 }}>
        {shown.map((c) => (
          <ListRow
            key={c.id}
            leading={<CollectionThumb c={c} size={42} />}
            title={c.name}
            subtitle={line(c, filtering)}
            trailing={
              <Icon
                name={selected?.id === c.id ? 'check' : 'next'}
                color={selected?.id === c.id ? colors.green : colors.muted}
                size={17}
              />
            }
            onPress={() => pick(c)}
          />
        ))}
        {collections && !shown.length ? (
          <EmptyState
            icon="search"
            title={t('collections.noMatch')}
            text={t('collections.noMatchText')}
          />
        ) : null}
      </View>
      <View style={{ marginTop: 12, gap: 4 }}>
        {filtering ? null : (
          <Button
            kind="secondary"
            icon="plus"
            label={t('collections.new')}
            onPress={() => {
              onClose();
              setQuery('');
              router.push({ pathname: '/collections/presets', params: { inline: '1' } });
            }}
          />
        )}
        <Button
          kind="link"
          label={t(
            filtering ? 'collections.all' : focusing ? 'collections.skipFocus' : 'collections.none',
          )}
          onPress={() => pick(null)}
        />
      </View>
    </BottomSheet>
  );
}

export const coverKey = (c: Cover) => `collections.covers.${c}` as const;

/** Home's strip for the collection in focus (design coHome): opens it; the button manages focus. */
export function FocusHome({
  c,
  currency,
  hidden,
}: {
  c: Collection;
  currency: string;
  hidden: boolean;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 14,
        padding: 11,
        paddingRight: 14,
        borderRadius: 17,
        borderWidth: 1,
        borderColor: mix(colors.green, colors.bg, 0.24),
        backgroundColor: mix(colors.green, colors.bg, 0.09),
      }}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/collections/[id]', params: { id: c.id } })}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11 }}
      >
        <View style={{ width: 83 }}>
          <CollectionCover c={c} height={67} radius={13} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="focus" color={colors.muted} size={14} />
            <AppText variant="small" style={{ fontWeight: '600' }}>
              {t('collections.focusMode')}
            </AppText>
          </View>
          <AppText variant="bodyStrong" numberOfLines={2} style={{ marginVertical: 3 }}>
            {c.name}
          </AppText>
          <AppText variant="small" style={{ fontSize: 12 }}>
            {t('collections.spentAmount', {
              amount: formatMoney(c.spent ?? 0, currency, lang, { hidden }),
            })}
          </AppText>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('collections.manageFocus')}
        hitSlop={8}
        onPress={() => router.push('/collections/focus')}
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: colors.line,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.paper,
        }}
      >
        <Icon name="more" color={colors.ink} size={19} />
      </Pressable>
    </View>
  );
}
