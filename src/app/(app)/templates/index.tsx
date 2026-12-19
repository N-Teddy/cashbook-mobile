import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Template } from '@/api';
import { TEMPLATES_ART } from '@/art/template';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  ListRow,
  PickerSheet,
  SearchField,
  Toggle,
} from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, RoundButton, SectionLine } from '@/features/home/ui';
import { useCategories } from '@/features/labels';
import { PersonOption } from '@/features/people/ui';
import {
  arrange,
  type Filters,
  NO_FILTERS,
  SORTS,
  TYPES,
  useTemplates,
} from '@/features/templates';
import { Ideas } from '@/features/templates/ideas';
import { FavoriteCard, TemplateMenu, TemplateRow } from '@/features/templates/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/**
 * Templates (design templates / tpEmpty / tpFavorites / tpSearch / tpNothing / tpFilters /
 * tpArchived). ?find=1 is the search screen, ?archived=1 the archived list.
 */
export default function Templates() {
  const params = useLocalSearchParams<{ archived?: string; find?: string }>();
  const archive = params.archived === '1';
  const find = params.find === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { templates, reload } = useTemplates(archive);
  const { accounts } = useAccounts();
  const categories = useCategories();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pending, setPending] = useState<Filters | null>(null);
  const [pick, setPick] = useState<'account' | 'category' | null>(null);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState<Template>();

  const use = (tpl: Template) =>
    tpl.archivedAt
      ? router.push({ pathname: '/templates/[id]', params: { id: tpl.id } })
      : router.push({ pathname: '/templates/use', params: { id: tpl.id } });
  const shown = templates && (archive ? templates : arrange(templates, filters, query));
  const favorites =
    !archive && !find && !filters.favorite ? (shown ?? []).filter((x) => x.favorite) : [];
  const narrowed = [
    filters.favorite ? t('templates.favorites') : '',
    accounts?.find((a) => a.id === filters.accountId)?.name ?? '',
    categories.items?.find((c) => c.slug === filters.categorySlug)?.name ?? '',
  ].filter(Boolean);
  const reset = () => {
    setFilters(NO_FILTERS);
    setQuery('');
  };
  const add = () => router.push('/templates/new');
  const showArchived = () => router.push({ pathname: '/templates', params: { archived: '1' } });

  if (templates && !templates.length && !archive && !find)
    return (
      <Desk
        title={t('templates.title')}
        onBack={() => router.back()}
        footer={
          <View style={{ gap: 4 }}>
            <Button label={t('templates.createFirst')} onPress={add} />
            <Button kind="link" label={t('templates.archivedTitle')} onPress={showArchived} />
          </View>
        }
      >
        <View style={{ height: 180, marginTop: 6 }}>
          <SvgXml xml={TEMPLATES_ART} width="100%" height="100%" />
        </View>
        <AppText variant="heading" center style={{ marginTop: 8, fontSize: 21 }}>
          {t('templates.emptyTitle')}
        </AppText>
        <AppText tone="muted" center style={{ marginTop: 6 }}>
          {t('templates.emptyText')}
        </AppText>
        <SectionLine title={t('templates.trySuggestion')} />
        <Ideas count={3} />
      </Desk>
    );

  return (
    <Desk
      title={t(
        archive ? 'templates.archivedTitle' : find ? 'templates.findTitle' : 'templates.title',
      )}
      onBack={() => router.back()}
      right={
        archive ? undefined : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {find ? null : (
              <RoundButton
                icon="search"
                label={t('templates.search')}
                onPress={() => router.push({ pathname: '/templates', params: { find: '1' } })}
              />
            )}
            <RoundButton
              icon="sliders"
              label={t('templates.filterTitle')}
              onPress={() => setPending(filters)}
            />
          </View>
        )
      }
      footer={archive ? undefined : <Button icon="plus" label={t('templates.new')} onPress={add} />}
    >
      {archive ? null : (
        <>
          {find ? (
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder={t('templates.search')}
            />
          ) : null}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -20, marginTop: 12 }}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            <Chips
              items={TYPES}
              value={filters.type}
              label={(k) => t(k === 'all' ? 'templates.all' : `templates.kinds.${k}`)}
              onChange={(type) => setFilters({ ...filters, type })}
            />
          </ScrollView>
          {narrowed.length ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('templates.clearFilters')}
              onPress={reset}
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
                {narrowed.join(' · ')}
              </AppText>
              <Icon name="close" color={colors.tints.mint.fg} size={15} />
            </Pressable>
          ) : null}
        </>
      )}

      {favorites.length ? (
        <>
          <SectionLine
            title={t('templates.favorites')}
            link={t('funds.seeAll')}
            onLink={() => setFilters({ ...filters, favorite: true })}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -20 }}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
          >
            {favorites.map((x) => (
              <FavoriteCard key={x.id} tpl={x} hidden={hidden} onPress={() => use(x)} />
            ))}
          </ScrollView>
        </>
      ) : null}

      {shown?.length ? (
        <>
          <SectionLine
            title={t(
              archive
                ? 'templates.archived'
                : find
                  ? 'templates.results'
                  : filters.favorite
                    ? 'templates.favorites'
                    : 'templates.allTitle',
            )}
          />
          <Panel style={{ paddingHorizontal: 15, paddingVertical: 2 }}>
            {shown.map((x, i) => (
              <TemplateRow
                key={x.id}
                tpl={x}
                hidden={hidden}
                first={i === 0}
                onPress={() => use(x)}
                onMenu={archive ? undefined : () => setMenu(x)}
              />
            ))}
          </Panel>
        </>
      ) : shown ? (
        <>
          <EmptyState
            icon="search"
            title={t(archive ? 'templates.archivedEmpty' : 'templates.noneFound')}
            text={t(archive ? 'templates.archivedEmptyText' : 'templates.noneFoundText')}
          />
          {archive ? null : (
            <Button kind="link" label={t('templates.clearFilters')} onPress={reset} />
          )}
        </>
      ) : null}
      {!archive && !find ? (
        <View style={{ marginTop: 14 }}>
          <Button kind="link" label={t('templates.archivedTitle')} onPress={showArchived} />
        </View>
      ) : null}

      {menu ? (
        <TemplateMenu
          tpl={menu}
          visible
          onClose={() => setMenu(undefined)}
          onUse={() => use(menu)}
          onChanged={reload}
        />
      ) : null}

      <BottomSheet
        visible={!!pending && !pick}
        onClose={() => setPending(null)}
        title={t('templates.filterTitle')}
      >
        {pending ? (
          <>
            <AppText variant="label" style={{ marginBottom: 10 }}>
              {t('collections.sortTitle')}
            </AppText>
            <Chips
              items={SORTS}
              value={pending.sort}
              label={(k) => t(`templates.sorts.${k}`)}
              onChange={(sort) => setPending({ ...pending, sort })}
            />
            <ListRow
              title={t('templates.favoritesOnly')}
              subtitle={t('templates.favoritesOnlyHint')}
              trailing={
                <Toggle
                  label={t('templates.favoritesOnly')}
                  value={pending.favorite}
                  onChange={(favorite) => setPending({ ...pending, favorite })}
                />
              }
              onPress={() => setPending({ ...pending, favorite: !pending.favorite })}
            />
            <PersonOption
              icon="wallet"
              tint="mint"
              label={t('accounts.account')}
              desc={
                accounts?.find((a) => a.id === pending.accountId)?.name ??
                t('templates.allAccounts')
              }
              onPress={() => setPick('account')}
            />
            <PersonOption
              icon="grid"
              tint="sky"
              label={t('labels.category.one')}
              desc={
                categories.items?.find((c) => c.slug === pending.categorySlug)?.name ??
                t('templates.allCategories')
              }
              onPress={() => setPick('category')}
            />
            <View style={{ marginTop: 20, gap: 4 }}>
              <Button
                label={t('templates.show')}
                onPress={() => {
                  setFilters(pending);
                  setPending(null);
                }}
              />
              <Button
                kind="link"
                label={t('templates.resetFilters')}
                onPress={() => {
                  setFilters(NO_FILTERS);
                  setPending(null);
                }}
              />
            </View>
          </>
        ) : null}
      </BottomSheet>
      <PickerSheet
        visible={pick === 'account'}
        onClose={() => setPick(null)}
        title={t('tx.chooseAccount')}
        items={accounts ?? []}
        keyOf={(a) => a.id}
        labelOf={(a) => a.name}
        selected={pending?.accountId ?? undefined}
        none={{
          label: t('templates.allAccounts'),
          onPick: () => pending && setPending({ ...pending, accountId: null }),
        }}
        onPick={(a) => pending && setPending({ ...pending, accountId: a.id })}
      />
      <PickerSheet
        visible={pick === 'category'}
        onClose={() => setPick(null)}
        title={t('labels.category.one')}
        items={(categories.items ?? []).filter((c) => !c.archivedAt && !c.hidden)}
        keyOf={(c) => c.slug}
        labelOf={(c) => c.name}
        selected={pending?.categorySlug ?? undefined}
        none={{
          label: t('templates.allCategories'),
          onPick: () => pending && setPending({ ...pending, categorySlug: null }),
        }}
        onPick={(c) => pending && setPending({ ...pending, categorySlug: c.slug })}
      />
    </Desk>
  );
}
