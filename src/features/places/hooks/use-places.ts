import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createIdempotencyKey } from '@/api/client/idempotency';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { placesApi } from '@/features/places/api/places.api';
import type {
  CreatePlacePayload,
  Place,
  PlaceSummary,
  QueryPlacesParams,
  UpdatePlacePayload,
} from '@/features/places/types/places.types';
import type { MessageResponse } from '@/types/common.types';
import type { UploadableFile } from '@/utils/upload';

export function usePlaces(params?: QueryPlacesParams) {
  return useQuery<Place[], AppError>({
    queryKey: queryKeys.places.list(params as Record<string, unknown>),
    queryFn: () => placesApi.getPlaces(params),
  });
}

export function usePlace(id: string) {
  return useQuery<Place, AppError>({
    queryKey: queryKeys.places.detail(id),
    queryFn: () => placesApi.getPlace(id),
    enabled: Boolean(id),
  });
}

export function usePlaceSummary(id: string) {
  return useQuery<PlaceSummary, AppError>({
    queryKey: ['places', 'summary', id],
    queryFn: () => placesApi.getPlaceSummary(id),
    enabled: Boolean(id),
  });
}

export function useCreatePlace() {
  const queryClient = useQueryClient();

  return useMutation<Place, AppError, CreatePlacePayload>({
    mutationFn: (payload) => {
      const key = createIdempotencyKey();
      return placesApi.createPlace(payload, key);
    },
    onSuccess: (newPlace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.places.lists() });
      queryClient.setQueryData(queryKeys.places.detail(newPlace.id), newPlace);
    },
  });
}

export function useUpdatePlace() {
  const queryClient = useQueryClient();

  return useMutation<Place, AppError, { id: string; payload: UpdatePlacePayload }>({
    mutationFn: ({ id, payload }) => placesApi.updatePlace(id, payload),
    onSuccess: (updatedPlace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.places.lists() });
      queryClient.setQueryData(queryKeys.places.detail(updatedPlace.id), updatedPlace);
    },
  });
}

export function useArchivePlace() {
  const queryClient = useQueryClient();

  return useMutation<Place, AppError, string>({
    mutationFn: (id) => placesApi.archivePlace(id),
    onSuccess: (archivedPlace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.places.lists() });
      queryClient.setQueryData(queryKeys.places.detail(archivedPlace.id), archivedPlace);
    },
  });
}

export function useUnarchivePlace() {
  const queryClient = useQueryClient();

  return useMutation<Place, AppError, string>({
    mutationFn: (id) => placesApi.unarchivePlace(id),
    onSuccess: (unarchivedPlace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.places.lists() });
      queryClient.setQueryData(queryKeys.places.detail(unarchivedPlace.id), unarchivedPlace);
    },
  });
}

export function useDeletePlace() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, string>({
    mutationFn: (id) => placesApi.deletePlace(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.places.lists() });
      queryClient.removeQueries({ queryKey: queryKeys.places.detail(deletedId) });
    },
  });
}

export function useUploadPlaceImage() {
  const queryClient = useQueryClient();

  return useMutation<Place, AppError, { id: string; file: UploadableFile }>({
    mutationFn: ({ id, file }) => placesApi.uploadImage(id, file),
    onSuccess: (updatedPlace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.places.lists() });
      queryClient.setQueryData(queryKeys.places.detail(updatedPlace.id), updatedPlace);
    },
  });
}

export function useUploadPlaceIcon() {
  return useUploadPlaceImage();
}
