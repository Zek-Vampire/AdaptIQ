import { describe, expect, it } from 'vitest';

import { clamp, cn, formatNumber, formatPercent, formatRelativeTime, initials, titleCase } from './utils';

describe('cn', () => {
  it('drops falsy values', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b');
  });
});

describe('clamp and percentages', () => {
  it('clamps to 0–1', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(0.5)).toBe(0.5);
    expect(clamp(3)).toBe(1);
  });

  it('formats a fraction as a percentage', () => {
    expect(formatPercent(0.456)).toBe('46%');
    expect(formatPercent(0.456, 1)).toBe('45.6%');
    expect(formatPercent(2)).toBe('100%');
  });
});

describe('formatNumber', () => {
  it('groups thousands', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2026-11-30T12:00:00Z');

  it('uses past and future wording', () => {
    expect(formatRelativeTime('2026-11-30T11:55:00Z', now)).toBe('5 minutes ago');
    expect(formatRelativeTime('2026-11-30T12:30:00Z', now)).toBe('in 30 minutes');
    expect(formatRelativeTime('2026-11-30T12:00:00Z', now)).toBe('now');
  });

  it('steps up to larger units with the right divisor', () => {
    // Regression: hours were once divided by 60, so three days read as "1 day".
    expect(formatRelativeTime('2026-11-27T12:00:00Z', now)).toBe('3 days ago');
    expect(formatRelativeTime('2026-11-29T12:00:00Z', now)).toBe('yesterday');
    expect(formatRelativeTime('2026-02-03T12:00:00Z', now)).toBe('10 months ago');
  });
});

describe('text helpers', () => {
  it('derives initials from at most two names', () => {
    expect(initials('Alex Rivera')).toBe('AR');
    expect(initials('jamie')).toBe('J');
    expect(initials('  ')).toBe('');
  });

  it('humanises reason codes', () => {
    expect(titleCase('prerequisite_gap')).toBe('Prerequisite Gap');
  });
});
