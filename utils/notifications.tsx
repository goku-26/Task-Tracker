import * as Notifications from "expo-notifications";
import * as Device from "expo-device";

export async function registerForPushNotificationsAsync() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  return finalStatus === "granted";
}

/**
 * Schedules a notification either with seconds delay or date.
 * @param title Notification title
 * @param body Notification body text
 * @param trigger Date or seconds until trigger
 */
export async function scheduleLocalNotification(
  title: string,
  body: string,
  trigger: Date | number
) {
  const notificationTrigger =
    typeof trigger === "number"
      ? { seconds: trigger, repeats: false }
      : trigger;

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { Date } as any,
  });
}
