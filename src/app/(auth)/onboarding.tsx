import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { MaxContentWidth, Palette, Spacing } from '@/constants/theme';
import { ONBOARDING_SLIDES } from '@/features/auth/constants/onboarding.constants';
import { useOnboarding } from '@/features/auth/hooks/use-onboarding';

function AnimatedStepDot({
  isActive,
  onPress,
  index,
}: {
  isActive: boolean;
  onPress: () => void;
  index: number;
}) {
  const widthAnim = useRef(new Animated.Value(isActive ? 26 : 8)).current;
  const colorAnim = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(widthAnim, {
        toValue: isActive ? 26 : 8,
        useNativeDriver: false,
        speed: 18,
        bounciness: 4,
      }),
      Animated.timing(colorAnim, {
        toValue: isActive ? 1 : 0,
        duration: 220,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isActive, widthAnim, colorAnim]);

  const backgroundColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Palette.cardBorder, Palette.amberDark],
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={`Go to slide ${index + 1}`}
      style={styles.indicatorTouchArea}
    >
      <Animated.View
        style={[
          styles.indicatorDotBase,
          {
            width: widthAnim,
            backgroundColor,
          },
        ]}
      />
    </TouchableOpacity>
  );
}

export default function OnboardingScreen() {
  const {
    activeIndex,
    containerWidth,
    flatListRef,
    isLastSlide,
    handleFinishOnboarding,
    handleNext,
    handleDotPress,
    handleMomentumScrollEnd,
    handleLayout,
  } = useOnboarding();

  const headerRight = (
    <TouchableOpacity
      onPress={handleFinishOnboarding}
      style={styles.skipButton}
      accessibilityRole="button"
      accessibilityLabel="Skip onboarding"
    >
      <Text style={styles.skipText}>Skip</Text>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper
      headerRight={headerRight}
      scrollable={false}
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <View style={styles.carouselContainer} onLayout={handleLayout}>
        <FlatList
          ref={flatListRef}
          data={ONBOARDING_SLIDES}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          windowSize={3}
          removeClippedSubviews={false}
          style={styles.flatList}
          contentContainerStyle={styles.flatListContent}
          getItemLayout={(_, index) => ({
            length: containerWidth,
            offset: containerWidth * index,
            index,
          })}
          onScrollToIndexFailed={(info) => {
            setTimeout(() => {
              flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
            }, 50);
          }}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          renderItem={({ item }) => (
            <View style={[styles.slidePage, { width: containerWidth }]}>
              <View style={styles.imageWrapper}>
                <Image
                  source={item.image}
                  style={styles.slideImage}
                  contentFit="contain"
                  priority="high"
                  cachePolicy="memory-disk"
                />
              </View>

              <View style={styles.copyArea}>
                <Text style={styles.headline}>{item.headline}</Text>
                <Text style={styles.bodyCopy}>{item.body}</Text>
              </View>
            </View>
          )}
        />
      </View>

      <View style={styles.controlsArea}>
        <View style={styles.indicatorsRow}>
          {ONBOARDING_SLIDES.map((slide, index) => (
            <AnimatedStepDot
              key={slide.id}
              index={index}
              isActive={index === activeIndex}
              onPress={() => handleDotPress(index)}
            />
          ))}
        </View>

        <AppButton
          title={isLastSlide ? 'Get Started' : 'Next'}
          onPress={handleNext}
          variant="primary"
          size="lg"
        />
      </View>
    </ScreenWrapper>
  );
}

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const imageSize = Math.min(windowWidth - 48, windowHeight < 700 ? 260 : 320);

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Palette.warmCream,
  },
  content: {
    justifyContent: 'space-between',
    paddingBottom: Spacing.four,
  },
  skipButton: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  carouselContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flatList: {
    flex: 1,
    width: '100%',
  },
  flatListContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  slidePage: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
  },
  imageWrapper: {
    width: imageSize,
    height: imageSize,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.white,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    marginBottom: Spacing.four,
    padding: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  slideImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  copyArea: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    maxWidth: 380,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreen,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: Spacing.two,
  },
  bodyCopy: {
    fontSize: 15,
    lineHeight: 22,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  controlsArea: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.two,
    gap: Spacing.three,
  },
  indicatorsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  indicatorTouchArea: {
    paddingVertical: Spacing.one,
    paddingHorizontal: 2,
  },
  indicatorDotBase: {
    height: 8,
    borderRadius: 4,
  },
});
