import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  icon?: ReactNode;
  badge?: string;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  label: string;
  className?: string;
}

/**
 * Tabs with roving focus (Arrow keys, Home, End).
 * The tab strip scrolls horizontally on narrow screens instead of overflowing.
 */
export function Tabs({ items, defaultTabId, label, className }: TabsProps) {
  const [activeId, setActiveId] = useState(defaultTabId ?? items[0]?.id ?? '');
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );

  const focusTab = (index: number) => {
    const next = items[(index + items.length) % items.length];
    if (!next) return;
    setActiveId(next.id);
    tabRefs.current[(index + items.length) % items.length]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusTab(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusTab(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusTab(items.length - 1);
    }
  };

  const activeItem = items[activeIndex];

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div
        role="tablist"
        aria-label={label}
        className="hide-scrollbar flex gap-1 overflow-x-auto border-b border-line pb-px"
      >
        {items.map((item, index) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={onKeyDown}
              className={cn(
                'relative flex min-h-11 shrink-0 items-center gap-2 rounded-t-sm px-3 py-2.5 text-sm font-medium transition-colors duration-150 ease-standard',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void',
                selected ? 'text-ice' : 'text-muted hover:text-ice',
              )}
            >
              {item.icon}
              {item.label}
              {item.badge ? (
                <span className="rounded-sm border border-line-strong bg-surface-raised px-1.5 text-2xs text-muted">
                  {item.badge}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-2 -bottom-px h-0.5 rounded-full',
                  selected ? 'bg-brand' : 'bg-transparent',
                )}
              />
            </button>
          );
        })}
      </div>

      {activeItem ? (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.id}`}
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
