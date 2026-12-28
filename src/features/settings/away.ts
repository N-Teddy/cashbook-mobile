import { useEffect } from 'react';
import { AppState } from 'react-native';
import { api } from '@/api';
import { isOutside } from '@/lib/device';
import { toIsoDate } from '@/lib/format';
import { readPrefs } from '@/lib/prefs';
import { setReminders } from '@/lib/reminder';
import { getSession, selectProfile } from '@/session';
import { reminderDates, shouldLock } from './index';

/**
 * Plan the daily reminder from the saved choice. With "skip", the days are planned one by one so
 * that a day which already has an entry gets none.
 */
export async function planReminder() {
  const { remind, remindAt, remindSkip } = readPrefs();
  try {
    if (!remind) return await setReminders(null);
    if (!remindSkip) return await setReminders(remindAt);
    const today = toIsoDate(new Date());
    const r = await api.get('/transactions', {
      query: { startDate: today, endDate: today, limit: 1 },
    });
    await setReminders(remindAt, reminderDates(new Date(), remindAt, r.data.length > 0));
  } catch {
    // No connection or no permission: what is already planned stays.
  }
}

/** While a profile is open: lock it again after the time away the user chose, and keep the reminder planned. */
export function useAway() {
  useEffect(() => {
    let left = 0;
    // shortcut: planned when the app opens and when it is left; a phone that kills the app at once
    // still rings on a day with an entry. Plan from the API's write answers if that shows up.
    const plan = () => {
      if (readPrefs().remind) planReminder();
    };
    plan();
    const sub = AppState.addEventListener('change', (state) => {
      const s = getSession();
      const relock = s.profileLocked ? readPrefs().relock : 'manual';
      const lock = () => s.profileId && selectProfile(s.profileId, true); // the guard shows the PIN screen
      if (state === 'background') {
        plan(); // before the lock takes the unlock token away
        left = isOutside() ? 0 : Date.now();
        if (left && shouldLock(relock, 0)) lock();
      } else if (state === 'active') {
        const away = left ? Date.now() - left : 0;
        left = 0;
        if (away && shouldLock(relock, away)) lock();
        else plan();
      }
    });
    return () => sub.remove();
  }, []);
}
