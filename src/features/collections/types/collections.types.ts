import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { CollectionStatus } from '@/types/enums';

export interface Collection extends BaseEntityFields {
  profileId: string;
  name: string;
  description?: string | null;
  status: CollectionStatus;
  isFocusMode: boolean;
  startDate?: string | null;
  endDate?: string | null;
  color?: string | null;
  icon?: string | null;
  archivedAt?: string | null;
}

export interface CollectionSummary {
  collectionId: string;
  totalIncome: number;
  totalExpense: number;
  netAmount: number;
  transactionCount: number;
}

export interface QueryCollectionsParams {
  status?: CollectionStatus;
  includeArchived?: boolean;
}

export interface CreateCollectionPayload {
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  color?: string;
  icon?: string;
}

export interface UpdateCollectionPayload {
  name?: string;
  description?: string | null;
  status?: CollectionStatus;
  startDate?: string | null;
  endDate?: string | null;
  color?: string | null;
  icon?: string | null;
}

export type DeleteCollectionResult = MessageResponse;
