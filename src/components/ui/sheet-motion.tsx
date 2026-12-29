import {
  ANIMATION_SOURCE,
  type BottomSheetBackdropProps,
  type BottomSheetBackgroundProps,
  BottomSheetModalProvider,
  GESTURE_SOURCE,
  type GestureEventsHandlersHookType,
  useBottomSheet,
  useBottomSheetInternal,
  useGestureEventsHandlersDefault,
} from '@gorhom/bottom-sheet';
import { type ReactNode, useEffect, useId, useSyncExternalStore } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { State } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  makeMutable,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useI18n } from '@/i18n';
import { REACH, rubber } from '@/lib/rubber';
import { movingShadow, radius, useTheme } from '@/theme';

/** Sheets settle with a small bounce. */
export const SHEET_SPRING = { damping: 26, stiffness: 300, mass: 1 };

/**
 * Gorhom's drag, with an elastic top. By default only the handle resists a pull above the limit; here
 * the content does too, unless it has something to scroll.
 */
export const useElasticDrag: GestureEventsHandlersHookType = () => {
  const base = useGestureEventsHandlersDefault();
  const {
    animatedPosition,
    animatedDetentsState,
    animatedLayoutState,
    animatedSheetHeight,
    isInTemporaryPosition,
  } = useBottomSheetInternal();
  const start = useSharedValue(0);
  return {
    ...base,
    handleOnStart: (source, payload) => {
      'worklet';
      base.handleOnStart(source, payload);
      start.value = animatedPosition.value;
    },
    handleOnChange: (source, payload) => {
      'worklet';
      base.handleOnChange(source, payload);
      const highest = animatedDetentsState.get().highestDetentPosition;
      if (highest === undefined) return;
      if (source === GESTURE_SOURCE.CONTENT) {
        const { contentHeight, handleHeight } = animatedLayoutState.get();
        const fits =
          contentHeight > 0 && contentHeight + handleHeight <= animatedSheetHeight.value + 1;
        if (!fits) return;
      }
      // Lifted by the keyboard, the sheet's limit is where it stands.
      const top = isInTemporaryPosition.value ? Math.min(start.value, highest) : highest;
      const past = top - (start.value + payload.translationY);
      if (past > 0) animatedPosition.value = top - rubber(past);
    },
  };
};

/** Content of a sheet pulled past its top: it stretches from its lower edge, then springs back. */
export function Stretch({ children }: { children: ReactNode }) {
  const {
    animatedPosition,
    animatedDetentsState,
    animatedSheetHeight,
    animatedAnimationState,
    isInTemporaryPosition,
  } = useBottomSheetInternal();
  const style = useAnimatedStyle(() => {
    const top = animatedDetentsState.get().highestDetentPosition;
    const height = animatedSheetHeight.get();
    const { source } = animatedAnimationState.get();
    // Moves caused by the keyboard or by new content are not pulls.
    const pulled =
      top !== undefined &&
      height > 0 &&
      !isInTemporaryPosition.get() &&
      source !== ANIMATION_SOURCE.SNAP_POINT_CHANGE &&
      source !== ANIMATION_SOURCE.KEYBOARD;
    const past = pulled ? top - animatedPosition.get() : 0;
    return { transform: [{ scaleY: past > 0 && past <= REACH ? 1 + past / height : 1 }] };
  });
  return (
    <Animated.View style={[{ flex: 1, transformOrigin: 'top' }, style]}>{children}</Animated.View>
  );
}

/** The grip: it widens and darkens while the sheet is held. */
export function Grip() {
  const { colors } = useTheme();
  const { animatedContentGestureState, animatedHandleGestureState } = useBottomSheetInternal();
  const style = useAnimatedStyle(() => {
    const held =
      animatedContentGestureState.get() === State.ACTIVE ||
      animatedHandleGestureState.get() === State.ACTIVE;
    return {
      width: withSpring(held ? 64 : 42, SHEET_SPRING),
      opacity: withSpring(held ? 1 : 0.55, SHEET_SPRING),
    };
  });
  return (
    <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 16 }}>
      <Animated.View
        style={[{ height: 5, borderRadius: 5, backgroundColor: colors.pressedBorder }, style]}
      />
    </View>
  );
}

export function SheetBackground({ style, pointerEvents }: BottomSheetBackgroundProps) {
  const { colors } = useTheme();
  return (
    <View
      pointerEvents={pointerEvents}
      style={[
        style,
        {
          backgroundColor: colors.bg,
          borderTopLeftRadius: radius.tray,
          borderTopRightRadius: radius.tray,
          boxShadow: movingShadow('0 -4px 24px #0a261e24'),
        },
      ]}
    />
  );
}

/* ---------- The page behind an open sheet ---------- */

/** How far the shade of each sheet on screen has spread, 0 to 1. */
const depths = makeMutable<Record<string, number>>({});

/** The shade's soft-edged disc: solid up to EDGE of its radius. Drawn small, then scaled up. */
const DISC = 300;
const EDGE = 0.6;

/**
 * Dims the page behind a sheet. The shade spreads from the middle of the screen at its own pace,
 * whatever the sheet does, and draws back once the sheet is on its way out. A tap closes the sheet.
 */
export function SheetBackdrop({ style, animatedIndex }: BottomSheetBackdropProps) {
  const { shade } = useTheme().colors;
  const { t } = useI18n();
  const id = useId();
  const { width, height } = useWindowDimensions();
  const { close } = useBottomSheet();
  const { animatedAnimationState } = useBottomSheetInternal();
  const spread = useSharedValue(0);
  useAnimatedReaction(
    () => {
      const { nextIndex } = animatedAnimationState.get();
      // Between moves there is no next index: where it stands decides.
      return nextIndex === undefined ? animatedIndex.value < -0.99 : nextIndex === -1;
    },
    (closed, before) => {
      if (closed !== before)
        spread.value = withTiming(closed ? 0 : 1, {
          duration: closed ? 240 : 420,
          easing: Easing.out(Easing.cubic),
        });
    },
  );
  useAnimatedReaction(
    () => spread.value,
    (depth) => {
      depths.value = { ...depths.value, [id]: depth };
    },
  );
  useEffect(
    () => () => {
      depths.modify((all) => {
        'worklet';
        delete all[id];
        return all;
      });
    },
    [id],
  );
  // Full size: the solid part reaches the corners, with some to spare.
  const full = (Math.hypot(width, height) * 1.15) / (DISC * EDGE);
  const disc = useAnimatedStyle(() => ({
    opacity: shade.opacity * Math.min(1, spread.value * 2),
    transform: [{ scale: spread.value * full }],
  }));
  return (
    <Pressable
      onPress={() => close()}
      accessibilityRole="button"
      accessibilityLabel={t('common.close')}
      style={[style, { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}
    >
      <Animated.View
        pointerEvents="none"
        renderToHardwareTextureAndroid // smooth when scaled up
        style={[{ width: DISC, height: DISC }, disc]}
      >
        <Svg width={DISC} height={DISC}>
          <Defs>
            <RadialGradient id="shade" cx="50%" cy="50%" r="50%">
              <Stop offset={EDGE} stopColor={shade.color} />
              <Stop offset={1} stopColor={shade.color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={DISC} height={DISC} fill="url(#shade)" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

let openSheets = 0;
const listeners = new Set<() => void>();
const count = (by: number) => {
  openSheets += by;
  for (const l of listeners) l();
};

/** Call when a sheet opens; the result is called when it closes. */
export function trackSheet() {
  count(1);
  return () => count(-1);
}

/**
 * Holds the whole app. Sheets open above it, and while one is up the page steps back: smaller, with
 * round corners, in time with the shade spreading over it.
 */
export function SheetStage({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const covered = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => openSheets > 0,
  );
  const page = useAnimatedStyle(() => {
    const depth = Math.max(0, ...Object.values(depths.value));
    // The corners are round from the first frame: a radius that grows redraws the whole page on
    // every frame, which cost the sheet a fifth of its frames (measured 29 Dec).
    return { borderRadius: depth > 0 ? 28 : 0, transform: [{ scale: 1 - 0.06 * depth }] };
  });
  return (
    <BottomSheetModalProvider>
      <View style={{ flex: 1, backgroundColor: colors.behind }}>
        <Animated.View
          style={[{ flex: 1, overflow: 'hidden', backgroundColor: colors.bg }, page]}
          renderToHardwareTextureAndroid={covered} // one picture to scale, not the page redrawn
          importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
          accessibilityElementsHidden={covered}
        >
          {children}
        </Animated.View>
      </View>
    </BottomSheetModalProvider>
  );
}
