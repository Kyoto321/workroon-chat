'use client';

import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  if (!user) return null;

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <div className="flex min-h-screen bg-surface">
      <AppSidebar />
      <main className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <h1 className="text-xl font-bold">Profile</h1>
          <ThemeToggle />
        </header>
        <div className="mx-auto w-full max-w-lg flex-1 p-6">
          <div className="rounded-2xl border border-surface-border bg-surface-elevated p-8 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <Avatar name={user.displayName} src={user.avatar} size="lg" isOnline={user.isOnline} />
              <h2 className="mt-4 text-2xl font-bold">{user.displayName}</h2>
              <p className="text-slate-500">{user.email}</p>
              <span className="mt-2 inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold capitalize text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                {user.role}
              </span>
            </div>
            <dl className="mt-8 space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-surface p-4">
                <User className="h-5 w-5 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">User ID</dt>
                  <dd className="font-mono text-sm">{user._id}</dd>
                </div>
              </div>
            </dl>
            <Button variant="danger" className="mt-8 w-full" onClick={handleLogout}>
              <LogOut className="mr-2 inline h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
