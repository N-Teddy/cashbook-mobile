import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { MODULES, openModule, TOOL_GROUPS } from '@/features/home';
import { Desk, DeskSection } from '@/features/home/desk';
import { Shortcut } from '@/features/home/ui';
import { useI18n } from '@/i18n';

/** All tools (design "tools"), opened from More in Quick access. */
export default function Tools() {
  const { t } = useI18n();
  return (
    <Desk
      title={t('tools.title')}
      onBack={() => router.back()}
      right={
        <Button kind="link" label={t('tools.edit')} onPress={() => router.push('/customize')} />
      }
    >
      {TOOL_GROUPS.map((g) => (
        <View key={g.title}>
          <DeskSection title={t(g.title)} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 24 }}>
            {g.ids.map((id) => (
              <Shortcut
                key={id}
                icon={MODULES[id].icon}
                tint={MODULES[id].tint}
                size={50}
                label={t(`modules.${id}`)}
                onPress={() => openModule(id)}
              />
            ))}
          </View>
        </View>
      ))}
    </Desk>
  );
}
