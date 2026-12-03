import { useId } from 'react';

import { cn } from '@/lib/utils';

/*
 * The logo palette is locked to the brand brief and is deliberately not routed
 * through the UI tokens: the mark uses an electric-cyan accent (#00D4FF) that
 * the interface itself never paints, and the white/silver lettering is a
 * gradient rather than a flat text colour. Nothing here adds a UI token.
 */
const BRAND_BLUE = '#168BFF';
const BRAND_DEEP = '#0D74DB';
const ELECTRIC_CYAN = '#00D4FF';
const WHITE = '#F1F5FA';
const SILVER = '#C4D2E4';

export type LogoVariant =
  /** Symbol + wordmark, the default lockup for expanded surfaces. */
  | 'full'
  /** Symbol + wordmark on one line, for tight horizontal space. */
  | 'compact'
  /** The AIQ symbol alone, for collapsed rails and icon slots. */
  | 'icon'
  /** Single-colour artwork for documentation or restricted palettes. */
  | 'mono';

export type LogoSize = 'sm' | 'md' | 'lg';

export interface LogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
  /** Extra classes for the wordmark, e.g. to reveal it at a breakpoint. */
  wordmarkClassName?: string;
}

const markSize: Record<LogoSize, string> = {
  sm: 'h-6',
  md: 'h-8',
  lg: 'h-10',
};

const wordSize: Record<LogoSize, string> = {
  sm: 'text-sm',
  md: 'text-md',
  lg: 'text-xl',
};

/**
 * AIQ symbol.
 *
 * Drawn from primitives rather than traced: an angular white/silver A with a
 * blue counter, a slanted I, a broad Q with a diagonal tail, a cyan orbital
 * arc and a four-point spark. Everything is filled geometry, so the edges stay
 * sharp at 24px and the artwork never depends on a raster asset.
 *
 * `labelled` is only set for the icon-only variant: when the wordmark is shown
 * it already names the brand, and a second label would announce it twice.
 */
function LogoMark({
  mono = false,
  labelled = false,
  className,
}: {
  mono?: boolean;
  labelled?: boolean;
  className?: string;
}) {
  // Gradient ids must be unique per instance: several logos share a page
  // (sidebar + topbar + drawer) and duplicate ids would cross-wire fills.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const silver = `aiq-silver-${uid}`;
  const blue = `aiq-blue-${uid}`;
  const orbit = `aiq-orbit-${uid}`;

  const silverFill = mono ? 'currentColor' : `url(#${silver})`;
  const blueFill = mono ? 'currentColor' : `url(#${blue})`;
  const orbitStroke = mono ? 'currentColor' : `url(#${orbit})`;

  return (
    <svg
      viewBox="0 0 204 92"
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? 'ADAPTIQ' : undefined}
      aria-hidden={labelled ? undefined : true}
      className={cn('shrink-0 overflow-visible', className)}
    >
      {!mono ? (
        <defs>
          <linearGradient id={silver} x1="30" y1="14" x2="80" y2="70" gradientUnits="userSpaceOnUse">
            <stop stopColor={WHITE} />
            <stop offset="1" stopColor={SILVER} />
          </linearGradient>
          <linearGradient id={blue} x1="104" y1="16" x2="196" y2="86" gradientUnits="userSpaceOnUse">
            <stop stopColor={ELECTRIC_CYAN} />
            <stop offset="0.55" stopColor={BRAND_BLUE} />
            <stop offset="1" stopColor={BRAND_DEEP} />
          </linearGradient>
          <linearGradient id={orbit} x1="12" y1="80" x2="200" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor={ELECTRIC_CYAN} />
            <stop offset="1" stopColor={BRAND_BLUE} stopOpacity="0.45" />
          </linearGradient>
        </defs>
      ) : null}

      {/* Orbital arc, behind the lettering. */}
      <path
        d="M12 80C56 90 136 88 200 42"
        fill="none"
        stroke={orbitStroke}
        strokeWidth="3.4"
        strokeLinecap="round"
        opacity={mono ? 0.55 : 1}
      />

      {/* Blue counter, drawn behind the A so it shows through the cut-out. */}
      <path d="M37 31L50 56H24Z" fill={blueFill} />

      {/* A: solid letterform with a triangular counter. */}
      <path
        fillRule="evenodd"
        d="M31 15H43L69 71H3ZM37 33L48 54H26Z"
        fill={silverFill}
      />

      {/* I */}
      <path d="M84 14H96L90 70H78Z" fill={silverFill} />

      {/* Q ring with a diagonal tail crossing the counter. */}
      <path
        fillRule="evenodd"
        d="M121 16H153A17 17 0 0 1 170 33V49A17 17 0 0 1 153 66H121A17 17 0 0 1 104 49V33A17 17 0 0 1 121 16ZM127 29H147A9 9 0 0 1 156 38V44A9 9 0 0 1 147 53H127A9 9 0 0 1 118 44V38A9 9 0 0 1 127 29Z"
        fill={blueFill}
      />
      <path d="M158 50L200 88L184 92L146 56Z" fill={blueFill} />

      {/* Spark above the lettering, clear of the Q's shoulder. */}
      <path
        d="M96 0C97.2 3.6 98.9 5.3 103 6.4C98.9 7.5 97.2 9.2 96 12.8C94.8 9.2 93.1 7.5 89 6.4C93.1 5.3 94.8 3.6 96 0Z"
        fill={blueFill}
      />
    </svg>
  );
}

/**
 * AdaptIQ identity.
 *
 * - `full`: symbol beside a stacked ADAPTIQ wordmark (with the descriptor at
 *   `md`/`lg`), for headers, the auth card and the footer.
 * - `compact`: symbol beside a single-line wordmark, for the expanded sidebar
 *   where the header strip is only 64px tall.
 * - `icon`: the AIQ symbol alone, for the collapsed rail, the mobile topbar and
 *   anywhere the label is already present; it carries its own accessible name.
 * - `mono`: single-colour artwork for docs and restricted contexts.
 */
export function Logo({ variant = 'full', size = 'sm', className, wordmarkClassName }: LogoProps) {
  const isIcon = variant === 'icon';
  const isMono = variant === 'mono';
  const showTagline = variant === 'full' && size !== 'sm';

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark
        mono={isMono}
        labelled={isIcon}
        className={cn(markSize[size], 'w-auto')}
      />

      {isIcon ? null : (
        <span className={cn('flex flex-col leading-none', isMono && 'text-current', wordmarkClassName)}>
          <span
            className={cn(
              'font-semibold uppercase tracking-[0.18em]',
              isMono ? 'text-current' : 'text-ice',
              wordSize[size],
            )}
          >
            ADAPTIQ
          </span>
          {showTagline ? (
            <span
              className={cn(
                'mt-1.5 text-2xs uppercase tracking-[0.2em]',
                isMono ? 'text-current opacity-60' : 'text-muted',
              )}
            >
              Learn. Adapt. Master.
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
}
