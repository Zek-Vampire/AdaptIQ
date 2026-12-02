import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { api } from '@/services';
import type { RecommendationFeedback } from '@/types/api';

export function useRecommendations() {
  return useQuery({
    queryKey: queryKeys.recommendations.list,
    queryFn: () => api.recommendations.list(),
  });
}

/** Accept, dismiss, or complete a recommendation, then refresh the list. */
export function useRecommendationFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, feedback }: { id: string; feedback: RecommendationFeedback }) =>
      api.recommendations.feedback(id, feedback),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.recommendations.all }),
  });
}
