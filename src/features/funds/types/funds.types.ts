import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { FundType } from '@/types/enums';

export interface Fund extends BaseEntityFields {
  profileId: string;
  name: string;
  type: FundType;
  currency?: string;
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
  isDefault?: boolean;
  icon?: string;
  color?: string;
  notes?: string;
  initialAmount?: number;
  sourceAccountId?: string;
  sourceFundId?: string;
}

export interface UpdateFundPayload {
  name?: string;
  type?: FundType;
  isDefault?: boolean;
  icon?: string | null;
  color?: string | null;
  notes?: string | null;
}

export interface FundTransferPayload {
  targetFundId: string;
  amount: number;
  notes?: string;
}

export interface TransferFundBalancePayload {
  fromFundId: string;
  toFundId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  date?: string;
  description?: string;
}

export interface DepositFundPayload {
  accountId: string;
  amount: number;
  personId?: string;
  categorySlug?: string;
  date?: string;
  description?: string;
}

export interface WithdrawFundPayload {
  accountId: string;
  amount: number;
  personId?: string;
  categorySlug?: string;
  date?: string;
  description?: string;
}

export interface FundStatementParams {
  page?: number;
  limit?: number;
}

export interface FundStatementAccountItem {
  accountId: string;
  accountName: string;
  currency: string;
  balanceInFund: number;
}

export interface FundStatementTransaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  date: string;
  description?: string | null;
  categorySlug?: string | null;
  accountId: string;
  account?: {
    id: string;
    name: string;
  } | null;
  people?: Array<{
    id: string;
    name: string;
  }>;
}

export interface FundStatementResult {
  fund: {
    id: string;
    name: string;
    type: FundType;
    notes?: string | null;
    icon?: string | null;
    color?: string | null;
  };
  metrics: {
    totalBalance: number;
    accountBreakdown: FundStatementAccountItem[];
  };
  transactions: {
    data: FundStatementTransaction[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export type DeleteFundResult = MessageResponse;
