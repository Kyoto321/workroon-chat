import * as notificationService from '../services/notification.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const unreadOnly = req.query.unreadOnly === 'true';

  const result = await notificationService.listNotifications(req.user._id, {
    page,
    limit,
    unreadOnly,
  });

  res.json({ success: true, data: result });
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(
    req.params.id,
    req.user._id
  );
  res.json({ success: true, data: { notification } });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllNotificationsRead(req.user._id);
  res.json({ success: true, data: result });
});
