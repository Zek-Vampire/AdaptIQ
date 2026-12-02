import { analyticsApi } from './analytics';
import { authApi } from './auth';
import { eventsApi } from './events';
import { learningPathsApi } from './learning-paths';
import { masteryApi } from './mastery';
import { questionsApi } from './questions';
import { recommendationsApi } from './recommendations';
import { skillsApi } from './skills';
import { submissionsApi } from './submissions';

/**
 * The complete backend surface the frontend depends on.
 *
 * `src/services/mock` implements the same shape with local fixtures, so
 * switching `VITE_USE_MOCK_API` never changes feature code.
 */
export const httpApi = {
  auth: authApi,
  skills: skillsApi,
  learningPaths: learningPathsApi,
  questions: questionsApi,
  submissions: submissionsApi,
  mastery: masteryApi,
  recommendations: recommendationsApi,
  analytics: analyticsApi,
  events: eventsApi,
};

export type AdaptiqApi = typeof httpApi;
