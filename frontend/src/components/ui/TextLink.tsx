import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

export interface TextLinkProps {
  to: string;
  children: ReactNode;
  size?: 'xs' | 'sm';
  tone?: 'brand' | 'muted';
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  className?: string;
}

const sizeClasses = {
  xs: 'text-xs',
  sm: 'text-sm',
} as const;

const toneClasses = {
  brand: 'text-brand hover:text-brand-hover',
  muted: 'text-muted hover:text-ice',
} as const;

/**
 * Inline navigation link.
 *
 * Uses the shared `.tap-target` rule, so the link keeps a 44px touch target
 * below `lg` and returns to its natural height on pointer-driven desktop
 * layouts. For a link that should read as a button, use
 * `buttonStyles()` instead.
 */
export function TextLink({
  to,
  children,
  size = 'xs',
  tone = 'brand',
  leadingIcon,
  trailingIcon,
  className,
}: TextLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        'tap-target inline-flex items-center gap-1.5 font-medium transition-colors duration-150 ease-standard',
        'rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
        sizeClasses[size],
        toneClasses[tone],
        className,
      )}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </Link>
  );
}
