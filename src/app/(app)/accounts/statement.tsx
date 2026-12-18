import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { api, type PageMeta, type Transaction } from '@/api';
import { AppText, BottomSheet, Button, EmptyState } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccount } from '@/features/accounts';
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
  const [period, setPeriod] = useState<Period>('all');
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
          query: {
            page: n,
            limit: 30,
            ...(filter === 'all' ? {} : { type: filter }),
            ...periodRange(period),
          },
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
    [id, filter, period],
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
          {(filter !== 'all' || period !== 'all') && (
            <AppText variant="label" tone="link" style={{ marginTop: 6 }}>
              {[
                filter !== 'all' && t(`accounts.types.${filter}`),
                period !== 'all' && t(`accounts.periods.${period}`),
              ]
                .filter(Boolean)
                .join(' · ')}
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
        <AppText variant="label" style={{ marginBottom: 10 }}>
          {t('accounts.typeTitle')}
        </AppText>
        <Chips
          items={TYPES}
          value={filter}
          label={(k) => t(`accounts.types.${k}`)}
          onChange={setFilter}
        />
        <AppText variant="label" style={{ marginTop: 22, marginBottom: 10 }}>
          {t('accounts.periodTitle')}
        </AppText>
        <Chips
          items={PERIODS}
          value={period}
          label={(k) => t(`accounts.periods.${k}`)}
          onChange={setPeriod}
        />
        <View style={{ marginTop: 24 }}>
          <Button label={t('common.done')} onPress={() => setPicking(false)} />
        </View>
      </BottomSheet>
    </Desk>
  );
}

/** One-choice pill group (design oSegment chips). */
function Chips<K extends string>({
  items,
  value,
  label,
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  onChange: (k: K) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map((k) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(k)}
            style={{
              paddingHorizontal: 14,
              height: 38,
              borderRadius: 19,
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: on ? colors.green : colors.line,
              backgroundColor: on ? colors.green : colors.paper,
            }}
          >
            <AppText
              variant="label"
              style={{ fontSize: 13, color: on ? colors.onGreen : colors.ink }}
            >
              {label(k)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
