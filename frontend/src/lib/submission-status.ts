import type { BadgeVariant } from '@/components/ui/Badge';
import type { SubmissionStatus } from '@/types/domain';

/**
 * Single source of truth for how a submission status is presented.
 *
 * Dashboard, Analytics, the Coding Lab result panel and the submission history
 * all show the same statuses. They previously carried their own copies of this
 * mapping, which drifted (queued/running were `neutral` in one screen and
 * `outline` in another). Status is always written next to the badge, so the
 * colour is reinforcement rather than the only signal.
 */
export const SUBMISSION_STATUS_BADGE_VARIANTS: Record<SubmissionStatus, BadgeVariant> = {
  queued: 'neutral',
  running: 'outline',
  passed: 'brand',
  failed: 'danger',
  error: 'danger',
  timeout: 'danger',
};

export function submissionStatusVariant(status: SubmissionStatus): BadgeVariant {
  return SUBMISSION_STATUS_BADGE_VARIANTS[status];
}
