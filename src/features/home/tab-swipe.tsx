import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  makeMutable,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '@/theme';
import { dragMenu, dropMenu, menuProgress, menuWidth, setMenuOpen } from './menu';

/**
 * Pager position across the bottom tabs: 1.5 = halfway between the 2nd and 3rd tab. Every tab
 * screen stays mounted and sits at (its index − position) × screen width, so a swipe slides the
 * current and next screens together, like a native pager.
 */
export const pagerPosition = makeMutable(0);

const SPRING = { damping: 28, stiffness: 260, mass: 0.9, overshootClamping: true };
const UNDECIDED = 0;
const PAGES = 1;
const MENU = 2; // a swipe right on the first tab drags the menu instead

/** Glide to a tab (tab bar taps and swipe releases). */
export function settlePager(index: number, velocity = 0) {
  'worklet';
  pagerPosition.value = withSpring(index, { ...SPRING, velocity });
}

/** One tab screen inside the pager. */
export function TabSwipe({
  index,
  count,
  onGo,
  children,
}: {
  index: number;
  count: number;
  onGo: (index: number) => void;
  children: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const drawer = menuWidth(width);
  const mode = useSharedValue(UNDECIDED);
  const from = useSharedValue(0);

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onStart(() => {
      mode.value = UNDECIDED; // translation is still 0 here: decide on the first move
      from.value = pagerPosition.value;
    })
    .onUpdate((e) => {
      if (mode.value === UNDECIDED) {
        if (e.translationX === 0) return;
        mode.value = index === 0 && e.translationX > 0 && from.value < 0.01 ? MENU : PAGES;
        if (mode.value === MENU) {
          from.value = menuProgress.value; // caught while it was still closing
          scheduleOnRN(setMenuOpen, true);
        }
      }
      if (mode.value === MENU) {
        dragMenu(from.value, e.translationX, drawer);
        return;
      }
      let p = from.value - e.translationX / width;
      // Resist past the first and last tab.
      if (p < 0) p *= 0.25;
      if (p > count - 1) p = count - 1 + (p - (count - 1)) * 0.25;
      pagerPosition.value = p;
    })
    .onEnd((e) => {
      if (mode.value === MENU) {
        dropMenu(e.velocityX, drawer);
        return;
      }
      const velocity = -e.velocityX / width; // pages per second
      // Project the fling a little ahead so a quick flick turns the page, like a native pager.
      const projected = pagerPosition.value + velocity * 0.18;
      const base = Math.round(from.value);
      const target = Math.max(
        0,
        Math.min(count - 1, Math.max(base - 1, Math.min(base + 1, Math.round(projected)))),
      );
      settlePager(target, velocity);
      if (target !== base) scheduleOnRN(onGo, target);
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - pagerPosition.value) * width }],
  }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ flex: 1, backgroundColor: colors.bg }, style]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
