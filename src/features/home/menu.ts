import { useSyncExternalStore } from 'react';
import { makeMutable, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * The personal menu's position, 0 closed to 1 open. A shared value so a swipe can drag it on the UI
 * thread; `open` mirrors it on the JS side for touch handling, Android back and panel resets.
 */
export const menuProgress = makeMutable(0);
/** The menu's width for a screen width (design .drawer: 86%). */
export const menuWidth = (screen: number) => Math.min(screen * 0.86, 420);

let open = false;
const listeners = new Set<() => void>();

export function setMenuOpen(value: boolean) {
  if (open === value) return;
  open = value;
  for (const l of listeners) l();
}

export function useMenuOpen() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open,
  );
}

/** Animate to fully open. Safe from the JS thread or a gesture worklet. */
export function openMenu() {
  'worklet';
  scheduleOnRN(setMenuOpen, true);
  menuProgress.value = withTiming(1, { duration: 230 });
}

export function closeMenu() {
  'worklet';
  menuProgress.value = withTiming(0, { duration: 180 }, (finished) => {
    if (finished) scheduleOnRN(setMenuOpen, false);
  });
}
