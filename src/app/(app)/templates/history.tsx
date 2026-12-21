import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Button, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { SectionLine, TransactionDays } from '@/features/home/ui';
import { draftOf, useTemplate } from '@/features/templates';
import { TemplateHero, useDescription } from '@/features/templates/ui';
import { useTransactions } from '@/features/transactions';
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
  const wanted = { templateId: id };
  const { items, total, loading, hasMore, more } = useTransactions(wanted);

  return (
    <Desk title={t('templates.history')} onBack={() => router.back()}>
      {tpl ? (
        <TemplateHero d={draftOf(tpl, {})} name={tpl.name} sub={describe(tpl)} hidden={hidden} />
      ) : null}
      <SectionLine title={t('templates.recordedCount', { n: total })} />
      {items?.length ? (
        <TransactionDays
          items={items}
          hidden={hidden}
          more={hasMore}
          query={wanted}
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && !loading ? (
        <EmptyState
          art="ledger"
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
