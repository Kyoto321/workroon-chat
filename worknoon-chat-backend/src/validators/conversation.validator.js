import { z } from 'zod';

export const createConversationSchema = z.object({
  participantId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid participant ID'),
  subject: z.string().max(200).optional(),
});

export const updateConversationSchema = z.object({
  subject: z.string().max(200).optional(),
  isArchived: z.boolean().optional(),
});

export const listConversationsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  archived: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});
