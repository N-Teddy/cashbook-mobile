import { apiClient } from '@/api/client/api-client';
import type {
  Category,
  CategoryShare,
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

  async archiveCategory(slug: string): Promise<Category> {
    const response = await apiClient.post<Category>(`/categories/${slug}/archive`);
    return response.data;
  },

  async unarchiveCategory(slug: string): Promise<Category> {
    const response = await apiClient.post<Category>(`/categories/${slug}/unarchive`);
    return response.data;
  },

  async shareCategory(slug: string, payload: ShareEntityPayload): Promise<CategoryShare[]> {
    const response = await apiClient.post<CategoryShare[]>(`/categories/${slug}/share`, payload);
    return response.data;
  },

  async getCategoryShares(slug: string): Promise<CategoryShare[]> {
    const response = await apiClient.get<CategoryShare[]>(`/categories/${slug}/shares`);
    return response.data;
  },
};
