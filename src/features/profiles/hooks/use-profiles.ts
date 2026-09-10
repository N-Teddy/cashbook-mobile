import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { profilesApi } from '@/features/profiles/api/profiles.api';
import type {
  ChangePinPayload,
  CreateProfilePayload,
  Profile,
  ResetPinPayload,
  UpdateProfilePayload,
  VerifyPinPayload,
  VerifyPinResult,
} from '@/features/profiles/types/profiles.types';
import type { MessageResponse } from '@/types/common.types';
import type { UploadableFile } from '@/utils/upload';

export function useProfiles() {
  return useQuery<Profile[], AppError>({
    queryKey: queryKeys.profiles.lists(),
    queryFn: () => profilesApi.getProfiles(),
  });
}

export function useProfile(id: string) {
  return useQuery<Profile, AppError>({
    queryKey: queryKeys.profiles.detail(id),
    queryFn: () => profilesApi.getProfile(id),
    enabled: Boolean(id),
  });
}

export function useCreateProfile() {
  const queryClient = useQueryClient();

  return useMutation<Profile, AppError, CreateProfilePayload>({
    mutationFn: (payload) => profilesApi.createProfile(payload),
    onSuccess: (newProfile) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profiles.lists() });
      queryClient.setQueryData(queryKeys.profiles.detail(newProfile.id), newProfile);
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<Profile, AppError, { id: string; payload: UpdateProfilePayload }>({
    mutationFn: ({ id, payload }) => profilesApi.updateProfile(id, payload),
    onSuccess: (updatedProfile) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profiles.lists() });
      queryClient.setQueryData(queryKeys.profiles.detail(updatedProfile.id), updatedProfile);
    },
  });
}

export function useDeleteProfile() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => profilesApi.deleteProfile(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profiles.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.profiles.detail(deletedId) });
    },
  });
}

export function useSetDefaultProfile() {
  const queryClient = useQueryClient();

  return useMutation<Profile, AppError, string>({
    mutationFn: (id) => profilesApi.setDefaultProfile(id),
    onSuccess: (updatedProfile) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profiles.lists() });
      queryClient.setQueryData(queryKeys.profiles.detail(updatedProfile.id), updatedProfile);
    },
  });
}

export function useVerifyPin() {
  return useMutation<VerifyPinResult, AppError, { id: string; payload: VerifyPinPayload }>({
    mutationFn: ({ id, payload }) => profilesApi.verifyPin(id, payload),
  });
}

export function useChangePin() {
  return useMutation<MessageResponse, AppError, { id: string; payload: ChangePinPayload }>({
    mutationFn: ({ id, payload }) => profilesApi.changePin(id, payload),
  });
}

export function useForgotPin() {
  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => profilesApi.forgotPin(id),
  });
}

export function useResetPin() {
  return useMutation<MessageResponse, AppError, { id: string; payload: ResetPinPayload }>({
    mutationFn: ({ id, payload }) => profilesApi.resetPin(id, payload),
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation<Profile, AppError, { id: string; file: UploadableFile }>({
    mutationFn: ({ id, file }) => profilesApi.uploadAvatar(id, file),
    onSuccess: (updatedProfile) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profiles.lists() });
      queryClient.setQueryData(queryKeys.profiles.detail(updatedProfile.id), updatedProfile);
    },
  });
}
