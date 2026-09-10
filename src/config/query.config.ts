import { QueryClient } from '@tanstack/react-query';
import type { AppError } from '@/api/types/error.types';

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false;

  const appErr = error as AppError | undefined;
  if (appErr) {
    // Never retry on client errors, validation, conflict, or auth
    if (
      appErr.status === 400 ||
      appErr.status === 401 ||
      appErr.status === 403 ||
      appErr.status === 404 ||
      appErr.status === 409 ||
      appErr.status === 422
    ) {
      return false;
    }
  }

  return true;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 2, // 2 minutes
        gcTime: 1000 * 60 * 10, // 10 minutes
        retry: shouldRetryQuery,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: false, // Do not auto-retry mutations to prevent unexpected duplicate actions
      },
    },
  });
}
