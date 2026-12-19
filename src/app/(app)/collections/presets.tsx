import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { COVERS } from '@/art/collection';
import { AppText } from '@/components/ui';
import { CollectionCover, coverKey } from '@/features/collections/ui';
import { Desk } from '@/features/home/desk';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Choose a starting point for a new collection (design coPresets). Passes ?inline / ?focus on. */
export default function CollectionPresets() {
  const params = useLocalSearchParams<{ inline?: string; focus?: string }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Desk title={t('collections.new')} onBack={() => router.back()}>
      <AppText style={{ marginBottom: 14 }}>{t('collections.presetsLead')}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {COVERS.map((cover) => (
          <Pressable
            key={cover}
            accessibilityRole="button"
            onPress={() =>
              router.replace({ pathname: '/collections/form', params: { ...params, cover } })
            }
            style={({ pressed }) => ({
              width: '47.9%',
              padding: 7,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: pressed ? colors.pressedBorder : colors.line,
              backgroundColor: pressed ? colors.pressedBg : colors.paper,
            })}
          >
            <CollectionCover c={{ cover, image: null }} height={86} radius={15} />
            <AppText variant="bodyStrong" center style={{ marginTop: 8, marginBottom: 2 }}>
              {t(coverKey(cover))}
            </AppText>
          </Pressable>
        ))}
      </View>
    </Desk>
  );
}
