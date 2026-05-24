'use client';

import { useState, useRef, useCallback } from 'react';
import { Paperclip, Send } from 'lucide-react';
import { getSocket, SOCKET_EVENTS } from '@/lib/socket/client';
import { uploadFile } from '@/lib/api/uploads';

interface SendPayload {
  content: string;
  type?: 'text' | 'file';
  attachments?: {
    url: string;
    filename: string;
    mimeType: string;
    size: number;
  }[];
}

interface Props {
  conversationId: string;
  onSend: (payload: SendPayload) => Promise<void>;
  disabled?: boolean;
}

const ACCEPT = 'image/jpeg,image/png,image/gif,image/webp,application/pdf';

export function MessageInput({ conversationId, onSend, disabled }: Props) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emitTyping = useCallback(
    (isTyping: boolean) => {
      const socket = getSocket();
      if (!socket?.connected) return;
      socket.emit(
        isTyping ? SOCKET_EVENTS.TYPING_START : SOCKET_EVENTS.TYPING_STOP,
        { conversationId }
      );
    },
    [conversationId]
  );

  function handleChange(value: string) {
    setText(value);
    emitTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => emitTyping(false), 2000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending || uploading) return;

    setSending(true);
    emitTyping(false);
    setText('');

    try {
      await onSend({ content, type: 'text' });
    } finally {
      setSending(false);
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || sending || uploading) return;

    setUploading(true);
    emitTyping(false);

    try {
      const uploaded = await uploadFile(file);
      await onSend({
        content: file.name,
        type: 'file',
        attachments: [uploaded],
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 border-t border-surface-border bg-surface p-4"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={handleFileSelect}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || sending || uploading}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-surface-border text-slate-500 transition hover:bg-surface-elevated disabled:opacity-50"
        aria-label="Attach file"
      >
        <Paperclip className="h-5 w-5" />
      </button>
      <textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
        placeholder={uploading ? 'Uploading…' : 'Type a message…'}
        rows={1}
        disabled={disabled || sending || uploading}
        className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-surface-border bg-surface-elevated px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
      />
      <button
        type="submit"
        disabled={!text.trim() || disabled || sending || uploading}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-50"
      >
        <Send className="h-5 w-5" />
      </button>
    </form>
  );
}
