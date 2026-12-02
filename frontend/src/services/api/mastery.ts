import type { SkillMastery } from '@/types/domain';

import { request } from './client';

/**
 * Mastery endpoints: GET /mastery and GET /mastery/{skill_id}.
 * Values are produced by the ML engine; the frontend only displays them.
 */
export const masteryApi = {
  list(): Promise<SkillMastery[]> {
    return request<SkillMastery[]>({ url: '/mastery' });
  },

  detail(skillId: string): Promise<SkillMastery> {
    return request<SkillMastery>({ url: `/mastery/${encodeURIComponent(skillId)}` });
  },
};
