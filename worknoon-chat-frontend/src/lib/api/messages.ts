import { api } from './client';
import type { Message } from '@/types';

export async function fetchMessages(conversationId: string, page = 1) {
  const res = await api.get<{
    messages: Message[];
    pagination: { page: number; limit: number; total: number; pages: number };
  }>(`/conversations/${conversationId}/messages?page=${page}&limit=50`);

  return res.data?.messages ?? [];
}

export async function sendMessage(
  conversationId: string,
  payload: {
    content: string;
    type?: 'text' | 'file';
    attachments?: Message['attachments'];
  }
) {
  const res = await api.post<{ message: Message }>(`/conversations/${conversationId}/messages`, {
    content: payload.content,
    type: payload.type ?? (payload.attachments?.length ? 'file' : 'text'),
    attachments: payload.attachments,
  });
  if (!res.data) throw new Error('Failed to send message');
  return res.data.message;
}

export async function markConversationRead(conversationId: string) {
  const res = await api.post<{ markedCount: number }>(
    `/conversations/${conversationId}/messages/read`,
    {}
  );
  return res.data?.markedCount ?? 0;
}
