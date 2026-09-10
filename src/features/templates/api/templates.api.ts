import { apiClient } from '@/api/client/api-client';
import type {
  CreateTemplatePayload,
  ExecuteTemplatePayload,
  ExecuteTemplateResult,
  QueryTemplatesParams,
  Template,
  UpdateTemplatePayload,
} from '@/features/templates/types/templates.types';

export const templatesApi = {
  async getTemplates(params?: QueryTemplatesParams): Promise<Template[]> {
    const response = await apiClient.get<Template[]>('/templates', { params });
    return response.data;
  },

  async getTemplate(id: string): Promise<Template> {
    const response = await apiClient.get<Template>(`/templates/${id}`);
    return response.data;
  },

  async createTemplate(payload: CreateTemplatePayload, idempotencyKey?: string): Promise<Template> {
    const response = await apiClient.post<Template>('/templates', payload, { idempotencyKey });
    return response.data;
  },

  async updateTemplate(id: string, payload: UpdateTemplatePayload): Promise<Template> {
    const response = await apiClient.patch<Template>(`/templates/${id}`, payload);
    return response.data;
  },

  async archiveTemplate(id: string): Promise<Template> {
    const response = await apiClient.delete<Template>(`/templates/${id}`);
    return response.data;
  },

  async executeTemplate(
    id: string,
    payload: ExecuteTemplatePayload,
    idempotencyKey?: string,
  ): Promise<ExecuteTemplateResult> {
    const response = await apiClient.post<ExecuteTemplateResult>(
      `/templates/${id}/execute`,
      payload,
      { idempotencyKey },
    );
    return response.data;
  },
};
