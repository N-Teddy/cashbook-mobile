import { router, useFocusEffect } from 'expo-router';
import { type ReactNode, useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { type PlaceRef, takeCreatedPlace } from '@/features/places';
import { PlaceMark, PlacePicker } from '@/features/places/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { isActive, type Kind, mix, takeCreated, useCategories, useTags } from './index';
import { CategoryPicker, type CategoryRef, TagPicker, type TagRef } from './pickers';
import { Cloud, LabelMark, TagChip } from './ui';

/** The category, tags and place of an entry, or of a filter. */
export type Labels = { category: CategoryRef | null; tags: TagRef[]; place: PlaceRef | null };
export const NO_LABELS: Labels = { category: null, tags: [], place: null };

/**
 * Category and tags of an entry form (design .txFields), with their pickers. With `filtering`
 * the same fields choose what a list is narrowed by.
 */
export function LabelFields({
  entry,
  value,
  onChange,
  filtering,
}: {
  entry?: 'income' | 'expense';
  value: Labels;
  onChange: (value: Labels) => void;
  filtering?: boolean;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const categories = useCategories();
  const tags = useTags();
  const [pick, setPick] = useState<Kind | 'place' | null>(null);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  // Back from "Create category": the new one is this entry's category.
  useFocusEffect(
    useCallback(() => {
      const created = takeCreated();
      if (created) latest.current.onChange({ ...latest.current.value, category: created });
      const place = takeCreatedPlace();
      if (place) latest.current.onChange({ ...latest.current.value, place });
    }, []),
  );

  const chosen = value.category;
  const full = chosen && categories.items?.find((c) => c.slug === chosen.slug);
  const optional = (label: string) => (filtering ? label : t('accounts.optional', { label }));

  return (
    <View>
      <AppText variant="label" style={{ marginTop: 20, fontSize: 14 }}>
        {optional(t('labels.category.one'))}
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={() => setPick('category')}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 53,
          marginTop: 8,
          paddingVertical: 8,
          paddingHorizontal: 13,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        {chosen ? (
          <LabelMark item={chosen} size={35} iconSize={20} />
        ) : (
          <Icon name="grid" color={colors.ink} size={19} />
        )}
        <AppText variant="bodyStrong" style={{ flex: 1, fontSize: 14 }} numberOfLines={2}>
          {chosen?.name ?? t(filtering ? 'labels.fields.allCategories' : 'labels.fields.choose')}
        </AppText>
        <Icon name="next" color={colors.muted} size={17} />
      </Pressable>
      {full && !isActive(full) ? (
        <AppText variant="small" style={{ marginTop: 8 }}>
          {t('labels.fields.unavailable')}
        </AppText>
      ) : null}

      <AppText variant="label" style={{ marginTop: 20, marginBottom: 8, fontSize: 14 }}>
        {optional(t('labels.tag.plural'))}
      </AppText>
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
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            minHeight: 38,
            paddingVertical: 8,
            paddingHorizontal: 11,
            borderRadius: 25,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: mix(colors.green, colors.bg, 0.36),
            backgroundColor: pressed ? colors.pressedBg : colors.paper,
          })}
        >
          <Icon name="plus" color={colors.green} size={16} />
          {value.tags.length ? null : (
            <AppText style={{ fontSize: 13, fontWeight: '700', color: colors.green }}>
              {t(filtering ? 'labels.fields.chooseTags' : 'labels.fields.addTags')}
            </AppText>
          )}
        </Pressable>
      </Cloud>

      <AppText variant="label" style={{ marginTop: 20, fontSize: 14 }}>
        {optional(t('places.one'))}
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={() => setPick('place')}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 53,
          marginTop: 8,
          paddingVertical: 8,
          paddingHorizontal: 13,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        {value.place ? (
          <PlaceMark place={value.place} size={35} />
        ) : (
          <Icon name="place" color={colors.ink} size={19} />
        )}
        <AppText variant="bodyStrong" style={{ flex: 1, fontSize: 14 }} numberOfLines={2}>
          {value.place
            ? value.place.name + (value.place.archivedAt ? ` · ${t('places.archived')}` : '')
            : t(filtering ? 'places.all' : 'places.add')}
        </AppText>
        <Icon name="next" color={colors.muted} size={17} />
      </Pressable>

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
        borderTopWidth: 1,
        borderColor: colors.line,
      }}
    >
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
  onOpen?: (kind: Kind | 'place', key: string) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { category, tags, place } = value;
  return (
    <>
      {category ? (
        <SummaryLine label={t('labels.category.one')}>
          <Pressable
            accessibilityRole={onOpen ? 'button' : undefined}
            disabled={!onOpen}
            onPress={() => onOpen?.('category', category.slug)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '70%' }}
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
      {place ? (
        <SummaryLine label={t('places.one')}>
          <Pressable
            accessibilityRole={onOpen ? 'button' : undefined}
            disabled={!onOpen}
            onPress={() => onOpen?.('place', place.id)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '70%' }}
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
