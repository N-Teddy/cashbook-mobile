import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { GiftDirection, RepaymentDirection } from '@/types/enums';

export interface Person extends BaseEntityFields {
  profileId: string;
  name: string;
  image?: string | null;
  relationship?: string | null;
  notes?: string | null;
  syncStatus?: string;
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
  image?: string;
  relationship?: string;
  notes?: string;
}

export interface UpdatePersonPayload {
  name?: string;
  image?: string | null;
  relationship?: string | null;
  notes?: string | null;
}

export interface LendMoneyPayload {
  accountId: string;
  amount: number;
  date?: string;
  notes?: string;
}

export interface BorrowMoneyPayload {
  accountId: string;
  amount: number;
  date?: string;
  notes?: string;
}

export interface RecordRepaymentPayload {
  accountId: string;
  amount: number;
  direction: RepaymentDirection;
  date?: string;
  notes?: string;
}

export interface RecordGiftPayload {
  accountId: string;
  amount: number;
  direction: GiftDirection;
  date?: string;
  notes?: string;
}

export interface WriteOffDebtPayload {
  amount?: number;
  notes: string;
  date?: string;
}

export interface DeviceContactItem {
  id: string;
  name: string;
  phoneNumber?: string;
  email?: string;
  imageUri?: string;
}

export type DeletePersonResult = MessageResponse;
