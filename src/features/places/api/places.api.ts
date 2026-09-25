import { apiClient } from '@/api/client/api-client';
import type {
  CreatePlacePayload,
  Place,
  PlaceSummary,
  QueryPlacesParams,
  UpdatePlacePayload,
} from '@/features/places/types/places.types';
import type { MessageResponse } from '@/types/common.types';
import { createUploadFormData, type UploadableFile } from '@/utils/upload';

export const placesApi = {
  async getPlaces(params?: QueryPlacesParams): Promise<Place[]> {
    const response = await apiClient.get<Place[]>('/places', { params });
    return response.data;
  },

  async getPlace(id: string): Promise<Place> {
    const response = await apiClient.get<Place>(`/places/${id}`);
    return response.data;
  },

  async getPlaceSummary(id: string): Promise<PlaceSummary> {
    const response = await apiClient.get<PlaceSummary>(`/places/${id}/summary`);
    return response.data;
  },

  async createPlace(payload: CreatePlacePayload, idempotencyKey?: string): Promise<Place> {
    const response = await apiClient.post<Place>('/places', payload, { idempotencyKey });
    return response.data;
  },

  async updatePlace(id: string, payload: UpdatePlacePayload): Promise<Place> {
    const response = await apiClient.patch<Place>(`/places/${id}`, payload);
    return response.data;
  },

  async archivePlace(id: string): Promise<Place> {
    const response = await apiClient.post<Place>(`/places/${id}/archive`);
    return response.data;
  },

  async unarchivePlace(id: string): Promise<Place> {
    const response = await apiClient.post<Place>(`/places/${id}/unarchive`);
    return response.data;
  },

  async deletePlace(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/places/${id}`);
    return response.data;
  },

  async uploadImage(id: string, file: UploadableFile): Promise<Place> {
    const formData = createUploadFormData(file);
    const response = await apiClient.post<Place>(`/places/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async uploadIcon(id: string, file: UploadableFile): Promise<Place> {
    return this.uploadImage(id, file);
  },
};
