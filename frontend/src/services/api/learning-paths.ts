import type { LearningPathDetail, LearningPathSummary } from '@/types/domain';

import { request } from './client';

/** Learning path endpoints: GET /learning-paths and its sub-resources. */
export const learningPathsApi = {
  list(): Promise<LearningPathSummary[]> {
    return request<LearningPathSummary[]>({ url: '/learning-paths' });
  },

  detail(id: string): Promise<LearningPathDetail> {
    return request<LearningPathDetail>({ url: `/learning-paths/${encodeURIComponent(id)}` });
  },

  /** Progress is computed by the backend from completed learning activities. */
  progress(id: string): Promise<{ pathId: string; progress: number; completedItems: number }> {
    return request<{ pathId: string; progress: number; completedItems: number }>({
      url: `/learning-paths/${encodeURIComponent(id)}/progress`,
    });
  },
};
