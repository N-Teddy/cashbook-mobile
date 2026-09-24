import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { collectionsApi } from '@/features/collections/api/collections.api';
import type {
  Collection,
  CollectionSummary,
  CreateCollectionPayload,
  QueryCollectionsParams,
  UpdateCollectionPayload,
} from '@/features/collections/types/collections.types';
import type { MessageResponse } from '@/types/common.types';

export function useCollections(params?: QueryCollectionsParams) {
  return useQuery<Collection[], AppError>({
    queryKey: queryKeys.collections.list(params as Record<string, unknown>),
    queryFn: () => collectionsApi.getCollections(params),
  });
}

export function useActiveFocusCollection() {
  return useQuery<Collection | null, AppError>({
    queryKey: queryKeys.collections.focus(),
    queryFn: () => collectionsApi.getActiveFocus(),
  });
}

export function useCollection(id: string) {
  return useQuery<Collection, AppError>({
    queryKey: queryKeys.collections.detail(id),
    queryFn: () => collectionsApi.getCollection(id),
    enabled: Boolean(id),
  });
}

export function useCollectionSummary(id: string) {
  return useQuery<CollectionSummary, AppError>({
    queryKey: queryKeys.collections.summary(id),
    queryFn: () => collectionsApi.getSummary(id),
    enabled: Boolean(id),
  });
}

export function useCreateCollection() {
  const queryClient = useQueryClient();

  return useMutation<Collection, AppError, CreateCollectionPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return collectionsApi.createCollection(payload, key);
    },
    onSuccess: (newCol) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.setQueryData(queryKeys.collections.detail(newCol.id), newCol);
    },
  });
}

export function useUpdateCollection() {
  const queryClient = useQueryClient();

  return useMutation<Collection, AppError, { id: string; payload: UpdateCollectionPayload }>({
    mutationFn: ({ id, payload }) => collectionsApi.updateCollection(id, payload),
    onSuccess: (updatedCol) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.focus() });
      queryClient.setQueryData(queryKeys.collections.detail(updatedCol.id), updatedCol);
    },
  });
}

export function useDeleteCollection() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => collectionsApi.deleteCollection(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.focus() });
      queryClient.removeQueries({ queryKey: queryKeys.collections.detail(deletedId) });
    },
  });
}

export function useActivateFocus() {
  const queryClient = useQueryClient();

  return useMutation<Collection, AppError, string>({
    mutationFn: (id) => collectionsApi.activateFocus(id),
    onSuccess: (focusedCol) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.focus() });
      queryClient.setQueryData(queryKeys.collections.detail(focusedCol.id), focusedCol);
    },
  });
}

export function useDeactivateFocus() {
  const queryClient = useQueryClient();

  return useMutation<Collection, AppError, string>({
    mutationFn: (id: string) => collectionsApi.deactivateFocus(id),
    onSuccess: (col) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.focus() });
      queryClient.setQueryData(queryKeys.collections.detail(col.id), col);
    },
  });
}

export function useArchiveCollection() {
  const queryClient = useQueryClient();

  return useMutation<Collection, AppError, string>({
    mutationFn: (id) => collectionsApi.archiveCollection(id),
    onSuccess: (archivedCol) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.focus() });
      queryClient.setQueryData(queryKeys.collections.detail(archivedCol.id), archivedCol);
    },
  });
}

export function useUnarchiveCollection() {
  const queryClient = useQueryClient();

  return useMutation<Collection, AppError, string>({
    mutationFn: (id) => collectionsApi.unarchiveCollection(id),
    onSuccess: (unarchivedCol) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.collections.lists() });
      queryClient.setQueryData(queryKeys.collections.detail(unarchivedCol.id), unarchivedCol);
    },
  });
}
