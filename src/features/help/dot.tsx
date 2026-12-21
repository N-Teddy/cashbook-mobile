import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { TOPICS, type TopicId } from './index';
import { Points, Show } from './ui';

/** The "?" beside an unusual word: the topic in short on a sheet, then in full over the screen (design .helpDot). */
export function HelpDot({
  topic,
  color,
  size = 17,
}: {
  topic: TopicId;
  color?: string;
  size?: number;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const { show } = TOPICS[topic];
  const title = t(`help.topics.${topic}.title`);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('help.about', { topic: title })}
        hitSlop={13}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({ opacity: pressed ? 1 : 0.62 })}
      >
        <Icon name="help" color={color ?? colors.ink} size={size} />
      </Pressable>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title={title}>
        <AppText center style={{ marginBottom: 16 }}>
          {t(`help.topics.${topic}.lead`)}
        </AppText>
        {show ? <Show what={show} /> : <Points id={topic} count={2} />}
        <View style={{ marginTop: 18, gap: 6 }}>
          <Button
            label={t('help.readMore')}
            onPress={() => {
              setOpen(false);
              router.push({ pathname: '/help/topic', params: { id: topic, over: '1' } });
            }}
          />
          <Button kind="link" label={t('help.gotIt')} onPress={() => setOpen(false)} />
        </View>
      </BottomSheet>
    </>
  );
}
