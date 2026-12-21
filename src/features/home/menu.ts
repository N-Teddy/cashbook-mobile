import { useSyncExternalStore } from 'react';
import { makeMutable, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * The personal menu's position, 0 closed to 1 open. A shared value so a swipe can drag it on the UI
 * thread; `open` mirrors it on the JS side (true from the first touch of a drag) for touch handling,
 * Android back and panel resets.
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

/** Spring to open (1) or closed (0). `velocity` is in menu widths per second. */
function settle(to: 0 | 1, velocity: number) {
  'worklet';
  if (to) scheduleOnRN(setMenuOpen, true);
  menuProgress.value = withSpring(
    to,
    { damping: 32, stiffness: 300, mass: 1, velocity, overshootClamping: to === 0 },
    (finished) => {
      if (finished && to === 0) scheduleOnRN(setMenuOpen, false);
    },
  );
}

/** Safe from the JS thread or a gesture worklet. */
export function openMenu() {
  'worklet';
  settle(1, 0);
}

export function closeMenu() {
  'worklet';
  settle(0, 0);
}

/** Closed at once, for when another screen already covers the menu. */
export function resetMenu() {
  menuProgress.value = 0;
  setMenuOpen(false);
}

/** Follow a finger: `dx` px from where the menu was when the drag began. Past open, it resists. */
export function dragMenu(from: number, dx: number, width: number) {
  'worklet';
  const p = Math.max(0, from + dx / width);
  menuProgress.value = p > 1 ? 1 + (p - 1) * 0.15 : p;
}

/** Let go: the side is chosen by where the fling would end up, and the spring keeps its speed. */
export function dropMenu(velocityX: number, width: number) {
  'worklet';
  const velocity = velocityX / width;
  settle(menuProgress.value + velocity * 0.15 > 0.5 ? 1 : 0, velocity);
}

let first: 'main' | 'switch' = 'main';

/** Open the menu on its Switch profile panel (the profile name on Home). */
export function openSwitch() {
  first = 'switch';
  openMenu();
}

/** The panel this opening starts on. */
export function firstPanel() {
  const panel = first;
  first = 'main';
  return panel;
}
