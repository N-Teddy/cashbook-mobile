import type { BaseEntityFields, MessageResponse, PaginatedResult } from '@/types/common.types';
import type { FundType } from '@/types/enums';

export interface Fund extends BaseEntityFields {
  profileId: string;
  name: string;
  type: FundType;
  currency: string;
  targetAmount?: number | null;
  currentBalance?: number;
  icon?: string | null;
  color?: string | null;
  notes?: string | null;
  isDefault: boolean;
  archivedAt?: string | null;
}

export interface FundBreakdownAccount {
  accountId: string;
  accountName: string;
  allocatedAmount: number;
}

export interface FundBreakdown {
  fundId: string;
  totalAllocated: number;
  accountBreakdown: FundBreakdownAccount[];
}

export interface QueryFundsParams {
  type?: FundType;
  includeArchived?: boolean;
}

export interface CreateFundPayload {
  name: string;
  type: FundType;
  currency: string;
  targetAmount?: number;
  icon?: string;
  color?: string;
  notes?: string;
  isDefault?: boolean;
}

export interface UpdateFundPayload {
  name?: string;
  targetAmount?: number | null;
  icon?: string | null;
  color?: string | null;
  notes?: string | null;
}

export interface FundTransferPayload {
  sourceFundId: string;
  targetFundId: string;
  amount: number;
  notes?: string;
}

export interface DepositFundPayload {
  accountId: string;
  amount: number;
  date?: string;
  description?: string;
}

export interface WithdrawFundPayload {
  accountId: string;
  amount: number;
  date?: string;
  description?: string;
}

export interface FundStatementParams {
  page?: number;
  limit?: number;
}

export type DeleteFundResult = MessageResponse;
export type FundStatementResult = PaginatedResult<unknown>;
