/** Join conditional class names. Kept local to avoid an extra dependency. */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function formatPercent(value: number, fractionDigits = 0): string {
  const normalised = clamp(value) * 100;
  return `${normalised.toFixed(fractionDigits)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(isoDate));
}

/** Absolute date and time, used where relative time would hide the date. */
export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

export function formatRelativeTime(isoDate: string, now = new Date()): string {
  const target = new Date(isoDate).getTime();
  const diffMs = target - now.getTime();
  const diffSeconds = Math.round(diffMs / 1000);

  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  // Each entry is the unit to report and how many of it fit in the next unit:
  // 60 seconds per minute, 60 minutes per hour, 24 hours per day, and so on.
  const thresholds: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['second', 60],
    ['minute', 60],
    ['hour', 24],
    ['day', 7],
    ['week', 4.35],
    ['month', 12],
  ];

  let value = diffSeconds;
  for (const [unit, step] of thresholds) {
    if (Math.abs(value) < step) return formatter.format(Math.round(value), unit);
    value /= step;
  }

  return formatter.format(Math.round(value), 'year');
}

export function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** Stable pseudo-random id for client-side optimistic items (not a UUID v4). */
export function createIdempotencyKey(): string {
  return `frontend-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
