import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { transactionsApi } from '@/features/transactions/api/transactions.api';
import type {
  CreateTransactionPayload,
  QueryTransactionsParams,
  ReverseTransactionPayload,
  Transaction,
  TransactionAttachment,
  UpdateTransactionMetadataPayload,
} from '@/features/transactions/types/transactions.types';
import type { PaginatedResult } from '@/types/common.types';
import type { UploadableFile } from '@/utils/upload';

export function useTransactions(params?: QueryTransactionsParams) {
  return useQuery<PaginatedResult<Transaction>, AppError>({
    queryKey: queryKeys.transactions.list(params as Record<string, unknown>),
    queryFn: () => transactionsApi.getTransactions(params),
  });
}

export function useTransaction(id: string) {
  return useQuery<Transaction, AppError>({
    queryKey: queryKeys.transactions.detail(id),
    queryFn: () => transactionsApi.getTransaction(id),
    enabled: Boolean(id),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation<Transaction, AppError, CreateTransactionPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return transactionsApi.createTransaction(payload, key);
    },
    onSuccess: (newTx) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
      queryClient.setQueryData(queryKeys.transactions.detail(newTx.id), newTx);
    },
  });
}

export function useReverseTransaction() {
  const queryClient = useQueryClient();

  return useMutation<Transaction, AppError, { id: string; payload: ReverseTransactionPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return transactionsApi.reverseTransaction(id, payload, key);
    },
    onSuccess: (reversedTx) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
      queryClient.setQueryData(queryKeys.transactions.detail(reversedTx.id), reversedTx);
    },
  });
}

export function useUpdateTransactionMetadata() {
  const queryClient = useQueryClient();

  return useMutation<
    Transaction,
    AppError,
    { id: string; payload: UpdateTransactionMetadataPayload }
  >({
    mutationFn: ({ id, payload }) => transactionsApi.updateMetadata(id, payload),
    onSuccess: (updatedTx) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.setQueryData(queryKeys.transactions.detail(updatedTx.id), updatedTx);
    },
  });
}

export function useUploadAttachment() {
  const queryClient = useQueryClient();

  return useMutation<TransactionAttachment, AppError, { id: string; file: UploadableFile }>({
    mutationFn: ({ id, file }) => transactionsApi.uploadAttachment(id, file),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.detail(id) });
    },
  });
}

export function useArchiveTransaction() {
  const queryClient = useQueryClient();

  return useMutation<Transaction, AppError, string>({
    mutationFn: (id) => transactionsApi.archiveTransaction(id),
    onSuccess: (archivedTx) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.setQueryData(queryKeys.transactions.detail(archivedTx.id), archivedTx);
    },
  });
}

export function useUnarchiveTransaction() {
  const queryClient = useQueryClient();

  return useMutation<Transaction, AppError, string>({
    mutationFn: (id) => transactionsApi.unarchiveTransaction(id),
    onSuccess: (unarchivedTx) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.setQueryData(queryKeys.transactions.detail(unarchivedTx.id), unarchivedTx);
    },
  });
}
