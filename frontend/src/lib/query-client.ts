import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client.
 *
 * Server state is owned by the backend (FastAPI). The frontend treats every
 * response as a cache entry keyed in `src/lib/query-keys.ts` and never derives
 * mastery or recommendations locally — those are backend concerns.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
