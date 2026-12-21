import { router, useLocalSearchParams } from 'expo-router';
import { AppText } from '@/components/ui';
import { type GroupId, TOPIC_IDS, TOPICS } from '@/features/help';
import { TopicList } from '@/features/help/ui';
import { Desk } from '@/features/home/desk';
import { useI18n } from '@/i18n';

/** The topics of one group (design "hpGroup"). */
export default function HelpGroup() {
  const { id } = useLocalSearchParams<{ id: GroupId }>();
  const { t } = useI18n();
  return (
    <Desk title={t(`help.groups.${id}`)} onBack={() => router.back()}>
      <AppText style={{ marginBottom: 16 }}>{t(`help.groups.${id}Text`)}</AppText>
      <TopicList ids={TOPIC_IDS.filter((topic) => TOPICS[topic].group === id)} />
    </Desk>
  );
}
