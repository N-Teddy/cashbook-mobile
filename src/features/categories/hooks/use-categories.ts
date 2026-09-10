import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { categoriesApi } from '@/features/categories/api/categories.api';
import type {
  Category,
  CreateCategoryPayload,
  QueryCategoriesParams,
  ShareEntityPayload,
  UpdateCategoryPayload,
} from '@/features/categories/types/categories.types';
import type { MessageResponse } from '@/types/common.types';

export function useCategories(params?: QueryCategoriesParams) {
  return useQuery<Category[], AppError>({
    queryKey: queryKeys.categories.list(params as Record<string, unknown>),
    queryFn: () => categoriesApi.getCategories(params),
  });
}

export function useCategory(slug: string) {
  return useQuery<Category, AppError>({
    queryKey: queryKeys.categories.detail(slug),
    queryFn: () => categoriesApi.getCategory(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation<Category, AppError, CreateCategoryPayload>({
    mutationFn: (payload) => categoriesApi.createCategory(payload),
    onSuccess: (newCat) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.lists() });
      queryClient.setQueryData(queryKeys.categories.detail(newCat.slug), newCat);
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation<Category, AppError, { slug: string; payload: UpdateCategoryPayload }>({
    mutationFn: ({ slug, payload }) => categoriesApi.updateCategory(slug, payload),
    onSuccess: (updatedCat) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.lists() });
      queryClient.setQueryData(queryKeys.categories.detail(updatedCat.slug), updatedCat);
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (slug) => categoriesApi.deleteCategory(slug),
    onSuccess: (_, deletedSlug) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.categories.detail(deletedSlug) });
    },
  });
}

export function useShareCategory() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { slug: string; payload: ShareEntityPayload }>({
    mutationFn: ({ slug, payload }) => categoriesApi.shareCategory(slug, payload),
    onSuccess: (_, { slug }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.detail(slug) });
    },
  });
}

export function useUnshareCategory() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, { slug: string; targetProfileId: string }>({
    mutationFn: ({ slug, targetProfileId }) => categoriesApi.unshareCategory(slug, targetProfileId),
    onSuccess: (_, { slug }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.detail(slug) });
    },
  });
}
