import type { AnalyticsRangeParams } from '@/types/api';
import type { AnalyticsSummary, MasteryTrendPoint } from '@/types/domain';

import { request } from './client';

/** Analytics endpoints: GET /analytics/summary and GET /analytics/history. */
export const analyticsApi = {
  summary(): Promise<AnalyticsSummary> {
    return request<AnalyticsSummary>({ url: '/analytics/summary' });
  },

  history(params: AnalyticsRangeParams = {}): Promise<MasteryTrendPoint[]> {
    return request<MasteryTrendPoint[]>({
      url: '/analytics/history',
      params: { range: params.range ?? '90d' },
    });
  },
};
