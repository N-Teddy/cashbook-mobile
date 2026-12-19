import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { useTemplate } from '@/features/templates';
import { kinded, TemplateTitle, useDescription } from '@/features/templates/ui';
import { useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Entries recorded from a template, newest first (design tpHistory). */
export default function TemplateHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { template: tpl } = useTemplate(id);
  const describe = useDescription();
  const { items, total, loading, hasMore, more } = useTransactions({ templateId: id });

  return (
    <Desk title={t('templates.history')} onBack={() => router.back()}>
      {tpl ? <TemplateTitle d={kinded(tpl)} name={tpl.name} sub={describe(tpl)} /> : null}
      <SectionLine title={t('templates.recordedCount', { n: total })} />
      {items?.length ? (
        <EntryRows
          items={items}
          hidden={hidden}
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && !loading ? (
        <EmptyState
          icon="ledger"
          title={t('templates.noUsesTitle')}
          text={t('templates.noUsesText')}
        />
      ) : null}
      {loading && <ActivityIndicator color={colors.green} style={{ marginVertical: 20 }} />}
      {hasMore && !loading && (
        <View style={{ marginTop: 12 }}>
          <Button kind="secondary" label={t('accounts.loadMore')} onPress={more} />
        </View>
      )}
    </Desk>
  );
}
