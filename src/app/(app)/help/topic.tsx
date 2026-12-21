import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/ui';
import { TOPICS, type TopicId } from '@/features/help';
import { Intro, Points, Show, TopicList } from '@/features/help/ui';
import { openModule } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { openSwitch } from '@/features/home/menu';
import { SectionLine } from '@/features/home/ui';
import { type TKey, useI18n } from '@/i18n';

/** The screen each topic leads to; its button is `help.topics.<id>.open`. */
const OPEN: Partial<Record<TopicId, () => void>> = {
  accounts: () => openModule('accounts'),
  record: () => router.push({ pathname: '/transactions/record', params: { kind: 'expense' } }),
  transfer: () => router.push('/accounts/transfer'),
  reconcile: () => openModule('accounts'),
  funds: () => openModule('funds'),
  unallocated: () => openModule('funds'),
  split: () => openModule('funds'),
  lending: () => router.navigate('/people'),
  writeoff: () => router.navigate('/people'),
  shared: () => openModule('shared'),
  labels: () => openModule('categories'),
  collections: () => openModule('collections'),
  focus: () => router.push('/collections/focus'),
  templates: () => openModule('templates'),
  profiles: () => {
    router.dismissTo('/');
    openSwitch();
  },
};

/**
 * One topic (design hpTopic / hpCompare). With ?over=1 it was opened from a "?" on another screen: it
 * has no button to leave by, so a form in progress is kept.
 */
export default function HelpTopic() {
  const { id, over } = useLocalSearchParams<{ id: TopicId; over?: string }>();
  const { t } = useI18n();
  const { art, show, related } = TOPICS[id];
  const open = over ? undefined : OPEN[id];
  return (
    <Desk
      title=""
      onBack={() => router.back()}
      float
      footer={
        open ? <Button label={t(`help.topics.${id}.open` as TKey)} onPress={open} /> : undefined
      }
    >
      <Intro art={art} title={t(`help.topics.${id}.title`)} text={t(`help.topics.${id}.lead`)} />
      {show ? <Show what={show} /> : null}
      <Points id={id} />
      <SectionLine title={t('help.related')} />
      <TopicList ids={related} over={!!over} />
    </Desk>
  );
}
