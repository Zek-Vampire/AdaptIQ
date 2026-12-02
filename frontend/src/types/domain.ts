/**
 * Domain types shared across the ADAPTIQ frontend.
 *
 * These mirror the backend contract described in:
 *   - Documents/04_Database_Schema.docx (entity fields)
 *   - Documents/05_API_Contract.docx    (resources, status codes, conventions)
 *
 * Field names are camelCase here because they are frontend-facing; the FastAPI
 * layer owns the snake_case JSON and the mapping. Nothing in this file computes
 * mastery, recommendations, or grades — those are backend responsibilities.
 */

/** Every entity uses a UUID primary key. */
export type UUID = string;

/** ISO-8601 UTC timestamp, e.g. `2026-11-29T10:15:00Z`. */
export type IsoDateTime = string;

/* ------------------------------------------------------------------ */
/* Languages                                                           */
/* ------------------------------------------------------------------ */

export const SUPPORTED_LANGUAGES = ['cpp', 'java', 'python'] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<Language, string> = {
  cpp: 'C++',
  java: 'Java',
  python: 'Python',
};

/** Monaco language identifiers for each supported language. */
export const MONACO_LANGUAGE_IDS: Record<Language, string> = {
  cpp: 'cpp',
  java: 'java',
  python: 'python',
};

export function isLanguage(value: string): value is Language {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

export type ExperienceLevel = 'beginner' | 'some_experience' | 'experienced';

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'Beginner',
  some_experience: 'Some experience',
  experienced: 'Experienced',
};

export interface UserProfile {
  displayName: string;
  experienceLevel: ExperienceLevel;
  learningGoal: string;
  preferredLanguage: Language;
}

export interface AuthUser {
  id: UUID;
  email: string;
  username: string;
  isActive: boolean;
  createdAt: IsoDateTime;
  profile: UserProfile;
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export type PrerequisiteRelation = 'requires' | 'recommended_before';

export interface Skill {
  id: UUID;
  slug: string;
  name: string;
  description: string;
  category: string;
  difficultyLevel: DifficultyLevel;
  /** Ids of skills that should be understood before this one. */
  prerequisiteIds: UUID[];
}

export interface SkillGraphNode {
  id: UUID;
  slug: string;
  name: string;
  category: string;
  difficultyLevel: DifficultyLevel;
}

export interface SkillGraphEdge {
  id: string;
  source: UUID;
  target: UUID;
  relationshipType: PrerequisiteRelation;
}

export interface SkillGraph {
  nodes: SkillGraphNode[];
  edges: SkillGraphEdge[];
}

export interface LearningPathSummary {
  id: UUID;
  title: string;
  description: string;
  domain: string;
  difficultyLevel: DifficultyLevel;
  isPublished: boolean;
  skillCount: number;
  /**
   * Estimated study time for the whole path, in hours.
   *
   * PROPOSED CONTRACT ADDITION (`estimated_hours`): the current database schema
   * in Documents/04_Database_Schema.docx does not define a duration column, so
   * this is optional. The catalogue omits the value rather than inventing one
   * when the backend does not return it.
   */
  estimatedHours?: number | null;
  /** 0–1, derived by the backend from completed learning activities. */
  progress: number;
}

export type LearningPathItemStatus = 'completed' | 'in_progress' | 'available' | 'locked';

export interface LearningPathItem {
  id: UUID;
  pathId: UUID;
  skillId: UUID;
  position: number;
  isRequired: boolean;
  status: LearningPathItemStatus;
  skill: Skill;
}

export interface LearningPathDetail extends LearningPathSummary {
  items: LearningPathItem[];
}

/* ------------------------------------------------------------------ */
/* Questions and submissions                                           */
/* ------------------------------------------------------------------ */

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export const QUESTION_DIFFICULTY_LABELS: Record<QuestionDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export interface QuestionExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface Question {
  id: UUID;
  slug: string;
  title: string;
  /** Plain-text or lightly marked-up statement rendered by the statement panel. */
  statement: string;
  difficulty: QuestionDifficulty;
  supportedLanguages: Language[];
  /** Starter code per language; the backend owns the canonical source. */
  starterCode: Partial<Record<Language, string>>;
  constraints: string[];
  examples: QuestionExample[];
  isPublished: boolean;
  /** Skill ids this question contributes evidence to. */
  skillIds: UUID[];
  topic: string;
}

export type SubmissionStatus = 'queued' | 'running' | 'passed' | 'failed' | 'error' | 'timeout';

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  queued: 'Queued',
  running: 'Running',
  passed: 'Passed',
  failed: 'Failed',
  error: 'Runtime error',
  timeout: 'Timed out',
};

export interface SubmissionTestResult {
  testCaseId: UUID;
  /** Hidden test metadata is returned, but never the input or expected output. */
  isHidden: boolean;
  passed: boolean;
  executionTimeMs: number;
  errorType?: string;
  safeMessage?: string;
}

/**
 * Process output captured by the execution worker.
 * Only stdout/stderr the learner is allowed to see is returned; sandbox paths,
 * runner credentials, and hidden test inputs are never included.
 */
export interface SubmissionOutput {
  stdout: string;
  stderr: string;
}

export interface SubmissionResult {
  passedCount: number;
  totalCount: number;
  verdictMessage: string;
  tests: SubmissionTestResult[];
  output?: SubmissionOutput;
}

export interface Submission {
  id: UUID;
  questionId: UUID;
  questionTitle: string;
  language: Language;
  status: SubmissionStatus;
  submittedAt: IsoDateTime;
  executionTimeMs?: number;
  result?: SubmissionResult;
}

/* ------------------------------------------------------------------ */
/* Mastery and recommendations                                         */
/* ------------------------------------------------------------------ */

export type MasteryBand = 'mastered' | 'developing' | 'weak' | 'not_started';

export interface SkillMastery {
  skillId: UUID;
  skillName: string;
  skillSlug: string;
  category: string;
  /** 0–1 estimate from the knowledge-tracing model. */
  masteryProbability: number;
  /** 0–1 confidence in the estimate, separate from the estimate itself. */
  confidence: number;
  evidenceCount: number;
  modelVersion: string;
  updatedAt: IsoDateTime;
}

export type RecommendationStatus = 'pending' | 'accepted' | 'dismissed' | 'completed';

export type RecommendationReasonCode =
  | 'prerequisite_gap'
  | 'reinforce_weak_skill'
  | 'next_in_path'
  | 'spaced_review'
  | 'unlock_dependent_skill';

export const RECOMMENDATION_REASON_LABELS: Record<RecommendationReasonCode, string> = {
  prerequisite_gap: 'Prerequisite gap',
  reinforce_weak_skill: 'Reinforce weak skill',
  next_in_path: 'Next in your path',
  spaced_review: 'Spaced review',
  unlock_dependent_skill: 'Unlocks a dependent skill',
};

export interface Recommendation {
  id: UUID;
  skillId: UUID;
  skillName: string;
  skillSlug: string;
  questionId?: UUID;
  questionTitle?: string;
  reasonCode: RecommendationReasonCode;
  /** Human-readable justification produced by the backend. Always displayed. */
  reasonText: string;
  /** 0–1 ranking score; not a mastery value. */
  score: number;
  status: RecommendationStatus;
  createdAt: IsoDateTime;
}

/* ------------------------------------------------------------------ */
/* Analytics                                                           */
/* ------------------------------------------------------------------ */

export interface MasteryTrendPoint {
  label: string;
  masteryProbability: number;
  confidence: number;
}

export interface PracticeActivityPoint {
  label: string;
  submissions: number;
  passed: number;
}

export interface LearnerTotals {
  problemsAttempted: number;
  problemsSolved: number;
  submissions: number;
  skillsTracked: number;
  skillsMastered: number;
  currentStreakDays: number;
  studyMinutes: number;
}

export interface LearningTimePoint {
  label: string;
  minutes: number;
}

export interface AnalyticsSummary {
  totals: LearnerTotals;
  masteryTrend: MasteryTrendPoint[];
  practiceActivity: PracticeActivityPoint[];
  /** Recorded study minutes per week. */
  learningTime: LearningTimePoint[];
  skillBreakdown: SkillMastery[];
  /** Weekly mastery target the learner has chosen; 0–1. */
  masteryGoal: number;
}

/* ------------------------------------------------------------------ */
/* Learning events                                                     */
/* ------------------------------------------------------------------ */

export const LEARNING_EVENT_TYPES = [
  'question_opened',
  'submission_created',
  'test_failed',
  'hint_requested',
  'solution_viewed',
  'question_completed',
] as const;

export type LearningEventType = (typeof LEARNING_EVENT_TYPES)[number];

export interface LearningEventPayload {
  eventType: LearningEventType;
  questionId?: UUID;
  submissionId?: UUID;
  eventData?: Record<string, string | number | boolean>;
}
