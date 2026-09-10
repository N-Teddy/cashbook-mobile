import { useQuery } from '@tanstack/react-query';
import type { AppError } from '@/api/types/error.types';
import { queryKeys } from '@/constants/query-keys';
import { dashboardApi } from '@/features/dashboard/api/dashboard.api';
import type { DashboardSummary } from '@/features/dashboard/types/dashboard.types';

export function useDashboardSummary() {
  return useQuery<DashboardSummary, AppError>({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: () => dashboardApi.getSummary(),
  });
}
