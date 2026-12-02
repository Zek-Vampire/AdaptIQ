import type { DifficultyLevel, Language, QuestionDifficulty, UUID } from './domain';

/**
 * Transport-level types.
 *
 * Error responses follow Documents/05_API_Contract.docx:
 *   { code, message, field_errors?, request_id? }
 */

export interface ApiErrorBody {
  code: string;
  message: string;
  field_errors?: Record<string, string[]>;
  request_id?: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  password: string;
  displayName?: string;
  /**
   * Preferred practice language chosen during registration.
   *
   * CONTRACT GAP: Documents/05_API_Contract.docx names `POST /auth/register`
   * but does not enumerate its body. The backend must accept this field (the
   * FastAPI layer would expose it as `preferred_language`) and store it on the
   * learner profile; until it does, the value is still sent and the HTTP
   * implementation passes it through unchanged rather than dropping it.
   */
  preferredLanguage?: Language;
}

export interface UpdateProfilePayload {
  displayName?: string;
  experienceLevel?: string;
  learningGoal?: string;
  preferredLanguage?: Language;
}

export interface SkillFilters {
  category?: string;
  difficulty?: DifficultyLevel;
}

export interface QuestionFilters extends PaginationParams {
  skillId?: UUID;
  difficulty?: QuestionDifficulty;
  language?: Language;
  search?: string;
}

export interface SubmissionFilters extends PaginationParams {
  questionId?: UUID;
}

export interface SubmitSolutionPayload {
  questionId: UUID;
  language: Language;
  sourceCode: string;
}

export type RecommendationFeedback = 'accepted' | 'dismissed' | 'completed';

export interface AnalyticsRangeParams {
  range?: '30d' | '90d' | '180d';
}
