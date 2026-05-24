'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import {
  connectSocket,
  getSocket,
  joinConversation,
  leaveConversation,
  SOCKET_EVENTS,
} from '@/lib/socket/client';
import type { Message } from '@/types';
import type { Notification } from '@/lib/api/notifications';
import { useNotificationStore } from '@/stores/notificationStore';
import { SOCKET_EVENTS as EVENTS } from '@/lib/socket/events';

export function useChatSocket() {
  const token = useAuthStore((s) => s.token);
  const userId = useAuthStore((s) => s.user?._id);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const addMessage = useChatStore((s) => s.addMessage);
  const upsertConversation = useChatStore((s) => s.upsertConversation);
  const setTyping = useChatStore((s) => s.setTyping);
  const markConversationReadLocal = useChatStore((s) => s.markConversationReadLocal);
  const loadConversations = useChatStore((s) => s.loadConversations);
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);

    const onNewMessage = (payload: { message: Message }) => {
      const msg = payload.message;
      const convId =
        typeof msg.conversationId === 'string'
          ? msg.conversationId
          : (msg.conversationId as { toString(): string }).toString();

      addMessage(convId, msg);

      if (convId === activeConversationId && userId) {
        const senderId =
          typeof msg.senderId === 'string' ? msg.senderId : msg.senderId?._id;
        if (senderId && senderId !== userId) {
          import('@/lib/api/messages').then((m) => m.markConversationRead(convId));
          markConversationReadLocal(convId);
        }
      } else {
        loadConversations();
      }
    };

    const onTyping = (payload: {
      conversationId: string;
      userId: string;
      isTyping: boolean;
    }) => {
      if (payload.userId === userId) return;
      setTyping(payload.conversationId, payload.userId, payload.isTyping);
    };

    const onPresence = () => {
      loadConversations();
    };

    const onNotification = (payload: { notification: Notification }) => {
      addNotification(payload.notification);
    };

    socket.on(SOCKET_EVENTS.MESSAGE_NEW, onNewMessage);
    socket.on(SOCKET_EVENTS.TYPING_UPDATE, onTyping);
    socket.on(SOCKET_EVENTS.PRESENCE_UPDATE, onPresence);
    socket.on(EVENTS.NOTIFICATION_NEW, onNotification);

    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE_NEW, onNewMessage);
      socket.off(SOCKET_EVENTS.TYPING_UPDATE, onTyping);
      socket.off(SOCKET_EVENTS.PRESENCE_UPDATE, onPresence);
      socket.off(EVENTS.NOTIFICATION_NEW, onNotification);
    };
  }, [
    token,
    userId,
    activeConversationId,
    addMessage,
    setTyping,
    markConversationReadLocal,
    loadConversations,
    upsertConversation,
    addNotification,
  ]);

  useEffect(() => {
    if (!token || !activeConversationId) return;

    const socket = getSocket();
    if (!socket?.connected) {
      socket?.once('connect', () => joinConversation(activeConversationId));
    } else {
      joinConversation(activeConversationId).catch(() => {});
    }

    return () => {
      leaveConversation(activeConversationId);
    };
  }, [token, activeConversationId]);
}
