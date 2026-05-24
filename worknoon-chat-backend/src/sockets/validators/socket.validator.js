import { z } from 'zod';

export const conversationJoinSchema = z.object({
  conversationId: z.string().regex(/^[a-f\d]{24}$/i),
});

const attachmentSchema = z.object({
  url: z.string().url(),
  filename: z.string(),
  mimeType: z.string(),
  size: z.number().positive(),
});

export const messageSendSchema = z
  .object({
    conversationId: z.string().regex(/^[a-f\d]{24}$/i),
    content: z.string().max(10000).default(''),
    type: z.enum(['text', 'file', 'system']).default('text'),
    attachments: z.array(attachmentSchema).optional(),
  })
  .refine((data) => data.content.trim().length > 0 || (data.attachments?.length ?? 0) > 0, {
    message: 'Message content or attachment is required',
  });

export const messageReadSchema = z.object({
  conversationId: z.string().regex(/^[a-f\d]{24}$/i),
  messageIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).optional(),
});

export const typingSchema = z.object({
  conversationId: z.string().regex(/^[a-f\d]{24}$/i),
});

export function parseSocketPayload(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const err = new Error('Validation failed');
    err.errors = errors;
    throw err;
  }
  return result.data;
}
