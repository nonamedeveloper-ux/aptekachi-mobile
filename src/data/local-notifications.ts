// SDK 57's root barrel also initializes remote push registration, which errors
// in Android Expo Go. Import only local APIs; recheck these paths on SDK upgrades.
export { cancelAllScheduledNotificationsAsync } from 'expo-notifications/build/cancelAllScheduledNotificationsAsync';
export { getAllScheduledNotificationsAsync } from 'expo-notifications/build/getAllScheduledNotificationsAsync';
export { getPermissionsAsync, requestPermissionsAsync } from 'expo-notifications/build/NotificationPermissions';
export { setNotificationHandler } from 'expo-notifications/build/NotificationsHandler';
export { scheduleNotificationAsync } from 'expo-notifications/build/scheduleNotificationAsync';
export { deleteNotificationChannelAsync } from 'expo-notifications/build/deleteNotificationChannelAsync';
export { setNotificationChannelAsync } from 'expo-notifications/build/setNotificationChannelAsync';
export { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
export { SchedulableTriggerInputTypes } from 'expo-notifications/build/Notifications.types';
export { setNotificationCategoryAsync } from 'expo-notifications/build/setNotificationCategoryAsync';
export { dismissNotificationAsync } from 'expo-notifications/build/dismissNotificationAsync';
export { dismissAllNotificationsAsync } from 'expo-notifications/build/dismissAllNotificationsAsync';
export {
  addNotificationResponseReceivedListener,
  clearLastNotificationResponseAsync,
  getLastNotificationResponseAsync,
} from 'expo-notifications/build/NotificationsEmitter';
export type { NotificationResponse } from 'expo-notifications/build/Notifications.types';
