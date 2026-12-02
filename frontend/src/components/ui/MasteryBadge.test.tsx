import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MASTERY_BAND_LABELS, MASTERY_BAND_VARIANTS } from '@/lib/mastery';
import type { MasteryBand } from '@/types/domain';

import { MasteryBadge } from './MasteryBadge';

const bands = Object.keys(MASTERY_BAND_LABELS) as MasteryBand[];

describe('MasteryBadge', () => {
  it('writes every band out, so state is never colour-only', () => {
    for (const band of bands) {
      const { unmount } = render(<MasteryBadge band={band} />);
      expect(screen.getByText(MASTERY_BAND_LABELS[band])).toBeInTheDocument();
      unmount();
    }
  });

  it('gives each band one visual mapping', () => {
    render(<MasteryBadge band="weak" />);
    expect(screen.getByText('Weak')).toHaveClass('text-danger-text');

    render(<MasteryBadge band="mastered" />);
    expect(screen.getByText('Mastered')).toHaveClass('text-brand');

    // The mapping is shared, not chosen per screen.
    expect(MASTERY_BAND_VARIANTS.developing).toBe('neutral');
  });

  it('renders the compact size used in dense rows', () => {
    render(<MasteryBadge band="developing" size="sm" dot />);

    const chip = screen.getByText('Developing');
    expect(chip).toHaveClass('text-2xs');
    expect(chip.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
