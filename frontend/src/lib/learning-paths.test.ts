import { describe, expect, it } from 'vitest';

import { formatEstimatedHours, pathCompletionState, PATH_COMPLETION_LABELS } from './learning-paths';

describe('pathCompletionState', () => {
  it('classifies backend progress without inventing completion', () => {
    expect(pathCompletionState(0)).toBe('not_started');
    expect(pathCompletionState(0.01)).toBe('in_progress');
    expect(pathCompletionState(0.99)).toBe('in_progress');
    expect(pathCompletionState(1)).toBe('completed');
  });

  it('has a label for every state', () => {
    expect(Object.keys(PATH_COMPLETION_LABELS)).toEqual(['not_started', 'in_progress', 'completed']);
  });
});

describe('formatEstimatedHours', () => {
  it('renders only a positive, finite duration', () => {
    expect(formatEstimatedHours(12)).toBe('12 h');
    expect(formatEstimatedHours(0)).toBeNull();
    expect(formatEstimatedHours(-4)).toBeNull();
    expect(formatEstimatedHours(Number.NaN)).toBeNull();
    expect(formatEstimatedHours(null)).toBeNull();
    expect(formatEstimatedHours(undefined)).toBeNull();
  });
});
