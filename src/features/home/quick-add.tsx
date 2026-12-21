import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Template } from '@/api';
import type { IconName } from '@/components/icon';
import { BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { Segment } from '@/features/labels/ui';
import { arrange, frequent, NO_FILTERS } from '@/features/templates';
import { TemplateRow } from '@/features/templates/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { type Tint, useHomePrefs } from './index';
import { Panel, SectionLine, Shortcut } from './ui';

const record = (kind: 'income' | 'expense') => () =>
  router.push({ pathname: '/transactions/record', params: { kind } });
// Lending and borrowing start from the person they are with.
const people = () => router.navigate('/people');

const ENTRIES: { key: TKey; icon: IconName; tint: Tint; open: () => void }[] = [
  { key: 'quickAdd.income', icon: 'incoming', tint: 'mint', open: record('income') },
  { key: 'quickAdd.expense', icon: 'outgoing', tint: 'rose', open: record('expense') },
  {
    key: 'quickAdd.transfer',
    icon: 'swap',
    tint: 'sky',
    open: () => router.push('/accounts/transfer'),
  },
  {
    key: 'quickAdd.deposit',
    icon: 'coin',
    tint: 'gold',
    open: () => router.push({ pathname: '/funds/move', params: { kind: 'deposit' } }),
  },
  { key: 'quickAdd.lend', icon: 'user', tint: 'lilac', open: people },
  { key: 'quickAdd.borrow', icon: 'people', tint: 'stone', open: people },
];

/**
 * The + in the tab bar (design "quickAdd" / tpChooser / tpTab): kinds of entry, the most used
 * templates, and a Templates tab to record from any template.
 */
export function QuickAdd({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const [tab, setTab] = useState<'new' | 'templates'>('new');
  const [templates, setTemplates] = useState<Template[]>();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!visible) return;
    setTab('new');
    setQuery('');
    api.get('/templates').then((r) => setTemplates(r.data), report);
  }, [visible]);

  const go = (fn: () => void) => {
    onClose();
    fn();
  };
  const use = (tpl: Template) =>
    go(() => router.push({ pathname: '/templates/use', params: { id: tpl.id, from: 'quick' } }));
  const rows = (list: Template[]) => (
    <Panel style={{ paddingHorizontal: 15, paddingVertical: 2 }}>
      {list.map((x, i) => (
        <TemplateRow key={x.id} tpl={x} hidden={hidden} first={i === 0} onPress={() => use(x)} />
      ))}
    </Panel>
  );
  const recent = frequent(templates ?? []);
  const found = arrange(templates ?? [], NO_FILTERS, query);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('quickAdd.title')}>
      <Segment
        items={['new', 'templates'] as const}
        value={tab}
        label={(k) => t(k === 'new' ? 'templates.chooserNew' : 'templates.chooserTemplates')}
        onChange={setTab}
      />
      {tab === 'new' ? (
        <>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              rowGap: 13,
              marginTop: 18,
              marginBottom: 10,
            }}
          >
            {ENTRIES.map((e) => (
              <Shortcut
                key={e.key}
                icon={e.icon}
                tint={e.tint}
                label={t(e.key)}
                onPress={() => go(e.open)}
              />
            ))}
          </View>
          {recent.length ? (
            <>
              <SectionLine
                title={t('templates.frequent')}
                link={t('templates.viewAll')}
                onLink={() => setTab('templates')}
              />
              {rows(recent)}
            </>
          ) : null}
        </>
      ) : (
        <>
          <SearchField value={query} onChangeText={setQuery} placeholder={t('templates.search')} />
          <View style={{ marginTop: 12 }}>
            {found.length ? (
              rows(found)
            ) : templates ? (
              <EmptyState
                icon="list"
                title={t('templates.noneHere')}
                text={t('templates.noneHereText')}
              />
            ) : null}
          </View>
          <Button
            kind="link"
            label={t('templates.manage')}
            onPress={() => go(() => router.push('/templates'))}
          />
        </>
      )}
    </BottomSheet>
  );
}
