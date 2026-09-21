import type { BaseEntityFields, MessageResponse } from '@/types/common.types';

export interface Tag extends BaseEntityFields {
  profileId?: string | null;
  name: string;
  slug: string;
  color?: string | null;
  isSystem?: boolean;
  archivedAt?: string | null;
}

export interface QueryTagsParams {
  isSystem?: boolean;
  includeArchived?: boolean;
}

export interface CreateTagPayload {
  name: string;
  slug?: string;
  color?: string;
}

export interface UpdateTagPayload {
  name?: string;
  color?: string | null;
}

export interface ShareTagPayload {
  targetProfileIds: string[];
}

export interface TagShare {
  id: string;
  tagSlug: string;
  targetProfileId: string;
  createdAt: string;
  targetProfile?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

export type DeleteTagResult = MessageResponse;
