'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Inbox, LayoutDashboard, MessageCircle, User } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAuthStore } from '@/stores/authStore';
import { Avatar } from '@/components/ui/Avatar';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from '@/components/notifications/NotificationPanel';

const nav = [
  { href: '/inbox', label: 'Inbox', icon: Inbox },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/admin', label: 'Admin', icon: LayoutDashboard, roles: ['admin'] as const },
];

export function AppSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const items = nav.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role as 'admin'))
  );

  return (
    <aside className="hidden w-16 flex-col items-center border-r border-surface-border bg-surface py-4 md:flex lg:w-56 lg:items-stretch lg:px-3">
      <Link href="/inbox" className="mb-8 flex items-center gap-2 px-2 lg:px-0">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
          <MessageCircle className="h-5 w-5" />
        </span>
        <span className="hidden font-bold text-slate-900 dark:text-white lg:inline">
          Worknoon
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              pathname.startsWith(href)
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                : 'text-slate-600 hover:bg-surface-elevated dark:text-slate-400'
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="hidden lg:block">
          <NotificationBell />
        </div>
        <ThemeToggle />
        {user && (
          <Link href="/profile" className="flex items-center gap-2 rounded-xl p-1 hover:bg-surface-elevated">
            <Avatar name={user.displayName} size="sm" isOnline={user.isOnline} />
            <span className="hidden text-sm font-medium lg:inline">{user.displayName}</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
