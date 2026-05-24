import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes.js';
import { emitNotificationNew } from '../sockets/emitter.js';
import { sendNotificationEmail, isEmailEnabled } from './email.service.js';
import { ApiError } from '../utils/ApiError.js';

export async function createNotification({
  userId,
  type,
  title,
  body,
  data,
  sendEmail = true,
}) {
  const notification = await Notification.create({
    userId,
    type,
    title,
    body,
    data,
  });

  emitNotificationNew(userId, notification);

  if (sendEmail && isEmailEnabled()) {
    const user = await User.findById(userId).select('email displayName');
    if (user?.email) {
      const sent = await sendNotificationEmail({
        to: user.email,
        subject: title,
        text: body,
        html: `<p>${body}</p><p><small>Worknoon Chat</small></p>`,
      });
      if (sent) {
        notification.emailSent = true;
        await notification.save();
      }
    }
  }

  return notification;
}

export async function notifyNewMessage({ conversation, message, sender }) {
  const recipients = conversation.participants.filter(
    (p) => p.toString() !== sender._id.toString()
  );

  const preview =
    message.type === 'file'
      ? `Sent a file: ${message.attachments?.[0]?.filename ?? 'attachment'}`
      : message.content.slice(0, 120);

  await Promise.all(
    recipients.map((recipientId) =>
      createNotification({
        userId: recipientId,
        type: NOTIFICATION_TYPES.MESSAGE_NEW,
        title: `New message from ${sender.displayName}`,
        body: preview,
        data: {
          conversationId: conversation._id,
          messageId: message._id,
          senderId: sender._id,
        },
      })
    )
  );
}

export async function listNotifications(userId, { page = 1, limit = 20, unreadOnly }) {
  const filter = { userId };
  if (unreadOnly) filter.isRead = false;

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function markNotificationRead(notificationId, userId) {
  const notification = await Notification.findOne({ _id: notificationId, userId });
  if (!notification) throw ApiError.notFound('Notification not found');

  notification.isRead = true;
  await notification.save();
  return notification;
}

export async function markAllNotificationsRead(userId) {
  const result = await Notification.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true } }
  );
  return { markedCount: result.modifiedCount };
}
