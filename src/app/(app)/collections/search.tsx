import { router } from 'expo-router';
import { useState } from 'react';
import { EmptyState, SearchField } from '@/components/ui';
import { matchesCollection, useCollections } from '@/features/collections';
import { CollectionRows, useCollectionLine } from '@/features/collections/ui';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { useI18n } from '@/i18n';

/** Find a collection, archived ones included (design coSearch). */
export default function SearchCollections() {
  const { t } = useI18n();
  const { collections } = useCollections(true);
  const line = useCollectionLine();
  const [query, setQuery] = useState('');
  const found = collections
    ?.filter((c) => matchesCollection(c, query))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Desk title={t('collections.findTitle')} onBack={() => router.back()}>
      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder={t('collections.search')}
        autoFocus
      />
      {found?.length ? (
        <>
          <SectionLine title={t('collections.results')} />
          <CollectionRows
            items={found}
            sub={(c) => line(c, true)}
            onPress={(c) => router.replace({ pathname: '/collections/[id]', params: { id: c.id } })}
          />
        </>
      ) : found ? (
        <EmptyState
          art="lens"
          title={t('collections.noMatch')}
          text={t('collections.noMatchText')}
        />
      ) : null}
    </Desk>
  );
}
