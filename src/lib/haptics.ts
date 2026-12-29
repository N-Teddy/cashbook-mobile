import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const { AndroidHaptics: A, NotificationFeedbackType: N } = Haptics;
// Android 11 brought the "done" and "refused" effects; an older phone gets the nearest older one.
const modern = Platform.OS === 'android' && Number(Platform.Version) >= 30;

/** What the hand feels, by meaning: the Android effect, then the iOS call. */
const FEEL = {
  /** A key, a switch or a choice answering the touch: the light tick, so "done" (a click) stands out. */
  tap: [A.Clock_Tick, () => Haptics.selectionAsync()],
  /** Something was saved. */
  done: [modern ? A.Confirm : A.Context_Click, () => Haptics.notificationAsync(N.Success)],
  /** Something was refused: a wrong PIN, a save that failed. */
  failed: [modern ? A.Reject : A.Long_Press, () => Haptics.notificationAsync(N.Error)],
} as const;

/**
 * A touch the user can feel. Android plays the phone's own effects, so they follow the phone's
 * "Touch feedback" setting and the app needs no switch of its own. A phone that cannot play one
 * stays silent.
 */
export function feel(kind: keyof typeof FEEL) {
  const [android, ios] = FEEL[kind];
  (Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(android) : ios()).catch(() => {});
}
