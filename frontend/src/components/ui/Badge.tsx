import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export type BadgeVariant = 'brand' | 'neutral' | 'danger' | 'outline';

const variantClasses: Record<BadgeVariant, string> = {
  brand: 'border-brand-line bg-brand-soft text-brand',
  neutral: 'border-line-strong bg-surface-raised text-ice',
  danger: 'border-danger-line bg-danger-soft text-danger-text',
  outline: 'border-line bg-transparent text-muted',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Adds a status dot; status is still written in the label. */
  dot?: boolean;
}

/*
 * The base `inline-flex` cannot be overridden by a display utility passed in
 * `className` (Tailwind emits both declarations, so which one wins is CSS-order
 * dependent). Wrap the badge in a span when it needs `hidden`/`block`:
 *   <span className="hidden sm:inline-flex"><Badge /></span>
 */
export function Badge({ variant = 'neutral', dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
