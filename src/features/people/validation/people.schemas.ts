import { z } from 'zod';
import { GiftDirection, RepaymentDirection } from '@/types/enums';

export const createPersonSchema = z.object({
  name: z.string().min(1, 'Contact name is required').max(100),
  image: z.string().optional(),
  relationship: z.string().max(50).optional(),
  notes: z.string().optional(),
});

export const updatePersonSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  image: z.string().optional().nullable(),
  relationship: z.string().max(50).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const lendMoneySchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  accountId: z.string().uuid('Invalid account UUID'),
  date: z.string().optional(),
  notes: z.string().optional(),
});

export const borrowMoneySchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  accountId: z.string().uuid('Invalid account UUID'),
  date: z.string().optional(),
  notes: z.string().optional(),
});

export const recordRepaymentSchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  accountId: z.string().uuid('Invalid account UUID'),
  direction: z.nativeEnum(RepaymentDirection),
  date: z.string().optional(),
  notes: z.string().optional(),
});

export const recordGiftSchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  accountId: z.string().uuid('Invalid account UUID'),
  direction: z.nativeEnum(GiftDirection),
  date: z.string().optional(),
  notes: z.string().optional(),
});

export const writeOffDebtSchema = z.object({
  amount: z.number().positive('Amount must be greater than zero').optional(),
  notes: z.string().min(1, 'Explanation for debt write-off is required'),
  date: z.string().optional(),
});

export type CreatePersonSchema = z.infer<typeof createPersonSchema>;
export type UpdatePersonSchema = z.infer<typeof updatePersonSchema>;
export type LendMoneySchema = z.infer<typeof lendMoneySchema>;
export type BorrowMoneySchema = z.infer<typeof borrowMoneySchema>;
export type RecordRepaymentSchema = z.infer<typeof recordRepaymentSchema>;
export type RecordGiftSchema = z.infer<typeof recordGiftSchema>;
export type WriteOffDebtSchema = z.infer<typeof writeOffDebtSchema>;
