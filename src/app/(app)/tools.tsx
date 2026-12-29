import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, fade } from '@/components/ui';
import { openModule, useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { ToolGroups, ToolHome } from '@/features/home/tools';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** All tools (design "tools"), opened from More in Quick access. */
export default function Tools() {
  const { t } = useI18n();
  const { hero } = useTheme().colors;
  const { shortcuts } = useHomePrefs();
  return (
    <Desk title={t('tools.title')} onBack={() => router.back()}>
      <View style={{ height: 14 }} />
      <ToolHome
        title={t('tools.yourHome')}
        chosen={shortcuts}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('tools.editA11y')}
            hitSlop={14}
            onPress={() => router.push('/customize')}
            style={({ pressed }) => fade(pressed)}
          >
            <AppText variant="label" style={{ color: hero.amount, fontSize: 13 }}>
              {t('tools.edit')}
            </AppText>
          </Pressable>
        }
      />
      <ToolGroups chosen={shortcuts} onPress={openModule} />
    </Desk>
  );
}
