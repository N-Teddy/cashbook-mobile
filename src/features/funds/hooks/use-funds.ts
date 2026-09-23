import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { fundsApi } from '@/features/funds/api/funds.api';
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

export function useFunds(params?: QueryFundsParams) {
  return useQuery<Fund[], AppError>({
    queryKey: queryKeys.funds.list(params as Record<string, unknown>),
    queryFn: () => fundsApi.getFunds(params),
  });
}

export function useFund(id: string) {
  return useQuery<Fund, AppError>({
    queryKey: queryKeys.funds.detail(id),
    queryFn: () => fundsApi.getFund(id),
    enabled: Boolean(id),
  });
}

export function useFundBreakdown(id: string) {
  return useQuery<FundBreakdown, AppError>({
    queryKey: queryKeys.funds.breakdown(id),
    queryFn: () => fundsApi.getBreakdown(id),
    enabled: Boolean(id),
  });
}

export function useCreateFund() {
  const queryClient = useQueryClient();

  return useMutation<Fund, AppError, CreateFundPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return fundsApi.createFund(payload, key);
    },
    onSuccess: (newFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.funds.detail(newFund.id), newFund);
    },
  });
}

export function useUpdateFund() {
  const queryClient = useQueryClient();

  return useMutation<Fund, AppError, { id: string; payload: UpdateFundPayload }>({
    mutationFn: ({ id, payload }) => fundsApi.updateFund(id, payload),
    onSuccess: (updatedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.funds.detail(updatedFund.id), updatedFund);
    },
  });
}

export function useSetDefaultFund() {
  const queryClient = useQueryClient();

  return useMutation<Fund, AppError, string>({
    mutationFn: (id) => fundsApi.setDefaultFund(id),
    onSuccess: (updatedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.setQueryData(queryKeys.funds.detail(updatedFund.id), updatedFund);
    },
  });
}

export function useArchiveFund() {
  const queryClient = useQueryClient();

  return useMutation<Fund, AppError, string>({
    mutationFn: (id) => fundsApi.archiveFund(id),
    onSuccess: (archivedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.funds.detail(archivedFund.id), archivedFund);
    },
  });
}

export function useUnarchiveFund() {
  const queryClient = useQueryClient();

  return useMutation<Fund, AppError, string>({
    mutationFn: (id) => fundsApi.unarchiveFund(id),
    onSuccess: (unarchivedFund) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.funds.detail(unarchivedFund.id), unarchivedFund);
    },
  });
}

export function useDeleteFund() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => fundsApi.deleteFund(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.removeQueries({ queryKey: queryKeys.funds.detail(deletedId) });
    },
  });
}

export function useTransferFund() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { sourceFundId: string; payload: FundTransferPayload }>({
    mutationFn: ({ sourceFundId, payload }) => {
      const key = createIdempotencyKey();
      return fundsApi.transferFund(sourceFundId, payload, key);
    },
    onSuccess: (_, { sourceFundId, payload }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.detail(sourceFundId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.detail(payload.targetFundId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useTransferFundBalance() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, TransferFundBalancePayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return fundsApi.transferFundBalance(payload, key);
    },
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.detail(payload.fromFundId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.detail(payload.toFundId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useDepositFund() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: DepositFundPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return fundsApi.depositFund(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useWithdrawFund() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: WithdrawFundPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return fundsApi.withdrawFund(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useFundStatement(id: string, params?: FundStatementParams) {
  return useQuery<FundStatementResult, AppError>({
    queryKey: queryKeys.funds.statement(id, params as Record<string, unknown>),
    queryFn: () => fundsApi.getStatement(id, params),
    enabled: Boolean(id),
  });
}
