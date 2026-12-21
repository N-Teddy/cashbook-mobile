import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ApiError, api } from '@/api';
import { AppText, Button, Notice, TextField, Toggle } from '@/components/ui';
import { HelpRow, Intro, Rows } from '@/features/help/ui';
import { Desk } from '@/features/home/desk';
import { Toggle2 } from '@/features/people/ui';
import { useI18n } from '@/i18n';
import { getSession } from '@/session';

const KINDS = ['idea', 'improvement'] as const;
type Kind = (typeof KINDS)[number];
type Note = { kind: Kind; text: string; reply: boolean };

const BLANK: Note = { kind: 'idea', text: '', reply: true };
/** Kept until it is sent, so leaving the page does not lose what was written. */
let draft = BLANK;

/** Suggestions & improvements (design feedback / fbEmpty / fbOffline / fbSent). */
export default function Feedback() {
  const { t } = useI18n();
  const [note, setNote] = useState(draft);
  const [problem, setProblem] = useState<'empty' | 'offline' | 'failed'>();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const email = getSession().email ?? '';
  const change = (patch: Partial<Note>) => {
    draft = { ...note, ...patch };
    setNote(draft);
    setProblem(undefined);
  };
  const send = async () => {
    const message = note.text.trim();
    if (!message) return setProblem('empty');
    setBusy(true);
    setProblem(undefined);
    try {
      await api.post('/feedback', { body: { kind: note.kind, message, canReply: note.reply } });
      draft = BLANK;
      setSent(true);
    } catch (e) {
      setProblem(e instanceof ApiError && e.status === 0 ? 'offline' : 'failed');
    } finally {
      setBusy(false);
    }
  };

  if (sent)
    return (
      <Desk
        title=""
        heading={<View style={{ height: 126 }} />}
        onBack={() => router.back()}
        float
        footer={<Button label={t('help.feedback.home')} onPress={() => router.dismissTo('/')} />}
        link={{
          label: t('help.feedback.again'),
          onPress: () => {
            setNote(BLANK);
            setSent(false);
          },
        }}
      >
        <Intro
          art="mailbox"
          title={t('help.feedback.thanks')}
          text={[
            t(note.kind === 'idea' ? 'help.feedback.gotIdea' : 'help.feedback.gotImprovement'),
            note.reply && email ? t('help.feedback.maybe', { email }) : '',
          ]
            .filter(Boolean)
            .join(' ')}
        />
      </Desk>
    );

  const toggle = () => change({ reply: !note.reply });
  return (
    <Desk
      title=""
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t(problem && problem !== 'empty' ? 'common.retry' : 'help.feedback.send')}
          loading={busy}
          onPress={send}
        />
      }
    >
      <Intro art="idea" title={t('help.feedback.title')} text={t('help.feedback.text')} />
      <Toggle2
        items={KINDS}
        value={note.kind}
        label={(k) => t(`help.feedback.${k}`)}
        onChange={(kind) => change({ kind })}
      />
      <TextField
        tall
        label={t(`help.feedback.${note.kind}Ask`)}
        placeholder={t(`help.feedback.${note.kind}Hint`)}
        value={note.text}
        onChangeText={(text) => change({ text })}
        maxLength={1000}
        editable={!busy}
        invalid={problem === 'empty'}
      />
      {problem ? <Notice kind="error" text={t(`help.feedback.${problem}`)} /> : null}
      <View style={{ height: 14 }} />
      <Rows>
        {[
          <HelpRow
            key="reply"
            icon="mail"
            tint="sky"
            title={t('help.feedback.reply')}
            text={email}
            onPress={toggle}
            tail={<Toggle label={t('help.feedback.reply')} value={note.reply} onChange={toggle} />}
          />,
        ]}
      </Rows>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          columnGap: 5,
          marginTop: 12,
        }}
      >
        <AppText style={{ fontSize: 13.5 }}>{t('help.feedback.broken')}</AppText>
        <Button
          kind="link"
          label={t('help.support')}
          onPress={() => router.push('/help/contact')}
        />
      </View>
    </Desk>
  );
}
