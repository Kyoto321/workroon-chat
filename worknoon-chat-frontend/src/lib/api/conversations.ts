import { api } from './client';
import type { Conversation } from '@/types';

export async function fetchConversations(params?: { page?: number; archived?: boolean }) {
  const search = new URLSearchParams();
  if (params?.page) search.set('page', String(params.page));
  if (params?.archived !== undefined) search.set('archived', String(params.archived));
  const qs = search.toString();

  const res = await api.get<{
    conversations: Conversation[];
    pagination: { page: number; limit: number; total: number; pages: number };
  }>(`/conversations${qs ? `?${qs}` : ''}`);

  return res.data?.conversations ?? [];
}

export async function fetchConversation(id: string) {
  const res = await api.get<{ conversation: Conversation; unreadCount: number }>(
    `/conversations/${id}`
  );
  if (!res.data) throw new Error('Conversation not found');
  return res.data;
}

export async function createConversation(participantId: string, subject?: string) {
  const res = await api.post<{ conversation: Conversation }>('/conversations', {
    participantId,
    subject,
  });
  if (!res.data) throw new Error('Failed to create conversation');
  return res.data.conversation;
}
