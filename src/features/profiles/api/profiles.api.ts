import { apiClient } from '@/api/client/api-client';
import type {
  ChangePinPayload,
  CreateProfilePayload,
  Profile,
  ResetPinPayload,
  UpdateProfilePayload,
  VerifyPinPayload,
  VerifyPinResult,
} from '@/features/profiles/types/profiles.types';
import type { MessageResponse } from '@/types/common.types';
import { createUploadFormData, type UploadableFile } from '@/utils/upload';

export const profilesApi = {
  async getProfiles(): Promise<Profile[]> {
    const response = await apiClient.get<Profile[]>('/profiles', {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async getProfile(id: string): Promise<Profile> {
    const response = await apiClient.get<Profile>(`/profiles/${id}`, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async createProfile(payload: CreateProfilePayload): Promise<Profile> {
    const response = await apiClient.post<Profile>('/profiles', payload, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async updateProfile(id: string, payload: UpdateProfilePayload): Promise<Profile> {
    const response = await apiClient.patch<Profile>(`/profiles/${id}`, payload, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async deleteProfile(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/profiles/${id}`, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async setDefaultProfile(id: string): Promise<Profile> {
    const response = await apiClient.post<Profile>(
      `/profiles/${id}/set-default`,
      {},
      {
        _skipProfileHeader: true,
      },
    );
    return response.data;
  },

  async verifyPin(id: string, payload: VerifyPinPayload): Promise<VerifyPinResult> {
    const response = await apiClient.post<VerifyPinResult>(`/profiles/${id}/verify-pin`, payload, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async changePin(id: string, payload: ChangePinPayload): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>(`/profiles/${id}/change-pin`, payload, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async forgotPin(id: string): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>(
      `/profiles/${id}/forgot-pin`,
      {},
      {
        _skipProfileHeader: true,
      },
    );
    return response.data;
  },

  async resetPin(id: string, payload: ResetPinPayload): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>(`/profiles/${id}/reset-pin`, payload, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async uploadAvatar(id: string, file: UploadableFile): Promise<Profile> {
    const formData = createUploadFormData(file);
    const response = await apiClient.post<Profile>(`/profiles/${id}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      _skipProfileHeader: true,
    });
    return response.data;
  },
};
