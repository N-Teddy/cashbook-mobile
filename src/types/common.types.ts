import type { PaginationMeta } from '@/api/types/response.types';

export interface BaseEntityFields {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface MessageResponse {
  message: string;
}
