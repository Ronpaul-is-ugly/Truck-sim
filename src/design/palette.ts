// Tek palette for colours drawn from TypeScript (SVG diagrams, canvas gauges).
// Same values as the CSS tokens in src/design/tek.css. Diagrams use only these.
// Neutrals carry structure; a signal colour always means something:
//   red = fault / danger / secondary air circuit, amber = caution / CAN-H,
//   green = normal / primary air circuit / CAN-L, blue = supply air / data / selection.
export const K = ['#000000', '#0a0a0a', '#111111', '#171717', '#1f1f1f', '#2a2a2a', '#3a3a3a', '#4d4d4d',
  '#666666', '#808080', '#999999', '#b3b3b3', '#cccccc', '#e6e6e6', '#f2f2f2', '#ffffff'] as const;

export const SIGNAL = {
  red:    { tint: '#2a0d0b', dk: '#8a1f18', base: '#ff3b30', lt: '#ff7a70' },
  amber:  { tint: '#2a1d05', dk: '#8a5c0a', base: '#ffb020', lt: '#ffd27a' },
  green:  { tint: '#0b2214', dk: '#1f7a45', base: '#3fd47f', lt: '#9ff0bf' },
  blue:   { tint: '#0b1b2e', dk: '#1d4f80', base: '#4ea4ff', lt: '#a8d4ff' },
  violet: { tint: '#1d1430', dk: '#5b3fa0', base: '#a78bfa', lt: '#d4c6ff' },
} as const;

export const ROLE = {
  bg: K[0], panel: K[1], raise: K[2], line: K[4], line2: K[6], dim: K[8], muted: K[10], ink2: K[12], ink: K[14], white: K[15],
  fault: SIGNAL.red.base, caution: SIGNAL.amber.base, ok: SIGNAL.green.base, data: SIGNAL.blue.base,
} as const;

export const FONT = {
  display: "Doto, 'IBM Plex Mono', monospace",
  sans: "'Inter Tight', system-ui, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
} as const;
