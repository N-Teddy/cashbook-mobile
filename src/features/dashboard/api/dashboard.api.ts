import { apiClient } from '@/api/client/api-client';
import type { DashboardSummary } from '@/features/dashboard/types/dashboard.types';

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const response = await apiClient.get<DashboardSummary>('/dashboard');
    return response.data;
  },
};
