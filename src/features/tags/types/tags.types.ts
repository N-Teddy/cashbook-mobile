import type { BaseEntityFields, MessageResponse } from '@/types/common.types';

export interface Tag extends BaseEntityFields {
  profileId?: string | null;
  name: string;
  slug: string;
  color?: string | null;
  isSystem: boolean;
}

export interface QueryTagsParams {
  isSystem?: boolean;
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
  targetProfileId: string;
}

export type DeleteTagResult = MessageResponse;
