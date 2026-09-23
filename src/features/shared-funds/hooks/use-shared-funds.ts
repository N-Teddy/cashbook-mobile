import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { sharedFundsApi } from '@/features/shared-funds/api/shared-funds.api';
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

export function useSharedFunds(params?: QuerySharedFundsParams) {
  return useQuery<SharedFund[], AppError>({
    queryKey: queryKeys.sharedFunds.list(params as Record<string, unknown>),
    queryFn: () => sharedFundsApi.getSharedFunds(params),
  });
}

export function useSharedFund(id: string) {
  return useQuery<SharedFund, AppError>({
    queryKey: queryKeys.sharedFunds.detail(id),
    queryFn: () => sharedFundsApi.getSharedFund(id),
    enabled: Boolean(id),
  });
}

export function useCreateSharedFund() {
  const queryClient = useQueryClient();

  return useMutation<SharedFund, AppError, CreateSharedFundPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return sharedFundsApi.createSharedFund(payload, key);
    },
    onSuccess: (newFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.setQueryData(queryKeys.sharedFunds.detail(newFund.id), newFund);
    },
  });
}

export function useUpdateSharedFund() {
  const queryClient = useQueryClient();

  return useMutation<SharedFund, AppError, { id: string; payload: UpdateSharedFundPayload }>({
    mutationFn: ({ id, payload }) => sharedFundsApi.updateSharedFund(id, payload),
    onSuccess: (updatedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.setQueryData(queryKeys.sharedFunds.detail(updatedFund.id), updatedFund);
    },
  });
}

export function useUpdateContributorName() {
  const queryClient = useQueryClient();

  return useMutation<
    { message: string; updatedCount: number },
    AppError,
    { id: string; payload: UpdateContributorNamePayload }
  >({
    mutationFn: ({ id, payload }) => sharedFundsApi.updateContributorName(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.detail(id) });
    },
  });
}

export function usePromoteContributor() {
  const queryClient = useQueryClient();

  return useMutation<
    { message: string; promotedCount: number },
    AppError,
    { id: string; payload: PromoteContributorPayload }
  >({
    mutationFn: ({ id, payload }) => sharedFundsApi.promoteContributor(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
    },
  });
}

export function useCancelSharedFund() {
  const queryClient = useQueryClient();

  return useMutation<SharedFund, AppError, string>({
    mutationFn: (id) => sharedFundsApi.cancelSharedFund(id),
    onSuccess: (cancelledFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.setQueryData(queryKeys.sharedFunds.detail(cancelledFund.id), cancelledFund);
    },
  });
}

export function useArchiveSharedFund() {
  const queryClient = useQueryClient();

  return useMutation<SharedFund, AppError, string>({
    mutationFn: (id) => sharedFundsApi.archiveSharedFund(id),
    onSuccess: (archivedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.setQueryData(queryKeys.sharedFunds.detail(archivedFund.id), archivedFund);
    },
  });
}

export function useUnarchiveSharedFund() {
  const queryClient = useQueryClient();

  return useMutation<SharedFund, AppError, string>({
    mutationFn: (id) => sharedFundsApi.unarchiveSharedFund(id),
    onSuccess: (unarchivedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.setQueryData(queryKeys.sharedFunds.detail(unarchivedFund.id), unarchivedFund);
    },
  });
}

export function useDeleteSharedFund() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => sharedFundsApi.deleteSharedFund(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.sharedFunds.detail(deletedId) });
    },
  });
}

export function useAddContribution() {
  const queryClient = useQueryClient();

  return useMutation<
    SharedFundContribution,
    AppError,
    { id: string; payload: CreateContributionPayload }
  >({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return sharedFundsApi.addContribution(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
    },
  });
}

export function useRecordWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation<
    { message: string; sharedFundId: string; amount: number },
    AppError,
    { id: string; payload: RecordWithdrawalPayload }
  >({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return sharedFundsApi.recordWithdrawal(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
    },
  });
}

export function useRefundContribution() {
  const queryClient = useQueryClient();

  return useMutation<
    SharedFundContribution,
    AppError,
    { id: string; contributionId: string; payload: { accountId?: string; note?: string } }
  >({
    mutationFn: ({ id, contributionId, payload }) =>
      sharedFundsApi.refundContribution(id, contributionId, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.sharedFunds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
    },
  });
}
