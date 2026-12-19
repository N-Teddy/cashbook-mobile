import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useCategories } from '@/features/labels';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { IDEAS } from './index';
import { TemplateMark } from './ui';

/** Suggested templates (design tpIdeas): each opens the form filled in. */
export function Ideas({ count = 6 }: { count?: number }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const categories = useCategories();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {IDEAS.slice(0, count).map((idea) => {
        const category = categories.items?.find((c) => c.slug === idea.category) ?? null;
        return (
          <Pressable
            key={idea.key}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/templates/form', params: { idea: idea.key } })}
            style={({ pressed }) => ({
              width: '31%',
              alignItems: 'center',
              gap: 8,
              paddingVertical: 14,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: pressed ? colors.pressedBorder : colors.line,
              backgroundColor: pressed ? colors.pressedBg : colors.paper,
            })}
          >
            <TemplateMark d={{ kind: idea.kind, received: false, category }} size={38} />
            <AppText variant="bodyStrong" style={{ fontSize: 13 }}>
              {t(`templates.ideas.${idea.key}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
