import { apiClient } from '@/api/client/api-client';
import type {
  Category,
  CreateCategoryPayload,
  QueryCategoriesParams,
  ShareEntityPayload,
  UpdateCategoryPayload,
} from '@/features/categories/types/categories.types';
import type { MessageResponse } from '@/types/common.types';

export const categoriesApi = {
  async getCategories(params?: QueryCategoriesParams): Promise<Category[]> {
    const response = await apiClient.get<Category[]>('/categories', { params });
    return response.data;
  },

  async getCategory(slug: string): Promise<Category> {
    const response = await apiClient.get<Category>(`/categories/${slug}`);
    return response.data;
  },

  async createCategory(payload: CreateCategoryPayload): Promise<Category> {
    const response = await apiClient.post<Category>('/categories', payload);
    return response.data;
  },

  async updateCategory(slug: string, payload: UpdateCategoryPayload): Promise<Category> {
    const response = await apiClient.patch<Category>(`/categories/${slug}`, payload);
    return response.data;
  },

  async deleteCategory(slug: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/categories/${slug}`);
    return response.data;
  },

  async shareCategory(slug: string, payload: ShareEntityPayload): Promise<unknown> {
    const response = await apiClient.post(`/categories/${slug}/share`, payload);
    return response.data;
  },

  async unshareCategory(slug: string, targetProfileId: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(
      `/categories/${slug}/share/${targetProfileId}`,
    );
    return response.data;
  },
};
