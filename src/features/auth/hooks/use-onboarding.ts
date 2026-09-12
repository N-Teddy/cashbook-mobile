import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  type FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Image as RNImage,
} from 'react-native';
import { AuthStorage } from '@/auth/auth-storage';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ONBOARDING_SLIDES, type SlideItem } from '@/features/auth/constants/onboarding.constants';

export function useOnboarding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerWidth, setContainerWidth] = useState(() =>
    Math.min(Dimensions.get('window').width - Spacing.four * 2, MaxContentWidth),
  );
  const flatListRef = useRef<FlatList<SlideItem>>(null);

  useEffect(() => {
    for (const slide of ONBOARDING_SLIDES) {
      if (typeof slide.image === 'number') {
        const resolved = RNImage.resolveAssetSource(slide.image);
        if (resolved?.uri) {
          Image.prefetch(resolved.uri);
        }
      }
    }
  }, []);

  const handleFinishOnboarding = async () => {
    await AuthStorage.setOnboardingCompleted(true);
    router.replace('/(auth)/welcome');
  };

  const handleNext = () => {
    if (activeIndex < ONBOARDING_SLIDES.length - 1) {
      const nextIndex = activeIndex + 1;
      setActiveIndex(nextIndex);
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    } else {
      handleFinishOnboarding();
    }
  };

  const handleDotPress = (index: number) => {
    setActiveIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
  };

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    if (containerWidth > 0) {
      const newIndex = Math.round(offsetX / containerWidth);
      if (newIndex >= 0 && newIndex < ONBOARDING_SLIDES.length && newIndex !== activeIndex) {
        setActiveIndex(newIndex);
      }
    }
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width > 0 && Math.abs(width - containerWidth) > 1) {
      setContainerWidth(width);
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToIndex({ index: activeIndex, animated: false });
      });
    }
  };

  const isLastSlide = activeIndex === ONBOARDING_SLIDES.length - 1;

  return {
    activeIndex,
    containerWidth,
    flatListRef,
    isLastSlide,
    handleFinishOnboarding,
    handleNext,
    handleDotPress,
    handleMomentumScrollEnd,
    handleLayout,
  };
}
