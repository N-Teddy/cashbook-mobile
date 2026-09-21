import type { BaseEntityFields, MessageResponse } from '@/types/common.types';
import type { CategoryType } from '@/types/enums';

export interface Category extends BaseEntityFields {
  profileId?: string | null;
  name: string;
  slug: string;
  type: CategoryType;
  icon?: string | null;
  color?: string | null;
  isSystem?: boolean;
  parentSlug?: string | null;
  archivedAt?: string | null;
}

export interface QueryCategoriesParams {
  type?: CategoryType;
  isSystem?: boolean;
  includeArchived?: boolean;
}

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
  type: CategoryType;
  icon?: string;
  color?: string;
  parentSlug?: string;
}

export interface UpdateCategoryPayload {
  name?: string;
  type?: CategoryType;
  icon?: string | null;
  color?: string | null;
  parentSlug?: string | null;
}

export interface ShareEntityPayload {
  targetProfileIds: string[];
}

export interface CategoryShare {
  id: string;
  categorySlug: string;
  targetProfileId: string;
  createdAt: string;
  targetProfile?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

export type DeleteCategoryResult = MessageResponse;
