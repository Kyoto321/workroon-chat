'use client';

import { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { getOtherParticipant } from '@/lib/utils/format';
import type { Message } from '@/types';
import { Avatar } from '@/components/ui/Avatar';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { getSenderId } from './MessageBubble';

interface Props {
  onBack?: () => void;
}

export function ChatWindow({ onBack }: Props) {
  const user = useAuthStore((s) => s.user);
  const activeId = useChatStore((s) => s.activeConversationId);
  const conversations = useChatStore((s) => s.conversations);
  const messagesByConversation = useChatStore((s) => s.messagesByConversation);
  const isLoadingMessages = useChatStore((s) => s.isLoadingMessages);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const typingByConversation = useChatStore((s) => s.typingByConversation);
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversation = conversations.find((c) => c._id === activeId);
  const messages = activeId ? messagesByConversation[activeId] ?? [] : [];
  const other = conversation && user ? getOtherParticipant(conversation, user._id) : null;
  const typing = activeId ? typingByConversation[activeId] ?? [] : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeId]);

  if (!activeId || !conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-surface-elevated/50 p-8 text-center">
        <p className="text-lg font-medium text-slate-600 dark:text-slate-400">
          Select a conversation
        </p>
        <p className="mt-1 text-sm text-slate-500">Or start a new chat from the sidebar</p>
      </div>
    );
  }

  async function handleSend(payload: {
    content: string;
    type?: 'text' | 'file';
    attachments?: Message['attachments'];
  }) {
    if (!user || !activeId) return;
    await sendMessage(activeId, payload, user._id);
  }

  return (
    <div className="flex h-full flex-col bg-surface">
      <header className="flex items-center gap-3 border-b border-surface-border px-4 py-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg p-2 hover:bg-surface-elevated md:hidden"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <Avatar
          name={other?.displayName ?? '?'}
          src={other?.avatar}
          isOnline={other?.isOnline}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{other?.displayName}</h3>
          <p className="text-xs text-slate-500 capitalize">
            {typing.length > 0
              ? 'Typing…'
              : other?.isOnline
                ? 'Online'
                : 'Offline'}
            {conversation.subject ? ` · ${conversation.subject}` : ''}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 scrollbar-thin">
        {isLoadingMessages && (
          <p className="text-center text-sm text-slate-500">Loading messages…</p>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg._id}
            message={msg}
            isOwn={user ? getSenderId(msg) === user._id : false}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <MessageInput conversationId={activeId} onSend={handleSend} />
    </div>
  );
}
