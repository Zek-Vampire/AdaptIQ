import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface DropdownAction {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownProps {
  /** Accessible name for the trigger button. */
  triggerLabel: string;
  trigger: ReactNode;
  items: DropdownAction[];
  align?: 'start' | 'end';
  header?: ReactNode;
  className?: string;
}

export function Dropdown({ triggerLabel, trigger, items, align = 'end', header, className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;

    // Move focus into the menu so a keyboard user can act immediately.
    const frame = window.requestAnimationFrame(() => itemRefs.current[0]?.focus());

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const focusItem = (index: number) => {
    if (items.length === 0) return;
    const nextIndex = (index + items.length) % items.length;
    itemRefs.current[nextIndex]?.focus();
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIndex = itemRefs.current.findIndex((element) => element === document.activeElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(items.length - 1);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex min-h-11 items-center gap-2 rounded-md border border-transparent p-1 transition-colors duration-150 ease-standard',
          'hover:border-line-strong hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
          open && 'border-line-strong bg-surface',
        )}
      >
        {trigger}
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={triggerLabel}
          onKeyDown={onMenuKeyDown}
          className={cn(
            'absolute top-[calc(100%+0.5rem)] z-40 w-60 overflow-hidden rounded-md border border-line bg-surface-overlay shadow-overlay',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          {header ? <div className="border-b border-line px-3 py-2.5">{header}</div> : null}
          <div className="p-1">
            {items.map((item) => (
              <button
                key={item.id}
                ref={(element) => {
                  itemRefs.current[items.indexOf(item)] = element;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm transition-colors duration-100',
                  'hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline-none',
                  'disabled:cursor-not-allowed disabled:opacity-40',
                  item.danger ? 'text-danger-text' : 'text-ice',
                )}
              >
                {item.icon ? <span className="shrink-0 text-current">{item.icon}</span> : null}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
