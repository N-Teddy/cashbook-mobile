import { apiClient } from '@/api/client/api-client';
import type {
  Collection,
  CollectionSummary,
  CreateCollectionPayload,
  QueryCollectionsParams,
  UpdateCollectionPayload,
} from '@/features/collections/types/collections.types';
import type { MessageResponse } from '@/types/common.types';

export const collectionsApi = {
  async getCollections(params?: QueryCollectionsParams): Promise<Collection[]> {
    const response = await apiClient.get<Collection[]>('/collections', { params });
    return response.data;
  },

  async getActiveFocus(): Promise<Collection | null> {
    const response = await apiClient.get<Collection | null>('/collections/focus');
    return response.data;
  },

  async getCollection(id: string): Promise<Collection> {
    const response = await apiClient.get<Collection>(`/collections/${id}`);
    return response.data;
  },

  async getSummary(id: string): Promise<CollectionSummary> {
    const response = await apiClient.get<CollectionSummary>(`/collections/${id}/summary`);
    return response.data;
  },

  async createCollection(
    payload: CreateCollectionPayload,
    idempotencyKey?: string,
  ): Promise<Collection> {
    const response = await apiClient.post<Collection>('/collections', payload, { idempotencyKey });
    return response.data;
  },

  async updateCollection(id: string, payload: UpdateCollectionPayload): Promise<Collection> {
    const response = await apiClient.patch<Collection>(`/collections/${id}`, payload);
    return response.data;
  },

  async deleteCollection(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/collections/${id}`);
    return response.data;
  },

  async activateFocus(id: string): Promise<Collection> {
    const response = await apiClient.post<Collection>(`/collections/${id}/activate-focus`);
    return response.data;
  },

  async deactivateFocus(): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>('/collections/deactivate-focus');
    return response.data;
  },

  async archiveCollection(id: string): Promise<Collection> {
    const response = await apiClient.post<Collection>(`/collections/${id}/archive`);
    return response.data;
  },

  async unarchiveCollection(id: string): Promise<Collection> {
    const response = await apiClient.post<Collection>(`/collections/${id}/unarchive`);
    return response.data;
  },
};
