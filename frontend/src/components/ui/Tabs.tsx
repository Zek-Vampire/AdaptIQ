import { useCallback, useEffect, useId, useRef, useState } from 'react';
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
 * When the strip overflows, an edge fade marks the content that is off-screen,
 * and focusing a tab scrolls it into view so keyboard users are never left with
 * an invisible selection.
 */
export function Tabs({ items, defaultTabId, label, className }: TabsProps) {
  const [activeId, setActiveId] = useState(defaultTabId ?? items[0]?.id ?? '');
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const stripRef = useRef<HTMLDivElement | null>(null);
  // Which edges hide tabs. `start` is the left edge, `end` the right edge.
  const [hiddenEdges, setHiddenEdges] = useState({ start: false, end: false });

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );

  const syncHiddenEdges = useCallback(() => {
    const strip = stripRef.current;
    if (!strip) return;

    const maxScroll = strip.scrollWidth - strip.clientWidth;
    const start = strip.scrollLeft > 1;
    const end = maxScroll > 1 && strip.scrollLeft < maxScroll - 1;

    setHiddenEdges((previous) =>
      previous.start === start && previous.end === end ? previous : { start, end },
    );
  }, []);

  // Re-measure on mount, when the tabs change, and when the strip resizes.
  useEffect(() => {
    syncHiddenEdges();
    const strip = stripRef.current;
    if (!strip) return undefined;

    window.addEventListener('resize', syncHiddenEdges);

    // jsdom has no ResizeObserver; without it the fades simply stay hidden.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(syncHiddenEdges);
    observer?.observe(strip);
    Array.from(strip.children).forEach((child) => observer?.observe(child));

    return () => {
      window.removeEventListener('resize', syncHiddenEdges);
      observer?.disconnect();
    };
  }, [syncHiddenEdges, items]);

  const focusTab = (index: number) => {
    const target = (index + items.length) % items.length;
    const next = items[target];
    if (!next) return;
    setActiveId(next.id);

    const element = tabRefs.current[target];
    element?.focus();
    // Focus alone does not always scroll a clipped tab into view; ask for it
    // explicitly, nearest on both axes so the page itself stays put.
    if (typeof element?.scrollIntoView === 'function') {
      element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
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
      <div className="relative">
        <div
          ref={stripRef}
          role="tablist"
          aria-label={label}
          onScroll={syncHiddenEdges}
          className="hide-scrollbar flex scroll-px-3 gap-1 overflow-x-auto border-b border-line pb-px"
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

        {/* Scroll affordance: only drawn on an edge that is actually clipping. */}
        {hiddenEdges.start ? (
          <span
            aria-hidden="true"
            data-testid="tabs-scroll-start"
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-[linear-gradient(to_right,var(--color-void)_45%,transparent)]"
          />
        ) : null}
        {hiddenEdges.end ? (
          <span
            aria-hidden="true"
            data-testid="tabs-scroll-end"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-[linear-gradient(to_left,var(--color-void)_45%,transparent)]"
          />
        ) : null}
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
