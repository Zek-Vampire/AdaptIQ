import { cn } from '@/lib/utils';

export interface LogoProps {
  /** Hide the wordmark (used in the collapsed tablet rail). */
  compact?: boolean;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * ADAPTIQ wordmark and mark.
 *
 * The mark is three ascending nodes joined by an edge — a minimal reference to
 * the skill graph and measured progress, drawn in the brand blue.
 */
export function Logo({ compact = false, className, size = 'md' }: LogoProps) {
  const markSize = size === 'sm' ? 'size-7' : 'size-8';

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {/* The mark is labelled only when the wordmark is hidden, otherwise a
          screen reader would announce "ADAPTIQ" twice. */}
      <svg
        viewBox="0 0 32 32"
        role={compact ? 'img' : undefined}
        aria-label={compact ? 'ADAPTIQ' : undefined}
        aria-hidden={compact ? undefined : true}
        className={cn(markSize, 'shrink-0 rounded-[7px] border border-brand-line bg-brand-soft')}
      >
        <path d="M8 22.5 13 17l4.5 3L24 9.5" fill="none" stroke="#168BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="22.5" r="2.4" fill="#168BFF" />
        <circle cx="13" cy="17" r="2" fill="#151B24" stroke="#168BFF" strokeWidth="1.6" />
        <circle cx="17.5" cy="20" r="2" fill="#151B24" stroke="#168BFF" strokeWidth="1.6" />
        <circle cx="24" cy="9.5" r="2.4" fill="#F1F5FA" />
      </svg>

      {!compact ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-semibold tracking-[0.14em] text-ice',
              size === 'sm' ? 'text-sm' : 'text-md',
            )}
          >
            ADAPTIQ
          </span>
          {size === 'md' ? (
            <span className="mt-1 text-2xs tracking-[0.16em] text-muted">LEARN. ADAPT. MASTER.</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
