import { useMemo } from 'react';
import {
  useAccounts,
  useArchiveAccount,
  useCreateAccount,
  useDeleteAccount,
  useSetDefaultAccount,
  useTransferFunds,
  useUpdateAccount,
} from '@/features/accounts/hooks/use-accounts';
import type {
  CreateAccountPayload,
  QueryAccountsParams,
  TransferFundsPayload,
  UpdateAccountPayload,
} from '@/features/accounts/types/accounts.types';
import { add } from '@/utils/decimal';

export function useAccountsViewModel(params?: QueryAccountsParams) {
  const accountsQuery = useAccounts(params);
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();
  const setDefaultMutation = useSetDefaultAccount();
  const archiveMutation = useArchiveAccount();
  const deleteMutation = useDeleteAccount();
  const transferMutation = useTransferFunds();

  const accounts = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data]);

  const defaultAccount = useMemo(
    () => accounts.find((acc) => acc.isDefault) ?? accounts[0] ?? null,
    [accounts],
  );

  const totalBalance = useMemo(() => {
    return accounts.reduce((acc, account) => add(acc, account.currentBalance ?? 0), 0);
  }, [accounts]);

  const isLoading =
    accountsQuery.isLoading ||
    createMutation.isPending ||
    updateMutation.isPending ||
    setDefaultMutation.isPending ||
    archiveMutation.isPending ||
    deleteMutation.isPending ||
    transferMutation.isPending;

  const error =
    accountsQuery.error ||
    createMutation.error ||
    updateMutation.error ||
    setDefaultMutation.error ||
    archiveMutation.error ||
    deleteMutation.error ||
    transferMutation.error ||
    null;

  return {
    accounts,
    defaultAccount,
    totalBalance,
    isLoading,
    isRefreshing: accountsQuery.isRefetching,
    error,
    refresh: accountsQuery.refetch,
    createAccount: (payload: CreateAccountPayload) => createMutation.mutateAsync(payload),
    updateAccount: (id: string, payload: UpdateAccountPayload) =>
      updateMutation.mutateAsync({ id, payload }),
    setDefaultAccount: (id: string) => setDefaultMutation.mutateAsync(id),
    archiveAccount: (id: string) => archiveMutation.mutateAsync(id),
    deleteAccount: (id: string) => deleteMutation.mutateAsync(id),
    transferFunds: (payload: TransferFundsPayload) => transferMutation.mutateAsync(payload),
  };
}
