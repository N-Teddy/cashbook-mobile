import type { Transaction } from '@/features/transactions/types/transactions.types';
import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { TransactionType } from '@/types/enums';

export interface Template extends BaseEntityFields {
  profileId: string;
  name: string;
  type: TransactionType;
  amount?: number | null;
  currency: string;
  description?: string | null;
  accountId?: string | null;
  fundId?: string | null;
  collectionId?: string | null;
  placeId?: string | null;
  categorySlug?: string | null;
  personIds?: string[] | null;
  tagSlugs?: string[] | null;
  archivedAt?: string | null;
}

export interface QueryTemplatesParams {
  includeArchived?: boolean;
}

export interface CreateTemplatePayload {
  name: string;
  type: TransactionType;
  currency: string;
  amount?: number;
  description?: string;
  accountId?: string;
  fundId?: string;
  collectionId?: string;
  placeId?: string;
  categorySlug?: string;
  personIds?: string[];
  tagSlugs?: string[];
}

export interface UpdateTemplatePayload {
  name?: string;
  type?: TransactionType;
  amount?: number | null;
  description?: string | null;
  accountId?: string | null;
  fundId?: string | null;
  collectionId?: string | null;
  placeId?: string | null;
  categorySlug?: string | null;
  personIds?: string[];
  tagSlugs?: string[];
}

export interface ExecuteTemplatePayload {
  date?: string;
  overrideAmount?: number;
  overrideAccountId?: string;
}

export type ExecuteTemplateResult = Transaction;
export type DeleteTemplateResult = MessageResponse;
