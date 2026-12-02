import { describe, expect, it } from 'vitest';

import { SUBMISSION_STATUS_LABELS } from '@/types/domain';

import { SUBMISSION_STATUS_BADGE_VARIANTS, submissionStatusVariant } from './submission-status';

describe('submission status badges', () => {
  it('covers every status exactly once', () => {
    expect(Object.keys(SUBMISSION_STATUS_BADGE_VARIANTS).sort()).toEqual(Object.keys(SUBMISSION_STATUS_LABELS).sort());
  });

  it('uses one mapping for every screen', () => {
    expect(submissionStatusVariant('passed')).toBe('brand');
    expect(submissionStatusVariant('failed')).toBe('danger');
    expect(submissionStatusVariant('error')).toBe('danger');
    expect(submissionStatusVariant('timeout')).toBe('danger');
    expect(submissionStatusVariant('queued')).toBe('neutral');
    expect(submissionStatusVariant('running')).toBe('outline');
  });
});
