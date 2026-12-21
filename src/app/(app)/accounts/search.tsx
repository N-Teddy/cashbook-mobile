import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EmptyState, SearchField } from '@/components/ui';
import { matches, useAccounts } from '@/features/accounts';
import { AccountCard } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useI18n } from '@/i18n';

/** Search accounts (design aSearch / aNone). */
export default function SearchAccounts() {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { accounts } = useAccounts();
  const [query, setQuery] = useState('');
  const found = accounts?.filter((a) => matches(a, query));
  return (
    <Desk title={t('accounts.searchTitle')} onBack={() => router.back()}>
      <View style={{ marginTop: 6, marginBottom: 16 }}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('accounts.searchPlaceholder')}
          autoFocus
        />
      </View>
      {found?.map((a) => (
        <AccountCard
          key={a.id}
          account={a}
          hidden={hidden}
          onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: a.id } })}
        />
      ))}
      {found && !found.length && (
        <EmptyState art="lens" title={t('accounts.noMatch')} text={t('accounts.noMatchText')} />
      )}
    </Desk>
  );
}
