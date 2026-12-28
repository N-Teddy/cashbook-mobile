import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Template } from '@/api';
import type { IconName } from '@/components/icon';
import { BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { useTags } from '@/features/labels';
import { Segment } from '@/features/labels/ui';
import { arrange, frequent, NO_FILTERS } from '@/features/templates';
import { useTemplateSheet } from '@/features/templates/run';
import { TemplateRows } from '@/features/templates/ui';
import { report, showToast } from '@/feedback';
import { currentLang, useI18n } from '@/i18n';
import { type TKey, translate } from '@/i18n/translate';
import { type Tint, useHomePrefs } from './index';
import { SectionLine, Shortcut } from './ui';

const record = (kind: 'income' | 'expense') => () =>
  router.push({ pathname: '/transactions/record', params: { kind } });
// Lending and borrowing start from the person they are with.
const people = () => {
  router.navigate('/people');
  // Say why the People tab opened, most of all when it is still empty.
  showToast(translate(currentLang(), 'quickAdd.pickPerson'));
};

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
  const tags = useTags();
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
  const start = useTemplateSheet('quick');
  const rows = (list: Template[]) => (
    <TemplateRows items={list} hidden={hidden} onPress={(x) => go(() => start.use(x))} />
  );
  const recent = frequent(templates ?? []);
  const found = arrange(templates ?? [], NO_FILTERS, query, tags.items);

  return (
    <>
      {start.sheet}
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
            <View style={{ height: 14 }} />
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder={t('templates.searchHint')}
            />
            <View style={{ marginTop: 12 }}>
              {found.length ? (
                rows(found)
              ) : templates ? (
                <EmptyState
                  art="slips"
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
    </>
  );
}
