import { z } from 'zod';
import { TransactionType } from '@/types/enums';

export const createTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required').max(100),
  type: z.nativeEnum(TransactionType),
  currency: z.string().length(3, 'Currency code must be 3 characters').toUpperCase(),
  amount: z.number().positive().optional(),
  description: z.string().optional(),
  accountId: z.string().uuid().optional(),
  fundId: z.string().uuid().optional(),
  collectionId: z.string().uuid().optional(),
  placeId: z.string().uuid().optional(),
  categorySlug: z.string().optional(),
  personIds: z.array(z.string().uuid()).optional(),
  tagSlugs: z.array(z.string()).optional(),
});

export const updateTemplateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.nativeEnum(TransactionType).optional(),
  amount: z.number().positive().optional().nullable(),
  description: z.string().optional().nullable(),
  accountId: z.string().uuid().optional().nullable(),
  fundId: z.string().uuid().optional().nullable(),
  collectionId: z.string().uuid().optional().nullable(),
  placeId: z.string().uuid().optional().nullable(),
  categorySlug: z.string().optional().nullable(),
  personIds: z.array(z.string().uuid()).optional(),
  tagSlugs: z.array(z.string()).optional(),
});

export const executeTemplateSchema = z.object({
  date: z.string().optional(),
  overrideAmount: z.number().positive().optional(),
  overrideAccountId: z.string().uuid().optional(),
});

export type CreateTemplateSchema = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateSchema = z.infer<typeof updateTemplateSchema>;
export type ExecuteTemplateSchema = z.infer<typeof executeTemplateSchema>;
