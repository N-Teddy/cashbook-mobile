import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, SearchField } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccounts } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { usePlace } from '@/features/places';
import { PlaceTitle, useCountText } from '@/features/places/ui';
import { useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const KINDS = ['all', 'expense', 'income'] as const;
type Kind = (typeof KINDS)[number];
const ALL = 'all';
type Filters = { period: Period; kind: Kind; accountId: string };
const NONE: Filters = { period: 'all', kind: 'all', accountId: ALL };

/** Every entry at one place, newest first (design plHistory / plHistoryFilter). */
export default function PlaceHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { place } = usePlace(id);
  const { accounts } = useAccounts(true);
  const count = useCountText();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(NONE);
  const [pending, setPending] = useState<Filters | null>(null);
  const { items, total, loading, hasMore, more } = useTransactions({
    placeId: id,
    ...(query.trim() ? { search: query.trim() } : {}),
    ...(filters.kind === 'all' ? {} : { type: filters.kind }),
    ...(filters.accountId === ALL ? {} : { accountId: filters.accountId }),
    ...periodRange(filters.period),
  });
  const chosen = [
    filters.period === 'all' ? '' : t(`accounts.periods.${filters.period}`),
    filters.kind === 'all' ? '' : t(`places.${filters.kind}`),
    filters.accountId === ALL
      ? ''
      : (accounts?.find((a) => a.id === filters.accountId)?.name ?? ''),
  ].filter(Boolean);

  return (
    <Desk
      title={t('places.historyTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="sliders"
          label={t('places.filterHistory')}
          onPress={() => setPending(filters)}
        />
      }
    >
      {place ? <PlaceTitle place={place} /> : null}
      <SearchField value={query} onChangeText={setQuery} placeholder={t('places.searchTx')} />
      {chosen.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('places.clearFilter')}
          onPress={() => setFilters(NONE)}
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            marginTop: 12,
            paddingVertical: 7,
            paddingHorizontal: 13,
            borderRadius: 20,
            backgroundColor: colors.tints.mint.bg,
          }}
        >
          <AppText style={{ fontSize: 13, fontWeight: '700', color: colors.tints.mint.fg }}>
            {chosen.join(' · ')}
          </AppText>
          <Icon name="close" color={colors.tints.mint.fg} size={15} />
        </Pressable>
      ) : null}
      <SectionLine title={count(total)} />
      {items?.length ? (
        <EntryRows
          items={items}
          hidden={hidden}
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && !loading ? (
        <EmptyState icon="ledger" title={t('places.noTxHere')} text={t('places.noTxHereText')} />
      ) : null}
      {loading && <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />}
      {hasMore && !loading && (
        <View style={{ marginTop: 12 }}>
          <Button kind="secondary" label={t('accounts.loadMore')} onPress={more} />
        </View>
      )}

      <BottomSheet
        visible={!!pending}
        onClose={() => setPending(null)}
        title={t('places.filterHistory')}
      >
        {pending ? (
          <>
            <AppText variant="label" style={{ marginBottom: 10 }}>
              {t('accounts.periodTitle')}
            </AppText>
            <Chips
              items={PERIODS}
              value={pending.period}
              label={(k) => t(`accounts.periods.${k}`)}
              onChange={(period) => setPending({ ...pending, period })}
            />
            <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
              {t('places.type')}
            </AppText>
            <Chips
              items={KINDS}
              value={pending.kind}
              label={(k) => t(k === 'all' ? 'places.allTypes' : `places.${k}`)}
              onChange={(kind) => setPending({ ...pending, kind })}
            />
            <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
              {t('accounts.account')}
            </AppText>
            <Chips
              items={[ALL, ...(accounts ?? []).map((a) => a.id)]}
              value={pending.accountId}
              label={(k) =>
                k === ALL ? t('accounts.all') : (accounts?.find((a) => a.id === k)?.name ?? '')
              }
              onChange={(accountId) => setPending({ ...pending, accountId })}
            />
            <View style={{ marginTop: 24, gap: 4 }}>
              <Button
                label={t('places.applyFilters')}
                onPress={() => {
                  setFilters(pending);
                  setPending(null);
                }}
              />
              <Button kind="link" label={t('places.reset')} onPress={() => setPending(NONE)} />
            </View>
          </>
        ) : null}
      </BottomSheet>
    </Desk>
  );
}
