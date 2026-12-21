import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import type { Category, Tag } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, rowTint, SearchField } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { Fab } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { FlowBadge, Panel, RoundButton, Token } from '@/features/home/ui';
import {
  frequent,
  isActive,
  isCategory,
  isDefault,
  kindOf,
  type Label,
  matchesName,
  useLabels,
  uses,
} from '@/features/labels';
import { TagEditor } from '@/features/labels/editor';
import { Cloud, GroupTitle, LabelMark, Segment, TagChip } from '@/features/labels/ui';
import { PersonOption } from '@/features/people/ui';
import { DashedLine } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const FILTERS = ['all', 'income', 'expense'] as const;
type Filter = (typeof FILTERS)[number];

/**
 * Categories or tags of the profile (design organize.js library()): search, the income / expense
 * switch for categories, and the archived and hidden lists (`view`).
 */
export default function Labels() {
  const params = useLocalSearchParams<{ kind?: string; view?: string }>();
  const kind = kindOf(params.kind);
  const view = params.view === 'archived' || params.view === 'hidden' ? params.view : null;
  const { t } = useI18n();
  const { colors, scheme } = useTheme();
  const { items, failed, reload } = useLabels(kind);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [options, setOptions] = useState(false);
  const [creating, setCreating] = useState<string | null>(null);
  const stopSearch = useCallback(() => {
    setSearching(false);
    setQ('');
  }, []);
  useStepBack(searching, stopSearch);

  const open = (x: Label) =>
    router.push({ pathname: '/labels/[slug]', params: { slug: x.slug, kind } });
  const create = (name = '') =>
    kind === 'category'
      ? router.push({ pathname: '/labels/category', params: { name } })
      : setCreating(name);
  const openView = (v: 'archived' | 'hidden') => {
    setOptions(false);
    router.push({ pathname: '/labels', params: { kind, view: v } });
  };

  const group = (title: string, list: Label[]) =>
    list.length ? (
      <View>
        <GroupTitle title={title} count={list.length} />
        {kind === 'category' ? (
          <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
            {list.filter(isCategory).map((c, i) => (
              <CategoryRow key={c.slug} category={c} first={i === 0} onPress={() => open(c)} />
            ))}
          </Panel>
        ) : (
          <View style={{ marginTop: 3, marginBottom: 7 }}>
            <Cloud>
              {list.map((x) => (
                <TagChip
                  key={x.slug}
                  tag={x}
                  name={x.name}
                  count={uses(x)}
                  onPress={() => open(x)}
                />
              ))}
            </Cloud>
          </View>
        )}
      </View>
    ) : null;

  const results = () => {
    if (!items)
      return failed ? (
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      ) : (
        <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />
      );
    if (view) {
      const set = items.filter((x) => (view === 'archived' ? x.archivedAt : x.hidden));
      return (
        group(t(view === 'hidden' ? 'labels.hiddenDefaults' : 'labels.status.archived'), set) ?? (
          <EmptyState
            art="crate"
            title={t(view === 'hidden' ? 'labels.nothingHidden' : 'labels.nothingArchived')}
            text={t('labels.setAsideText')}
          />
        )
      );
    }
    const shown = items.filter(
      (x) =>
        isActive(x) &&
        matchesName(x, q) &&
        (!isCategory(x) || filter === 'all' || x.purpose === filter || x.purpose === 'both'),
    );
    if (!shown.length)
      return (
        <EmptyState
          art="lens"
          title={t('labels.noMatches')}
          text={t(`labels.${kind}.noMatchText`)}
          action={
            <Button
              kind="secondary"
              icon="plus"
              label={t(`labels.${kind}.create`)}
              onPress={() => create(q.trim())}
            />
          }
        />
      );
    const mine = shown.filter((x) => !isDefault(x));
    const defaults = shown.filter(isDefault);
    const intro = !q && !items.some((x) => !isDefault(x) && isActive(x));
    const card =
      scheme === 'dark'
        ? { bg: colors.notice.bg, fg: colors.notice.fg, soft: colors.notice.fg }
        : { bg: '#ffedcf', fg: '#75411e', soft: '#785b37' };
    return (
      <>
        {intro ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 13,
              marginTop: 20,
              padding: 15,
              borderRadius: 22,
              backgroundColor: card.bg,
            }}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 5,
                bottom: 5,
                left: 5,
                right: 5,
                borderWidth: 1.4,
                borderStyle: 'dashed',
                borderColor: `${card.fg}33`,
                borderRadius: 18,
              }}
            />
            <Token icon={kind === 'category' ? 'grid' : 'tag'} tint="gold" size={42} round />
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong" style={{ color: card.fg }}>
                {t('labels.introTitle')}
              </AppText>
              <AppText variant="small" style={{ color: card.soft, marginTop: 3 }}>
                {t(`labels.${kind}.introText`)}
              </AppText>
            </View>
          </View>
        ) : null}
        {kind === 'tag' && !q && mine.length ? group(t('labels.frequent'), frequent(shown)) : null}
        {group(t(`labels.${kind}.mine`), mine)}
        {group(t('labels.defaults'), defaults)}
      </>
    );
  };

  const plain = !view && !searching;
  return (
    <View style={{ flex: 1 }}>
      <Desk
        title={t(
          view === 'archived'
            ? `labels.${kind}.archivedTitle`
            : view === 'hidden'
              ? `labels.${kind}.hiddenTitle`
              : `labels.${kind}.plural`,
        )}
        onBack={searching ? stopSearch : () => router.back()}
        right={
          plain ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <RoundButton
                icon="search"
                label={t('common.search')}
                onPress={() => setSearching(true)}
              />
              <RoundButton
                icon="more"
                label={t('labels.moreOptions')}
                onPress={() => setOptions(true)}
              />
            </View>
          ) : undefined
        }
      >
        {view ? (
          <AppText style={{ marginTop: 6 }}>
            {t(view === 'hidden' ? 'labels.hiddenHelp' : 'labels.archivedHelp')}
          </AppText>
        ) : null}
        {searching ? (
          <View style={{ marginTop: 10 }}>
            <SearchField
              autoFocus
              value={q}
              onChangeText={setQ}
              placeholder={t(`labels.${kind}.searchPlaceholder`)}
            />
          </View>
        ) : null}
        {kind === 'category' && plain ? (
          <View style={{ marginTop: 12 }}>
            <Segment
              items={FILTERS}
              value={filter}
              label={(k) => t(k === 'all' ? 'labels.all' : `labels.purpose.${k}`)}
              onChange={setFilter}
            />
          </View>
        ) : null}
        {results()}
        {/* Room for the floating button under the last row. */}
        <View style={{ height: plain ? 96 : 0 }} />
      </Desk>
      {plain ? <Fab low label={t(`labels.${kind}.create`)} onPress={() => create()} /> : null}

      <BottomSheet visible={options} onClose={() => setOptions(false)}>
        <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
          {t(`labels.${kind}.plural`)}
        </AppText>
        <PersonOption
          first
          icon="archive"
          tint="gold"
          label={t(`labels.${kind}.archivedTitle`)}
          desc={t('labels.archivedDesc')}
          onPress={() => openView('archived')}
        />
        <PersonOption
          icon="hide"
          tint="sky"
          label={t('labels.hiddenDefaults')}
          desc={t('labels.hiddenDesc')}
          onPress={() => openView('hidden')}
        />
        <View style={{ marginTop: 14 }}>
          <Button kind="link" label={t('common.cancel')} onPress={() => setOptions(false)} />
        </View>
      </BottomSheet>

      {creating !== null ? (
        <TagEditor
          name={creating}
          tags={(items ?? []) as Tag[]}
          onClose={() => setCreating(null)}
          onSaved={() => {
            setCreating(null);
            stopSearch();
            reload();
          }}
          onExisting={(x) => {
            setCreating(null);
            open(x);
          }}
        />
      ) : null}
    </View>
  );
}

const FLOW = { income: 'in', expense: 'out', both: 'both' } as const;

/** A category in the library: mark with its direction, name over its purpose, how often it is used (design .oGroup .pRow). */
function CategoryRow({
  category,
  first,
  onPress,
}: {
  category: Category;
  first: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const n = uses(category);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        minHeight: 71,
        paddingVertical: 10,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      <View>
        <LabelMark item={category} size={41} />
        <FlowBadge flow={FLOW[category.purpose]} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14 }}>
          {category.name}
        </AppText>
        <AppText variant="small" style={{ fontSize: 12, marginTop: 2 }}>
          {t(`labels.purpose.${category.purpose}`)}
        </AppText>
      </View>
      <View
        style={
          n
            ? {
                paddingHorizontal: 9,
                paddingVertical: 3,
                borderRadius: 11,
                backgroundColor: `${colors.green}17`,
              }
            : undefined
        }
      >
        <AppText
          style={{
            fontSize: n ? 11.5 : 12,
            lineHeight: 16,
            fontWeight: n ? '700' : '500',
            color: n ? colors.green : colors.muted,
          }}
        >
          {n ? t(n === 1 ? 'tx.oneEntry' : 'tx.entries', { n }) : t('labels.unused')}
        </AppText>
      </View>
      <Icon name="next" color={colors.muted} size={16} />
    </Pressable>
  );
}
