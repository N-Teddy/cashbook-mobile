import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EmptyState, SearchField } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { matchesFund, useSharedFunds } from '@/features/shared';
import { SharedCard } from '@/features/shared/ui';
import { useI18n } from '@/i18n';

/** Find a shared fund (design sfSearch), or with ?archived=1 the archived ones (sfArchived). */
export default function SearchSharedFunds() {
  const { archived } = useLocalSearchParams<{ archived?: '1' }>();
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { funds } = useSharedFunds(!!archived);
  const [query, setQuery] = useState('');
  const shown = funds?.filter((f) => !!f.archivedAt === !!archived && matchesFund(f, query)) ?? [];
  return (
    <Desk
      title={t(archived ? 'shared.archived' : 'shared.searchTitle')}
      onBack={() => router.back()}
    >
      {archived ? null : (
        <View style={{ marginTop: 6, marginBottom: 12 }}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder={t('shared.searchPlaceholder')}
            autoFocus
          />
        </View>
      )}
      {shown.map((f) => (
        <SharedCard
          key={f.id}
          fund={f}
          currency={profile?.currency ?? ''}
          hidden={hidden}
          onPress={() => router.push({ pathname: '/shared/[id]', params: { id: f.id } })}
        />
      ))}
      {funds && !shown.length ? (
        archived ? (
          <EmptyState
            icon="archive"
            title={t('shared.noArchivedTitle')}
            text={t('shared.noArchivedText')}
          />
        ) : (
          <EmptyState
            icon="search"
            title={t('shared.noMatchTitle')}
            text={t('shared.noMatchText')}
          />
        )
      ) : null}
    </Desk>
  );
}
