import { z } from 'zod';
import { TransactionType } from '@/types/enums';

export const createTransactionSplitSourceSchema = z.object({
  accountId: z.string().uuid('Invalid funding account UUID'),
  amount: z.number().positive('Split amount must be greater than zero'),
});

export const createAttachmentSchema = z.object({
  fileUrl: z.string().url('Invalid attachment file URL'),
  type: z.string().optional(),
});

export const createTransactionSchema = z.object({
  type: z.nativeEnum(TransactionType),
  amount: z.number().positive('Transaction amount must be strictly greater than zero'),
  currency: z.string().length(3, 'Currency code must be 3 characters').toUpperCase(),
  date: z
    .string()
    .datetime({ offset: true })
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  description: z.string().optional(),
  accountId: z.string().uuid('Invalid account UUID'),
  fundId: z.string().uuid('Invalid fund UUID').optional(),
  collectionId: z.string().uuid('Invalid collection UUID').optional(),
  placeId: z.string().uuid('Invalid place UUID').optional(),
  categorySlug: z.string().optional(),
  personIds: z.array(z.string().uuid('Invalid person UUID')).optional(),
  tagSlugs: z.array(z.string()).optional(),
  splitSources: z.array(createTransactionSplitSourceSchema).optional(),
  attachments: z.array(createAttachmentSchema).optional(),
});

export const reverseTransactionSchema = z.object({
  reason: z.string().min(3, 'Reversal reason must be at least 3 characters long'),
});

export const updateTransactionMetadataSchema = z.object({
  description: z.string().optional().nullable(),
  categorySlug: z.string().optional().nullable(),
  placeId: z.string().uuid().optional().nullable(),
  collectionId: z.string().uuid().optional().nullable(),
  personIds: z.array(z.string().uuid()).optional(),
  tagSlugs: z.array(z.string()).optional(),
});

export type CreateTransactionSchema = z.infer<typeof createTransactionSchema>;
export type ReverseTransactionSchema = z.infer<typeof reverseTransactionSchema>;
export type UpdateTransactionMetadataSchema = z.infer<typeof updateTransactionMetadataSchema>;
