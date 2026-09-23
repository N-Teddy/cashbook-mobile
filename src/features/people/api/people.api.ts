import { apiClient } from '@/api/client/api-client';
import type {
  BorrowMoneyPayload,
  CreatePersonPayload,
  LendMoneyPayload,
  Person,
  PersonDebtSummary,
  QueryPeopleParams,
  RecordGiftPayload,
  RecordRepaymentPayload,
  UpdatePersonPayload,
  WriteOffDebtPayload,
} from '@/features/people/types/people.types';
import type { MessageResponse, PaginatedResult } from '@/types/common.types';
import { createUploadFormData, type UploadableFile } from '@/utils/upload';

export const peopleApi = {
  async getPeople(params?: QueryPeopleParams): Promise<Person[]> {
    const response = await apiClient.get<Person[]>('/people', { params });
    return response.data;
  },

  async getPerson(id: string): Promise<Person> {
    const response = await apiClient.get<Person>(`/people/${id}`);
    return response.data;
  },

  async getDebtSummary(id: string): Promise<PersonDebtSummary> {
    const response = await apiClient.get<PersonDebtSummary>(`/people/${id}/debt-summary`);
    return response.data;
  },

  async createPerson(payload: CreatePersonPayload, idempotencyKey?: string): Promise<Person> {
    const response = await apiClient.post<Person>('/people', payload, { idempotencyKey });
    return response.data;
  },

  async updatePerson(id: string, payload: UpdatePersonPayload): Promise<Person> {
    const response = await apiClient.patch<Person>(`/people/${id}`, payload);
    return response.data;
  },

  async archivePerson(id: string): Promise<Person> {
    const response = await apiClient.post<Person>(`/people/${id}/archive`);
    return response.data;
  },

  async unarchivePerson(id: string): Promise<Person> {
    const response = await apiClient.post<Person>(`/people/${id}/unarchive`);
    return response.data;
  },

  async deletePerson(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/people/${id}`);
    return response.data;
  },

  async uploadAvatar(id: string, file: UploadableFile): Promise<Person> {
    const formData = createUploadFormData(file);
    const response = await apiClient.post<Person>(`/people/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async lend(id: string, payload: LendMoneyPayload, idempotencyKey?: string): Promise<unknown> {
    const response = await apiClient.post(`/people/${id}/lend`, payload, { idempotencyKey });
    return response.data;
  },

  async borrow(id: string, payload: BorrowMoneyPayload, idempotencyKey?: string): Promise<unknown> {
    const response = await apiClient.post(`/people/${id}/borrow`, payload, { idempotencyKey });
    return response.data;
  },

  async repay(
    id: string,
    payload: RecordRepaymentPayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post(`/people/${id}/repay`, payload, { idempotencyKey });
    return response.data;
  },

  async gift(id: string, payload: RecordGiftPayload, idempotencyKey?: string): Promise<unknown> {
    const response = await apiClient.post(`/people/${id}/gift`, payload, { idempotencyKey });
    return response.data;
  },

  async writeOff(
    id: string,
    payload: WriteOffDebtPayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post(`/people/${id}/write-off`, payload, { idempotencyKey });
    return response.data;
  },

  async getPersonTransactions(
    id: string,
    params?: Record<string, unknown>,
  ): Promise<PaginatedResult<unknown>> {
    const response = await apiClient.get<PaginatedResult<unknown>>(`/people/${id}/transactions`, {
      params,
    });
    return response.data;
  },
};
