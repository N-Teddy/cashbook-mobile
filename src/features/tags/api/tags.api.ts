import { apiClient } from '@/api/client/api-client';
import type {
  CreateTagPayload,
  QueryTagsParams,
  ShareTagPayload,
  Tag,
  UpdateTagPayload,
} from '@/features/tags/types/tags.types';
import type { MessageResponse } from '@/types/common.types';

export const tagsApi = {
  async getTags(params?: QueryTagsParams): Promise<Tag[]> {
    const response = await apiClient.get<Tag[]>('/tags', { params });
    return response.data;
  },

  async getTag(slug: string): Promise<Tag> {
    const response = await apiClient.get<Tag>(`/tags/${slug}`);
    return response.data;
  },

  async createTag(payload: CreateTagPayload): Promise<Tag> {
    const response = await apiClient.post<Tag>('/tags', payload);
    return response.data;
  },

  async updateTag(slug: string, payload: UpdateTagPayload): Promise<Tag> {
    const response = await apiClient.patch<Tag>(`/tags/${slug}`, payload);
    return response.data;
  },

  async deleteTag(slug: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/tags/${slug}`);
    return response.data;
  },

  async shareTag(slug: string, payload: ShareTagPayload): Promise<unknown> {
    const response = await apiClient.post(`/tags/${slug}/share`, payload);
    return response.data;
  },

  async unshareTag(slug: string, targetProfileId: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(
      `/tags/${slug}/share/${targetProfileId}`,
    );
    return response.data;
  },
};
