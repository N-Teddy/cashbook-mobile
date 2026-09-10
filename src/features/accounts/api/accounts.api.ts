import { apiClient } from '@/api/client/api-client';
import type {
  Account,
  AccountStatementParams,
  CreateAccountPayload,
  QueryAccountsParams,
  ReconcileAccountPayload,
  TransferFundsPayload,
  UpdateAccountPayload,
} from '@/features/accounts/types/accounts.types';
import type { MessageResponse, PaginatedResult } from '@/types/common.types';

export const accountsApi = {
  async getAccounts(params?: QueryAccountsParams): Promise<Account[]> {
    const response = await apiClient.get<Account[]>('/accounts', { params });
    return response.data;
  },

  async getAccount(id: string): Promise<Account> {
    const response = await apiClient.get<Account>(`/accounts/${id}`);
    return response.data;
  },

  async createAccount(payload: CreateAccountPayload, idempotencyKey?: string): Promise<Account> {
    const response = await apiClient.post<Account>('/accounts', payload, { idempotencyKey });
    return response.data;
  },

  async updateAccount(id: string, payload: UpdateAccountPayload): Promise<Account> {
    const response = await apiClient.patch<Account>(`/accounts/${id}`, payload);
    return response.data;
  },

  async setDefaultAccount(id: string): Promise<Account> {
    const response = await apiClient.post<Account>(`/accounts/${id}/default`);
    return response.data;
  },

  async archiveAccount(id: string): Promise<Account> {
    const response = await apiClient.post<Account>(`/accounts/${id}/archive`);
    return response.data;
  },

  async unarchiveAccount(id: string): Promise<Account> {
    const response = await apiClient.post<Account>(`/accounts/${id}/unarchive`);
    return response.data;
  },

  async deleteAccount(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/accounts/${id}`);
    return response.data;
  },

  async transferFunds(payload: TransferFundsPayload, idempotencyKey?: string): Promise<unknown> {
    const response = await apiClient.post('/accounts/transfer', payload, { idempotencyKey });
    return response.data;
  },

  async reconcileAccount(
    id: string,
    payload: ReconcileAccountPayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post(`/accounts/${id}/reconcile`, payload, { idempotencyKey });
    return response.data;
  },

  async getAccountStatement(
    id: string,
    params?: AccountStatementParams,
  ): Promise<PaginatedResult<unknown>> {
    const response = await apiClient.get<PaginatedResult<unknown>>(`/accounts/${id}/statement`, {
      params,
    });
    return response.data;
  },
};
