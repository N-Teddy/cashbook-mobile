import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { templatesApi } from '@/features/templates/api/templates.api';
import type {
  CreateTemplatePayload,
  ExecuteTemplatePayload,
  ExecuteTemplateResult,
  QueryTemplatesParams,
  Template,
  UpdateTemplatePayload,
} from '@/features/templates/types/templates.types';

export function useTemplates(params?: QueryTemplatesParams) {
  return useQuery<Template[], AppError>({
    queryKey: queryKeys.templates.list(params as Record<string, unknown>),
    queryFn: () => templatesApi.getTemplates(params),
  });
}

export function useTemplate(id: string) {
  return useQuery<Template, AppError>({
    queryKey: queryKeys.templates.detail(id),
    queryFn: () => templatesApi.getTemplate(id),
    enabled: Boolean(id),
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();

  return useMutation<Template, AppError, CreateTemplatePayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return templatesApi.createTemplate(payload, key);
    },
    onSuccess: (newTemplate) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.lists() });
      queryClient.setQueryData(queryKeys.templates.detail(newTemplate.id), newTemplate);
    },
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();

  return useMutation<Template, AppError, { id: string; payload: UpdateTemplatePayload }>({
    mutationFn: ({ id, payload }) => templatesApi.updateTemplate(id, payload),
    onSuccess: (updatedTemplate) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.lists() });
      queryClient.setQueryData(queryKeys.templates.detail(updatedTemplate.id), updatedTemplate);
    },
  });
}

export function useArchiveTemplate() {
  const queryClient = useQueryClient();

  return useMutation<Template, AppError, string>({
    mutationFn: (id) => templatesApi.archiveTemplate(id),
    onSuccess: (archivedTemplate) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.lists() });
      queryClient.setQueryData(queryKeys.templates.detail(archivedTemplate.id), archivedTemplate);
    },
  });
}

export function useExecuteTemplate() {
  const queryClient = useQueryClient();

  return useMutation<
    ExecuteTemplateResult,
    AppError,
    { id: string; payload: ExecuteTemplatePayload }
  >({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return templatesApi.executeTemplate(id, payload, key);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.funds.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}
