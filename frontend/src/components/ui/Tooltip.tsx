import { useId, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface TooltipProps {
  content: string;
  children: ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
}

/**
 * Text tooltip shown on hover and keyboard focus.
 *
 * The content is never the only place a value appears — it supplements a
 * visible label, so touch users lose no information.
 */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    // WCAG 1.4.13: dismissable without moving the pointer or focus.
    if (event.key === 'Escape') setVisible(false);
  };

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={onKeyDown}
    >
      <span aria-describedby={visible ? id : undefined} className="inline-flex">
        {children}
      </span>
      <span
        id={id}
        role="tooltip"
        // Opacity does not remove text from the accessibility tree, so the
        // hidden copy must be hidden explicitly.
        aria-hidden={visible ? undefined : true}
        className={cn(
          'pointer-events-none absolute left-1/2 z-40 w-max max-w-[16rem] -translate-x-1/2 rounded-sm border border-line-strong bg-surface-overlay px-2.5 py-1.5 text-xs text-ice shadow-raised',
          'transition-opacity duration-150 ease-standard',
          side === 'top' ? 'bottom-[calc(100%+0.4rem)]' : 'top-[calc(100%+0.4rem)]',
          visible ? 'opacity-100' : 'opacity-0',
        )}
      >
        {content}
      </span>
    </span>
  );
}
