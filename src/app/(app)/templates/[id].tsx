import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StageArt } from '@/art';
import { AppText, Button, ListOutline, Screen, sink, Title } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, RoundButton, SectionLine } from '@/features/home/ui';
import { useTags } from '@/features/labels';
import { draftOf, useTemplate } from '@/features/templates';
import { useTemplateSheet } from '@/features/templates/run';
import {
  DraftLines,
  kinded,
  TemplateHero,
  TemplateMark,
  TemplateMenu,
  useKindLabel,
} from '@/features/templates/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { CARD_SHADOW, useTheme } from '@/theme';

/** Template details (design tpDetail / tpSaved / tpRestore); ?saved=new|edit after saving. */
export default function TemplateDetail() {
  const { id, saved } = useLocalSearchParams<{ id: string; saved?: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { template: tpl, reload } = useTemplate(id, true);
  const tags = useTags();
  const { colors } = useTheme();
  const start = useTemplateSheet();
  const kind = useKindLabel();
  const [menu, setMenu] = useState<'menu' | 'restore' | null>(null);

  if (!tpl)
    return (
      <Desk title={t('templates.details')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const d = draftOf(tpl, { tags: tags.items });
  const archived = !!tpl.archivedAt;
  const done = !!saved;
  const look = kinded(tpl);
  const toList = () => router.dismissTo('/templates');
  const toHistory = () => router.push({ pathname: '/templates/history', params: { id } });
  const stat = (label: string, value: string) => (
    <Pressable
      accessibilityRole="button"
      onPress={toHistory}
      style={({ pressed }) => ({
        flex: 1,
        gap: 2,
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 20,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        boxShadow: CARD_SHADOW,
        ...sink(pressed),
      })}
    >
      <AppText variant="small">{label}</AppText>
      <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 18, fontWeight: '800' }}>
        {value}
      </AppText>
    </Pressable>
  );
  const body = (
    <>
      <TemplateHero
        d={d}
        name={tpl.name}
        sub={[kind(look), archived ? t('templates.archivedOne') : ''].filter(Boolean).join(' · ')}
        hidden={hidden}
      />
      {done ? null : (
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          {stat(t('templates.timesUsed'), String(tpl.useCount ?? 0))}
          {stat(
            t('templates.lastUsed'),
            tpl.lastUsedAt ? formatDate(tpl.lastUsedAt, lang, 'medium') : t('templates.never'),
          )}
        </View>
      )}
      <SectionLine title={t('templates.fillsIn')} />
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        <DraftLines d={d} setup />
      </Panel>
      {start.sheet}
    </>
  );

  if (done)
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('templates.use')} onPress={() => start.use(tpl)} />
            <Button kind="link" label={t('templates.backToList')} onPress={toList} />
          </View>
        }
      >
        <View style={{ alignItems: 'center', marginBottom: 18 }}>
          <StageArt size={80} glyph="check">
            <TemplateMark d={look} size={80} />
          </StageArt>
          <Title
            text={t(saved === 'edit' ? 'templates.changesSaved' : 'templates.saved')}
            center
            style={{ fontSize: 24, lineHeight: 32, letterSpacing: -0.8 }}
          />
          <AppText variant="small" center style={{ marginTop: 13 }}>
            {t('templates.savedHint')}
          </AppText>
        </View>
        {body}
      </Screen>
    );

  return (
    <Desk
      title={t('templates.details')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('templates.options')} onPress={() => setMenu('menu')} />
      }
      float
      footer={
        archived ? (
          <Button label={t('templates.restore')} onPress={() => setMenu('restore')} />
        ) : (
          <Button label={t('templates.use')} onPress={() => start.use(tpl)} />
        )
      }
      link={
        archived
          ? undefined
          : {
              label: t('templates.edit'),
              onPress: () => router.push({ pathname: '/templates/form', params: { id } }),
            }
      }
    >
      {body}

      {menu ? (
        <TemplateMenu
          tpl={tpl}
          visible
          ask={menu === 'restore' ? 'restore' : undefined}
          onClose={() => setMenu(null)}
          onUse={() => start.use(tpl)}
          onChanged={(wasArchived) => (wasArchived ? router.back() : reload())}
        />
      ) : null}
    </Desk>
  );
}
