import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  /** Interactive control rendered inside the field (e.g. a password reveal). */
  trailingAction?: ReactNode;
  containerClassName?: string;
}

export function Input({
  label,
  hint,
  error,
  leadingIcon,
  trailingAction,
  className,
  containerClassName,
  id,
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  // Only reference nodes that are actually rendered: the hint is replaced by
  // the error message while the field is invalid.
  const descriptionId = error ? errorId : hintId;

  return (
    <div className={cn('flex w-full flex-col gap-1.5', containerClassName)}>
      {label ? (
        <label htmlFor={inputId} className="text-sm font-medium text-ice">
          {label}
          {required ? (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className="relative">
        {leadingIcon ? (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionId}
          className={cn(
            'h-11 w-full rounded-md border border-line bg-surface-sunken px-3 text-base text-ice',
            'placeholder:text-muted-dim transition-colors duration-150 ease-standard',
            'hover:border-line-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25',
            'disabled:cursor-not-allowed disabled:opacity-50',
            leadingIcon ? 'pl-9' : undefined,
            trailingAction ? 'pr-12' : undefined,
            error && 'border-danger-line focus:border-danger focus:ring-danger/25',
            className,
          )}
          {...props}
        />
        {trailingAction ? (
          <span className="absolute inset-y-0 right-0.5 flex items-center">{trailingAction}</span>
        ) : null}
      </div>

      {hint && !error ? (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        // Announced immediately: the message appears after a submit attempt or a
        // blur, so it needs its own live region rather than relying on focus.
        <p id={errorId} role="alert" className="text-xs text-danger-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
