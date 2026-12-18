import { router } from 'expo-router';
import { AppText, EmptyState } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { AccountCard } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useI18n } from '@/i18n';

/** Archived accounts (design aArchived); open one to restore it. */
export default function Archived() {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { accounts } = useAccounts(true);
  const archived = accounts?.filter((a) => a.archivedAt);
  return (
    <Desk title={t('accounts.archived')} onBack={() => router.back()}>
      <AppText style={{ marginBottom: 14 }}>{t('accounts.archivedLead')}</AppText>
      {archived?.map((a) => (
        <AccountCard
          key={a.id}
          account={a}
          hidden={hidden}
          onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: a.id } })}
        />
      ))}
      {archived && !archived.length && (
        <EmptyState icon="archive" title={t('accounts.archivedEmpty')} />
      )}
    </Desk>
  );
}
