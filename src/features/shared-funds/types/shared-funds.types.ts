import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { SharedFundStatus } from '@/types/enums';

export interface SharedFundContribution extends BaseEntityFields {
  sharedFundId: string;
  contributorName: string;
  contributorProfileId?: string | null;
  amount: number;
  currency: string;
  notes?: string | null;
}

export interface SharedFund extends BaseEntityFields {
  profileId: string;
  name: string;
  description?: string | null;
  currency: string;
  targetAmount?: number | null;
  currentBalance: number;
  status: SharedFundStatus;
  isRefundable: boolean;
  icon?: string | null;
  color?: string | null;
  archivedAt?: string | null;
  contributions?: SharedFundContribution[];
}

export interface QuerySharedFundsParams {
  status?: SharedFundStatus;
  includeArchived?: boolean;
}

export interface CreateSharedFundPayload {
  name: string;
  description?: string;
  currency: string;
  targetAmount?: number;
  isRefundable?: boolean;
  icon?: string;
  color?: string;
}

export interface UpdateSharedFundPayload {
  name?: string;
  description?: string;
  targetAmount?: number | null;
  status?: SharedFundStatus;
  icon?: string | null;
  color?: string | null;
}

export interface UpdateContributorNamePayload {
  oldName: string;
  newName: string;
}

export interface PromoteContributorPayload {
  contributorName: string;
  targetProfileId: string;
}

export interface CreateContributionPayload {
  contributorName: string;
  amount: number;
  notes?: string;
  accountId?: string;
}

export interface RecordWithdrawalPayload {
  amount: number;
  destinationAccountId: string;
  notes?: string;
}

export type DeleteSharedFundResult = MessageResponse;
