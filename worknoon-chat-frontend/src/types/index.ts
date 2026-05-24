export type UserRole = 'admin' | 'agent' | 'customer' | 'designer' | 'merchant';

export interface User {
  _id: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatar?: string;
  isOnline?: boolean;
}

export interface Conversation {
  _id: string;
  participants: User[];
  type: string;
  subject?: string;
  lastMessageAt?: string | null;
  lastMessagePreview?: string;
  unreadCount?: number;
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: string | User;
  content: string;
  type: 'text' | 'file' | 'system';
  readBy: { userId: string; readAt: string }[];
  attachments?: { url: string; filename: string; mimeType: string; size: number }[];
  createdAt: string;
  _optimistic?: boolean;
}
