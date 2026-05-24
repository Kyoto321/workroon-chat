import { z } from 'zod';
import { ALL_ROLES, ROLES } from '../constants/roles.js';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(80),
  role: z.enum(ALL_ROLES).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const wpBridgeSchema = z.object({
  email: z.string().email(),
  displayName: z.string().min(2).max(80),
  wpUserId: z.union([z.string(), z.number()]).optional(),
  role: z.enum(ALL_ROLES).default(ROLES.CUSTOMER),
});
