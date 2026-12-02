/**
 * Shared Recharts theming.
 *
 * Recharts needs concrete colour values rather than Tailwind classes for SVG
 * attributes, so the palette lives here once and mirrors the design tokens in
 * `src/styles/index.css`. Keep this file in sync with the brand rulebook.
 */
export const chartColors = {
  brand: '#168BFF',
  brandMuted: '#2A3444',
  danger: '#F02D3A',
  slate: '#8793A5',
  line: '#222B38',
  lineStrong: '#313D4E',
  surface: '#1D2634',
  text: '#F1F5FA',
  grid: '#222B38',
} as const;

export const axisTick = { fill: chartColors.slate, fontSize: 11 } as const;

export const tooltipStyle = {
  backgroundColor: chartColors.surface,
  border: `1px solid ${chartColors.lineStrong}`,
  borderRadius: 8,
  fontSize: 12,
  color: chartColors.text,
} as const;

export const tooltipLabelStyle = { color: chartColors.text, fontSize: 12 } as const;

export const cursorHighlight = { fill: 'rgba(255,255,255,0.03)' } as const;
