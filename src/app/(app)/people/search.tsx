import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, EmptyState, SearchField } from '@/components/ui';
import { Chips } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { FILTERS, type Filter, matchesPerson, usePeople } from '@/features/people';
import { FILTER_KEY, PersonRow } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';

/** Find someone by name or relationship (design pSearch). */
export default function SearchPeople() {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { people } = usePeople();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const shown = people?.filter((p) => matchesPerson(p, query, filter));
  const owing = people?.some((p) => p.netBalance);

  return (
    <Desk title={t('people.find')} onBack={() => router.back()}>
      <View style={{ height: 9 }} />
      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder={t('people.searchPlaceholder')}
        autoFocus
      />
      {owing ? (
        <View style={{ marginTop: 14 }}>
          <Chips
            spread
            items={FILTERS}
            value={filter}
            label={(k) => t(FILTER_KEY[k])}
            onChange={setFilter}
          />
        </View>
      ) : null}
      <View style={{ marginTop: 14 }}>
        {shown?.length ? (
          <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
            {shown.map((p, i) => (
              <PersonRow
                key={p.id}
                first={i === 0}
                person={p}
                currency={profile?.currency ?? ''}
                hidden={hidden}
                onPress={() => router.push({ pathname: '/people/[id]', params: { id: p.id } })}
              />
            ))}
          </Panel>
        ) : shown ? (
          <EmptyState
            art="lens"
            title={t('people.noMatches')}
            action={
              <Button
                kind="link"
                label={t('people.clearFilters')}
                onPress={() => {
                  setQuery('');
                  setFilter('all');
                }}
              />
            }
          />
        ) : null}
      </View>
    </Desk>
  );
}
