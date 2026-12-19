import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import type { Collection } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Button, EmptyState, ListRow } from '@/components/ui';
import { isOpen, useCollections, useFocusCollection } from '@/features/collections';
import { FocusFlow } from '@/features/collections/focus';
import { CollectionCover, CollectionThumb, FocusBadge, useDates } from '@/features/collections/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

/** Focus Mode (design focusHome / focusOff): the collection in focus and the open ones to pick. */
export default function FocusMode() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { focus, reload: reloadFocus } = useFocusCollection();
  const { collections, reload } = useCollections();
  const dates = useDates();
  const [chosen, setChosen] = useState<Collection>();
  const open = (collections ?? []).filter((c) => isOpen(c) && c.id !== focus?.id);

  return (
    <Desk
      title={t('collections.focusMode')}
      onBack={() => router.back()}
      footer={
        <Button
          kind="secondary"
          icon="plus"
          label={t('collections.new')}
          onPress={() => router.push({ pathname: '/collections/presets', params: { focus: '1' } })}
        />
      }
    >
      <AppText tone="muted" style={{ marginTop: 6 }}>
        {t('collections.focusLead')}
      </AppText>
      {focus ? (
        <View
          style={{
            marginTop: 14,
            padding: 8,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.line,
            backgroundColor: colors.paper,
          }}
        >
          <View>
            <CollectionCover c={focus} height={112} radius={18} />
            <FocusBadge />
          </View>
          <View style={{ padding: 8 }}>
            <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 17 }}>
              {focus.name}
            </AppText>
            <AppText variant="small" style={{ marginTop: 2 }}>
              {focus.focusUntil
                ? t('collections.focusUntil', {
                    date: formatDate(focus.focusUntil, lang, 'medium'),
                  })
                : t('collections.durations.off')}
            </AppText>
            <AppText variant="bodyStrong" style={{ marginTop: 6, fontSize: 13 }}>
              {t('collections.spentAmount', {
                amount: formatMoney(focus.spent ?? 0, profile?.currency ?? '', lang, { hidden }),
              })}
            </AppText>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <View style={{ flex: 1 }}>
                <Button
                  kind="secondary"
                  label={t('collections.view')}
                  onPress={() =>
                    router.push({ pathname: '/collections/[id]', params: { id: focus.id } })
                  }
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  kind="secondary"
                  label={t('collections.focus.end')}
                  onPress={() => setChosen(focus)}
                />
              </View>
            </View>
          </View>
        </View>
      ) : focus === null ? (
        <EmptyState
          icon="focus"
          title={t('collections.focusOffTitle')}
          text={t('collections.focusOffText')}
        />
      ) : null}

      {open.length ? (
        <>
          <SectionLine title={t(focus ? 'collections.switchTo' : 'collections.chooseFocus')} />
          {open.map((c) => (
            <ListRow
              key={c.id}
              leading={<CollectionThumb c={c} size={42} />}
              title={c.name}
              subtitle={dates(c)}
              trailing={<Icon name="focus" color={colors.green} size={18} />}
              onPress={() => setChosen(c)}
            />
          ))}
        </>
      ) : null}

      {chosen ? (
        <FocusFlow
          c={chosen}
          current={focus}
          visible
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
