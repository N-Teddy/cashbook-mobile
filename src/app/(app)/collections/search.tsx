import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EmptyState, ListRow, SearchField } from '@/components/ui';
import { matchesCollection, useCollections } from '@/features/collections';
import { CollectionThumb, useCollectionLine } from '@/features/collections/ui';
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
          <View style={{ marginTop: -14 }}>
            {found.map((c) => (
              <ListRow
                key={c.id}
                leading={<CollectionThumb c={c} size={42} />}
                title={c.name}
                subtitle={line(c, true)}
                onPress={() =>
                  router.replace({ pathname: '/collections/[id]', params: { id: c.id } })
                }
              />
            ))}
          </View>
        </>
      ) : found ? (
        <EmptyState
          icon="search"
          title={t('collections.noMatch')}
          text={t('collections.noMatchText')}
        />
      ) : null}
    </Desk>
  );
}
