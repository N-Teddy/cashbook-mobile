import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SpotArt } from '@/art';
import { AppText, Button } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, RoundButton, SectionLine } from '@/features/home/ui';
import { useTags } from '@/features/labels';
import { Line } from '@/features/people/ui';
import { draftOf, isIncoming, useTemplate } from '@/features/templates';
import {
  DraftLines,
  kinded,
  TemplateMark,
  TemplateMenu,
  useAmountText,
  useKindLabel,
} from '@/features/templates/ui';
import { Receipt } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';

/** Template details (design tpDetail / tpSaved / tpRestore); ?saved=new|edit after saving. */
export default function TemplateDetail() {
  const { id, saved } = useLocalSearchParams<{ id: string; saved?: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { template: tpl, reload } = useTemplate(id);
  const tags = useTags();
  const amount = useAmountText();
  const kind = useKindLabel();
  const [menu, setMenu] = useState<'menu' | 'restore' | null>(null);

  if (!tpl)
    return (
      <Desk title={t('templates.details')} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  const d = draftOf(tpl, { tags: tags.items });
  const archived = !!tpl.archivedAt;
  const done = !!saved;
  const use = () => router.push({ pathname: '/templates/use', params: { id } });
  const toList = () => router.dismissTo('/templates');

  return (
    <Desk
      title={done ? '' : t('templates.details')}
      onBack={done ? toList : () => router.back()}
      right={
        done || archived ? undefined : (
          <RoundButton icon="more" label={t('templates.options')} onPress={() => setMenu('menu')} />
        )
      }
      footer={
        <View style={{ gap: 6 }}>
          {archived ? (
            <Button label={t('templates.restore')} onPress={() => setMenu('restore')} />
          ) : (
            <Button icon="play" label={t('templates.use')} onPress={use} />
          )}
          {done ? (
            <Button kind="link" label={t('templates.backToList')} onPress={toList} />
          ) : archived ? null : (
            <Button
              kind="link"
              label={t('templates.edit')}
              onPress={() => router.push({ pathname: '/templates/form', params: { id } })}
            />
          )}
        </View>
      }
    >
      <Receipt
        art={done ? <SpotArt name="check" size="done" /> : undefined}
        icon="list"
        tint="mint"
        mark={done ? undefined : <TemplateMark d={kinded(tpl)} size={60} />}
        title={done ? t(saved === 'edit' ? 'templates.changesSaved' : 'templates.saved') : tpl.name}
        amount={amount(tpl, hidden)}
        positive={isIncoming(d)}
        sub={[done ? tpl.name : '', kind(kinded(tpl)), archived ? t('templates.archivedOne') : '']
          .filter(Boolean)
          .join(' · ')}
      />
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        <DraftLines d={d} setup />
      </Panel>
      {done ? (
        <AppText variant="small" center style={{ marginTop: 14 }}>
          {t('templates.savedHint')}
        </AppText>
      ) : (
        <>
          <SectionLine
            title={t('templates.history')}
            link={t('funds.seeAll')}
            onLink={() => router.push({ pathname: '/templates/history', params: { id } })}
          />
          <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
            <Line first label={t('templates.timesUsed')} value={String(tpl.useCount ?? 0)} />
            <Line
              label={t('templates.lastUsed')}
              value={
                tpl.lastUsedAt ? formatDate(tpl.lastUsedAt, lang, 'medium') : t('templates.never')
              }
            />
          </Panel>
        </>
      )}

      {menu ? (
        <TemplateMenu
          tpl={tpl}
          visible
          ask={menu === 'restore' ? 'restore' : undefined}
          onClose={() => setMenu(null)}
          onUse={use}
          onChanged={(wasArchived) => (wasArchived ? router.back() : reload())}
        />
      ) : null}
    </Desk>
  );
}
