import { apiClient } from '@/api/client/api-client';
import type {
  QueryReportsParams,
  SummaryReportResult,
} from '@/features/reports/types/reports.types';

export const reportsApi = {
  async getSummary(params?: QueryReportsParams): Promise<SummaryReportResult> {
    const response = await apiClient.get<SummaryReportResult>('/reports/summary', {
      params,
    });
    return response.data;
  },
};
