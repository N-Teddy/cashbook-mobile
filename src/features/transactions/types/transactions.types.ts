import type { BaseEntityFields } from '@/types/common.types';
import type { TransactionType } from '@/types/enums';

export interface TransactionSplitSource {
  id?: string;
  accountId: string;
  amount: number;
}

export interface TransactionAttachment {
  id?: string;
  fileUrl: string;
  type?: string;
  name?: string;
  size?: number;
}

export interface Transaction extends BaseEntityFields {
  profileId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  date: string;
  description?: string | null;
  accountId: string;
  fundId?: string | null;
  collectionId?: string | null;
  placeId?: string | null;
  categoryId?: string | null;
  isReversed: boolean;
  reversesTransactionId?: string | null;
  reversalReason?: string | null;
  metadata?: Record<string, unknown> | null;
  archivedAt?: string | null;
  account?: { id: string; name: string; type: string };
  fund?: { id: string; name: string };
  category?: { id: string; name: string; slug: string; icon?: string; color?: string };
  place?: { id: string; name: string; iconUrl?: string };
  collection?: { id: string; name: string };
  people?: Array<{ id: string; name: string }>;
  tags?: Array<{ id: string; name: string; slug: string }>;
  splitSources?: TransactionSplitSource[];
  attachments?: TransactionAttachment[];
}

export interface QueryTransactionsParams {
  page?: number;
  limit?: number;
  type?: TransactionType;
  accountId?: string;
  fundId?: string;
  collectionId?: string;
  placeId?: string;
  categorySlug?: string;
  personId?: string;
  tagSlug?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  includeArchived?: boolean;
}

export interface CreateTransactionPayload {
  type: TransactionType;
  amount: number;
  currency: string;
  date: string;
  description?: string;
  accountId: string;
  fundId?: string;
  collectionId?: string;
  placeId?: string;
  categorySlug?: string;
  personIds?: string[];
  tagSlugs?: string[];
  splitSources?: Array<{ accountId: string; amount: number }>;
  attachments?: Array<{ fileUrl: string; type?: string }>;
}

export interface ReverseTransactionPayload {
  reason: string;
}

export interface UpdateTransactionMetadataPayload {
  description?: string;
  categorySlug?: string;
  placeId?: string;
  collectionId?: string;
  personIds?: string[];
  tagSlugs?: string[];
}
