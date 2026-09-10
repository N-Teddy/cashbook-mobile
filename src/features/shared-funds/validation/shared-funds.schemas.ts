import { z } from 'zod';
import { SharedFundStatus } from '@/types/enums';

export const createSharedFundSchema = z.object({
  name: z.string().min(1, 'Fund name is required').max(100),
  description: z.string().optional(),
  currency: z.string().length(3, 'Currency code must be 3 characters').toUpperCase(),
  targetAmount: z.number().positive('Target amount must be greater than zero').optional(),
  isRefundable: z.boolean().optional(),
  icon: z.string().max(100).optional(),
  color: z.string().max(30).optional(),
});

export const updateSharedFundSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional().nullable(),
  targetAmount: z.number().positive().optional().nullable(),
  status: z.nativeEnum(SharedFundStatus).optional(),
  icon: z.string().max(100).optional().nullable(),
  color: z.string().max(30).optional().nullable(),
});

export const updateContributorNameSchema = z.object({
  oldName: z.string().min(1, 'Current contributor name is required'),
  newName: z.string().min(1, 'New contributor name is required'),
});

export const promoteContributorSchema = z.object({
  contributorName: z.string().min(1, 'Contributor name is required'),
  targetProfileId: z.string().uuid('Invalid target profile UUID'),
});

export const createContributionSchema = z.object({
  contributorName: z.string().min(1, 'Contributor name is required'),
  amount: z.number().positive('Contribution amount must be greater than zero'),
  notes: z.string().optional(),
  accountId: z.string().uuid('Invalid account UUID').optional(),
});

export const recordWithdrawalSchema = z.object({
  amount: z.number().positive('Withdrawal amount must be greater than zero'),
  destinationAccountId: z.string().uuid('Invalid destination account UUID'),
  notes: z.string().optional(),
});

export type CreateSharedFundSchema = z.infer<typeof createSharedFundSchema>;
export type UpdateSharedFundSchema = z.infer<typeof updateSharedFundSchema>;
export type UpdateContributorNameSchema = z.infer<typeof updateContributorNameSchema>;
export type PromoteContributorSchema = z.infer<typeof promoteContributorSchema>;
export type CreateContributionSchema = z.infer<typeof createContributionSchema>;
export type RecordWithdrawalSchema = z.infer<typeof recordWithdrawalSchema>;
