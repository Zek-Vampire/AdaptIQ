/**
 * MOCK API — interface development only.
 *
 * Implements the same surface as `src/services/api` so features never know
 * whether data came from FastAPI or from fixtures. Selected by
 * `VITE_USE_MOCK_API`. Nothing here is secure, persisted, or authoritative:
 * there is no authentication check, no execution, and no grading.
 */

import type { AdaptiqApi } from '@/services/api';
import { ApiError } from '@/services/api/client';
import type { AnalyticsRangeParams, Paged, QuestionFilters, SubmissionFilters } from '@/types/api';
import type {
  AnalyticsSummary,
  AuthUser,
  LearningPathDetail,
  LearningPathSummary,
  MasteryTrendPoint,
  Question,
  Recommendation,
  Skill,
  SkillGraph,
  SkillMastery,
  Submission,
} from '@/types/domain';

import {
  mockAnalytics,
  mockLearningPathDetails,
  mockLearningPaths,
  mockMastery,
  mockQuestions,
  mockRecommendations,
  mockSkillGraph,
  mockSkills,
  mockSubmissions,
  mockUser,
} from './data';

const LATENCY_MS = 260;

function respond<T>(value: T, latency = LATENCY_MS): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(structuredClone(value)), latency);
  });
}

function notFound(resource: string): never {
  throw new ApiError({ status: 404, code: 'not_found', message: `${resource} was not found.` });
}

/** Mutable copies so demo interactions (accepting a recommendation) persist. */
let recommendations: Recommendation[] = [...mockRecommendations];
let submissions: Submission[] = [...mockSubmissions];

const authApi: AdaptiqApi['auth'] = {
  register(payload) {
    const user: AuthUser = {
      ...structuredClone(mockUser),
      email: payload.email,
      username: payload.username,
      profile: {
        ...structuredClone(mockUser.profile),
        displayName: payload.displayName?.trim() || payload.username,
        preferredLanguage: payload.preferredLanguage ?? mockUser.profile.preferredLanguage,
      },
    };
    return respond(user);
  },
  login() {
    return respond(structuredClone(mockUser));
  },
  logout() {
    return respond(undefined);
  },
  currentUser() {
    return respond(structuredClone(mockUser));
  },
  updateProfile(payload) {
    const user: AuthUser = {
      ...structuredClone(mockUser),
      profile: {
        ...structuredClone(mockUser.profile),
        displayName: payload.displayName ?? mockUser.profile.displayName,
        learningGoal: payload.learningGoal ?? mockUser.profile.learningGoal,
        preferredLanguage: payload.preferredLanguage ?? mockUser.profile.preferredLanguage,
        experienceLevel: (payload.experienceLevel as AuthUser['profile']['experienceLevel']) ??
          mockUser.profile.experienceLevel,
      },
    };
    return respond(user);
  },
};

const skillsApi: AdaptiqApi['skills'] = {
  list(filters = {}) {
    const filtered = mockSkills.filter((skill) => {
      if (filters.category && skill.category !== filters.category) return false;
      if (filters.difficulty && skill.difficultyLevel !== filters.difficulty) return false;
      return true;
    });
    return respond<Skill[]>(filtered);
  },
  detail(idOrSlug) {
    const skill = mockSkills.find((candidate) => candidate.id === idOrSlug || candidate.slug === idOrSlug);
    if (!skill) notFound('Skill');
    return respond(structuredClone(skill));
  },
  graph() {
    return respond<SkillGraph>(mockSkillGraph);
  },
};

const learningPathsApi: AdaptiqApi['learningPaths'] = {
  list() {
    return respond<LearningPathSummary[]>(mockLearningPaths);
  },
  detail(id) {
    const path = mockLearningPathDetails.find((candidate) => candidate.id === id);
    if (!path) notFound('Learning path');
    return respond<LearningPathDetail>(path);
  },
  progress(id) {
    const path = mockLearningPathDetails.find((candidate) => candidate.id === id);
    if (!path) notFound('Learning path');
    const completedItems = path.items.filter((item) => item.status === 'completed').length;
    return respond({ pathId: path.id, progress: path.progress, completedItems });
  },
};

const questionsApi: AdaptiqApi['questions'] = {
  list(filters: QuestionFilters = {}) {
    const filtered = mockQuestions.filter((question) => {
      if (filters.skillId && !question.skillIds.includes(filters.skillId)) return false;
      if (filters.difficulty && question.difficulty !== filters.difficulty) return false;
      if (filters.language && !question.supportedLanguages.includes(filters.language)) return false;
      if (filters.search) {
        const needle = filters.search.toLowerCase();
        if (!question.title.toLowerCase().includes(needle)) return false;
      }
      return true;
    });

    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 20;
    const start = (page - 1) * pageSize;

    return respond<Paged<Question>>({
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    });
  },
  detail(id) {
    const question = mockQuestions.find((candidate) => candidate.id === id || candidate.slug === id);
    if (!question) notFound('Question');
    return respond(structuredClone(question));
  },
};

const submissionsApi: AdaptiqApi['submissions'] = {
  /**
   * Simulated run: sample tests only, no persistence, no history entry, no
   * mastery effect. Nothing is executed in the browser.
   */
  run(payload) {
    const question = mockQuestions.find((candidate) => candidate.id === payload.questionId);
    if (!question) notFound('Question');

    const looksAttempted = payload.sourceCode.trim().split('\n').length > 6;
    const submission: Submission = {
      id: `run-mock-${Date.now().toString(36)}`,
      questionId: question.id,
      questionTitle: question.title,
      language: payload.language,
      status: looksAttempted ? 'passed' : 'failed',
      submittedAt: new Date().toISOString(),
      executionTimeMs: 28,
      result: {
        passedCount: looksAttempted ? 2 : 1,
        totalCount: 2,
        verdictMessage: looksAttempted
          ? 'Simulated run: both sample tests passed. Nothing was executed or recorded.'
          : 'Simulated run: one sample test failed. Nothing was executed or recorded.',
        tests: [
          { testCaseId: 'tc-sample-1', isHidden: false, passed: true, executionTimeMs: 24 },
          {
            testCaseId: 'tc-sample-2',
            isHidden: false,
            passed: looksAttempted,
            executionTimeMs: 28,
            ...(looksAttempted ? {} : { errorType: 'assertion_failed', safeMessage: 'Expected output did not match.' }),
          },
        ],
        output: { stdout: 'sample run\n', stderr: '' },
      },
    };

    return respond(structuredClone(submission), 550);
  },

  create(payload) {
    const question = mockQuestions.find((candidate) => candidate.id === payload.questionId);
    if (!question) notFound('Question');

    // Simulated grading: no code is executed anywhere. A minimum length stands in
    // for "the learner wrote something", so both outcomes are reachable in the UI.
    const looksAttempted = payload.sourceCode.trim().split('\n').length > 6;
    const totalCount = 12;
    const passedCount = looksAttempted ? totalCount : 4;

    const submission: Submission = {
      id: `sub-mock-${Date.now().toString(36)}`,
      questionId: question.id,
      questionTitle: question.title,
      language: payload.language,
      status: looksAttempted ? 'passed' : 'failed',
      submittedAt: new Date().toISOString(),
      executionTimeMs: 42,
      result: {
        passedCount,
        totalCount,
        verdictMessage: looksAttempted
          ? 'Simulated result: all tests passed. No code was executed.'
          : 'Simulated result: some tests failed. No code was executed.',
        tests: [
          { testCaseId: 'tc-sample-1', isHidden: false, passed: true, executionTimeMs: 38 },
          {
            testCaseId: 'tc-hidden-1',
            isHidden: true,
            passed: looksAttempted,
            executionTimeMs: 42,
            ...(looksAttempted ? {} : { errorType: 'assertion_failed', safeMessage: 'Expected output did not match.' }),
          },
        ],
      },
    };

    submissions = [submission, ...submissions];
    return respond(structuredClone(submission), 700);
  },
  detail(id) {
    const submission = submissions.find((candidate) => candidate.id === id);
    if (!submission) notFound('Submission');
    return respond(structuredClone(submission));
  },
  list(filters: SubmissionFilters = {}) {
    const filtered = filters.questionId
      ? submissions.filter((submission) => submission.questionId === filters.questionId)
      : submissions;
    return respond<Paged<Submission>>({
      items: filtered,
      total: filtered.length,
      page: filters.page ?? 1,
      pageSize: filters.pageSize ?? 10,
    });
  },
};

const masteryApi: AdaptiqApi['mastery'] = {
  list() {
    return respond<SkillMastery[]>(mockMastery);
  },
  detail(skillId) {
    const mastery = mockMastery.find(
      (candidate) => candidate.skillId === skillId || candidate.skillSlug === skillId,
    );
    if (!mastery) notFound('Mastery record');
    return respond(structuredClone(mastery));
  },
};

const recommendationsApi: AdaptiqApi['recommendations'] = {
  list() {
    return respond<Recommendation[]>(recommendations);
  },
  feedback(id, feedback) {
    const index = recommendations.findIndex((candidate) => candidate.id === id);
    if (index === -1) notFound('Recommendation');
    const updated: Recommendation = { ...recommendations[index], status: feedback };
    recommendations = recommendations.map((candidate) => (candidate.id === id ? updated : candidate));
    return respond(updated, 180);
  },
};

const analyticsApi: AdaptiqApi['analytics'] = {
  summary() {
    return respond<AnalyticsSummary>(mockAnalytics);
  },
  history(params: AnalyticsRangeParams = {}) {
    const points = mockAnalytics.masteryTrend;
    if (params.range === '30d') {
      return respond<MasteryTrendPoint[]>(points.slice(-4));
    }
    return respond<MasteryTrendPoint[]>(points);
  },
};

const eventsApi: AdaptiqApi['events'] = {
  // Events are accepted and dropped; only the backend may persist them.
  record() {
    return respond(undefined, 60);
  },
};

export const mockApi: AdaptiqApi = {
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
