import { router } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { AppText, EmptyState } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { usePeople } from '@/features/people';
import { PersonRow } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Archived people (design pArchived). */
export default function ArchivedPeople() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { people } = usePeople(true);
  const archived = people?.filter((p) => p.archivedAt);

  return (
    <Desk title={t('people.archived')} onBack={() => router.back()}>
      <AppText style={{ marginBottom: 14 }}>{t('people.archivedText')}</AppText>
      {!archived && <ActivityIndicator color={colors.green} style={{ marginTop: 30 }} />}
      {archived?.length ? (
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          {archived.map((p, i) => (
            <PersonRow
              key={p.id}
              first={i === 0}
              person={p}
              currency={profile?.currency ?? ''}
              hidden={hidden}
              onPress={() => router.push({ pathname: '/people/[id]', params: { id: p.id } })}
            />
          ))}
        </Panel>
      ) : archived ? (
        <EmptyState art="crate" title={t('people.noArchived')} />
      ) : null}
    </Desk>
  );
}
