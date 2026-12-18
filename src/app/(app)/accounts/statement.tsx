import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { api, type PageMeta, type Transaction } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow } from '@/components/ui';
import { useAccount } from '@/features/accounts';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, TransactionDays } from '@/features/home/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

const TYPES = ['all', 'income', 'expense', 'transfer', 'adjustment'] as const;
type Filter = (typeof TYPES)[number];

/** Statement (design aHistory / aFilters): every entry of one account, newest first. */
export default function Statement() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const [filter, setFilter] = useState<Filter>('all');
  const [picking, setPicking] = useState(false);
  const { account } = useAccount(id);
  const [page, setPage] = useState<PageMeta>();
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (n: number) => {
      setLoading(true);
      try {
        const r = await api.get('/accounts/{id}/statement', {
          params: { id },
          query: { page: n, limit: 30, ...(filter === 'all' ? {} : { type: filter }) },
        });
        const meta = r.meta as PageMeta | undefined;
        setPage(meta ?? { totalItems: r.data.length, totalPages: 1, currentPage: n });
        setItems((prev) => (n === 1 ? r.data : [...prev, ...r.data]));
      } catch (e) {
        report(e);
      } finally {
        setLoading(false);
      }
    },
    [id, filter],
  );

  useFocusEffect(
    useCallback(() => {
      load(1);
    }, [load]),
  );

  return (
    <Desk
      title={t('accounts.statementTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="filter"
          label={t('accounts.filtersTitle')}
          onPress={() => setPicking(true)}
        />
      }
    >
      {account && (
        <View style={{ marginTop: 6, marginBottom: 16 }}>
          <AppText variant="small">{account.name}</AppText>
          <AppText variant="heading" style={{ fontVariant: ['tabular-nums'] }}>
            {formatMoney(Number(account.currentBalance ?? 0), account.currency, lang, {
              hidden,
            })}
          </AppText>
          {filter !== 'all' && (
            <AppText variant="label" tone="link" style={{ marginTop: 6 }}>
              {t(`accounts.types.${filter}`)}
            </AppText>
          )}
        </View>
      )}
      {items.length ? (
        <TransactionDays
          items={items}
          hidden={hidden}
          onPress={(tx) => router.push({ pathname: '/accounts/entry', params: { id: tx.id } })}
        />
      ) : page && !loading ? (
        <EmptyState icon="list" title={t('accounts.noStatement')} />
      ) : null}
      {loading && <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />}
      {page && !loading && page.currentPage < page.totalPages && (
        <Button
          kind="secondary"
          label={t('accounts.loadMore')}
          onPress={() => load(page.currentPage + 1)}
        />
      )}

      <BottomSheet
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('accounts.filtersTitle')}
      >
        {TYPES.map((k) => (
          <ListRow
            key={k}
            title={t(`accounts.types.${k}`)}
            trailing={
              k === filter ? <Icon name="check" color={colors.credit} size={20} /> : <View />
            }
            onPress={() => {
              setFilter(k);
              setPicking(false);
            }}
          />
        ))}
      </BottomSheet>
    </Desk>
  );
}
