import { describe, expect, it } from 'vitest';

import { confidenceLabel, masteryBand, masteryCaveat } from './mastery';

const row = (masteryProbability: number, evidenceCount: number) => ({ masteryProbability, evidenceCount });

describe('masteryBand', () => {
  it('never shows a band above not_started without evidence', () => {
    expect(masteryBand(row(0.99, 0))).toBe('not_started');
  });

  it('maps estimates onto the documented thresholds', () => {
    expect(masteryBand(row(0.75, 2))).toBe('mastered');
    expect(masteryBand(row(0.749, 2))).toBe('developing');
    expect(masteryBand(row(0.45, 2))).toBe('developing');
    expect(masteryBand(row(0.449, 2))).toBe('weak');
  });
});

describe('confidenceLabel', () => {
  it('separates confidence from the estimate', () => {
    expect(confidenceLabel(0)).toBe('Low');
    expect(confidenceLabel(0.4)).toBe('Moderate');
    expect(confidenceLabel(0.69)).toBe('Moderate');
    expect(confidenceLabel(0.7)).toBe('High');
  });
});

describe('masteryCaveat', () => {
  it('describes how much evidence the estimate rests on', () => {
    expect(masteryCaveat({ evidenceCount: 0 })).toMatch(/No evidence/);
    expect(masteryCaveat({ evidenceCount: 2 })).toMatch(/limited evidence/);
    expect(masteryCaveat({ evidenceCount: 5 })).toMatch(/more evidence/);
    expect(masteryCaveat({ evidenceCount: 10 })).toMatch(/broad evidence/);
  });
});
