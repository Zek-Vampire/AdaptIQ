import { chartColors } from '@/components/charts/chart-theme';

/**
 * Skill-graph palette.
 *
 * React Flow takes resolved colour values rather than Tailwind classes for the
 * canvas background, minimap and SVG edges and markers, so those literals live
 * here once instead of inside the page and the edge component. The values
 * mirror the chart palette and `src/styles/index.css`; the graph's own
 * Tailwind classes (node borders, band dots, handles) stay with the components
 * because they follow the design tokens.
 */
export const graphColors = {
  /** Dotted canvas background. */
  canvas: '#222B38',
  /** Dimming overlay painted over the minimap outside the fitted viewport. */
  minimapMask: 'rgba(8, 11, 16, 0.72)',
  /** Minimap node fill per mastery band; `not_started` is the fallback. */
  minimapNode: {
    mastered: '#168BFF',
    developing: '#3D9FFF',
    weak: '#F02D3A',
    not_started: '#313D4E',
  },
  /** Prerequisite edge stroke and arrow. */
  edge: chartColors.lineStrong,
  /** Selected prerequisite edge stroke. */
  edgeSelected: chartColors.brand,
} as const;
