import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { AccountType } from '@/types/enums';

export interface Account extends BaseEntityFields {
  profileId: string;
  name: string;
  type: AccountType;
  currency: string;
  accountNumber?: string | null;
  institutionName?: string | null;
  isDefault: boolean;
  icon?: string | null;
  color?: string | null;
  notes?: string | null;
  syncStatus?: string;
  archivedAt?: string | null;
  currentBalance?: number;
}

export interface QueryAccountsParams {
  type?: AccountType;
  includeArchived?: boolean;
}

export interface CreateAccountPayload {
  name: string;
  type: AccountType;
  currency: string;
  accountNumber?: string;
  institutionName?: string;
  isDefault?: boolean;
  initialBalance?: number;
  icon?: string;
  color?: string;
  notes?: string;
}

export interface UpdateAccountPayload {
  name?: string;
  accountNumber?: string;
  institutionName?: string;
  icon?: string;
  color?: string;
  notes?: string;
}

export interface TransferFundsPayload {
  sourceAccountId: string;
  targetAccountId: string;
  amount: number;
  date: string;
  description?: string;
  fee?: number;
}

export interface ReconcileAccountPayload {
  actualBalance: number;
  date?: string;
  notes?: string;
}

export interface AccountStatementParams {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
}

export type DeleteAccountResult = MessageResponse;
