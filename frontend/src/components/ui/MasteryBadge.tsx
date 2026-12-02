import { MASTERY_BAND_LABELS, MASTERY_BAND_VARIANTS } from '@/lib/mastery';
import type { MasteryBand } from '@/types/domain';

import { Badge } from './Badge';
import type { BadgeSize } from './Badge';

export interface MasteryBadgeProps {
  band: MasteryBand;
  size?: BadgeSize;
  /** Adds a status dot next to the written label. */
  dot?: boolean;
  className?: string;
}

/**
 * Mastery state chip.
 *
 * A band has exactly one visual mapping (`MASTERY_BAND_VARIANTS`) and is always
 * written out in text, so a state is never communicated by colour alone. The
 * value itself still comes from the ML engine through `masteryBand` — this
 * component only presents it.
 */
export function MasteryBadge({ band, size = 'sm', dot = false, className }: MasteryBadgeProps) {
  return (
    <Badge variant={MASTERY_BAND_VARIANTS[band]} size={size} dot={dot} className={className}>
      {MASTERY_BAND_LABELS[band]}
    </Badge>
  );
}
