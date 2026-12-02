import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /**
   * `display` is the page-title band (28–32px), used by marketing sections;
   * `section` is the in-product section band (22px).
   */
  size?: 'section' | 'display';
  /** Heading level. Defaults to `h2`: an `h1` belongs to `PageHeader`. */
  as?: 'h2' | 'h3';
  actions?: ReactNode;
  align?: 'start' | 'center';
  id?: string;
  className?: string;
}

const sizeClasses = {
  section: 'text-2xl',
  display: 'text-3xl md:text-4xl',
} as const;

/**
 * Section heading block.
 *
 * Keeps the eyebrow, title and description rhythm identical everywhere, and
 * never skips a heading level: the page owns the `h1`, these own `h2`/`h3`.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  size = 'section',
  as = 'h2',
  actions,
  align = 'start',
  id,
  className,
}: SectionHeadingProps) {
  const Title = as;
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
        centered && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cn('min-w-0', centered ? 'mx-auto max-w-2xl' : 'max-w-2xl')}>
        {eyebrow ? (
          <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">{eyebrow}</p>
        ) : null}
        <Title id={id} className={cn(eyebrow && 'mt-3', 'font-semibold text-ice', sizeClasses[size])}>
          {title}
        </Title>
        {description ? (
          <p className={cn('mt-3 text-sm text-muted', size === 'display' && 'md:text-base')}>
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className={cn('shrink-0', centered && 'md:mx-auto')}>{actions}</div> : null}
    </div>
  );
}
