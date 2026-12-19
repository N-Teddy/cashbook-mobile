import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EmptyState, SearchField } from '@/components/ui';
import { matchesFund, useFunds } from '@/features/funds';
import { FundCard } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';

/** Find a fund (design fSearch / fNone). */
export default function SearchFunds() {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { funds } = useFunds();
  const [query, setQuery] = useState('');
  const found = funds?.filter((f) => matchesFund(f, query));
  return (
    <Desk title={t('funds.findTitle')} onBack={() => router.back()}>
      <View style={{ marginBottom: 14 }}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('funds.searchPlaceholder')}
          autoFocus
        />
      </View>
      {found?.map((f) => (
        <FundCard
          key={f.id}
          fund={f}
          currency={profile?.currency ?? ''}
          hidden={hidden}
          onPress={() => router.push({ pathname: '/funds/[id]', params: { id: f.id } })}
        />
      ))}
      {found && !found.length && (
        <EmptyState icon="search" title={t('funds.noMatchTitle')} text={t('funds.noMatchText')} />
      )}
    </Desk>
  );
}
