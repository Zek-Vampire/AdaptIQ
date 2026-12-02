import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { api } from '@/services';

export function useLearningPaths() {
  return useQuery({
    queryKey: queryKeys.learningPaths.list,
    queryFn: () => api.learningPaths.list(),
  });
}

export function useLearningPath(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.learningPaths.detail(id ?? ''),
    queryFn: () => api.learningPaths.detail(id as string),
    enabled: Boolean(id),
  });
}
