import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type Category } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ListOutline,
  Notice,
  SearchField,
  TextField,
} from '@/components/ui';
import { Desk } from '@/features/home/desk';
import {
  COLORS,
  findDuplicate,
  handBack,
  ICONS,
  iconOf,
  isHex,
  norm,
  useCategories,
  uses,
} from '@/features/labels';
import { ColorChoice, DuplicateChoice, Preview } from '@/features/labels/editor';
import { Mark, Palette, Segment } from '@/features/labels/ui';
import { Ring } from '@/features/profiles/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const PURPOSES = ['expense', 'income', 'both'] as const;
type Draft = { name: string; icon: IconName; color: string; purpose: Category['purpose'] };

/**
 * Create or edit a category (design catcreate / catedit / catinline, with the icon and colour
 * trays). `inline` comes from an entry form: the new category goes back to it, selected.
 */
export default function CategoryEditor() {
  const params = useLocalSearchParams<{
    slug?: string;
    name?: string;
    inline?: string;
    entry?: string;
  }>();
  const inline = params.inline === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { items } = useCategories();
  const { submit, busy } = useSubmit();
  const editing = params.slug ? items?.find((c) => c.slug === params.slug) : undefined;
  const [draft, setDraft] = useState<Draft>();
  const [error, setError] = useState<string>();
  const [sheet, setSheet] = useState<'icons' | 'colors' | null>(null);
  const [iconQuery, setIconQuery] = useState('');
  const [match, setMatch] = useState<Category>();

  // The draft starts once the list is here: from the category edited, or the design's defaults.
  useEffect(() => {
    if (draft || !items || (params.slug && !editing)) return;
    setDraft(
      editing
        ? {
            name: editing.name,
            icon: iconOf(editing),
            color: editing.color && isHex(editing.color) ? editing.color : COLORS[0],
            purpose: editing.purpose,
          }
        : {
            name: params.name ?? '',
            icon: 'basket',
            color: COLORS[items.length % COLORS.length],
            purpose: inline && params.entry === 'income' ? 'income' : 'expense',
          },
    );
  }, [draft, items, editing, params.slug, params.name, params.entry, inline]);

  const title = t(editing ? 'labels.category.edit' : 'labels.category.create');
  if (!draft || !items)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
  const preview = (color: string) => (
    <Preview kind="category" name={draft.name} icon={draft.icon} color={color} />
  );
  // An entry form takes the category and comes back to the front; the library just goes back.
  const finish = (category: Category) => {
    if (inline) handBack(category);
    router.back();
  };

  const save = async () => {
    const name = draft.name.trim();
    if (!name) return setError(t('labels.nameRequired'));
    const same = findDuplicate(items, name, editing?.slug);
    if (same) return setMatch(same);
    const body = { ...draft, name };
    const r = await submit(
      () =>
        editing
          ? api.patch('/categories/{slug}', { params: { slug: editing.slug }, body })
          : api.post('/categories', { body }),
      { inline: ['ERR_CATEGORY_ALREADY_EXISTS'] },
    );
    if (r.ok) finish(r.data);
    else if (errorCode(r.error) === 'ERR_CATEGORY_ALREADY_EXISTS')
      setError(t('labels.category.duplicateText', { name }));
  };

  const shownIcons = ICONS.filter((k) => k.includes(norm(iconQuery)));
  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      footer={
        <Button
          label={editing ? t('tx.saveChanges') : inline ? t('labels.createAndSelect') : title}
          loading={busy}
          onPress={save}
        />
      }
    >
      {preview(draft.color)}
      <TextField
        label={t('labels.category.name')}
        value={draft.name}
        onChangeText={(name) => {
          set({ name });
          setError(undefined);
        }}
        placeholder={t('labels.category.namePlaceholder')}
        maxLength={100}
        error={error}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('labels.icon')}
        onPress={() => setSheet('icons')}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 15,
          marginVertical: 20,
          paddingVertical: 11,
          paddingHorizontal: 17,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        <Ring color={`${draft.color}73`}>
          <Mark icon={draft.icon} color={draft.color} size={37} iconSize={20} />
        </Ring>
        <AppText variant="bodyStrong" style={{ flex: 1, fontSize: 15 }}>
          {t('labels.icon')}
        </AppText>
        <Icon name="next" color={colors.muted} size={18} />
      </Pressable>
      <AppText variant="label">{t('labels.colour')}</AppText>
      <Palette
        value={draft.color}
        onChange={(color) => set({ color })}
        onMore={() => setSheet('colors')}
        moreLabel={t('labels.moreColours')}
      />
      <AppText variant="label" style={{ marginBottom: 10 }}>
        {t('labels.useFor')}
      </AppText>
      <Segment
        items={PURPOSES}
        value={draft.purpose}
        label={(k) => t(`labels.purpose.${k}`)}
        onChange={(purpose) => set({ purpose })}
      />
      {editing && uses(editing) > 0 ? (
        <AppText variant="small" style={{ marginTop: 18 }}>
          {t('labels.changesNote')}
        </AppText>
      ) : null}
      {inline ? <Notice icon="check" text={t('labels.draftNote')} /> : null}

      <BottomSheet
        visible={sheet === 'icons'}
        onClose={() => setSheet(null)}
        title={t('labels.chooseIcon')}
      >
        <SearchField
          value={iconQuery}
          onChangeText={setIconQuery}
          placeholder={t('labels.searchIcons')}
        />
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14, marginHorizontal: -5 }}
        >
          {shownIcons.map((k) => {
            const on = k === draft.icon;
            return (
              <View key={k} style={{ width: '20%', padding: 5 }}>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={k}
                  accessibilityState={{ checked: on }}
                  onPress={() => {
                    set({ icon: k });
                    setSheet(null);
                    setIconQuery('');
                  }}
                  style={({ pressed }) => ({
                    height: 57,
                    borderRadius: 17,
                    borderWidth: 1,
                    borderColor: on || pressed ? colors.green : colors.line,
                    backgroundColor: on || pressed ? colors.green : colors.paper,
                    alignItems: 'center',
                    justifyContent: 'center',
                  })}
                >
                  {({ pressed }) => (
                    <Icon name={k} color={on || pressed ? colors.bg : colors.ink} size={24} />
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
        {shownIcons.length ? null : <AppText>{t('labels.noIcons')}</AppText>}
        <View style={{ marginTop: 14 }}>
          <Button kind="link" label={t('common.cancel')} onPress={() => setSheet(null)} />
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === 'colors'} onClose={() => setSheet(null)}>
        <ColorChoice
          preview={preview}
          value={draft.color}
          onUse={(color) => {
            set({ color });
            setSheet(null);
          }}
          onCancel={() => setSheet(null)}
        />
      </BottomSheet>

      <BottomSheet visible={!!match} onClose={() => setMatch(undefined)}>
        {match ? (
          <DuplicateChoice
            kind="category"
            match={match}
            inline={inline}
            onUse={(x) => {
              setMatch(undefined);
              if (inline) return finish(x as Category);
              router.replace({
                pathname: '/labels/[slug]',
                params: { slug: x.slug, kind: 'category' },
              });
            }}
            onBack={() => setMatch(undefined)}
          />
        ) : null}
      </BottomSheet>
    </Desk>
  );
}
