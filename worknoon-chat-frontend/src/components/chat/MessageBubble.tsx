'use client';

import { FileText, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatMessageTime } from '@/lib/utils/format';
import type { Message } from '@/types';

interface Props {
  message: Message;
  isOwn: boolean;
}

function getSenderId(message: Message): string {
  return typeof message.senderId === 'string' ? message.senderId : message.senderId._id;
}

export function MessageBubble({ message, isOwn }: Props) {
  const attachment = message.attachments?.[0];
  const isImage = attachment?.mimeType.startsWith('image/');

  return (
    <div className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm',
          isOwn
            ? 'rounded-br-md bg-brand-600 text-white'
            : 'rounded-bl-md border border-surface-border bg-surface-elevated',
          message._optimistic && 'opacity-70'
        )}
      >
        {attachment && isImage && (
          <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="mb-2 block">
            <img
              src={attachment.url}
              alt={attachment.filename}
              className="max-h-48 rounded-lg object-cover"
            />
          </a>
        )}

        {attachment && !isImage && (
          <a
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'mb-2 flex items-center gap-2 rounded-lg p-2 text-sm',
              isOwn ? 'bg-brand-700/50' : 'bg-surface'
            )}
          >
            <FileText className="h-5 w-5 shrink-0" />
            <span className="truncate">{attachment.filename}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
          </a>
        )}

        {message.type !== 'file' && (
          <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
        )}

        {message.type === 'file' && !attachment && (
          <p className="text-sm">{message.content}</p>
        )}

        <p
          className={cn(
            'mt-1 text-right text-[10px]',
            isOwn ? 'text-brand-100' : 'text-slate-400'
          )}
        >
          {formatMessageTime(message.createdAt)}
          {message._optimistic && ' · Sending'}
        </p>
      </div>
    </div>
  );
}

export { getSenderId };
