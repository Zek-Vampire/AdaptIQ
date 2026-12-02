import type { Paged, SubmissionFilters, SubmitSolutionPayload } from '@/types/api';
import type { Submission } from '@/types/domain';

import { ApiError, request } from './client';

/**
 * Submission endpoints.
 *
 * `POST /submissions` answers 202 Accepted with a submission whose status is
 * `queued`; execution happens in an isolated worker and never in the API
 * process. The UI polls `GET /submissions/{id}` until the status is terminal.
 */
export const submissionsApi = {
  create(payload: SubmitSolutionPayload): Promise<Submission> {
    return request<Submission>({ url: '/submissions', method: 'POST', data: payload });
  },

  /**
   * Run the sample tests without recording a submission.
   *
   * PROPOSED CONTRACT ADDITION: Documents/05_API_Contract.docx only defines
   * `POST /submissions` (202 + job), which records evidence and affects mastery.
   * A run-only mode (for example `POST /submissions` with `mode: "run"`, or
   * `POST /submissions/run`) is required to support this UI honestly. Until the
   * backend exposes it, the HTTP client reports the capability as unavailable
   * rather than turning a run into a graded submission.
   */
  run(_payload: SubmitSolutionPayload): Promise<Submission> {
    return Promise.reject(
      new ApiError({
        status: 501,
        code: 'run_not_supported',
        message: 'Run-only execution is not part of the current API contract.',
      }),
    );
  },

  detail(id: string): Promise<Submission> {
    return request<Submission>({ url: `/submissions/${encodeURIComponent(id)}` });
  },

  list(filters: SubmissionFilters = {}): Promise<Paged<Submission>> {
    return request<Paged<Submission>>({
      url: '/submissions',
      params: {
        question_id: filters.questionId,
        page: filters.page ?? 1,
        page_size: filters.pageSize ?? 10,
      },
    });
  },
};
