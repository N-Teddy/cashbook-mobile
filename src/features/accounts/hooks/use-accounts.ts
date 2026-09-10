import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { accountsApi } from '@/features/accounts/api/accounts.api';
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

export function useAccounts(params?: QueryAccountsParams) {
  return useQuery<Account[], AppError>({
    queryKey: queryKeys.accounts.list(params as Record<string, unknown>),
    queryFn: () => accountsApi.getAccounts(params),
  });
}

export function useAccount(id: string) {
  return useQuery<Account, AppError>({
    queryKey: queryKeys.accounts.detail(id),
    queryFn: () => accountsApi.getAccount(id),
    enabled: Boolean(id),
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();

  return useMutation<Account, AppError, CreateAccountPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return accountsApi.createAccount(payload, key);
    },
    onSuccess: (newAccount) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.accounts.detail(newAccount.id), newAccount);
    },
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();

  return useMutation<Account, AppError, { id: string; payload: UpdateAccountPayload }>({
    mutationFn: ({ id, payload }) => accountsApi.updateAccount(id, payload),
    onSuccess: (updatedAccount) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.accounts.detail(updatedAccount.id), updatedAccount);
    },
  });
}

export function useSetDefaultAccount() {
  const queryClient = useQueryClient();

  return useMutation<Account, AppError, string>({
    mutationFn: (id) => accountsApi.setDefaultAccount(id),
    onSuccess: (updatedAccount) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.setQueryData(queryKeys.accounts.detail(updatedAccount.id), updatedAccount);
    },
  });
}

export function useArchiveAccount() {
  const queryClient = useQueryClient();

  return useMutation<Account, AppError, string>({
    mutationFn: (id) => accountsApi.archiveAccount(id),
    onSuccess: (archivedAccount) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.accounts.detail(archivedAccount.id), archivedAccount);
    },
  });
}

export function useUnarchiveAccount() {
  const queryClient = useQueryClient();

  return useMutation<Account, AppError, string>({
    mutationFn: (id) => accountsApi.unarchiveAccount(id),
    onSuccess: (unarchivedAccount) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.setQueryData(queryKeys.accounts.detail(unarchivedAccount.id), unarchivedAccount);
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => accountsApi.deleteAccount(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      queryClient.removeQueries({ queryKey: queryKeys.accounts.detail(deletedId) });
    },
  });
}

export function useTransferFunds() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, TransferFundsPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return accountsApi.transferFunds(payload, key);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useReconcileAccount() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: ReconcileAccountPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return accountsApi.reconcileAccount(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useAccountStatement(id: string, params?: AccountStatementParams) {
  return useQuery<PaginatedResult<unknown>, AppError>({
    queryKey: queryKeys.accounts.statement(id, params as Record<string, unknown>),
    queryFn: () => accountsApi.getAccountStatement(id, params),
    enabled: Boolean(id),
  });
}
