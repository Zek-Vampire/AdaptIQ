import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface SegmentedControlItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Short count or state printed after the label. */
  badge?: string;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  items: SegmentedControlItem[];
  /** Id of the pressed option. */
  value: string;
  onChange: (id: string) => void;
  /** Required: the group has no visible label. */
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

const sizeClasses = {
  sm: 'px-2.5 text-xs',
  md: 'px-3 text-sm',
} as const;

/**
 * Segmented control: one pressed view chosen from a short list.
 *
 * Fully controlled, with no internal state, so replacing a hand-rolled switcher
 * never changes which view is shown. Every option is a real button with
 * `aria-pressed` and a 44px target below `lg`; the group carries the name the
 * switcher has no visible label for. Native Tab order is kept — no arrow-key
 * handling — so keyboard behaviour matches the controls it replaces.
 */
export function SegmentedControl({
  items,
  value,
  onChange,
  label,
  size = 'md',
  className,
}: SegmentedControlProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex gap-1 rounded-md border border-line bg-surface p-1', className)}
    >
      {items.map((item) => {
        const pressed = item.id === value;

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={pressed}
            disabled={item.disabled}
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm font-medium transition-colors duration-150 ease-standard',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
              'disabled:cursor-not-allowed disabled:opacity-45',
              sizeClasses[size],
              pressed
                ? 'bg-surface-raised text-ice'
                : 'text-muted hover:bg-surface-raised/60 hover:text-ice',
            )}
          >
            {item.icon}
            {item.label}
            {item.badge ? (
              <span className="rounded-sm border border-line-strong bg-surface-raised px-1.5 text-2xs text-muted">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
