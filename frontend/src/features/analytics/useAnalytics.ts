import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
import { api } from '@/services';

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: queryKeys.analytics.summary,
    queryFn: () => api.analytics.summary(),
  });
}
