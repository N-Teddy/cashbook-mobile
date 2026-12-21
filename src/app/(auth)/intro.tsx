import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { type FlatList, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { SceneArt } from '@/art';
import { Logo } from '@/components/logo';
import { AppText, Button, Dots, Title } from '@/components/ui';
import { useI18n } from '@/i18n';
import { writePrefs } from '@/lib/prefs';
import { space } from '@/theme';

const SLIDES = [0, 1, 2] as const;

/** Button text that turns from one label into the other as `position` goes from page 1 to page 2. */
function SwapLabel({
  from,
  to,
  position,
}: {
  from: string;
  to: string;
  position: SharedValue<number>;
}) {
  const fromWidth = useSharedValue(0);
  const toWidth = useSharedValue(0);
  // The box takes the width of the visible label, so the arrow after it glides instead of jumping.
  const box = useAnimatedStyle(() => ({
    width: interpolate(
      position.value,
      [1, 2],
      [fromWidth.value, toWidth.value],
      Extrapolation.CLAMP,
    ),
  }));
  const leaving = useAnimatedStyle(() => ({
    opacity: interpolate(position.value, [1, 1.5], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(position.value, [1, 2], [0, -16], Extrapolation.CLAMP) }],
  }));
  const arriving = useAnimatedStyle(() => ({
    opacity: interpolate(position.value, [1.5, 2], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(position.value, [1, 2], [16, 0], Extrapolation.CLAMP) }],
  }));
  return (
    <Animated.View style={[{ height: 20 }, box]}>
      {[
        { text: from, width: fromWidth, style: leaving },
        { text: to, width: toWidth, style: arriving },
      ].map(({ text, width, style }) => (
        // Wider than the box, so a label never wraps to the other one's width.
        <Animated.View
          key={text}
          style={[
            {
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: -100,
              right: -100,
              alignItems: 'center',
              justifyContent: 'center',
            },
            style,
          ]}
        >
          <AppText
            variant="button"
            tone="onGreen"
            onLayout={(e) => width.set(e.nativeEvent.layout.width)}
          >
            {text}
          </AppText>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

/** Onboarding: three slides shown once, before Welcome (design intro0–2). */
export default function Intro() {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<(typeof SLIDES)[number]>>(null);
  const [page, setPage] = useState(0);
  // The pager drives everything that changes with it: dots, Skip and the button text.
  const position = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    position.value = e.contentOffset.x / width;
  });
  useAnimatedReaction(
    () => Math.round(position.value),
    (next, previous) => {
      if (previous !== null && next !== previous) scheduleOnRN(setPage, next);
    },
  );
  const skipFade = useAnimatedStyle(() => ({
    opacity: interpolate(position.value, [1, 1.5], [1, 0], Extrapolation.CLAMP),
  }));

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
        {page < 2 && (
          <Animated.View style={skipFade}>
            <Button kind="link" label={t('onboarding.skip')} onPress={finish} />
          </Animated.View>
        )}
      </View>
      <Animated.FlatList
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i)}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item: i }) => (
          <View
            style={{ width, paddingHorizontal: 28, alignItems: 'center' }}
            accessibilityLabel={t('onboarding.slideOf', { n: i + 1 })}
          >
            <View style={{ marginTop: 42, marginBottom: 26 }}>
              <SceneArt scene={i} width={Math.min(width - 26, 364)} />
            </View>
            <Title
              variant="display"
              center
              text={`${t(`onboarding.slide${i}Title`)}*${t(`onboarding.slide${i}Em`)}*`}
            />
            <AppText center style={{ marginTop: 22, maxWidth: 314, lineHeight: 25 }}>
              {t(`onboarding.slide${i}Text`)}
            </AppText>
          </View>
        )}
      />
      <View style={{ paddingHorizontal: 28, gap: 35, paddingTop: 18 }}>
        <Dots count={SLIDES.length} position={position} onPress={go} />
        <Button
          label={page === 2 ? t('onboarding.getStarted') : t('common.continue')}
          icon="arrow"
          iconAfter
          onPress={() => (page === 2 ? finish() : go(page + 1))}
        >
          <SwapLabel
            from={t('common.continue')}
            to={t('onboarding.getStarted')}
            position={position}
          />
        </Button>
      </View>
    </View>
  );
}
