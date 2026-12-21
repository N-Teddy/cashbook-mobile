import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import type { Collection } from '@/api';
import { AppText, Button, DashedLine, EmptyState, SearchField } from '@/components/ui';
import {
  isOpen,
  matchesCollection,
  useCollections,
  useFocusCollection,
} from '@/features/collections';
import { FocusFlow } from '@/features/collections/focus';
import { CollectionRows, CoverCard, useDates } from '@/features/collections/ui';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/theme';

/** Focus Mode (design focusMode / focusActive): the collection in focus and the open ones to pick. */
export default function FocusMode() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { focus, reload: reloadFocus } = useFocusCollection();
  const { collections, reload } = useCollections();
  const dates = useDates();
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<Collection>();
  const open = collections?.filter(
    (c) => isOpen(c) && c.id !== focus?.id && matchesCollection(c, query),
  );

  return (
    <Desk
      title={t('collections.focusMode')}
      help="focus"
      onBack={() => router.back()}
      float
      footer={
        <Button
          kind="secondary"
          icon="plus"
          label={t('collections.new')}
          onPress={() => router.push({ pathname: '/collections/presets', params: { focus: '1' } })}
        />
      }
    >
      {focus ? (
        <View style={{ marginTop: 6, marginBottom: 18 }}>
          <CoverCard c={focus}>
            <View style={{ paddingTop: 13, paddingHorizontal: 16, paddingBottom: 3 }}>
              <AppText
                variant="heading"
                numberOfLines={1}
                style={{ fontSize: 19, letterSpacing: -0.6 }}
              >
                {focus.name}
              </AppText>
              <AppText variant="small" style={{ marginTop: 3, marginBottom: 11 }}>
                {focus.focusUntil
                  ? t('collections.focusUntil', {
                      date: formatDate(focus.focusUntil, lang, 'medium'),
                    })
                  : t('collections.durations.off')}
              </AppText>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <DashedLine color={colors.line} />
                <Button
                  kind="link"
                  label={t('collections.view')}
                  onPress={() =>
                    router.push({ pathname: '/collections/[id]', params: { id: focus.id } })
                  }
                />
                <Button
                  kind="link"
                  label={t('collections.focus.end')}
                  onPress={() => setChosen(focus)}
                >
                  <AppText variant="link" tone="debit">
                    {t('collections.focus.end')}
                  </AppText>
                </Button>
              </View>
            </View>
          </CoverCard>
        </View>
      ) : focus === null ? (
        <AppText style={{ marginTop: 4, marginBottom: 14 }}>{t('collections.focusLead')}</AppText>
      ) : null}
      <SearchField value={query} onChangeText={setQuery} placeholder={t('collections.search')} />
      {open ? (
        <>
          <SectionLine title={t(focus ? 'collections.switchTo' : 'collections.activeOnes')} />
          {open.length ? (
            <CollectionRows items={open} sub={dates} onPress={setChosen} />
          ) : (
            <EmptyState
              art={query ? 'lens' : 'album'}
              title={t(query ? 'collections.noMatch' : 'collections.noTargets')}
              text={query ? t('collections.noMatchText') : undefined}
            />
          )}
        </>
      ) : null}

      {chosen ? (
        <FocusFlow
          c={chosen}
          current={focus}
          onClose={() => setChosen(undefined)}
          onDone={() => {
            setChosen(undefined);
            reloadFocus();
            reload();
          }}
        />
      ) : null}
    </Desk>
  );
}
