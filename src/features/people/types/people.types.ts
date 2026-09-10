import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { GiftDirection, RepaymentDirection } from '@/types/enums';

export interface Person extends BaseEntityFields {
  profileId: string;
  name: string;
  phoneNumber?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  notes?: string | null;
  archivedAt?: string | null;
}

export interface PersonDebtSummary {
  personId: string;
  name: string;
  totalLent: number;
  totalBorrowed: number;
  totalRepaid: number;
  totalWrittenOff: number;
  netBalance: number; // Positive = Contact owes user, Negative = User owes contact
}

export interface QueryPeopleParams {
  includeArchived?: boolean;
  search?: string;
}

export interface CreatePersonPayload {
  name: string;
  phoneNumber?: string;
  email?: string;
  avatarUrl?: string;
  notes?: string;
}

export interface UpdatePersonPayload {
  name?: string;
  phoneNumber?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  notes?: string | null;
}

export interface LendMoneyPayload {
  amount: number;
  accountId: string;
  date?: string;
  description?: string;
  dueDate?: string;
}

export interface BorrowMoneyPayload {
  amount: number;
  accountId: string;
  date?: string;
  description?: string;
  dueDate?: string;
}

export interface RecordRepaymentPayload {
  amount: number;
  accountId: string;
  direction: RepaymentDirection;
  date?: string;
  description?: string;
}

export interface RecordGiftPayload {
  amount: number;
  accountId: string;
  direction: GiftDirection;
  date?: string;
  description?: string;
}

export interface WriteOffDebtPayload {
  amount: number;
  notes?: string;
}

export type DeletePersonResult = MessageResponse;
