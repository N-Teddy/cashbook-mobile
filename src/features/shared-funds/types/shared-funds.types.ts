import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { SharedFundStatus } from '@/types/enums';

export type SharedFundEntryType = 'contribution' | 'withdrawal' | 'refund';

export interface SharedFundContribution extends BaseEntityFields {
  sharedFundId: string;
  personId?: string | null;
  person?: {
    id: string;
    name: string;
    image?: string | null;
  } | null;
  contributorProfileId?: string | null;
  contributorProfile?: {
    id: string;
    name?: string;
    email?: string;
  } | null;
  tempContributorName?: string | null;
  contributorName?: string;
  type: SharedFundEntryType;
  accountId?: string | null;
  account?: {
    id: string;
    name: string;
    currency: string;
  } | null;
  refundedContributionId?: string | null;
  amount: number;
  currency: string;
  note?: string | null;
  notes?: string | null;
}

export interface SharedFund extends BaseEntityFields {
  creatorProfileId: string;
  name: string;
  description?: string | null;
  targetAmount?: number | null;
  currentBalance: number;
  totalCollected?: number;
  totalWithdrawn?: number;
  totalRefunded?: number;
  contributorCount?: number;
  status: SharedFundStatus;
  isRefundable: boolean;
  allowWithdrawals: boolean;
  defaultAccountId?: string | null;
  defaultAccount?: {
    id: string;
    name: string;
    currency: string;
  } | null;
  fundId?: string | null;
  fund?: {
    id: string;
    name: string;
  } | null;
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
  targetAmount?: number;
  isRefundable?: boolean;
  allowWithdrawals?: boolean;
  defaultAccountId?: string;
  fundId?: string;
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
  oldTempName: string;
  newTempName: string;
}

export interface PromoteContributorPayload {
  tempContributorName: string;
  personId?: string;
  contributorProfileId?: string;
}

export interface CreateContributionPayload {
  amount: number;
  currency: string;
  accountId?: string;
  personId?: string;
  contributorProfileId?: string;
  tempContributorName?: string;
  note?: string;
}

export interface RecordWithdrawalPayload {
  amount: number;
  currency: string;
  accountId?: string;
  note?: string;
}

export interface RefundContributionPayload {
  accountId?: string;
  note?: string;
}

export type DeleteSharedFundResult = MessageResponse;
