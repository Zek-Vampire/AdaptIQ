/**
 * Shared Recharts theming.
 *
 * Recharts needs concrete colour values rather than Tailwind classes for SVG
 * attributes, so the palette lives here once and mirrors the design tokens in
 * `src/styles/index.css`. Keep this file in sync with the brand rulebook.
 */
export const chartColors = {
  brand: '#168BFF',
  /** Secondary accent for AI-derived highlights; never the main series. */
  accent: '#FF6A00',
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

/**
 * Concrete token values for the static interface previews on the landing page.
 *
 * Those figures are plain SVG, so `stroke` and `fill` need resolved colours
 * rather than Tailwind classes — the same reason the charts live here. Values
 * mirror `src/styles/index.css`; the two borders use the palette tokens
 * (`line`, `line-strong`) rather than the previews' earlier near-miss greys, so
 * a preview is drawn from the same border colours as the real graph.
 */
export const previewColors = {
  edge: chartColors.grid,
  nodeSurface: '#151B24',
  nodeStroke: chartColors.lineStrong,
  nodeStrokeActive: chartColors.brand,
  nodeText: chartColors.text,
  nodeTextMuted: chartColors.slate,
} as const;
