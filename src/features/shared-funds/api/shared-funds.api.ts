import { apiClient } from '@/api/client/api-client';
import type {
  CreateContributionPayload,
  CreateSharedFundPayload,
  PromoteContributorPayload,
  QuerySharedFundsParams,
  RecordWithdrawalPayload,
  SharedFund,
  SharedFundContribution,
  UpdateContributorNamePayload,
  UpdateSharedFundPayload,
} from '@/features/shared-funds/types/shared-funds.types';
import type { MessageResponse } from '@/types/common.types';

export const sharedFundsApi = {
  async getSharedFunds(params?: QuerySharedFundsParams): Promise<SharedFund[]> {
    const response = await apiClient.get<SharedFund[]>('/shared-funds', { params });
    return response.data;
  },

  async getSharedFund(id: string): Promise<SharedFund> {
    const response = await apiClient.get<SharedFund>(`/shared-funds/${id}`);
    return response.data;
  },

  async createSharedFund(
    payload: CreateSharedFundPayload,
    idempotencyKey?: string,
  ): Promise<SharedFund> {
    const response = await apiClient.post<SharedFund>('/shared-funds', payload, {
      idempotencyKey,
    });
    return response.data;
  },

  async updateSharedFund(id: string, payload: UpdateSharedFundPayload): Promise<SharedFund> {
    const response = await apiClient.patch<SharedFund>(`/shared-funds/${id}`, payload);
    return response.data;
  },

  async updateContributorName(
    id: string,
    payload: UpdateContributorNamePayload,
  ): Promise<{ message: string; updatedCount: number }> {
    const response = await apiClient.patch<{ message: string; updatedCount: number }>(
      `/shared-funds/${id}/contributor-name`,
      payload,
    );
    return response.data;
  },

  async promoteContributor(
    id: string,
    payload: PromoteContributorPayload,
  ): Promise<{ message: string; promotedCount: number }> {
    const response = await apiClient.post<{ message: string; promotedCount: number }>(
      `/shared-funds/${id}/promote-contributor`,
      payload,
    );
    return response.data;
  },

  async cancelSharedFund(id: string): Promise<SharedFund> {
    const response = await apiClient.post<SharedFund>(`/shared-funds/${id}/cancel`);
    return response.data;
  },

  async archiveSharedFund(id: string): Promise<SharedFund> {
    const response = await apiClient.post<SharedFund>(`/shared-funds/${id}/archive`);
    return response.data;
  },

  async unarchiveSharedFund(id: string): Promise<SharedFund> {
    const response = await apiClient.post<SharedFund>(`/shared-funds/${id}/unarchive`);
    return response.data;
  },

  async deleteSharedFund(id: string): Promise<MessageResponse> {
    const response = await apiClient.delete<MessageResponse>(`/shared-funds/${id}`);
    return response.data;
  },

  async addContribution(
    id: string,
    payload: CreateContributionPayload,
    idempotencyKey?: string,
  ): Promise<SharedFundContribution> {
    const response = await apiClient.post<SharedFundContribution>(
      `/shared-funds/${id}/contributions`,
      payload,
      { idempotencyKey },
    );
    return response.data;
  },

  async recordWithdrawal(
    id: string,
    payload: RecordWithdrawalPayload,
    idempotencyKey?: string,
  ): Promise<{ message: string; sharedFundId: string; amount: number }> {
    const response = await apiClient.post<{
      message: string;
      sharedFundId: string;
      amount: number;
    }>(`/shared-funds/${id}/withdrawals`, payload, { idempotencyKey });
    return response.data;
  },

  async refundContribution(
    id: string,
    contributionId: string,
    payload: { accountId?: string; note?: string },
  ): Promise<SharedFundContribution> {
    const response = await apiClient.post<SharedFundContribution>(
      `/shared-funds/${id}/contributions/${contributionId}/refund`,
      payload,
    );
    return response.data;
  },
};
