import { type ReactNode, useEffect, useState } from 'react';
import { Keyboard, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { api, type Category, type Tag } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { RoundButton } from '@/features/home/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { COLORS, frequent, isActive, matchesName, norm, offeredFor, recent, revive } from './index';
import { Cloud, LabelMark, TagChip } from './ui';

export type CategoryRef = Pick<Category, 'slug' | 'name' | 'icon' | 'color'>;
export type TagRef = Pick<Tag, 'slug' | 'name' | 'color'>;

/** Tall tray with a title, a search box, scrolling results and one action (design .oPicker). */
function Picker({
  visible,
  onClose,
  title,
  query,
  onQuery,
  placeholder,
  children,
  action,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  query: string;
  onQuery: (q: string) => void;
  placeholder: string;
  children: ReactNode;
  action: ReactNode;
}) {
  const { t } = useI18n();
  const { height } = useWindowDimensions();
  // The tray has a fixed height, so it must give way to the keyboard to keep its action in view.
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) =>
      setKeyboard(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ height: Math.min(650, height * 0.72, height - keyboard - 130) }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
          <RoundButton icon="close" label={t('common.close')} onPress={onClose} />
        </View>
        <SearchField value={query} onChangeText={onQuery} placeholder={placeholder} />
        <ScrollView
          style={{ flex: 1, marginTop: 6 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 13 }}
        >
          {children}
        </ScrollView>
        <View style={{ marginTop: 11 }}>{action}</View>
      </View>
    </BottomSheet>
  );
}

const Title = ({ children }: { children: string }) => (
  <AppText variant="bodyStrong" style={{ fontSize: 15, marginVertical: 11 }}>
    {children}
  </AppText>
);

/** One category for an entry (design "Choose category"): recent ones first, then the rest. */
export function CategoryPicker({
  visible,
  onClose,
  categories,
  entry,
  selected,
  onPick,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  categories: Category[];
  /** The entry's direction. Without it (filters) every category is offered. */
  entry?: 'income' | 'expense';
  selected?: string;
  onPick: (category: Category | null) => void;
  /** Left out where creating makes no sense (filters). */
  onCreate?: (name: string) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [q, setQ] = useState('');
  const name = q.trim();
  const available = categories.filter(
    (c) => isActive(c) && matchesName(c, q) && (!entry || offeredFor(c, entry)),
  );
  const first = name ? [] : recent(available);
  const rest = available.filter((c) => !first.includes(c));
  const match = categories.some((c) => isActive(c) && norm(c.name) === norm(q));
  const close = () => {
    setQ('');
    onClose();
  };
  const grid = (title: string, items: Category[]) =>
    items.length ? (
      <>
        <Title>{title}</Title>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 13, marginBottom: 15 }}>
          {items.map((c) => (
            <Pressable
              key={c.slug}
              accessibilityRole="button"
              accessibilityState={{ selected: c.slug === selected }}
              onPress={() => {
                onPick(c);
                close();
              }}
              style={({ pressed }) => ({
                width: '33.33%',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 3,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <View>
                <LabelMark item={c} size={48} />
                {c.slug === selected ? (
                  <View
                    style={{
                      position: 'absolute',
                      right: -8,
                      top: -3,
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      borderWidth: 2,
                      borderColor: colors.bg,
                      backgroundColor: colors.green,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name="check" color={colors.bg} size={11} />
                  </View>
                ) : null}
              </View>
              <AppText
                center
                numberOfLines={2}
                style={{ fontSize: 13, fontWeight: '600', color: colors.ink }}
              >
                {c.name}
              </AppText>
            </Pressable>
          ))}
        </View>
      </>
    ) : null;

  return (
    <Picker
      visible={visible}
      onClose={close}
      title={t('labels.picker.chooseCategory')}
      query={q}
      onQuery={setQ}
      placeholder={t('labels.category.searchPlaceholder')}
      action={
        <Button
          kind="link"
          label={t('labels.picker.removeCategory')}
          onPress={() => {
            onPick(null);
            close();
          }}
        />
      }
    >
      {grid(t('labels.picker.recentlyUsed'), first)}
      {grid(t(name ? 'labels.picker.matching' : 'labels.picker.moreCategories'), rest)}
      {available.length ? null : (
        <EmptyState
          icon="search"
          title={t('labels.noMatches')}
          text={t(match || !onCreate ? 'labels.picker.tryAnother' : 'labels.picker.createForEntry')}
        />
      )}
      {!match && onCreate ? (
        <Button
          kind="secondary"
          icon="plus"
          label={name ? t('labels.picker.createNamed', { name }) : t('labels.picker.newCategory')}
          onPress={() => {
            close();
            onCreate(name);
          }}
        />
      ) : null}
    </Picker>
  );
}

/**
 * Several tags for an entry (design "Select tags"): chosen ones on top, a quick create from the
 * search text, then the most used and the rest. Mount it only while it is open.
 */
export function TagPicker({
  onClose,
  tags,
  selected,
  filtering,
  onDone,
}: {
  onClose: () => void;
  tags: Tag[];
  selected: TagRef[];
  /** Choosing tags to filter by: nothing is created. */
  filtering?: boolean;
  onDone: (tags: TagRef[]) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState(selected);
  // Tags created or brought back here, before the caller's list reloads.
  const [fresh, setFresh] = useState<Tag[]>([]);
  const [busy, setBusy] = useState(false);
  const all = [...fresh, ...tags.filter((x) => !fresh.some((f) => f.slug === x.slug))];
  const name = q.trim();
  const isPicked = (x: TagRef) => picked.some((p) => p.slug === x.slug);
  const other = all.filter((x) => isActive(x) && matchesName(x, q) && !isPicked(x));
  const top = name ? [] : frequent(other);
  const more = other.filter((x) => !top.includes(x));
  const same = all.find((x) => norm(x.name) === norm(q));
  const toggle = (x: TagRef) =>
    setPicked(isPicked(x) ? picked.filter((p) => p.slug !== x.slug) : [...picked, x]);

  // The typed name as a tag: a new one, or the archived / hidden one of that name made usable again.
  const quick = async () => {
    setBusy(true);
    try {
      const tag = same
        ? await revive('tag', same)
        : (
            await api.post('/tags', {
              body: { name, color: COLORS[all.length % COLORS.length] },
            })
          ).data;
      setFresh([tag, ...fresh.filter((f) => f.slug !== tag.slug)]);
      setPicked([...picked, tag]);
      setQ('');
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  };
  const quickLabel =
    !name || filtering
      ? null
      : !same
        ? t('labels.picker.createNamed', { name })
        : same.archivedAt
          ? t('labels.picker.restoreNamed', { name: same.name })
          : same.hidden
            ? t('labels.picker.showNamed', { name: same.name })
            : null;

  return (
    <Picker
      visible
      onClose={onClose}
      title={t('labels.picker.selectTags')}
      query={q}
      onQuery={setQ}
      placeholder={t(filtering ? 'labels.tag.searchPlaceholder' : 'labels.picker.searchOrCreate')}
      action={
        <Button
          label={t('labels.picker.done', { n: picked.length })}
          onPress={() => {
            onDone(picked);
            onClose();
          }}
        />
      }
    >
      {picked.length ? (
        <View style={{ paddingBottom: 17, borderBottomWidth: 1, borderColor: colors.line }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Title>{t('labels.picker.selected', { n: picked.length })}</Title>
            <Button kind="link" label={t('labels.picker.clearAll')} onPress={() => setPicked([])} />
          </View>
          <Cloud>
            {picked.map((x) => (
              <TagChip key={x.slug} tag={x} name={x.name} removable onPress={() => toggle(x)} />
            ))}
          </Cloud>
        </View>
      ) : null}
      {quickLabel ? (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={quick}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginVertical: 14,
            paddingVertical: 15,
            paddingHorizontal: 14,
            borderRadius: 17,
            backgroundColor: colors.paper,
            opacity: pressed || busy ? 0.6 : 1,
          })}
        >
          <Icon name="plus" color={colors.ink} size={18} />
          <AppText variant="bodyStrong" style={{ flex: 1, fontSize: 14.5 }}>
            {quickLabel}
          </AppText>
        </Pressable>
      ) : null}
      {top.length ? (
        <>
          <Title>{t('labels.frequent')}</Title>
          <Cloud>
            {top.map((x) => (
              <TagChip key={x.slug} tag={x} name={x.name} onPress={() => toggle(x)} />
            ))}
          </Cloud>
        </>
      ) : null}
      {more.length ? (
        <>
          <Title>{t('labels.picker.available')}</Title>
          <Cloud>
            {more.map((x) => (
              <TagChip key={x.slug} tag={x} name={x.name} onPress={() => toggle(x)} />
            ))}
          </Cloud>
        </>
      ) : !other.length && !quickLabel && name ? (
        <AppText style={{ marginTop: 14 }}>{t('labels.picker.noMatchTags')}</AppText>
      ) : null}
    </Picker>
  );
}
