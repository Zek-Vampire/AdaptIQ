import type { MasteryBand, SkillMastery } from '@/types/domain';

/**
 * Presentation helpers for mastery state.
 *
 * Mastery itself is calculated by the ML engine. This module only maps a
 * backend estimate onto a label and visual treatment so the UI can never
 * invent a mastery value locally. Status is always conveyed by text as well as
 * colour, per Documents/02_UI_Rulebook.docx.
 */

export const MASTERY_BAND_LABELS: Record<MasteryBand, string> = {
  mastered: 'Mastered',
  developing: 'Developing',
  weak: 'Weak',
  not_started: 'Not started',
};

export const MASTERY_BAND_BADGE_CLASSES: Record<MasteryBand, string> = {
  mastered: 'border-brand-line bg-brand-soft text-brand',
  developing: 'border-line-strong bg-surface-raised text-ice',
  weak: 'border-danger-line bg-danger-soft text-danger-text',
  not_started: 'border-line bg-surface text-muted',
};

export const MASTERY_BAND_BAR_CLASSES: Record<MasteryBand, string> = {
  mastered: 'bg-brand',
  developing: 'bg-brand/55',
  weak: 'bg-danger',
  not_started: 'bg-line-strong',
};

export const MASTERY_BAND_ORDER: Record<MasteryBand, number> = {
  weak: 0,
  developing: 1,
  not_started: 2,
  mastered: 3,
};

/**
 * Derive a presentation band from a backend estimate.
 *
 * The thresholds are a display convention only. A skill with no evidence is
 * always "not started" regardless of its prior probability.
 */
export function masteryBand(mastery: Pick<SkillMastery, 'masteryProbability' | 'evidenceCount'>): MasteryBand {
  if (mastery.evidenceCount <= 0) return 'not_started';
  if (mastery.masteryProbability >= 0.75) return 'mastered';
  if (mastery.masteryProbability >= 0.45) return 'developing';
  return 'weak';
}

export function confidenceLabel(confidence: number): 'Low' | 'Moderate' | 'High' {
  if (confidence >= 0.7) return 'High';
  if (confidence >= 0.4) return 'Moderate';
  return 'Low';
}

/** Short qualitative note shown beside an estimate so it is never read as fact. */
export function masteryCaveat(mastery: Pick<SkillMastery, 'evidenceCount'>): string {
  if (mastery.evidenceCount === 0) return 'No evidence yet — solve a problem to begin tracking.';
  if (mastery.evidenceCount < 3) return 'Early estimate based on limited evidence.';
  if (mastery.evidenceCount < 8) return 'Estimate improving as more evidence arrives.';
  return 'Estimate based on a broad evidence base.';
}
