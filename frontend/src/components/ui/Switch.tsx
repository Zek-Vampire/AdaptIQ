import { useId } from 'react';

import { cn } from '@/lib/utils';

export interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function Switch({ label, description, checked, onChange, disabled = false, className }: SwitchProps) {
  const descriptionId = useId();

  return (
    <div className={cn('flex items-start justify-between gap-4 py-3', className)}>
      <div className="min-w-0">
        <p className="text-base font-medium text-ice">{label}</p>
        {description ? (
          <p id={descriptionId} className="mt-0.5 text-sm text-muted">
            {description}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          // The button is a 44px hit area; the visible track stays 24×44.
          'inline-flex size-11 shrink-0 items-center justify-center rounded-md',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
          'disabled:cursor-not-allowed disabled:opacity-45',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex h-6 w-11 items-center rounded-full border transition-colors duration-150 ease-standard',
            checked ? 'border-brand bg-brand' : 'border-line-strong bg-surface-sunken',
          )}
        >
          <span
            className={cn(
              'inline-block size-4 rounded-full transition-transform duration-150 ease-standard',
              checked ? 'translate-x-6 bg-void' : 'translate-x-1 bg-muted',
            )}
          />
        </span>
      </button>
    </div>
  );
}
