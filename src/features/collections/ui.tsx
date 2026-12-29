import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Collection } from '@/api';
import { COVERS, type Cover, collectionCoverXml } from '@/art/collection';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  fade,
  PickRow,
  SearchField,
  sink,
} from '@/components/ui';
import { Panel, SectionLine } from '@/features/home/ui';
import { mix } from '@/features/labels';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { CARD_SHADOW, useTheme } from '@/theme';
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

/** Small crop of the cover (design .coThumb): round in rows and titles, a soft square in a form. */
export function CollectionThumb({
  c,
  size = 44,
  square,
}: {
  c: Look;
  size?: number;
  square?: boolean;
}) {
  return (
    <View style={{ width: size }}>
      <CollectionCover c={c} height={size} radius={square ? size * 0.29 : size / 2} />
    </View>
  );
}

export function FocusBadge() {
  const { t } = useI18n();
  return (
    <View
      style={{
        position: 'absolute',
        left: 13,
        top: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 11,
        borderRadius: 30,
        backgroundColor: '#164e3e',
      }}
    >
      <Icon name="focus" color="#ffffff" size={15} />
      <AppText style={{ fontSize: 12, fontWeight: '700', color: '#ffffff' }}>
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

/** A white card with the cover across its top (design .coCard / .coHero). */
export function CoverCard({ c, children }: { c: Collection; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ borderRadius: 22, backgroundColor: colors.paper, boxShadow: CARD_SHADOW }}>
      <View style={{ borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' }}>
        <CollectionCover c={c} height={116} radius={0} />
        {c.isFocus ? <FocusBadge /> : null}
      </View>
      {children}
    </View>
  );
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
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => sink(pressed)}>
      <CoverCard c={c}>
        <View style={{ paddingTop: 11, paddingHorizontal: 16, paddingBottom: 13 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: colorOf(c) }} />
            <AppText
              variant="bodyStrong"
              numberOfLines={1}
              style={{ flex: 1, fontSize: 17, letterSpacing: -0.5 }}
            >
              {c.name}
            </AppText>
            <Icon name="next" color={colors.muted} size={17} />
          </View>
          <AppText variant="small" style={{ marginLeft: 18, marginTop: 1 }}>
            {dates(c)}
          </AppText>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 9,
            }}
          >
            <AppText variant="small" style={{ fontSize: 12 }}>
              {count(n)}
            </AppText>
            {n ? (
              <AppText
                variant="bodyStrong"
                style={{ fontSize: 13.5, fontVariant: ['tabular-nums'] }}
              >
                {t('collections.spentAmount', {
                  amount: formatMoney(c.spent ?? 0, currency, lang, { hidden }),
                })}
              </AppText>
            ) : null}
          </View>
        </View>
      </CoverCard>
    </Pressable>
  );
}

/** Collections in one box, to open or choose (design box(row(thumb…))). */
export function CollectionRows({
  items,
  sub,
  chosen,
  onPress,
}: {
  items: Collection[];
  sub: (c: Collection) => string;
  chosen?: string;
  onPress: (c: Collection) => void;
}) {
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((c, i) => (
        <PickRow
          key={c.id}
          first={!i}
          leading={<CollectionThumb c={c} size={48} />}
          title={c.name}
          sub={sub(c)}
          on={c.id === chosen}
          onPress={() => onPress(c)}
        />
      ))}
    </Panel>
  );
}

/** The collection an entry is already in, while adding it to another (design .coOther). */
export function InCollection({ name }: { name: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}>
      <Icon name="folder" color={colors.debit} size={13} />
      <AppText variant="small" tone="debit" numberOfLines={1} style={{ fontSize: 12 }}>
        {name}
      </AppText>
    </View>
  );
}

/** The six covers with their names, two per row (design .coPresets / .coCovers). */
export function CoverGrid({ height, onPick }: { height: number; onPick: (c: Cover) => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 15 }}>
      {COVERS.map((k) => (
        <Pressable
          key={k}
          accessibilityRole="button"
          onPress={() => onPick(k)}
          style={({ pressed }) => ({
            flexBasis: '45%',
            flexGrow: 1,
            borderRadius: 18,
            backgroundColor: pressed ? colors.pressedBg : colors.paper,
            boxShadow: CARD_SHADOW,
            ...sink(pressed),
          })}
        >
          <View style={{ borderTopLeftRadius: 18, borderTopRightRadius: 18, overflow: 'hidden' }}>
            <CollectionCover c={{ cover: k, image: null }} height={height} radius={0} />
          </View>
          <AppText variant="bodyStrong" center style={{ fontSize: 14, paddingVertical: 11 }}>
            {t(`collections.covers.${k}`)}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

/** Thumb, name and dates above a collection's sub-pages (design .coTitle). */
export function CollectionTitle({
  c,
}: {
  c: Look & Pick<Collection, 'name' | 'startDate' | 'endDate'>;
}) {
  const dates = useDates();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        marginTop: 8,
        marginBottom: 16,
      }}
    >
      <CollectionThumb c={c} size={52} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 16 }}>
          {c.name}
        </AppText>
        <AppText variant="small" style={{ marginTop: 2 }}>
          {dates(c)}
        </AppText>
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
      <SectionLine title={t(filtering ? 'collections.all' : 'collections.activeOnes')} />
      {shown.length ? (
        <CollectionRows
          items={shown}
          sub={(c) => line(c, filtering)}
          chosen={selected?.id}
          onPress={pick}
        />
      ) : collections ? (
        <EmptyState
          art="lens"
          title={t('collections.noMatch')}
          text={t('collections.noMatchText')}
        />
      ) : null}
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
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 11,
          ...fade(pressed),
        })}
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
        style={({ pressed }) => ({
          width: 36,
          height: 36,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: colors.line,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
          ...sink(pressed, 0.93),
        })}
      >
        <Icon name="more" color={colors.ink} size={19} />
      </Pressable>
    </View>
  );
}
