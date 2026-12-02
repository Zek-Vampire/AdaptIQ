import type { SkillFilters } from '@/types/api';
import type { Skill, SkillGraph } from '@/types/domain';

import { request } from './client';

/** Catalogue endpoints: GET /skills, GET /skills/{id}, GET /graph. */
export const skillsApi = {
  list(filters: SkillFilters = {}): Promise<Skill[]> {
    return request<Skill[]>({
      url: '/skills',
      params: {
        category: filters.category,
        difficulty: filters.difficulty,
      },
    });
  },

  /** Accepts a skill id or slug, matching `GET /skills/{id}`. */
  detail(idOrSlug: string): Promise<Skill> {
    return request<Skill>({ url: `/skills/${encodeURIComponent(idOrSlug)}` });
  },

  graph(): Promise<SkillGraph> {
    return request<SkillGraph>({ url: '/graph' });
  },
};
