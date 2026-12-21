import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { Template } from '@/api';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  PickerSheet,
  SearchField,
  ToggleRow,
} from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { AccountStamp, Chips } from '@/features/accounts/ui';
import { guideSpot, useFirstVisit } from '@/features/help/guide';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { useCategories, useTags } from '@/features/labels';
import { LabelMark } from '@/features/labels/ui';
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
import { useTemplateSheet } from '@/features/templates/run';
import { FavoriteCard, TemplateMenu, TemplateSlip } from '@/features/templates/ui';
import { ClearChip } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';

/**
 * Templates (design templates / tpEmpty / tpFavorites / tpSearch / tpNothing / tpFilters /
 * tpArchived). ?find=1 is the search screen, ?archived=1 the archived list.
 */
export default function Templates() {
  const params = useLocalSearchParams<{ archived?: string; find?: string }>();
  const archive = params.archived === '1';
  const find = params.find === '1';
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { templates, reload } = useTemplates(archive);
  const { accounts } = useAccounts();
  const categories = useCategories();
  const tags = useTags();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pending, setPending] = useState<Filters | null>(null);
  const [pick, setPick] = useState<'account' | 'category' | 'tag' | null>(null);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState<Template>();

  const start = useTemplateSheet();
  const use = (tpl: Template) =>
    tpl.archivedAt
      ? router.push({ pathname: '/templates/[id]', params: { id: tpl.id } })
      : start.use(tpl);
  const shown = templates && (archive ? templates : arrange(templates, filters, query, tags.items));
  const favorites =
    !archive && !find && !filters.favorite ? (shown ?? []).filter((x) => x.favorite) : [];
  useFirstVisit('templates', !!favorites.length);
  const narrowed = [
    filters.favorite ? t('templates.favorites') : '',
    accounts?.find((a) => a.id === filters.accountId)?.name ?? '',
    categories.items?.find((c) => c.slug === filters.categorySlug)?.name ?? '',
    filters.tagSlug ? `#${tags.items?.find((x) => x.slug === filters.tagSlug)?.name ?? ''}` : '',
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
        float
        footer={<Button label={t('templates.createFirst')} onPress={add} />}
        link={{ label: t('templates.archivedTitle'), onPress: showArchived }}
      >
        <EmptyState art="slips" title={t('templates.emptyTitle')} text={t('templates.emptyText')} />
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
      float
      footer={archive ? undefined : <Button icon="plus" label={t('templates.new')} onPress={add} />}
    >
      {archive ? null : (
        <>
          {find ? (
            <SearchField
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder={t('templates.searchHint')}
            />
          ) : null}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -20, marginTop: 12 }}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            <Chips
              line
              items={TYPES}
              value={filters.type}
              label={(k) => t(k === 'all' ? 'templates.all' : `templates.kinds.${k}`)}
              onChange={(type) => setFilters({ ...filters, type })}
            />
          </ScrollView>
          {narrowed.length ? <ClearChip text={narrowed.join(' · ')} onPress={reset} /> : null}
        </>
      )}

      {favorites.length ? (
        <>
          <SectionLine
            title={t('templates.favorites')}
            link={t('funds.seeAll')}
            onLink={() => setFilters({ ...filters, favorite: true })}
          />
          <View {...guideSpot('templates')} style={{ marginHorizontal: -20 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {favorites.map((x, i) => (
                <FavoriteCard key={x.id} tpl={x} n={i} hidden={hidden} onPress={() => use(x)} />
              ))}
            </ScrollView>
          </View>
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
          {shown.map((x) => (
            <TemplateSlip
              key={x.id}
              tpl={x}
              tags={tags.items}
              hidden={hidden}
              onPress={() => use(x)}
              onMenu={() => setMenu(x)}
            />
          ))}
        </>
      ) : shown ? (
        <>
          <EmptyState
            art={archive ? 'crate' : 'lens'}
            title={t(archive ? 'templates.archivedEmpty' : 'templates.noneFound')}
            text={t(archive ? 'templates.archivedEmptyText' : 'templates.noneFoundText')}
          />
          {archive ? null : (
            <Button kind="link" label={t('templates.clearFilters')} onPress={reset} />
          )}
        </>
      ) : null}
      {!archive ? (
        <View style={{ marginTop: 14 }}>
          <Button kind="link" label={t('templates.archivedTitle')} onPress={showArchived} />
        </View>
      ) : null}

      {start.sheet}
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
            <ToggleRow
              card
              title={t('templates.favoritesOnly')}
              text={t('templates.favoritesOnlyHint')}
              value={pending.favorite}
              onChange={(favorite) => setPending({ ...pending, favorite })}
            />
            <View style={{ height: 6 }} />
            <PersonOption
              first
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
            <PersonOption
              icon="hashtag"
              tint="gold"
              label={t('labels.tag.one')}
              desc={
                tags.items?.find((x) => x.slug === pending.tagSlug)?.name ?? t('templates.allTags')
              }
              onPress={() => setPick('tag')}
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
        leadingOf={(a) => <AccountStamp account={a} size={42} />}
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
        leadingOf={(c) => <LabelMark item={c} size={42} />}
        selected={pending?.categorySlug ?? undefined}
        none={{
          label: t('templates.allCategories'),
          onPick: () => pending && setPending({ ...pending, categorySlug: null }),
        }}
        onPick={(c) => pending && setPending({ ...pending, categorySlug: c.slug })}
      />
      <PickerSheet
        visible={pick === 'tag'}
        onClose={() => setPick(null)}
        title={t('labels.tag.one')}
        items={(tags.items ?? []).filter((x) => !x.archivedAt)}
        keyOf={(x) => x.slug}
        labelOf={(x) => x.name}
        leadingOf={(x) => <LabelMark item={x} size={42} />}
        selected={pending?.tagSlug ?? undefined}
        none={{
          label: t('templates.allTags'),
          onPick: () => pending && setPending({ ...pending, tagSlug: null }),
        }}
        onPick={(x) => pending && setPending({ ...pending, tagSlug: x.slug })}
      />
    </Desk>
  );
}
