import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { reportsApi } from '@/features/reports/api/reports.api';
import type { QueryReportsParams } from '@/features/reports/types/reports.types';

export function useSummaryReport(params?: QueryReportsParams) {
  return useQuery({
    queryKey: queryKeys.reports.summary(params as Record<string, unknown> | undefined),
    queryFn: () => reportsApi.getSummary(params),
  });
}
