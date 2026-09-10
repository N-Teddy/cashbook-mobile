import { z } from 'zod';
import { FundType } from '@/types/enums';

export const createFundSchema = z.object({
  name: z.string().min(1, 'Fund name is required').max(100),
  type: z.nativeEnum(FundType),
  currency: z.string().length(3, 'Currency code must be 3 characters').toUpperCase(),
  targetAmount: z.number().positive('Target amount must be greater than zero').optional(),
  icon: z.string().max(100).optional(),
  color: z.string().max(30).optional(),
  notes: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export const updateFundSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  targetAmount: z.number().positive().optional().nullable(),
  icon: z.string().max(100).optional().nullable(),
  color: z.string().max(30).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const fundTransferSchema = z
  .object({
    sourceFundId: z.string().uuid('Invalid source fund UUID'),
    targetFundId: z.string().uuid('Invalid target fund UUID'),
    amount: z.number().positive('Transfer amount must be strictly greater than zero'),
    notes: z.string().optional(),
  })
  .refine((data) => data.sourceFundId !== data.targetFundId, {
    message: 'Source and target funds must be different',
    path: ['targetFundId'],
  });

export const depositFundSchema = z.object({
  accountId: z.string().uuid('Invalid account UUID'),
  amount: z.number().positive('Deposit amount must be strictly greater than zero'),
  date: z.string().optional(),
  description: z.string().optional(),
});

export const withdrawFundSchema = z.object({
  accountId: z.string().uuid('Invalid account UUID'),
  amount: z.number().positive('Withdrawal amount must be strictly greater than zero'),
  date: z.string().optional(),
  description: z.string().optional(),
});

export type CreateFundSchema = z.infer<typeof createFundSchema>;
export type UpdateFundSchema = z.infer<typeof updateFundSchema>;
export type FundTransferSchema = z.infer<typeof fundTransferSchema>;
export type DepositFundSchema = z.infer<typeof depositFundSchema>;
export type WithdrawFundSchema = z.infer<typeof withdrawFundSchema>;
