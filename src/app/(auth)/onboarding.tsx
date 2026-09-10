import { router } from 'expo-router';
import { useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthStorage } from '@/auth/auth-storage';
import { AppButton } from '@/components/ui/app-button';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { MaxContentWidth, Palette, Spacing } from '@/constants/theme';

const SLIDES = [
  {
    id: 'offline',
    image: require('@/assets/images/onboarding_offline.jpg'),
    headline: 'Track Anywhere, Anytime',
    body: 'Log every expense in seconds with zero internet. Always fast, private, and offline-ready.',
  },
  {
    id: 'storage',
    image: require('@/assets/images/onboarding_storage.jpg'),
    headline: 'Storage vs. Purpose',
    body: 'Know where your cash is stored and what it’s for. Keep personal, managed, and shared funds distinct.',
  },
  {
    id: 'debts',
    image: require('@/assets/images/onboarding_debts.jpg'),
    headline: 'Clear Debts & Projects',
    body: 'See who owes who at a glance, and group trip or project spending with automatic totals.',
  },
];

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleFinishOnboarding = async () => {
    await AuthStorage.setOnboardingCompleted(true);
    router.replace('/(auth)/welcome');
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      handleFinishOnboarding();
    }
  };

  const currentSlide = SLIDES[activeIndex];
  const isLastSlide = activeIndex === SLIDES.length - 1;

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
      <View style={styles.carouselContainer}>
        <View style={styles.imageWrapper}>
          <Image source={currentSlide.image} style={styles.slideImage} resizeMode="contain" />
        </View>

        <View style={styles.copyArea}>
          <Text style={styles.headline}>{currentSlide.headline}</Text>
          <Text style={styles.bodyCopy}>{currentSlide.body}</Text>
        </View>
      </View>

      <View style={styles.controlsArea}>
        <View style={styles.indicatorsRow}>
          {SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <TouchableOpacity
                key={slide.id}
                onPress={() => setActiveIndex(index)}
                style={[styles.indicatorDot, isActive && styles.indicatorDotActive]}
                accessibilityLabel={`Go to slide ${index + 1}`}
              />
            );
          })}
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

const { width: windowWidth } = Dimensions.get('window');
const imageSize = Math.min(windowWidth - 48, 340);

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
    padding: Spacing.two,
    marginBottom: Spacing.four,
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
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.cardBorder,
  },
  indicatorDotActive: {
    width: 24,
    backgroundColor: Palette.amberDark,
    borderRadius: 4,
  },
});
