import type { Conversation, User } from '@/types';

export function formatMessageTime(date: string | Date) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();

  if (isToday) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatRelativeTime(date: string | Date | null | undefined) {
  if (!date) return '';
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return formatMessageTime(d);
}

export function getOtherParticipant(
  conversation: Conversation,
  currentUserId: string
): User | undefined {
  return conversation.participants?.find((p) => p._id !== currentUserId);
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
