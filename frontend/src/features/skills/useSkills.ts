import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { api } from '@/services';

/** All skills in the catalogue. */
export function useSkills() {
  return useQuery({
    queryKey: queryKeys.skills.list(),
    queryFn: () => api.skills.list(),
  });
}

/** A single skill by id or slug. */
export function useSkill(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.skills.detail(idOrSlug ?? ''),
    queryFn: () => api.skills.detail(idOrSlug as string),
    enabled: Boolean(idOrSlug),
  });
}

/** The validated prerequisite graph. */
export function useSkillGraph() {
  return useQuery({
    queryKey: queryKeys.skills.graph,
    queryFn: () => api.skills.graph(),
  });
}

/** Mastery rows for the current learner. */
export function useMastery() {
  return useQuery({
    queryKey: queryKeys.mastery.list,
    queryFn: () => api.mastery.list(),
  });
}
