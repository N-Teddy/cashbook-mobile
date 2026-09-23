import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { peopleApi } from '@/features/people/api/people.api';
import type {
  BorrowMoneyPayload,
  CreatePersonPayload,
  LendMoneyPayload,
  Person,
  PersonDebtSummary,
  QueryPeopleParams,
  RecordGiftPayload,
  RecordRepaymentPayload,
  UpdatePersonPayload,
  WriteOffDebtPayload,
} from '@/features/people/types/people.types';
import type { MessageResponse, PaginatedResult } from '@/types/common.types';
import type { UploadableFile } from '@/utils/upload';

export function usePeople(params?: QueryPeopleParams) {
  return useQuery<Person[], AppError>({
    queryKey: queryKeys.people.list(params as Record<string, unknown>),
    queryFn: () => peopleApi.getPeople(params),
  });
}

export function usePerson(id: string) {
  return useQuery<Person, AppError>({
    queryKey: queryKeys.people.detail(id),
    queryFn: () => peopleApi.getPerson(id),
    enabled: Boolean(id),
  });
}

export function usePersonDebtSummary(id: string) {
  return useQuery<PersonDebtSummary, AppError>({
    queryKey: queryKeys.people.debtSummary(id),
    queryFn: () => peopleApi.getDebtSummary(id),
    enabled: Boolean(id),
  });
}

export function useCreatePerson() {
  const queryClient = useQueryClient();

  return useMutation<Person, AppError, CreatePersonPayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return peopleApi.createPerson(payload, key);
    },
    onSuccess: (newPerson) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.setQueryData(queryKeys.people.detail(newPerson.id), newPerson);
    },
  });
}

export function useUpdatePerson() {
  const queryClient = useQueryClient();

  return useMutation<Person, AppError, { id: string; payload: UpdatePersonPayload }>({
    mutationFn: ({ id, payload }) => peopleApi.updatePerson(id, payload),
    onSuccess: (updatedPerson) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.setQueryData(queryKeys.people.detail(updatedPerson.id), updatedPerson);
    },
  });
}

export function useDeletePerson() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => peopleApi.deletePerson(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.people.detail(deletedId) });
    },
  });
}

export function useArchivePerson() {
  const queryClient = useQueryClient();

  return useMutation<Person, AppError, string>({
    mutationFn: (id) => peopleApi.archivePerson(id),
    onSuccess: (updatedPerson) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.setQueryData(queryKeys.people.detail(updatedPerson.id), updatedPerson);
    },
  });
}

export function useUnarchivePerson() {
  const queryClient = useQueryClient();

  return useMutation<Person, AppError, string>({
    mutationFn: (id) => peopleApi.unarchivePerson(id),
    onSuccess: (updatedPerson) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.setQueryData(queryKeys.people.detail(updatedPerson.id), updatedPerson);
    },
  });
}

export function useUploadPersonAvatar() {
  const queryClient = useQueryClient();

  return useMutation<Person, AppError, { id: string; file: UploadableFile }>({
    mutationFn: ({ id, file }) => peopleApi.uploadAvatar(id, file),
    onSuccess: (updatedPerson) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.lists() });
      queryClient.setQueryData(queryKeys.people.detail(updatedPerson.id), updatedPerson);
    },
  });
}

export function useLendMoney() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: LendMoneyPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return peopleApi.lend(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.debtSummary(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.transactions(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useBorrowMoney() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: BorrowMoneyPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return peopleApi.borrow(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.debtSummary(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.transactions(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useRepayDebt() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: RecordRepaymentPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return peopleApi.repay(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.debtSummary(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.transactions(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useRecordGift() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: RecordGiftPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return peopleApi.gift(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.debtSummary(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.transactions(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function useWriteOffDebt() {
  const queryClient = useQueryClient();

  return useMutation<unknown, AppError, { id: string; payload: WriteOffDebtPayload }>({
    mutationFn: ({ id, payload }) => {
      const key = createIdempotencyKey();
      return peopleApi.writeOff(id, payload, key);
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.people.debtSummary(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.people.transactions(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}

export function usePersonTransactions(id: string, params?: Record<string, unknown>) {
  return useQuery<PaginatedResult<unknown>, AppError>({
    queryKey: queryKeys.people.transactions(id, params),
    queryFn: () => peopleApi.getPersonTransactions(id, params),
    enabled: Boolean(id),
  });
}
