import type { Paged, QuestionFilters } from '@/types/api';
import type { Question } from '@/types/domain';

import { request } from './client';

/** Question endpoints: GET /questions (filtered, paginated) and GET /questions/{id}. */
export const questionsApi = {
  list(filters: QuestionFilters = {}): Promise<Paged<Question>> {
    return request<Paged<Question>>({
      url: '/questions',
      params: {
        skill_id: filters.skillId,
        difficulty: filters.difficulty,
        language: filters.language,
        search: filters.search,
        page: filters.page ?? 1,
        page_size: filters.pageSize ?? 20,
      },
    });
  },

  detail(id: string): Promise<Question> {
    return request<Question>({ url: `/questions/${encodeURIComponent(id)}` });
  },
};
