import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { SectionLine } from '@/features/home/ui';
import { useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Every entry of the profile, newest first (design txHistory). */
export default function Ledger() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { hidden } = useHomePrefs();
  const { items, total, hasMore, loading, failed, more, reload } = useTransactions();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <AppText
        variant="title"
        accessibilityRole="header"
        style={{
          fontSize: 29,
          letterSpacing: -1.3,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 6,
        }}
      >
        {t('tx.history')}
      </AppText>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 130 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!items && !failed && <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />}
        {!items && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
          />
        )}
        {items?.length ? (
          <>
            <SectionLine title={t(total === 1 ? 'tx.oneEntry' : 'tx.entries', { n: total })} />
            <EntryRows
              items={items}
              hidden={hidden}
              onPress={(tx) =>
                router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })
              }
            />
            {hasMore ? (
              <View style={{ marginTop: 12 }}>
                <Button
                  kind="secondary"
                  label={t('accounts.loadMore')}
                  loading={loading}
                  onPress={more}
                />
              </View>
            ) : null}
          </>
        ) : items ? (
          <EmptyState icon="ledger" title={t('tx.emptyTitle')} text={t('tx.emptyText')} />
        ) : null}
      </ScrollView>
    </View>
  );
}
