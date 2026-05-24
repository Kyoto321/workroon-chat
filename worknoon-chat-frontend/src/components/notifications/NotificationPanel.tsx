'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useNotificationStore } from '@/stores/notificationStore';
import { useChatStore } from '@/stores/chatStore';
import { cn } from '@/lib/utils/cn';
import { formatRelativeTime } from '@/lib/utils/format';

export function NotificationBell() {
  const router = useRouter();
  const isOpen = useNotificationStore((s) => s.isOpen);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const notifications = useNotificationStore((s) => s.notifications);
  const isLoading = useNotificationStore((s) => s.isLoading);
  const setOpen = useNotificationStore((s) => s.setOpen);
  const load = useNotificationStore((s) => s.load);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const selectConversation = useChatStore((s) => s.selectConversation);

  useEffect(() => {
    load();
  }, [load]);

  async function handleClick(notificationId: string, conversationId?: string) {
    await markRead(notificationId);
    if (conversationId) {
      await selectConversation(conversationId);
      setOpen(false);
      router.push('/inbox');
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!isOpen)}
        className="relative rounded-lg p-2 text-slate-500 transition hover:bg-surface-elevated"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-surface-border bg-surface shadow-xl lg:right-0">
            <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
              <h3 className="font-semibold">Notifications</h3>
              <div className="flex gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="rounded p-1 text-slate-500 hover:bg-surface-elevated"
                    title="Mark all read"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded p-1 text-slate-500 hover:bg-surface-elevated"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {isLoading && (
                <p className="p-4 text-center text-sm text-slate-500">Loading…</p>
              )}
              {!isLoading && notifications.length === 0 && (
                <p className="p-4 text-center text-sm text-slate-500">No notifications</p>
              )}
              {notifications.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleClick(n._id, n.data?.conversationId)}
                  className={cn(
                    'block w-full border-b border-surface-border px-4 py-3 text-left transition hover:bg-surface-elevated',
                    !n.isRead && 'bg-brand-50/50 dark:bg-brand-900/10'
                  )}
                >
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.body}</p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {formatRelativeTime(n.createdAt)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
