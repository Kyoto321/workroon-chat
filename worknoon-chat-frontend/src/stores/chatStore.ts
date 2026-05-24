'use client';

import { create } from 'zustand';
import * as conversationsApi from '@/lib/api/conversations';
import * as messagesApi from '@/lib/api/messages';
import type { Conversation, Message } from '@/types';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messagesByConversation: Record<string, Message[]>;
  typingByConversation: Record<string, string[]>;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  isSending: boolean;

  setActiveConversation: (id: string | null) => void;
  loadConversations: () => Promise<void>;
  loadMessages: (conversationId: string) => Promise<void>;
  selectConversation: (conversationId: string) => Promise<void>;
  addConversation: (conversation: Conversation) => void;
  upsertConversation: (conversation: Conversation) => void;
  addMessage: (conversationId: string, message: Message) => void;
  replaceOptimisticMessage: (
    conversationId: string,
    tempId: string,
    message: Message
  ) => void;
  removeOptimisticMessage: (conversationId: string, tempId: string) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
  markConversationReadLocal: (conversationId: string) => void;
  sendMessage: (
    conversationId: string,
    payload: { content: string; type?: 'text' | 'file'; attachments?: Message['attachments'] },
    userId: string
  ) => Promise<Message | null>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConversation: {},
  typingByConversation: {},
  isLoadingConversations: false,
  isLoadingMessages: false,
  isSending: false,

  setActiveConversation: (id) => set({ activeConversationId: id }),

  loadConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const conversations = await conversationsApi.fetchConversations();
      set({ conversations, isLoadingConversations: false });
    } catch {
      set({ isLoadingConversations: false });
    }
  },

  loadMessages: async (conversationId) => {
    set({ isLoadingMessages: true });
    try {
      const messages = await messagesApi.fetchMessages(conversationId);
      set((s) => ({
        messagesByConversation: { ...s.messagesByConversation, [conversationId]: messages },
        isLoadingMessages: false,
      }));
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  selectConversation: async (conversationId) => {
    set({ activeConversationId: conversationId });
    await get().loadMessages(conversationId);
    try {
      await messagesApi.markConversationRead(conversationId);
      get().markConversationReadLocal(conversationId);
    } catch {
      /* non-blocking */
    }
  },

  addConversation: (conversation) =>
    set((s) => ({
      conversations: [conversation, ...s.conversations.filter((c) => c._id !== conversation._id)],
    })),

  upsertConversation: (conversation) =>
    set((s) => {
      const exists = s.conversations.find((c) => c._id === conversation._id);
      const conversations = exists
        ? s.conversations.map((c) => (c._id === conversation._id ? { ...c, ...conversation } : c))
        : [conversation, ...s.conversations];
      return {
        conversations: [...conversations].sort((a, b) => {
          const ta = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
          const tb = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
          return tb - ta;
        }),
      };
    }),

  addMessage: (conversationId, message) =>
    set((s) => {
      const existing = s.messagesByConversation[conversationId] ?? [];
      if (existing.some((m) => m._id === message._id)) return s;

      return {
        messagesByConversation: {
          ...s.messagesByConversation,
          [conversationId]: [...existing, message],
        },
        conversations: s.conversations.map((c) =>
          c._id === conversationId
            ? {
                ...c,
                lastMessageAt: message.createdAt,
                lastMessagePreview: message.content.slice(0, 200),
              }
            : c
        ),
      };
    }),

  replaceOptimisticMessage: (conversationId, tempId, message) =>
    set((s) => {
      const existing = s.messagesByConversation[conversationId] ?? [];
      const replaced = existing.map((m) => (m._id === tempId ? message : m));
      const deduped = replaced.filter(
        (m, index, arr) => arr.findIndex((other) => other._id === m._id) === index
      );
      return {
        messagesByConversation: {
          ...s.messagesByConversation,
          [conversationId]: deduped,
        },
      };
    }),

  removeOptimisticMessage: (conversationId, tempId) =>
    set((s) => ({
      messagesByConversation: {
        ...s.messagesByConversation,
        [conversationId]: (s.messagesByConversation[conversationId] ?? []).filter(
          (m) => m._id !== tempId
        ),
      },
    })),

  setTyping: (conversationId, userId, isTyping) =>
    set((s) => {
      const current = s.typingByConversation[conversationId] ?? [];
      const next = isTyping
        ? Array.from(new Set([...current, userId]))
        : current.filter((id) => id !== userId);
      return {
        typingByConversation: { ...s.typingByConversation, [conversationId]: next },
      };
    }),

  markConversationReadLocal: (conversationId) =>
    set((s) => ({
      conversations: s.conversations.map((c) =>
        c._id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    })),

  sendMessage: async (conversationId, payload, userId) => {
    const tempId = `temp-${Date.now()}`;
    const optimistic: Message = {
      _id: tempId,
      conversationId,
      senderId: userId,
      content: payload.content,
      type: payload.type ?? 'text',
      attachments: payload.attachments,
      readBy: [],
      createdAt: new Date().toISOString(),
      _optimistic: true,
    };

    get().addMessage(conversationId, optimistic);
    set({ isSending: true });

    try {
      const message = await messagesApi.sendMessage(conversationId, payload);
      get().replaceOptimisticMessage(conversationId, tempId, message);
      set({ isSending: false });
      return message;
    } catch (e) {
      get().removeOptimisticMessage(conversationId, tempId);
      set({ isSending: false });
      throw e;
    }
  },
}));
