import { router } from 'expo-router';
import { AppText, EmptyState } from '@/components/ui';
import { useFunds } from '@/features/funds';
import { FundCard } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';

/** Archived funds (design fArchived); open one to read its history or restore it. */
export default function ArchivedFunds() {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { funds } = useFunds(true);
  const archived = funds?.filter((f) => f.archivedAt);
  return (
    <Desk title={t('funds.archived')} onBack={() => router.back()}>
      <AppText style={{ marginBottom: 14 }}>{t('funds.archivedLead')}</AppText>
      {archived?.map((f) => (
        <FundCard
          key={f.id}
          fund={f}
          currency={profile?.currency ?? ''}
          hidden={hidden}
          onPress={() => router.push({ pathname: '/funds/[id]', params: { id: f.id } })}
        />
      ))}
      {archived && !archived.length && (
        <EmptyState
          icon="archive"
          title={t('funds.archivedEmptyTitle')}
          text={t('funds.archivedEmptyText')}
        />
      )}
    </Desk>
  );
}
