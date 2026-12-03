import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: string | number;
  note?: string;
  icon?: ReactNode;
  accent?: 'default' | 'brand' | 'accent' | 'danger';
  className?: string;
}

export function StatCard({ label, value, note, icon, accent = 'default', className }: StatCardProps) {
  return (
    <div className={cn('flex h-full flex-col rounded-lg border border-line bg-surface p-4 shadow-subtle', className)}>
      <div className="flex items-start justify-between gap-3">
        {/* Two lines are reserved so values in a row stay on the same baseline
            whatever length the label is. */}
        <p className="min-h-[2.1rem] text-xs font-medium uppercase tracking-[0.08em] text-muted">{label}</p>
        {icon ? (
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-sm border',
              accent === 'brand'
                ? 'border-brand-line bg-brand-soft text-brand'
                : accent === 'accent'
                  ? 'border-accent-line bg-accent-soft text-accent'
                  : accent === 'danger'
                    ? 'border-danger-line bg-danger-soft text-danger'
                    : 'border-line bg-surface-raised text-muted',
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-mono text-2xl font-medium text-ice">{value}</p>
      {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
    </div>
  );
}
