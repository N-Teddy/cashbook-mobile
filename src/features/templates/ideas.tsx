import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, sink } from '@/components/ui';
import { useCategories } from '@/features/labels';
import { useI18n } from '@/i18n';
import { CARD_SHADOW, useTheme } from '@/theme';
import { IDEAS } from './index';
import { TemplateMark } from './ui';

/** Suggested templates (design tpIdeas): each opens the form filled in. */
export function Ideas({ count = 6 }: { count?: number }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const categories = useCategories();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
      {IDEAS.slice(0, count).map((idea) => {
        const category = categories.items?.find((c) => c.slug === idea.category) ?? null;
        return (
          <Pressable
            key={idea.key}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/templates/form', params: { idea: idea.key } })}
            style={({ pressed }) => ({
              flexBasis: '29%',
              flexGrow: 1,
              alignItems: 'center',
              gap: 9,
              paddingVertical: 15,
              borderRadius: 18,
              backgroundColor: pressed ? colors.pressedBg : colors.paper,
              boxShadow: CARD_SHADOW,
              ...sink(pressed),
            })}
          >
            <TemplateMark d={{ kind: idea.kind, received: false, category }} size={45} />
            <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 13 }}>
              {t(`templates.ideas.${idea.key}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
