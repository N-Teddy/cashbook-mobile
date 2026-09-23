import { z } from 'zod';
import { FundType } from '@/types/enums';

export const createFundSchema = z
  .object({
    name: z.string().min(1, 'Fund name is required').max(100),
    type: z.nativeEnum(FundType),
    icon: z.string().max(100).optional(),
    color: z.string().max(30).optional(),
    notes: z.string().max(500).optional(),
    isDefault: z.boolean().optional(),
    initialAmount: z.number().positive('Starting amount must be greater than zero').optional(),
    sourceAccountId: z.string().uuid('Invalid source account').optional(),
    sourceFundId: z.string().uuid('Invalid source fund').optional(),
  })
  .refine(
    (data) => {
      if (data.initialAmount && data.initialAmount > 0) {
        return !!data.sourceAccountId;
      }
      return true;
    },
    {
      message: 'Source account is required when seeding initial cash',
      path: ['sourceAccountId'],
    },
  );

export const updateFundSchema = z.object({
  name: z.string().min(1, 'Fund name cannot be empty').max(100).optional(),
  type: z.nativeEnum(FundType).optional(),
  icon: z.string().max(100).optional().nullable(),
  color: z.string().max(30).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  isDefault: z.boolean().optional(),
});

export const fundTransferSchema = z
  .object({
    sourceFundId: z.string().uuid('Invalid source fund UUID'),
    targetFundId: z.string().uuid('Invalid target fund UUID'),
    amount: z.number().positive('Transfer amount must be strictly greater than zero'),
    notes: z.string().max(300).optional(),
  })
  .refine((data) => data.sourceFundId !== data.targetFundId, {
    message: 'Source and destination funds must be different',
    path: ['targetFundId'],
  });

export const depositFundSchema = z.object({
  accountId: z.string().uuid('Physical account is required'),
  amount: z.number().positive('Deposit amount must be strictly greater than zero'),
  personId: z.string().uuid('Invalid person UUID').optional(),
  categorySlug: z.string().max(150).optional(),
  date: z.string().optional(),
  description: z.string().max(300).optional(),
});

export const withdrawFundSchema = z.object({
  accountId: z.string().uuid('Physical account is required'),
  amount: z.number().positive('Withdrawal amount must be strictly greater than zero'),
  personId: z.string().uuid('Invalid person UUID').optional(),
  categorySlug: z.string().max(150).optional(),
  date: z.string().optional(),
  description: z.string().max(300).optional(),
});

export type CreateFundSchema = z.infer<typeof createFundSchema>;
export type UpdateFundSchema = z.infer<typeof updateFundSchema>;
export type FundTransferSchema = z.infer<typeof fundTransferSchema>;
export type DepositFundSchema = z.infer<typeof depositFundSchema>;
export type WithdrawFundSchema = z.infer<typeof withdrawFundSchema>;
