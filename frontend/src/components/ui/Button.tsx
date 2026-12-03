import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'lg';

/*
 * Note: the base `inline-flex` wins over display utilities passed through
 * `className` (both are emitted, order is CSS-dependent). To hide or block a
 * button responsively, wrap it instead of adding `hidden`/`block` here.
 */
const baseClasses =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium ' +
  'transition-colors duration-150 ease-standard disabled:cursor-not-allowed disabled:opacity-45 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-void';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-void hover:bg-brand-hover active:bg-brand-strong',
  secondary:
    'border border-line-strong bg-surface text-ice hover:border-brand-line hover:bg-surface-raised active:bg-surface-overlay',
  // Secondary CTA for AI-derived actions. Outlined rather than filled: an
  // orange fill beside the blue primary would compete with it, and the hover
  // state stays a soft tint so the product never shows a large orange plate.
  accent:
    'border border-accent-line bg-transparent text-accent hover:border-accent hover:bg-accent-soft active:border-accent-strong hover:text-accent-hover',
  ghost: 'text-muted hover:bg-surface hover:text-ice active:bg-surface-raised',
  // Dark label on crimson: ice white on #F02D3A is only 3.7:1. The lighter
  // hover tint keeps the dark label above 6:1.
  danger: 'bg-danger text-void hover:bg-danger-text active:bg-danger',
};

const sizeClasses: Record<ButtonSize, string> = {
  // Touch targets stay at 44px through tablet widths; the compact desktop
  // height is restored only from `lg` upwards.
  sm: 'h-11 px-3 text-sm lg:h-9',
  md: 'h-11 px-4 text-base',
  lg: 'h-12 px-5 text-md',
};

/** Class string for button-styled links (`<Link className={buttonStyles()}>`). */
export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string): string {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], extra);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles(variant, size, cn(fullWidth && 'w-full', className))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        leadingIcon
      )}
      {children}
      {!loading && trailingIcon}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: the button has no visible text. */
  label: string;
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
}

export function IconButton({ label, variant = 'ghost', size = 'md', className, children, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      // 44px minimum hit area for icon-only controls, whatever the visual size.
      className={buttonStyles(variant, size === 'sm' ? 'sm' : 'md', cn('!px-0 size-11', className))}
      {...props}
    >
      {children}
    </button>
  );
}
