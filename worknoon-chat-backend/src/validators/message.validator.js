import { z } from 'zod';

const attachmentSchema = z.object({
  url: z.string().url(),
  filename: z.string(),
  mimeType: z.string(),
  size: z.number().positive(),
});

export const createMessageSchema = z
  .object({
    content: z.string().max(10000).default(''),
    type: z.enum(['text', 'file', 'system']).default('text'),
    attachments: z.array(attachmentSchema).optional(),
  })
  .refine((data) => data.content.trim().length > 0 || (data.attachments?.length ?? 0) > 0, {
    message: 'Message content or attachment is required',
  });

export const listMessagesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.string().optional(),
});

export const markReadSchema = z.object({
  messageIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).optional(),
});
