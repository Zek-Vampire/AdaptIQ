import type { RecommendationFeedback } from '@/types/api';
import type { Recommendation } from '@/types/domain';

import { request } from './client';

/** Recommendation endpoints: listing and learner feedback. */
export const recommendationsApi = {
  list(): Promise<Recommendation[]> {
    return request<Recommendation[]>({ url: '/recommendations' });
  },

  feedback(id: string, feedback: RecommendationFeedback): Promise<Recommendation> {
    return request<Recommendation>({
      url: `/recommendations/${encodeURIComponent(id)}/feedback`,
      method: 'POST',
      data: { status: feedback },
    });
  },
};
