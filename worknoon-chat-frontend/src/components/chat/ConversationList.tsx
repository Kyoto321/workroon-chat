'use client';

import { Search, Plus } from 'lucide-react';
import { NotificationBell } from '@/components/notifications/NotificationPanel';
import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { cn } from '@/lib/utils/cn';
import { formatRelativeTime, getOtherParticipant } from '@/lib/utils/format';
import { Avatar } from '@/components/ui/Avatar';
import { NewChatModal } from './NewChatModal';

export function ConversationList() {
  const user = useAuthStore((s) => s.user);
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeConversationId);
  const isLoading = useChatStore((s) => s.isLoadingConversations);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const [search, setSearch] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);

  const filtered = conversations.filter((c) => {
    if (!search) return true;
    const other = user ? getOtherParticipant(c, user._id) : null;
    const q = search.toLowerCase();
    return (
      other?.displayName.toLowerCase().includes(q) ||
      c.subject?.toLowerCase().includes(q) ||
      c.lastMessagePreview?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-full flex-col border-r border-surface-border bg-surface">
      <div className="flex items-center justify-between border-b border-surface-border p-4">
        <h2 className="text-lg font-bold">Messages</h2>
        <div className="flex items-center gap-1">
          <div className="md:hidden">
            <NotificationBell />
          </div>
          <button
          type="button"
          onClick={() => setShowNewChat(true)}
          className="rounded-lg bg-brand-600 p-2 text-white transition hover:bg-brand-700"
          aria-label="New conversation"
        >
          <Plus className="h-5 w-5" />
        </button>
        </div>
      </div>

      <div className="relative px-4 pb-3">
        <Search className="absolute left-7 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Search conversations…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-surface-border bg-surface-elevated py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isLoading && (
          <p className="px-4 py-8 text-center text-sm text-slate-500">Loading…</p>
        )}
        {!isLoading && filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            No conversations yet. Start a new chat.
          </p>
        )}
        {filtered.map((conv) => {
          const other = user ? getOtherParticipant(conv, user._id) : null;
          const isActive = conv._id === activeId;
          const unread = (conv.unreadCount ?? 0) > 0;

          return (
            <button
              key={conv._id}
              type="button"
              onClick={() => selectConversation(conv._id)}
              className={cn(
                'flex w-full items-start gap-3 px-4 py-3 text-left transition',
                isActive
                  ? 'bg-brand-50 dark:bg-brand-900/20'
                  : 'hover:bg-surface-elevated'
              )}
            >
              <Avatar
                name={other?.displayName ?? '?'}
                src={other?.avatar}
                isOnline={other?.isOnline}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-sm">
                    {other?.displayName ?? 'Unknown'}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {formatRelativeTime(conv.lastMessageAt)}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500 capitalize">{other?.role}</p>
                <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-400">
                  {conv.lastMessagePreview || 'No messages yet'}
                </p>
              </div>
              {unread && (
                <span className="mt-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white">
                  {conv.unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <NewChatModal open={showNewChat} onClose={() => setShowNewChat(false)} />
    </div>
  );
}
