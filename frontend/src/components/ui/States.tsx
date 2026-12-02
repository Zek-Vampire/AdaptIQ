/**
 * Presentational loading, empty, error and progress views.
 *
 * Application-level surfaces (full-page loading, skip link, sample-data
 * notice) live in `components/common/Feedback.tsx`; this module only holds the
 * reusable state blocks that sit inside a page or card.
 */
import { Inbox, Loader2, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn, clamp, formatPercent } from '@/lib/utils';

import { Button } from './Button';

/* ------------------------------------------------------------------ */
/* Loading                                                             */
/* ------------------------------------------------------------------ */

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-live="polite" className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      <span className="text-sm">{label}</span>
    </span>
  );
}

export function LoadingPanel({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex min-h-40 items-center justify-center rounded-lg border border-line bg-surface', className)}>
      <Spinner label={label} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-surface-raised', className)} />;
}

export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-8 w-20" />
      <Skeleton className="mt-3 h-3 w-40" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty and error states                                              */
/* ------------------------------------------------------------------ */

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line-strong bg-surface/60 px-6 py-10 text-center',
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-md border border-line bg-surface text-muted">
        {icon ?? <Inbox aria-hidden="true" className="size-5" />}
      </span>
      <div className="space-y-1">
        <p className="text-md font-medium text-ice">{title}</p>
        {description ? <p className="mx-auto max-w-sm text-sm text-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  requestId?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title = 'Something went wrong', message, requestId, onRetry, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-danger-line bg-danger-soft px-5 py-4 text-left',
        className,
      )}
    >
      <div className="space-y-1">
        <p className="text-md font-semibold text-ice">{title}</p>
        <p className="text-sm text-muted">{message}</p>
        {requestId ? <p className="font-mono text-2xs text-muted-dim">Request ID: {requestId}</p> : null}
      </div>
      {onRetry ? (
        <div>
          <Button variant="secondary" size="sm" onClick={onRetry} leadingIcon={<RefreshCw className="size-3.5" />}>
            Try again
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

export interface ProgressBarProps {
  /** 0–1 */
  value: number;
  label?: string;
  /** Optional right-aligned value; defaults to the percentage. */
  valueLabel?: string;
  tone?: 'brand' | 'danger' | 'neutral';
  size?: 'sm' | 'md';
  className?: string;
}

export function ProgressBar({ value, label, valueLabel, tone = 'brand', size = 'md', className }: ProgressBarProps) {
  const safeValue = clamp(Number.isFinite(value) ? value : 0);
  const toneClass = tone === 'brand' ? 'bg-brand' : tone === 'danger' ? 'bg-danger' : 'bg-line-strong';

  return (
    <div className={cn('w-full', className)}>
      {label || valueLabel ? (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label ? <span className="text-xs text-muted">{label}</span> : <span />}
          <span className="font-mono text-xs text-ice">{valueLabel ?? formatPercent(safeValue)}</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={Math.round(safeValue * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
        className={cn('w-full overflow-hidden rounded-full bg-surface-sunken', size === 'sm' ? 'h-1.5' : 'h-2')}
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-300 ease-standard', toneClass)}
          style={{ width: `${safeValue * 100}%` }}
        />
      </div>
    </div>
  );
}
