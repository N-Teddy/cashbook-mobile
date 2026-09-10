import { apiClient } from '@/api/client/api-client';
import type {
  CreateTransactionPayload,
  QueryTransactionsParams,
  ReverseTransactionPayload,
  Transaction,
  TransactionAttachment,
  UpdateTransactionMetadataPayload,
} from '@/features/transactions/types/transactions.types';
import type { PaginatedResult } from '@/types/common.types';
import { createUploadFormData, type UploadableFile } from '@/utils/upload';

export const transactionsApi = {
  async getTransactions(params?: QueryTransactionsParams): Promise<PaginatedResult<Transaction>> {
    const response = await apiClient.get<PaginatedResult<Transaction>>('/transactions', {
      params,
    });
    return response.data;
  },

  async getTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },

  async createTransaction(
    payload: CreateTransactionPayload,
    idempotencyKey?: string,
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>('/transactions', payload, {
      idempotencyKey,
    });
    return response.data;
  },

  async reverseTransaction(
    id: string,
    payload: ReverseTransactionPayload,
    idempotencyKey?: string,
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/transactions/${id}/reverse`, payload, {
      idempotencyKey,
    });
    return response.data;
  },

  async updateMetadata(
    id: string,
    payload: UpdateTransactionMetadataPayload,
  ): Promise<Transaction> {
    const response = await apiClient.patch<Transaction>(`/transactions/${id}/metadata`, payload);
    return response.data;
  },

  async uploadAttachment(id: string, file: UploadableFile): Promise<TransactionAttachment> {
    const formData = createUploadFormData(file);
    const response = await apiClient.post<TransactionAttachment>(
      `/transactions/${id}/attachments`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  async archiveTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/transactions/${id}/archive`);
    return response.data;
  },

  async unarchiveTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(`/transactions/${id}/unarchive`);
    return response.data;
  },
};
