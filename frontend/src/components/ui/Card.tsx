import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type CardVariant = 'default' | 'interactive' | 'inset' | 'elevated';

/** Surfaces for `Card` itself: `interactive` is for link and button cards. */
export type CardSurface = Exclude<CardVariant, 'interactive'>;

const variantClasses: Record<CardVariant, string> = {
  default: 'rounded-lg border border-line bg-surface shadow-subtle',
  // For a card that is itself a <Link> or <button>: the focus ring and hover
  // border live here instead of being repeated at each call site.
  interactive:
    'group rounded-lg border border-line bg-surface hover:border-line-strong active:border-brand-line ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
  // A panel inset inside a card: one radius step down, on the sunken surface.
  inset: 'rounded-md border border-line bg-surface-sunken',
  // Raised for standalone shells such as the auth form card.
  elevated: 'rounded-lg border border-line bg-surface shadow-raised',
};

const baseClasses = 'transition-colors duration-150 ease-standard';

/** Class string for card-styled links (`<Link className={cardStyles('interactive')}>`). */
export function cardStyles(variant: CardVariant = 'default', extra?: string): string {
  return cn(baseClasses, variantClasses[variant], extra);
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardSurface;
}

export function Card({ variant = 'default', className, ...props }: CardProps) {
  return <div className={cn(cardStyles(variant), className)} {...props} />;
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  actions?: ReactNode;
}

export function CardHeader({ actions, className, children, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-line/70 px-4 py-3.5 md:flex-row md:items-center md:justify-between md:px-5',
        className,
      )}
      {...props}
    >
      <div className="min-w-0">{children}</div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/*
 * Card titles are the first heading level inside a page, so they render as h2
 * under the h1 PageHeader. Do not skip from h1 straight to h3.
 */
export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('text-lg font-semibold text-ice', className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-0.5 text-sm text-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-4 py-4 md:px-5', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 border-t border-line/70 px-4 py-3 md:px-5',
        className,
      )}
      {...props}
    />
  );
}
