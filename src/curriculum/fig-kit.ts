// Drawing kit shared by the course diagrams. Colours come from the Tek palette (src/design/palette.ts):
// neutrals carry structure; red = danger / high pressure / fault, amber = caution / control, green = OK / correct,
// blue = supply, low pressure, air in, data.
import { K, SIGNAL } from '../design/palette';

export const INK: string = K[12];
export const MUTED: string = K[11];
export const LINE: string = K[8];
export const FILL: string = K[3];
export const FILL2: string = K[5];
export const HOT: string = SIGNAL.red.base;
export const COLD: string = SIGNAL.blue.base;
export const GREEN: string = SIGNAL.green.base;
export const AMBER: string = SIGNAL.amber.base;
export const COLD_TINT: string = SIGNAL.blue.tint;
export const HOT_TINT: string = SIGNAL.red.tint;

export type Box = { x: number; y: number; w: number; h: number; t: string; s?: string; c?: string };

/** Labelled box: title line(s) split on \n, optional small subtitle. */
export function box(b: Box): string {
  const c = b.c || LINE;
  const lines = b.t.split('\n');
  const ty = b.y + b.h / 2 - (lines.length - 1) * 7 + (b.s ? -5 : 4);
  return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3" fill="${FILL}" stroke="${c}" stroke-width="1.5"/>`
    + lines.map((l, i) => `<text x="${b.x + b.w / 2}" y="${ty + i * 14}" text-anchor="middle" fill="${INK}" font-size="12">${l}</text>`).join('')
    + (b.s ? `<text x="${b.x + b.w / 2}" y="${ty + lines.length * 14}" text-anchor="middle" fill="${MUTED}" font-size="10">${b.s}</text>` : '');
}

/** Arrowed path. The colour must be listed in svg()'s colours so its arrowhead exists. */
export function path(d: string, c = LINE, dash = false): string {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"${dash ? ' stroke-dasharray="5 4"' : ''} marker-end="url(#ah-${c.slice(1)})"/>`;
}

/** Plain line or shape outline, no arrowhead. */
export function line(d: string, c = LINE, w = 2, dash = false, fill = 'none'): string {
  return `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}"${dash ? ' stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
}

export function rect(x: number, y: number, w: number, h: number, c = LINE, fill = FILL, sw = 1.5): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
}

export function circ(cx: number, cy: number, r: number, c = LINE, fill = FILL, sw = 2): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
}

export function label(x: number, y: number, t: string, c = MUTED, anchor = 'middle', size = 10.5): string {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${size}">${t}</text>`;
}

export function title(x: number, y: number, t: string, c = INK): string {
  return label(x, y, t, c, 'middle', 12);
}

/** Zig-zag spring between two points along x (horizontal) or y (vertical). */
export function spring(x: number, y: number, len: number, vertical = false, c = MUTED, n = 6, amp = 6): string {
  const step = len / (n * 2);
  let d = `M${x} ${y}`;
  for (let i = 1; i <= n * 2; i++) {
    const o = (i % 2 ? amp : -amp);
    d += vertical ? ` L${x + (i === n * 2 ? 0 : o)} ${y + i * step}` : ` L${x + i * step} ${y + (i === n * 2 ? 0 : o)}`;
  }
  return line(d, c, 1.5);
}

export function svg(w: number, h: number, body: string, colors: string[]): string {
  const defs = colors.map((c) => `<marker id="ah-${c.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" font-family="Inter Tight, Inter, sans-serif" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
}

export const ALL = [LINE, COLD, HOT, GREEN, AMBER, INK];
