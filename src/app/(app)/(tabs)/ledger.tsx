import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icon';
import { AppText, Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { SectionLine } from '@/features/home/ui';
import {
  filterNames,
  filterQuery,
  NO_FILTER,
  setLedgerFilter,
  useLedgerFilter,
  useTransactions,
} from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Every entry of the profile, newest first (design txHistory). */
export default function Ledger() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { hidden } = useHomePrefs();
  const filter = useLedgerFilter();
  const names = filterNames(filter, t('labels.filter.uncategorized'), t('labels.filter.noTags'));
  const { items, total, hasMore, loading, failed, more, reload } = useTransactions(
    filterQuery(filter),
  );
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
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginTop: 9,
            marginBottom: 3,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('labels.filter.title')}
            onPress={() => router.push('/transactions/filter')}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              flexShrink: 1,
              minHeight: 36,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: pressed ? colors.pressedBorder : colors.line,
              backgroundColor: pressed ? colors.pressedBg : colors.paper,
            })}
          >
            <Icon name="sliders" color={colors.link} size={16} />
            <AppText variant="link" style={{ fontSize: 13, flexShrink: 1, color: colors.link }}>
              {names.join(' · ') || t('labels.filter.pill')}
            </AppText>
          </Pressable>
          {names.length ? (
            <Button
              kind="link"
              label={t('labels.filter.clear')}
              onPress={() => setLedgerFilter(NO_FILTER)}
            />
          ) : null}
        </View>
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
        ) : items && names.length ? (
          <EmptyState
            icon="search"
            title={t('labels.filter.noMatchTitle')}
            text={t('labels.filter.noMatchText')}
          />
        ) : items ? (
          <EmptyState icon="ledger" title={t('tx.emptyTitle')} text={t('tx.emptyText')} />
        ) : null}
      </ScrollView>
    </View>
  );
}
