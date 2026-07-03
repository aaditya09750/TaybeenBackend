import { NotificationDocument } from "../schemas";

export function mapNotification(notification: NotificationDocument) {
  return {
    id: notification._id.toString(),
    type: notification.type,
    title: notification.title,
    message: notification.message,
    time: notification.createdAt.toISOString(),
    isUnread: notification.isUnread,
  };
}
