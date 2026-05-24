'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { fetchContacts } from '@/lib/api/users';
import { createConversation } from '@/lib/api/conversations';
import { useChatStore } from '@/stores/chatStore';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import type { User } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function NewChatModal({ open, onClose }: Props) {
  const [contacts, setContacts] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState<string | null>(null);
  const addConversation = useChatStore((s) => s.addConversation);
  const selectConversation = useChatStore((s) => s.selectConversation);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetchContacts()
      .then(setContacts)
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  async function startChat(user: User) {
    setCreating(user._id);
    try {
      const conversation = await createConversation(user._id);
      addConversation(conversation);
      await selectConversation(conversation._id);
      onClose();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to start chat');
    } finally {
      setCreating(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[80vh] w-full max-w-md overflow-hidden rounded-2xl bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
          <h3 className="font-bold">New conversation</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-surface-elevated">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {loading && <p className="p-4 text-center text-sm text-slate-500">Loading contacts…</p>}
          {!loading && contacts.length === 0 && (
            <p className="p-4 text-center text-sm text-slate-500">No contacts available for your role.</p>
          )}
          {contacts.map((user) => (
            <button
              key={user._id}
              type="button"
              onClick={() => startChat(user)}
              disabled={creating === user._id}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface-elevated"
            >
              <Avatar name={user.displayName} isOnline={user.isOnline} />
              <div className="flex-1">
                <p className="font-medium text-sm">{user.displayName}</p>
                <p className="text-xs capitalize text-slate-500">{user.role}</p>
              </div>
              <Button size="sm" variant="secondary" isLoading={creating === user._id}>
                Chat
              </Button>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
