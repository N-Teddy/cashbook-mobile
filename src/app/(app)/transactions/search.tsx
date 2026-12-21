import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { SearchField } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { useTransactions } from '@/features/transactions';
import { EntryList } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';

/** Find an entry of any month by its name, account or category (design lgSearch, lgNone). */
export default function SearchEntries() {
  const { t } = useI18n();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  // One request once the typing pauses, not one per letter.
  useEffect(() => {
    const wait = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(wait);
  }, [text]);
  const query = search ? { search } : {};
  return (
    <Desk title={t('tx.search')} onBack={() => router.back()}>
      <SearchField autoFocus value={text} onChangeText={setText} placeholder={t('tx.searchHint')} />
      <EntryList
        list={useTransactions(query)}
        query={query}
        none={{ title: t('labels.filter.noMatchTitle'), text: t('tx.noMatchText') }}
      />
    </Desk>
  );
}
