import { router, useFocusEffect } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, type TextInputProps, View } from 'react-native';
import { api } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, DaySheet, fade, Input, rowTint } from '@/components/ui';
import {
  type CollectionRef,
  isOpen,
  takeCreatedCollection,
  useFocusCollection,
} from '@/features/collections';
import { CollectionPicker, CollectionThumb } from '@/features/collections/ui';
import { type PlaceRef, takeCreatedPlace } from '@/features/places';
import { PlaceMark, PlacePicker } from '@/features/places/ui';
import { DashedLine } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, toIsoDate } from '@/lib/format';
import { textStyle, useTheme } from '@/theme';
import { isActive, type Kind, mix, takeCreated, useCategories, useTags } from './index';
import { CategoryPicker, type CategoryRef, TagPicker, type TagRef } from './pickers';
import { Cloud, LabelMark, TagChip } from './ui';

/** The category, tags and place of an entry, or of a filter. */
export type Labels = {
  category: CategoryRef | null;
  tags: TagRef[];
  place: PlaceRef | null;
  collection: CollectionRef | null;
};
export const NO_LABELS: Labels = { category: null, tags: [], place: null, collection: null };

/**
 * The labels of a new entry. The collection in focus is on it once: removing it keeps it off (design
 * inherit()). Opened from a collection or a place, that one is chosen instead.
 */
export function useEntryLabels({
  collectionId,
  placeId,
}: {
  collectionId?: string;
  placeId?: string;
} = {}) {
  const [labels, setLabels] = useState(NO_LABELS);
  const { focus } = useFocusCollection();
  const applied = useRef(false);
  useEffect(() => {
    if (!focus || applied.current || !isOpen(focus) || collectionId) return;
    applied.current = true;
    setLabels((l) => (l.collection ? l : { ...l, collection: focus }));
  }, [focus, collectionId]);
  useEffect(() => {
    if (!collectionId) return;
    api
      .get('/collections/{id}', { params: { id: collectionId } })
      .then((r) => setLabels((l) => ({ ...l, collection: r.data })), report);
  }, [collectionId]);
  useEffect(() => {
    if (!placeId) return;
    api
      .get('/places/{id}', { params: { id: placeId } })
      .then((r) => setLabels((l) => ({ ...l, place: r.data })), report);
  }, [placeId]);
  return { labels, setLabels, focus };
}

const ROW_TEXT = { fontSize: 14.5, fontWeight: '600' as const };
const LINK = { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '70%' } as const;

/** 32px disc that starts a row of the details card (design .txIco), amber while its input is in use. */
function RowIcon({ name, on }: { name: IconName; on?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: on ? colors.dial.on : `${colors.green}17`,
      }}
    >
      <Icon name={name} color={on ? colors.dial.onFg : colors.green} size={17} />
    </View>
  );
}

/** One choice in the details card (design .txRow): mark, text, then a caption and a chevron. */
export function DetailRow({
  icon,
  mark,
  label,
  over,
  caption,
  tail = 'next',
  first,
  onPress,
}: {
  icon: IconName;
  /** Drawn in place of the icon. */
  mark?: ReactNode;
  label: string;
  /** Small line above the label. */
  over?: ReactNode;
  caption?: string;
  tail?: 'next' | 'down';
  first?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        // Not `flex: 1`: in the card's column that would drop the height of a wrapped label.
        flexGrow: 1,
        flexShrink: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        paddingVertical: 10,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      {mark ? mark : <RowIcon name={icon} />}
      <View style={{ flex: 1 }}>
        {over}
        <AppText variant="body" tone="ink" numberOfLines={2} style={ROW_TEXT}>
          {label}
        </AppText>
      </View>
      {caption ? (
        <AppText variant="small" style={{ fontSize: 12, fontWeight: '600' }}>
          {caption}
        </AppText>
      ) : null}
      <Icon name={tail} color={colors.muted} size={16} />
    </Pressable>
  );
}

/** A text line of the details card, such as the note (design inputRow()). */
export function DetailInput({
  icon,
  label,
  ...input
}: TextInputProps & { icon: IconName; label: string }) {
  const { colors } = useTheme();
  const [on, setOn] = useState(false);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        paddingVertical: 4,
      }}
    >
      <DashedLine color={colors.line} />
      <RowIcon name={icon} on={on} />
      <Input
        accessibilityLabel={label}
        placeholderTextColor={colors.ink}
        onFocus={() => setOn(true)}
        onBlur={() => setOn(false)}
        style={[
          textStyle('body'),
          ROW_TEXT,
          // Android's own text padding would push it right of the other rows.
          { flex: 1, minHeight: 48, padding: 0, color: colors.ink },
        ]}
        {...input}
      />
    </View>
  );
}

/** The date of an entry in the details card, with its sheet (design dateRow()). */
export function DateRow({
  value,
  first,
  onChange,
}: {
  value: string;
  first?: boolean;
  onChange: (day: string) => void;
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const text = formatDate(value, lang, 'medium');
  return (
    <>
      <DetailRow
        first={first}
        icon="calendar"
        tail="down"
        label={value === toIsoDate(new Date()) ? `${t('accounts.today')} · ${text}` : text}
        onPress={() => setOpen(true)}
      />
      <DaySheet
        visible={open}
        title={t('accounts.date')}
        value={value}
        onPick={onChange}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

/**
 * The details card of an entry form (design .txFields.txCard): collection, category, tags and place
 * as uniform rows with their pickers, then the form's own rows (`children`: date, note…). With
 * `filtering` the same rows choose what a list is narrowed by.
 */
export function LabelFields({
  entry,
  value,
  onChange,
  filtering,
  focus,
  collectionSlot,
  uncategorized,
  before,
  children,
}: {
  entry?: 'income' | 'expense';
  value: Labels;
  onChange: (value: Labels) => void;
  filtering?: boolean;
  /** The collection in Focus Mode, preselected on new entries (design coField .coAuto). */
  focus?: CollectionRef | null;
  /** First row in place of the collection's (a template's collection setting). */
  collectionSlot?: ReactNode;
  /** These entries take no category (loans and repayments are neither income nor spending). */
  uncategorized?: boolean;
  /** The form's own rows above the collection (a fee). */
  before?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const categories = useCategories();
  const tags = useTags();
  const [pick, setPick] = useState<Kind | 'place' | 'collection' | null>(null);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  // Back from "Create category": the new one is this entry's category.
  useFocusEffect(
    useCallback(() => {
      const created = takeCreated();
      if (created) latest.current.onChange({ ...latest.current.value, category: created });
      const place = takeCreatedPlace();
      if (place) latest.current.onChange({ ...latest.current.value, place });
      const collection = takeCreatedCollection();
      if (collection) latest.current.onChange({ ...latest.current.value, collection });
    }, []),
  );

  const chosen = value.category;
  const full = chosen && categories.items?.find((c) => c.slug === chosen.slug);
  const inFocus = !filtering && !!focus && value.collection?.id === focus.id;

  return (
    <View>
      <View
        style={{
          marginTop: 14,
          marginBottom: 4,
          paddingHorizontal: 14,
          borderRadius: 22,
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.paper,
          overflow: 'hidden', // a held row's tint stops at the card's border and corners
        }}
      >
        {before}
        {collectionSlot ?? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <DetailRow
              first={!before}
              icon="folder"
              mark={
                value.collection ? <CollectionThumb c={value.collection} size={45} square /> : null
              }
              label={
                value.collection?.name ??
                t(
                  filtering
                    ? 'collections.all'
                    : focus
                      ? 'collections.skipFocus'
                      : 'collections.add',
                )
              }
              over={
                value.collection ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    {inFocus ? <Icon name="focus" color={colors.green} size={13} /> : null}
                    <AppText variant="small" style={{ fontSize: 11.5, lineHeight: 16 }}>
                      {t(inFocus ? 'collections.focusMode' : 'collections.one')}
                    </AppText>
                  </View>
                ) : null
              }
              onPress={() => setPick('collection')}
            />
            {value.collection && !filtering ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('collections.removeFromEntry')}
                onPress={() => onChange({ ...value, collection: null })}
                style={({ pressed }) => fade(pressed)}
                hitSlop={12}
              >
                <Icon name="close" color={colors.muted} size={17} />
              </Pressable>
            ) : null}
          </View>
        )}
        {uncategorized ? null : (
          <DetailRow
            icon="grid"
            mark={chosen ? <LabelMark item={chosen} size={32} iconSize={18} /> : null}
            label={
              chosen?.name ?? t(filtering ? 'labels.fields.allCategories' : 'labels.fields.choose')
            }
            caption={chosen ? t('labels.category.one') : undefined}
            onPress={() => setPick('category')}
          />
        )}
        {full && !isActive(full) ? (
          <AppText variant="small" style={{ paddingLeft: 44, paddingBottom: 10 }}>
            {t('labels.fields.unavailable')}
          </AppText>
        ) : null}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            minHeight: 56,
            paddingVertical: 10,
          }}
        >
          <DashedLine color={colors.line} />
          <RowIcon name="hashtag" />
          <View style={{ flex: 1 }}>
            <Cloud tight>
              {value.tags.map((x) => (
                <TagChip
                  key={x.slug}
                  tag={x}
                  name={x.name}
                  size="field"
                  removable
                  onPress={() =>
                    onChange({ ...value, tags: value.tags.filter((y) => y.slug !== x.slug) })
                  }
                />
              ))}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('labels.fields.addTags')}
                onPress={() => setPick('tag')}
                hitSlop={8}
                style={({ pressed }) => ({
                  minHeight: 32,
                  justifyContent: 'center',
                  ...fade(pressed),
                  ...(value.tags.length
                    ? {
                        paddingHorizontal: 11,
                        borderRadius: 25,
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: mix(colors.green, colors.bg, 0.36),
                      }
                    : null),
                })}
              >
                {value.tags.length ? (
                  <Icon name="plus" color={colors.green} size={16} />
                ) : (
                  <AppText tone="ink" style={ROW_TEXT}>
                    {t(filtering ? 'labels.fields.chooseTags' : 'labels.fields.addTags')}
                  </AppText>
                )}
              </Pressable>
            </Cloud>
          </View>
        </View>
        <DetailRow
          icon="place"
          mark={value.place ? <PlaceMark place={value.place} size={32} /> : null}
          label={
            value.place
              ? value.place.name + (value.place.archivedAt ? ` · ${t('places.archived')}` : '')
              : t(filtering ? 'places.all' : 'places.add')
          }
          caption={value.place ? t('places.one') : undefined}
          onPress={() => setPick('place')}
        />
        {children}
      </View>

      <CollectionPicker
        visible={pick === 'collection'}
        onClose={() => setPick(null)}
        selected={value.collection}
        filtering={filtering}
        focusing={!!focus}
        onPick={(collection) => onChange({ ...value, collection })}
      />
      <PlacePicker
        visible={pick === 'place'}
        onClose={() => setPick(null)}
        selected={value.place}
        filtering={filtering}
        onPick={(place) => onChange({ ...value, place })}
      />
      <CategoryPicker
        visible={pick === 'category'}
        onClose={() => setPick(null)}
        categories={categories.items ?? []}
        entry={filtering ? undefined : entry}
        selected={chosen?.slug}
        onPick={(category) => onChange({ ...value, category })}
        onCreate={
          filtering
            ? undefined
            : (name) =>
                router.push({
                  pathname: '/labels/category',
                  params: { inline: '1', name, entry: entry ?? 'expense' },
                })
        }
      />
      {pick === 'tag' ? (
        <TagPicker
          onClose={() => setPick(null)}
          tags={tags.items ?? []}
          selected={value.tags}
          filtering={filtering}
          onDone={(picked) => {
            onChange({ ...value, tags: picked });
            tags.reload();
          }}
        />
      ) : null}
    </View>
  );
}

function SummaryLine({ label, children }: { label: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 48,
        paddingVertical: 10,
      }}
    >
      <DashedLine color={colors.line} />
      <AppText variant="small" style={{ fontSize: 13.5 }}>
        {label}
      </AppText>
      {children}
    </View>
  );
}

/** Category and tags among the lines of a review or details box (design .txSummary). */
export function LabelLines({
  value,
  onOpen,
}: {
  value: Labels;
  /** Makes the category, each tag and the place a link to its own screen. */
  onOpen?: (kind: Kind | 'place' | 'collection', key: string) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { category, tags, place, collection } = value;
  return (
    <>
      {category ? (
        <SummaryLine label={t('labels.category.one')}>
          <Pressable
            accessibilityRole={onOpen ? 'button' : undefined}
            disabled={!onOpen}
            onPress={() => onOpen?.('category', category.slug)}
            style={({ pressed }) => ({ ...LINK, ...fade(pressed) })}
          >
            <LabelMark item={category} size={29} iconSize={16} />
            <AppText variant="label" style={{ flexShrink: 1, fontSize: 13.5 }}>
              {category.name}
            </AppText>
          </Pressable>
        </SummaryLine>
      ) : null}
      {tags.length ? (
        <SummaryLine label={t('labels.tag.plural')}>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              gap: 4,
              maxWidth: '74%',
            }}
          >
            {tags.map((x) => (
              <TagChip
                key={x.slug}
                tag={x}
                name={x.name}
                size="small"
                onPress={onOpen ? () => onOpen('tag', x.slug) : undefined}
              />
            ))}
          </View>
        </SummaryLine>
      ) : null}
      {collection ? (
        <SummaryLine label={t('collections.one')}>
          <Pressable
            accessibilityRole={onOpen ? 'button' : undefined}
            disabled={!onOpen}
            onPress={() => onOpen?.('collection', collection.id)}
            style={({ pressed }) => ({ ...LINK, ...fade(pressed) })}
          >
            <Icon name="folder" color={colors.ink} size={16} />
            <AppText variant="label" style={{ flexShrink: 1, fontSize: 13.5 }}>
              {collection.name}
            </AppText>
            {onOpen ? <Icon name="next" color={colors.muted} size={15} /> : null}
          </Pressable>
        </SummaryLine>
      ) : null}
      {place ? (
        <SummaryLine label={t('places.one')}>
          <Pressable
            accessibilityRole={onOpen ? 'button' : undefined}
            disabled={!onOpen}
            onPress={() => onOpen?.('place', place.id)}
            style={({ pressed }) => ({ ...LINK, ...fade(pressed) })}
          >
            <Icon name="place" color={colors.ink} size={16} />
            <AppText variant="label" style={{ flexShrink: 1, fontSize: 13.5 }}>
              {place.name}
            </AppText>
            {onOpen ? <Icon name="next" color={colors.muted} size={15} /> : null}
          </Pressable>
        </SummaryLine>
      ) : null}
    </>
  );
}
