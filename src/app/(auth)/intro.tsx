import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SceneArt } from '@/art';
import { Logo } from '@/components/logo';
import { AppText, Button, Dots } from '@/components/ui';
import { useI18n } from '@/i18n';
import { writePrefs } from '@/lib/prefs';
import { space, useTheme } from '@/theme';

const SLIDES = [0, 1, 2] as const;

/** Emphasised word with the design's amber hand-drawn underline (design `em`). */
function Em({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View>
      <View
        style={{
          position: 'absolute',
          left: -5,
          right: -5,
          bottom: -6,
          height: 9,
          borderTopWidth: 4,
          borderColor: colors.amber,
          borderRadius: 99,
          transform: [{ rotate: '-3deg' }],
        }}
      />
      <AppText variant="display">{children}</AppText>
    </View>
  );
}

/** Onboarding: three slides shown once, before Welcome (design intro0–2). */
export default function Intro() {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<(typeof SLIDES)[number]>>(null);
  const [page, setPage] = useState(0);

  const finish = () => {
    writePrefs({ onboarded: true });
    router.replace('/welcome');
  };
  const go = (i: number) => list.current?.scrollToIndex({ index: i });

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top + space.screenTop,
        paddingBottom: insets.bottom + space.screenBottom,
      }}
    >
      <View
        style={{
          height: space.barHeight,
          paddingHorizontal: 28,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Logo size={20} />
        <Button kind="link" label={t('onboarding.skip')} onPress={finish} />
      </View>
      <FlatList
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i)}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item: i }) => (
          <View
            style={{ width, paddingHorizontal: 28, alignItems: 'center' }}
            accessibilityLabel={t('onboarding.slideOf', { n: i + 1 })}
          >
            <View style={{ marginTop: 42, marginBottom: 26 }}>
              <SceneArt scene={i} width={Math.min(width - 26, 364)} />
            </View>
            <AppText variant="display" center accessibilityRole="header">
              {t(`onboarding.slide${i}Title`)}
              <Em>{t(`onboarding.slide${i}Em`)}</Em>
            </AppText>
            <AppText center style={{ marginTop: 22, maxWidth: 314, lineHeight: 25 }}>
              {t(`onboarding.slide${i}Text`)}
            </AppText>
          </View>
        )}
      />
      <View style={{ paddingHorizontal: 28, gap: 35, paddingTop: 18 }}>
        <Dots count={SLIDES.length} current={page} onPress={go} />
        <Button
          label={page === 2 ? t('onboarding.getStarted') : t('common.continue')}
          icon="arrow"
          iconAfter
          onPress={() => (page === 2 ? finish() : go(page + 1))}
        />
      </View>
    </View>
  );
}
