import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export type BadgeVariant = 'brand' | 'accent' | 'neutral' | 'danger' | 'outline';
export type BadgeSize = 'sm' | 'md';

const variantClasses: Record<BadgeVariant, string> = {
  brand: 'border-brand-line bg-brand-soft text-brand',
  // The AI/action accent: a small written reason or indicator, never the
  // badge for ordinary metadata.
  accent: 'border-accent-line bg-accent-soft text-accent',
  neutral: 'border-line-strong bg-surface-raised text-ice',
  danger: 'border-danger-line bg-danger-soft text-danger-text',
  outline: 'border-line bg-transparent text-muted',
};

const sizeClasses: Record<BadgeSize, string> = {
  // `sm` is the chip used inside dense rows, graph panels and tables; `md` is
  // the default beside headings. Both stay inside the 11–13px helper band.
  sm: 'px-1.5 py-0.5 text-2xs',
  md: 'px-2 py-0.5 text-xs',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Adds a status dot; status is still written in the label. */
  dot?: boolean;
}

/*
 * The base `inline-flex` cannot be overridden by a display utility passed in
 * `className` (Tailwind emits both declarations, so which one wins is CSS-order
 * dependent). Wrap the badge in a span when it needs `hidden`/`block`:
 *   <span className="hidden sm:inline-flex"><Badge /></span>
 */
export function Badge({
  variant = 'neutral',
  size = 'md',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border font-medium',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
