'use client';

import { create } from 'zustand';
import * as notificationsApi from '@/lib/api/notifications';
import type { Notification } from '@/lib/api/notifications';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isOpen: boolean;
  isLoading: boolean;

  setOpen: (open: boolean) => void;
  load: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isOpen: false,
  isLoading: false,

  setOpen: (open) => set({ isOpen: open }),

  load: async () => {
    set({ isLoading: true });
    try {
      const { notifications, unreadCount } = await notificationsApi.fetchNotifications({
        limit: 20,
      });
      set({ notifications, unreadCount, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addNotification: (notification) =>
    set((s) => ({
      notifications: [notification, ...s.notifications].slice(0, 30),
      unreadCount: notification.isRead ? s.unreadCount : s.unreadCount + 1,
    })),

  markRead: async (id) => {
    await notificationsApi.markNotificationRead(id);
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  markAllRead: async () => {
    await notificationsApi.markAllNotificationsRead();
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
  },
}));
