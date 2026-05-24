'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Users, MessageSquare } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { AppSidebar } from '@/components/layout/AppSidebar';

export default function AdminPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const conversations = useChatStore((s) => s.conversations);
  const loadConversations = useChatStore((s) => s.loadConversations);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.replace('/inbox');
      return;
    }
    loadConversations();
  }, [user, router, loadConversations]);

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen bg-surface">
      <AppSidebar />
      <main className="flex-1 p-6 lg:p-10">
        <h1 className="text-2xl font-bold">Admin dashboard</h1>
        <p className="mt-1 text-slate-500">Platform overview (Phase 6 scaffold)</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Your conversations', value: conversations.length, icon: MessageSquare },
            { label: 'Role', value: user.role, icon: Users },
            { label: 'Status', value: 'Active', icon: LayoutDashboard },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-surface-border bg-surface-elevated p-6 shadow-sm"
            >
              <Icon className="mb-3 h-8 w-8 text-brand-600" />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm text-slate-500">
          Full admin analytics (user management, global metrics) can be expanded in a later phase.
        </p>
      </main>
    </div>
  );
}
