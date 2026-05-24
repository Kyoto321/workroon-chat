'use client';

import { useEffect, useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { useChatSocket } from '@/hooks/useChatSocket';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { ConversationList } from './ConversationList';
import { ChatWindow } from './ChatWindow';
import { cn } from '@/lib/utils/cn';

export function InboxLayout() {
  useChatSocket();
  const loadConversations = useChatStore((s) => s.loadConversations);
  const activeId = useChatStore((s) => s.activeConversationId);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (activeId) setMobileShowChat(true);
  }, [activeId]);

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <AppSidebar />
      <div className="flex min-w-0 flex-1">
        <div
          className={cn(
            'w-full shrink-0 md:w-80 lg:w-96',
            mobileShowChat && activeId ? 'hidden md:block' : 'block'
          )}
        >
          <ConversationList />
        </div>
        <div
          className={cn(
            'min-w-0 flex-1',
            !mobileShowChat || !activeId ? 'hidden md:flex' : 'flex'
          )}
        >
          <ChatWindow onBack={() => setMobileShowChat(false)} />
        </div>
      </div>
    </div>
  );
}
