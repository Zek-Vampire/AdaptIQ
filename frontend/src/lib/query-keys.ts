/**
 * Central registry of TanStack Query keys.
 *
 * Keeping keys here prevents cache-key drift between features and makes
 * invalidation predictable once the FastAPI backend is connected.
 */
export const queryKeys = {
  auth: {
    session: ['auth', 'session'] as const,
  },
  skills: {
    all: ['skills'] as const,
    list: (filters?: Record<string, string | undefined>) =>
      ['skills', 'list', filters ?? {}] as const,
    detail: (slug: string) => ['skills', 'detail', slug] as const,
    graph: ['skills', 'graph'] as const,
  },
  learningPaths: {
    all: ['learning-paths'] as const,
    list: ['learning-paths', 'list'] as const,
    detail: (id: string) => ['learning-paths', 'detail', id] as const,
  },
  questions: {
    all: ['questions'] as const,
    list: (filters?: Record<string, string | undefined>) =>
      ['questions', 'list', filters ?? {}] as const,
    detail: (id: string) => ['questions', 'detail', id] as const,
  },
  submissions: {
    all: ['submissions'] as const,
    list: ['submissions', 'list'] as const,
    detail: (id: string) => ['submissions', 'detail', id] as const,
  },
  mastery: {
    all: ['mastery'] as const,
    list: ['mastery', 'list'] as const,
    detail: (skillId: string) => ['mastery', 'detail', skillId] as const,
  },
  recommendations: {
    all: ['recommendations'] as const,
    list: ['recommendations', 'list'] as const,
  },
  analytics: {
    summary: ['analytics', 'summary'] as const,
    history: (range?: string) => ['analytics', 'history', range ?? 'default'] as const,
  },
  profile: {
    me: ['profile', 'me'] as const,
  },
} as const;
