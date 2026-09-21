import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { tagsApi } from '@/features/tags/api/tags.api';
import type {
  CreateTagPayload,
  QueryTagsParams,
  ShareTagPayload,
  Tag,
  TagShare,
  UpdateTagPayload,
} from '@/features/tags/types/tags.types';
import type { MessageResponse } from '@/types/common.types';

export function useTags(params?: QueryTagsParams) {
  return useQuery<Tag[], AppError>({
    queryKey: queryKeys.tags.list(params as Record<string, unknown>),
    queryFn: () => tagsApi.getTags(params),
  });
}

export function useTag(slug: string) {
  return useQuery<Tag, AppError>({
    queryKey: queryKeys.tags.detail(slug),
    queryFn: () => tagsApi.getTag(slug),
    enabled: Boolean(slug),
  });
}

export function useTagShares(slug: string) {
  return useQuery<TagShare[], AppError>({
    queryKey: [...queryKeys.tags.detail(slug), 'shares'],
    queryFn: () => tagsApi.getTagShares(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation<Tag, AppError, CreateTagPayload>({
    mutationFn: (payload) => tagsApi.createTag(payload),
    onSuccess: (newTag) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.lists() });
      queryClient.setQueryData(queryKeys.tags.detail(newTag.slug), newTag);
    },
  });
}

export function useUpdateTag() {
  const queryClient = useQueryClient();

  return useMutation<Tag, AppError, { slug: string; payload: UpdateTagPayload }>({
    mutationFn: ({ slug, payload }) => tagsApi.updateTag(slug, payload),
    onSuccess: (updatedTag) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.lists() });
      queryClient.setQueryData(queryKeys.tags.detail(updatedTag.slug), updatedTag);
    },
  });
}

export function useArchiveTag() {
  const queryClient = useQueryClient();

  return useMutation<Tag, AppError, string>({
    mutationFn: (slug) => tagsApi.archiveTag(slug),
    onSuccess: (archivedTag) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.lists() });
      queryClient.setQueryData(queryKeys.tags.detail(archivedTag.slug), archivedTag);
    },
  });
}

export function useUnarchiveTag() {
  const queryClient = useQueryClient();

  return useMutation<Tag, AppError, string>({
    mutationFn: (slug) => tagsApi.unarchiveTag(slug),
    onSuccess: (unarchivedTag) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.lists() });
      queryClient.setQueryData(queryKeys.tags.detail(unarchivedTag.slug), unarchivedTag);
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (slug) => tagsApi.deleteTag(slug),
    onSuccess: (_, deletedSlug) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.tags.detail(deletedSlug) });
    },
  });
}

export function useShareTag() {
  const queryClient = useQueryClient();

  return useMutation<TagShare[], AppError, { slug: string; payload: ShareTagPayload }>({
    mutationFn: ({ slug, payload }) => tagsApi.shareTag(slug, payload),
    onSuccess: (_, { slug }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.lists() });
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.tags.detail(slug), 'shares'],
      });
    },
  });
}
