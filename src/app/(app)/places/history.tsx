import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Button, EmptyState, SearchField } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, TransactionDays } from '@/features/home/ui';
import { usePlace } from '@/features/places';
import { PlaceTitle, useCountText } from '@/features/places/ui';
import { type TxQuery, useTransactions } from '@/features/transactions';
import { useHistoryFilter } from '@/features/transactions/history';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Every entry at one place, newest first (design plHistory / plHistoryFilter). */
export default function PlaceHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { place } = usePlace(id);
  const count = useCountText();
  const [query, setQuery] = useState('');
  const filter = useHistoryFilter();
  const wanted: TxQuery = {
    placeId: id,
    ...(query.trim() ? { search: query.trim() } : {}),
    ...filter.query,
  };
  const { items, total, loading, hasMore, more } = useTransactions(wanted);

  return (
    <Desk
      title={t('places.historyTitle')}
      onBack={() => router.back()}
      right={<RoundButton icon="sliders" label={t('places.filterHistory')} onPress={filter.open} />}
    >
      {place ? <PlaceTitle place={place} /> : null}
      <SearchField value={query} onChangeText={setQuery} placeholder={t('places.searchTx')} />
      {filter.chip}
      <SectionLine title={count(total)} />
      {items?.length ? (
        <TransactionDays
          items={items}
          hidden={hidden}
          more={hasMore}
          query={wanted}
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && !loading ? (
        <EmptyState art="lens" title={t('places.noTxHere')} text={t('places.noTxHereText')} />
      ) : null}
      {loading && <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />}
      {hasMore && !loading && (
        <View style={{ marginTop: 12 }}>
          <Button kind="secondary" label={t('accounts.loadMore')} onPress={more} />
        </View>
      )}
      {filter.sheet}
    </Desk>
  );
}
