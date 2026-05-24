import { api } from './client';

export interface Notification {
  _id: string;
  type: string;
  title: string;
  body: string;
  data?: {
    conversationId?: string;
    messageId?: string;
    senderId?: string;
  };
  isRead: boolean;
  createdAt: string;
}

export async function fetchNotifications(params?: {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}) {
  const search = new URLSearchParams();
  if (params?.page) search.set('page', String(params.page));
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.unreadOnly) search.set('unreadOnly', 'true');
  const qs = search.toString();

  const res = await api.get<{
    notifications: Notification[];
    unreadCount: number;
  }>(`/notifications${qs ? `?${qs}` : ''}`);

  return {
    notifications: res.data?.notifications ?? [],
    unreadCount: res.data?.unreadCount ?? 0,
  };
}

export async function markNotificationRead(id: string) {
  await api.patch(`/notifications/${id}/read`, {});
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all', {});
}
