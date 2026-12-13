import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let permitted: boolean | null = null;

export async function ensurePermission(): Promise<boolean> {
  if (permitted !== null) return permitted;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('system', {
      name: 'System Alerts',
      // eslint-disable-next-line import/namespace -- re-exported via `export *`
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#00E5FF',
    });
  }
  const current = await Notifications.getPermissionsAsync();
  permitted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  return permitted;
}

/**
 * Re-plans System alerts for today: a 2-hour warning at 22:00 while the
 * Daily Quest is unfinished, plus a daily morning notice.
 */
export async function syncReminders(questCompleted: boolean) {
  if (Platform.OS === 'web' || !(await ensurePermission())) return;
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'NOTIFICATION',
      body: 'The Daily Quest "Preparation to Become Strong" has arrived.',
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 7, minute: 0, channelId: 'system' },
  });

  const warning = new Date();
  warning.setHours(22, 0, 0, 0);
  if (!questCompleted && warning.getTime() > Date.now()) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'WARNING',
        body: '2 hours remaining to complete your Daily Quest. Failure will result in an appropriate penalty.',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: warning, channelId: 'system' },
    });
  }
}
