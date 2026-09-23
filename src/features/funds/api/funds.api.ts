import { apiClient } from '@/api/client/api-client';
import type {
  CreateFundPayload,
  DepositFundPayload,
  Fund,
  FundBreakdown,
  FundStatementParams,
  FundStatementResult,
  FundTransferPayload,
  QueryFundsParams,
  TransferFundBalancePayload,
  UpdateFundPayload,
  WithdrawFundPayload,
} from '@/features/funds/types/funds.types';
import type { MessageResponse } from '@/types/common.types';

export const fundsApi = {
  async getFunds(params?: QueryFundsParams): Promise<Fund[]> {
    const response = await apiClient.get<Fund[]>('/funds', { params });
    return response.data;
  },

  async getFund(id: string): Promise<Fund> {
    const response = await apiClient.get<Fund>(`/funds/${id}`);
    return response.data;
  },

  async getBreakdown(id: string): Promise<FundBreakdown> {
    const response = await apiClient.get<FundBreakdown>(`/funds/${id}/breakdown`);
    return response.data;
  },

  async createFund(payload: CreateFundPayload, idempotencyKey?: string): Promise<Fund> {
    const response = await apiClient.post<Fund>('/funds', payload, { idempotencyKey });
    return response.data;
  },

  async updateFund(id: string, payload: UpdateFundPayload): Promise<Fund> {
    const response = await apiClient.patch<Fund>(`/funds/${id}`, payload);
    return response.data;
  },

  async setDefaultFund(id: string): Promise<Fund> {
    const response = await apiClient.post<Fund>(`/funds/${id}/default`);
    return response.data;
  },

  async archiveFund(id: string): Promise<Fund> {
    const response = await apiClient.post<Fund>(`/funds/${id}/archive`);
    return response.data;
  },

  async unarchiveFund(id: string): Promise<Fund> {
    const response = await apiClient.post<Fund>(`/funds/${id}/unarchive`);
    return response.data;
  },

  async deleteFund(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/funds/${id}`);
    return response.data;
  },

  async transferFund(
    sourceFundId: string,
    payload: FundTransferPayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post(`/funds/${sourceFundId}/transfer`, payload, {
      idempotencyKey,
    });
    return response.data;
  },

  async transferFundBalance(
    payload: TransferFundBalancePayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post('/funds/transfer', payload, { idempotencyKey });
    return response.data;
  },

  async depositFund(
    id: string,
    payload: DepositFundPayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post(`/funds/${id}/deposit`, payload, { idempotencyKey });
    return response.data;
  },

  async withdrawFund(
    id: string,
    payload: WithdrawFundPayload,
    idempotencyKey?: string,
  ): Promise<unknown> {
    const response = await apiClient.post(`/funds/${id}/withdraw`, payload, { idempotencyKey });
    return response.data;
  },

  async getStatement(id: string, params?: FundStatementParams): Promise<FundStatementResult> {
    const response = await apiClient.get<FundStatementResult>(`/funds/${id}/statement`, {
      params,
    });
    return response.data;
  },
};
