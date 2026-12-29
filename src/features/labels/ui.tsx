import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Category, Tag } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, sink } from '@/components/ui';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';
import { COLORS, colorOf, iconOf, markColors, mix } from './index';

/** Accent-tinted colours for the current theme. */
export function useMarkColors(accent: string) {
  const { colors, scheme } = useTheme();
  return markColors(accent, scheme === 'dark', colors.paper);
}

/** Tinted disc with an icon in the label's colour (design .oIcon). */
export function Mark({
  icon,
  color,
  size = 45,
  iconSize,
}: {
  icon: IconName;
  color: string;
  size?: number;
  iconSize?: number;
}) {
  const c = useMarkColors(color);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: c.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} color={c.fg} size={iconSize ?? Math.round(size * 0.5)} />
    </View>
  );
}

type Marked = Pick<Category, 'slug' | 'icon' | 'color'> | Pick<Tag, 'slug' | 'color'>;

/** The mark of a category (its icon) or of a tag (a hashtag). */
export function LabelMark({
  item,
  size,
  iconSize,
}: {
  item: Marked;
  size?: number;
  iconSize?: number;
}) {
  return (
    <Mark
      icon={'icon' in item ? iconOf(item) : 'hashtag'}
      color={colorOf(item)}
      size={size}
      iconSize={iconSize}
    />
  );
}

// `stitch`: how far inside the edge the dashed line runs.
const CHIP = {
  /** History rows (design .txMini). */
  mini: { height: 23, padX: 9, font: 11, icon: 12, round: 9, stitch: 2 },
  /** Review and details lines (design .txSummary). */
  small: { height: 30, padX: 11, font: 12, icon: 13, round: 15, stitch: 3 },
  /** Entry form (design .txFields). */
  field: { height: 32, padX: 12, font: 13, icon: 14, round: 16, stitch: 3 },
  /** Lists and pickers (design .oChip). */
  regular: { height: 41, padX: 16, font: 14, icon: 15, round: 25, stitch: 3.6 },
  /** Editor preview (design .oPreview). */
  large: { height: 49, padX: 20, font: 18, icon: 19, round: 25, stitch: 3.6 },
} as const;

/** Stitched #tag pill in the tag's colour (design .oChip); `count` says how often it is used, `removable` adds the small ×. */
export function TagChip({
  tag,
  name,
  size = 'regular',
  count,
  removable,
  onPress,
}: {
  tag: Pick<Tag, 'slug' | 'color'>;
  name: string;
  size?: keyof typeof CHIP;
  count?: number;
  removable?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const accent = colorOf(tag);
  const c = useMarkColors(accent);
  const m = CHIP[size];
  const body = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: size === 'mini' ? 1 : 4,
        minHeight: m.height,
        paddingHorizontal: m.padX,
        paddingVertical: 4,
        borderRadius: m.round,
        backgroundColor: c.bg,
        maxWidth: '100%',
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: m.stitch,
          bottom: m.stitch,
          left: m.stitch,
          right: m.stitch,
          borderWidth: size === 'mini' ? 1 : 1.4,
          borderStyle: 'dashed',
          borderColor: `${accent}57`,
          borderRadius: m.round - m.stitch,
        }}
      />
      <Icon name="hashtag" color={c.fg} size={m.icon} strokeWidth={2.2} />
      <AppText
        style={{ color: c.fg, fontSize: m.font, fontWeight: '700', flexShrink: 1 }}
        numberOfLines={size === 'mini' ? 1 : 2}
      >
        {name}
      </AppText>
      {count ? (
        <View
          style={{
            minWidth: 19,
            height: 19,
            marginLeft: 3,
            paddingHorizontal: 5,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: mix(accent, colors.paper, 0.2),
          }}
        >
          <AppText style={{ color: c.fg, fontSize: 11, lineHeight: 14, fontWeight: '800' }}>
            {count}
          </AppText>
        </View>
      ) : null}
      {removable ? (
        <View style={{ marginLeft: 6 }}>
          <Icon name="close" color={c.fg} size={14} strokeWidth={2.2} />
        </View>
      ) : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress}
      style={({ pressed }) => ({ maxWidth: '100%', ...sink(pressed) })}
    >
      {body}
    </Pressable>
  );
}

/** Wrapping row of chips (design .oCloud). */
export function Cloud({ children, tight }: { children: ReactNode; tight?: boolean }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: tight ? 7 : 9,
        rowGap: tight ? 7 : 11,
      }}
    >
      {children}
    </View>
  );
}

/** Pill switch between a few choices (design .oSegment). */
export function Segment<K extends string>({
  items,
  value,
  label,
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  onChange: (k: K) => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      style={{
        flexDirection: 'row',
        gap: 3,
        padding: 4,
        borderRadius: 17,
        backgroundColor: mix(colors.ink, colors.bg, 0.06),
      }}
    >
      {items.map((k) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => {
              feel('tap');
              onChange(k);
            }}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 38,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.green : 'transparent',
              boxShadow: on ? '0 2px 6px #13372615' : undefined,
              ...sink(pressed, 0.93),
            })}
          >
            <AppText
              style={{
                fontSize: 13.5,
                fontWeight: on ? '700' : '600',
                color: on ? colors.bg : colors.muted,
              }}
            >
              {label(k)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Group heading with its count in a pill (design .oGroup h2). */
export function GroupTitle({ title, count }: { title: string; count?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginTop: 23,
        marginBottom: 13,
      }}
    >
      <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 18 }}>
        {title}
      </AppText>
      {count !== undefined ? (
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 16,
            backgroundColor: mix(colors.green, colors.bg, 0.09),
          }}
        >
          <AppText style={{ fontSize: 12, fontWeight: '700', color: colors.green }}>
            {count}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

/** Round colour swatches, six per row; the chosen one gets a ring (design .oPalette). */
export function Palette({
  value,
  full,
  onChange,
  onMore,
  moreLabel,
}: {
  value: string;
  /** All twelve colours; otherwise the first five and a "more" button. */
  full?: boolean;
  onChange: (color: string) => void;
  onMore?: () => void;
  moreLabel?: string;
}) {
  const { colors } = useTheme();
  const swatches = COLORS.slice(0, full ? 12 : 5);
  // A colour outside the visible ones (custom, or beyond the first five) takes the last spot.
  if (!swatches.some((c) => c.toLowerCase() === value.toLowerCase()))
    swatches[swatches.length - 1] = value;
  const cell = { width: '16.66%', alignItems: 'center', marginBottom: 17 } as const;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 13, marginBottom: 7 }}>
      {swatches.map((c) => {
        const on = c.toLowerCase() === value.toLowerCase();
        return (
          <View key={c} style={cell}>
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={c}
              accessibilityState={{ checked: on }}
              onPress={() => onChange(c)}
              style={({ pressed }) => ({
                width: 49,
                height: 49,
                borderRadius: 25,
                borderWidth: 2,
                borderColor: on ? c : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                margin: -5,
                ...sink(pressed, 0.93),
              })}
            >
              <View
                style={{
                  width: 39,
                  height: 39,
                  borderRadius: 20,
                  backgroundColor: c,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {on ? <Icon name="check" color="#ffffff" size={20} /> : null}
              </View>
            </Pressable>
          </View>
        );
      })}
      {!full && onMore ? (
        <View style={cell}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={moreLabel}
            onPress={onMore}
            style={({ pressed }) => ({
              width: 39,
              height: 39,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: pressed ? colors.pressedBg : colors.paper,
              alignItems: 'center',
              justifyContent: 'center',
              ...sink(pressed, 0.93),
            })}
          >
            <Icon name="palette" color={colors.ink} size={20} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** Under an entry's name in a list: its category, place and collection, then up to two tags and "+n" (design trail()). */
export function Trail({
  category,
  place,
  collection,
  tags = [],
}: {
  category?: { name: string } | null;
  place?: { name: string } | null;
  collection?: { name: string } | null;
  tags?: Pick<Tag, 'slug' | 'name' | 'color'>[];
}) {
  const { colors } = useTheme();
  const where = (icon: IconName, name: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
      <Icon name={icon} color={colors.muted} size={13} />
      <AppText variant="small" numberOfLines={1} style={{ fontSize: 12, flexShrink: 1 }}>
        {name}
      </AppText>
    </View>
  );
  return (
    <>
      {category ? (
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>
          {category.name}
        </AppText>
      ) : null}
      {place ? where('place', place.name) : null}
      {collection ? where('folder', collection.name) : null}
      {tags.length ? (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 4,
            marginTop: 6,
          }}
        >
          {tags.slice(0, 2).map((x) => (
            <TagChip key={x.slug} tag={x} name={x.name} size="mini" />
          ))}
          {tags.length > 2 ? (
            <AppText style={{ fontSize: 11, fontWeight: '600', color: colors.muted }}>
              +{tags.length - 2}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </>
  );
}
