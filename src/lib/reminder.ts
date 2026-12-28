import * as Notifications from 'expo-notifications';
import { currentLang } from '@/i18n';
import { translate } from '@/i18n/translate';
import { outsideApp } from './device';

const CHANNEL = 'reminder';

// A reminder due while the app is open still shows.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** May CashBook notify? Asks the first time. Android 13 only shows its question once a channel exists. */
export async function allowReminders(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: translate(currentLang(), 'settings.reminder.title'),
    importance: Notifications.AndroidImportance.DEFAULT,
  });
  if ((await Notifications.getPermissionsAsync()).granted) return true;
  return (await outsideApp(() => Notifications.requestPermissionsAsync())).granted;
}

/**
 * Replace what is planned: nothing (`hour` null), every day at `hour`, or only on `dates` when
 * some days are to be skipped.
 */
export async function setReminders(hour: number | null, dates?: Date[]) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (hour === null) return;
  const lang = currentLang();
  const content = {
    title: translate(lang, 'settings.reminder.notifTitle'),
    body: translate(lang, 'settings.reminder.notifBody'),
  };
  const { DAILY, DATE } = Notifications.SchedulableTriggerInputTypes;
  if (!dates) {
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: { type: DAILY, hour, minute: 0, channelId: CHANNEL },
    });
    return;
  }
  for (const date of dates)
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: { type: DATE, date, channelId: CHANNEL },
    });
}
