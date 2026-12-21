import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EmptyState, SearchField } from '@/components/ui';
import { findTopics, POPULAR } from '@/features/help';
import { SupportRow, TopicList } from '@/features/help/ui';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { useI18n } from '@/i18n';

/** Search help (design hpSearch / hpTypo / hpNone). */
export default function HelpSearch() {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState('');
  const { ids, exact } = findTopics(query, lang);
  return (
    <Desk title={t('help.search')} onBack={() => router.back()}>
      <SearchField
        autoFocus
        value={query}
        onChangeText={setQuery}
        placeholder={t('help.searchHint')}
      />
      <View style={{ height: 14 }} />
      {!ids ? (
        <>
          <SectionLine title={t('help.often')} />
          <TopicList ids={POPULAR} />
        </>
      ) : ids.length ? (
        <>
          {exact ? null : <SectionLine title={t('help.closest')} />}
          <TopicList ids={ids} />
        </>
      ) : (
        <>
          <EmptyState art="lens" title={t('help.none')} text={t('help.noneText')} />
          <SupportRow />
        </>
      )}
    </Desk>
  );
}
