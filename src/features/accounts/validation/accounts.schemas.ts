import { z } from 'zod';
import { AccountType } from '@/types/enums';

export const createAccountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(100),
  type: z.nativeEnum(AccountType),
  currency: z.string().length(3, 'Currency code must be 3 characters').toUpperCase(),
  accountNumber: z.string().max(100).optional(),
  institutionName: z.string().max(100).optional(),
  isDefault: z.boolean().optional(),
  initialBalance: z.number().min(0, 'Initial balance cannot be negative').optional(),
  icon: z.string().max(100).optional(),
  color: z.string().max(30).optional(),
  notes: z.string().optional(),
});

export const updateAccountSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  accountNumber: z.string().max(100).optional().nullable(),
  institutionName: z.string().max(100).optional().nullable(),
  icon: z.string().max(100).optional().nullable(),
  color: z.string().max(30).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const transferFundsSchema = z
  .object({
    sourceAccountId: z.string().uuid('Invalid source account UUID'),
    targetAccountId: z.string().uuid('Invalid target account UUID'),
    amount: z.number().positive('Transfer amount must be strictly greater than zero'),
    date: z
      .string()
      .datetime({ offset: true })
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
    description: z.string().optional(),
    fee: z.number().nonnegative('Fee must be greater than or equal to zero').optional(),
  })
  .refine((data) => data.sourceAccountId !== data.targetAccountId, {
    message: 'Source and target accounts must be different',
    path: ['targetAccountId'],
  });

export const reconcileAccountSchema = z.object({
  actualBalance: z.number(),
  date: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateAccountSchema = z.infer<typeof createAccountSchema>;
export type UpdateAccountSchema = z.infer<typeof updateAccountSchema>;
export type TransferFundsSchema = z.infer<typeof transferFundsSchema>;
export type ReconcileAccountSchema = z.infer<typeof reconcileAccountSchema>;
