'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MessageCircle, Shield, Zap } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export default function HomePage() {
  const router = useRouter();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (isHydrated && token) {
      router.replace('/inbox');
    }
  }, [isHydrated, token, router]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <header className="flex justify-end p-4">
        <ThemeToggle />
      </header>
      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-16 text-center">
        <span className="mb-4 rounded-full bg-brand-100 px-4 py-1 text-sm font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          Real-time eCommerce support
        </span>
        <h1 className="mb-6 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          Chat that connects your store
        </h1>
        <p className="mb-10 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          Customers, agents, designers, and merchants — one inbox with live messaging,
          typing indicators, and presence.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/login"
            className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-surface-border bg-surface px-6 py-3 font-semibold transition hover:bg-surface-elevated"
          >
            Create account
          </Link>
        </div>
        <div className="mt-20 grid w-full gap-6 sm:grid-cols-3">
          {[
            { icon: MessageCircle, title: 'Unified inbox', desc: 'Threads with unread counts' },
            { icon: Zap, title: 'Live updates', desc: 'Socket.IO real-time delivery' },
            { icon: Shield, title: 'Role-based', desc: 'Five roles, secure JWT API' },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-surface-border bg-surface p-6 text-left shadow-sm"
            >
              <Icon className="mb-3 h-8 w-8 text-brand-600" />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
