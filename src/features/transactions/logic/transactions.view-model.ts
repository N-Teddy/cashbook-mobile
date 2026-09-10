import { useMemo } from 'react';
import {
  useArchiveTransaction,
  useCreateTransaction,
  useReverseTransaction,
  useTransactions,
  useUpdateTransactionMetadata,
  useUploadAttachment,
} from '@/features/transactions/hooks/use-transactions';
import type {
  CreateTransactionPayload,
  QueryTransactionsParams,
  ReverseTransactionPayload,
  UpdateTransactionMetadataPayload,
} from '@/features/transactions/types/transactions.types';
import { TransactionType } from '@/types/enums';
import { add } from '@/utils/decimal';
import type { UploadableFile } from '@/utils/upload';

export function useTransactionsViewModel(params?: QueryTransactionsParams) {
  const transactionsQuery = useTransactions(params);
  const createMutation = useCreateTransaction();
  const reverseMutation = useReverseTransaction();
  const updateMetadataMutation = useUpdateTransactionMetadata();
  const uploadAttachmentMutation = useUploadAttachment();
  const archiveMutation = useArchiveTransaction();

  const transactions = useMemo(
    () => transactionsQuery.data?.items ?? [],
    [transactionsQuery.data?.items],
  );

  const paginationMeta = useMemo(
    () => transactionsQuery.data?.meta,
    [transactionsQuery.data?.meta],
  );

  const { totalInflow, totalOutflow } = useMemo(() => {
    let inflow = 0;
    let outflow = 0;

    for (const tx of transactions) {
      if (tx.isReversed) continue;
      if (tx.type === TransactionType.INCOME) {
        inflow = add(inflow, tx.amount);
      } else if (tx.type === TransactionType.EXPENSE) {
        outflow = add(outflow, tx.amount);
      }
    }

    return { totalInflow: inflow, totalOutflow: outflow };
  }, [transactions]);

  const isLoading =
    transactionsQuery.isLoading ||
    createMutation.isPending ||
    reverseMutation.isPending ||
    updateMetadataMutation.isPending ||
    uploadAttachmentMutation.isPending ||
    archiveMutation.isPending;

  const error =
    transactionsQuery.error ||
    createMutation.error ||
    reverseMutation.error ||
    updateMetadataMutation.error ||
    uploadAttachmentMutation.error ||
    archiveMutation.error ||
    null;

  return {
    transactions,
    paginationMeta,
    totalInflow,
    totalOutflow,
    isLoading,
    isRefreshing: transactionsQuery.isRefetching,
    error,
    refresh: transactionsQuery.refetch,
    createTransaction: (payload: CreateTransactionPayload) => createMutation.mutateAsync(payload),
    reverseTransaction: (id: string, payload: ReverseTransactionPayload) =>
      reverseMutation.mutateAsync({ id, payload }),
    updateMetadata: (id: string, payload: UpdateTransactionMetadataPayload) =>
      updateMetadataMutation.mutateAsync({ id, payload }),
    uploadAttachment: (id: string, file: UploadableFile) =>
      uploadAttachmentMutation.mutateAsync({ id, file }),
    archiveTransaction: (id: string) => archiveMutation.mutateAsync(id),
  };
}
