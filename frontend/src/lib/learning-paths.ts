/**
 * Learning-path presentation helpers.
 *
 * Progress itself is backend-owned; these helpers only classify the value the
 * API returns so the catalogue and the path detail screen describe it the same
 * way. No completion is inferred from navigation.
 */

export type PathCompletionState = 'not_started' | 'in_progress' | 'completed';

export const PATH_COMPLETION_LABELS: Record<PathCompletionState, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

/** Badge variants mirror `BadgeVariant` without importing the component. */
export const PATH_COMPLETION_BADGE_VARIANTS = {
  completed: 'brand',
  in_progress: 'neutral',
  not_started: 'outline',
} as const;

export function pathCompletionState(progress: number): PathCompletionState {
  if (progress >= 1) return 'completed';
  if (progress > 0) return 'in_progress';
  return 'not_started';
}

/**
 * Duration is a proposed backend field, so it may be absent. Returning null
 * keeps the UI from showing a made-up estimate.
 */
export function formatEstimatedHours(hours: number | null | undefined): string | null {
  if (typeof hours !== 'number' || !Number.isFinite(hours) || hours <= 0) return null;
  return `${hours} h`;
}
