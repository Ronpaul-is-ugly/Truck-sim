// Tek drafting kit for the course diagrams. Every figure is a dark "screen" (see docs/STYLE_GUIDE.md): a hairline
// drawing frame with a title block, neutral component bodies, 2px signal-coloured lines that carry meaning, mono
// callouts with leader lines, numbered balloons, dimension lines and section hatching. Colours come only from
// src/design/palette.ts.
//   red    = fault, danger, high pressure, hot gas, secondary (front) air
//   amber  = caution, control, signal, spring brake hold-off, CAN-H
//   green  = correct, OK, primary (rear) air, CAN-L
//   blue   = supply, low pressure, intake air, data, measurement
import { FONT, K, SIGNAL } from '../design/palette';

export const BG: string = K[0];
export const BODY: string = K[2];
export const BODY2: string = K[3];
export const METAL: string = K[5];
export const HAIR: string = K[4];
export const EDGE: string = K[6];
export const DIM: string = K[8];
export const MUTED: string = K[10];
export const INK2: string = K[12];
export const INK: string = K[14];
export const WHITE: string = K[15];

export const RED = SIGNAL.red;
export const AMB = SIGNAL.amber;
export const GRN = SIGNAL.green;
export const BLU = SIGNAL.blue;
export const VIO = SIGNAL.violet;

// Short names kept for older figure code.
export const HOT: string = RED.base;
export const COLD: string = BLU.base;
export const GREEN: string = GRN.base;
export const AMBER: string = AMB.base;
export const LINE: string = DIM;
export const FILL: string = BODY;
export const FILL2: string = METAL;

const r1 = (n: number) => Math.round(n * 10) / 10;
const escT = (s: string) => s.replace(/&(?![a-z#0-9]+;)/g, '&amp;').replace(/</g, '&lt;');

// ---------- text ----------

/** Mono label: uppercase, tracked. The default for every label on a drawing. */
export function mono(x: number, y: number, t: string, c = MUTED, anchor: 'start' | 'middle' | 'end' = 'start', size = 9.5, weight = 400): string {
  return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" fill="${c}" font-family="${FONT.mono}" font-size="${size}" font-weight="${weight}" letter-spacing=".06em">${escT(t.toUpperCase())}</text>`;
}
/** Mono readout: values and codes, no case change. */
export function val(x: number, y: number, t: string, c = INK2, anchor: 'start' | 'middle' | 'end' = 'start', size = 10): string {
  return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" fill="${c}" font-family="${FONT.mono}" font-size="${size}">${escT(t)}</text>`;
}
/** Sentence text (part names, notes) in Inter Tight. */
export function sans(x: number, y: number, t: string, c = INK, anchor: 'start' | 'middle' | 'end' = 'start', size = 11.5, weight = 400): string {
  return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" fill="${c}" font-family="${FONT.sans}" font-size="${size}" font-weight="${weight}">${escT(t)}</text>`;
}
/** Several lines of sans text. */
export function para(x: number, y: number, lines: string[], c = INK2, anchor: 'start' | 'middle' | 'end' = 'start', size = 11, lh = 15): string {
  return lines.map((l, i) => sans(x, y + i * lh, l, c, anchor, size)).join('');
}

// ---------- strokes ----------

export function ln(d: string, c = EDGE, w = 1, opts: { dash?: string; fill?: string; cap?: string; op?: number } = {}): string {
  return `<path d="${d}" fill="${opts.fill || 'none'}" stroke="${c}" stroke-width="${w}"${opts.dash ? ` stroke-dasharray="${opts.dash}"` : ''} stroke-linejoin="round" stroke-linecap="${opts.cap || 'butt'}"${opts.op != null ? ` opacity="${opts.op}"` : ''}/>`;
}
export function shape(d: string, fill = BODY, c = EDGE, w = 1): string {
  return `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
export function rect(x: number, y: number, w: number, h: number, c = EDGE, fill = BODY, sw = 1): string {
  return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
}
export function circ(cx: number, cy: number, r: number, c = EDGE, fill = BODY, sw = 1): string {
  return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
}
export function dot(cx: number, cy: number, r = 2.5, c = INK): string {
  return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r}" fill="${c}"/>`;
}
/** Section-hatched area (cut material). */
export function hatch(d: string, c = EDGE, w = 1): string {
  return `<path d="${d}" fill="url(#HATCH)" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
/** Centre line (long dash, short dash). */
export function centre(d: string, c = DIM): string {
  return ln(d, c, 0.75, { dash: '10 3 2 3' });
}

/** Fluid / air / wire line. `arrow` puts a small closed head at the end. */
export function pipe(d: string, c: string, w = 2, arrow = false, dash?: string): string {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${arrow ? ` marker-end="url(#AH${c.slice(1)})"` : ''}/>`;
}
/** Plain arrow (motion, force, flow direction) with a head. */
export function arrow(d: string, c = INK2, w = 1.25, dash?: string): string {
  return pipe(d, c, w, true, dash);
}
/** Flow chevron placed on a line at (x,y) pointing at angle a (degrees, 0 = right). */
export function chev(x: number, y: number, a: number, c: string, s = 4): string {
  return `<path d="M${-s} ${-s}L${s} 0L${-s} ${s}" fill="none" stroke="${c}" stroke-width="1.5" transform="translate(${r1(x)} ${r1(y)}) rotate(${a})"/>`;
}

// ---------- drafting ----------

/** Leader line from a point on the part to a label. The label sits at (tx,ty). */
export function leader(px: number, py: number, tx: number, ty: number, t: string, c = MUTED, anchor: 'start' | 'end' | 'middle' = 'start', sub?: string): string {
  const knee = anchor === 'start' ? tx - 4 : anchor === 'end' ? tx + 4 : tx;
  return dot(px, py, 1.8, c) + ln(`M${r1(px)} ${r1(py)} L${r1(knee)} ${r1(ty - 3)}`, c, 0.75)
    + mono(tx, ty, t, c === MUTED ? INK2 : c, anchor, 9.5) + (sub ? mono(tx, ty + 11, sub, MUTED, anchor, 8.5) : '');
}
/** Numbered balloon (the Tek dot): a ring with a number, optionally with a leader to a point. */
export function balloon(x: number, y: number, n: number | string, c = INK2, to?: [number, number]): string {
  return (to ? ln(`M${r1(x)} ${r1(y)} L${r1(to[0])} ${r1(to[1])}`, MUTED, 0.75) + dot(to[0], to[1], 1.8, MUTED) : '')
    + circ(x, y, 8, c, BG, 1) + `<text x="${r1(x)}" y="${r1(y + 3.3)}" text-anchor="middle" fill="${c}" font-family="${FONT.mono}" font-size="9.5">${n}</text>`;
}
/** Dimension line between two points with end ticks and a value. */
export function dim(x1: number, y1: number, x2: number, y2: number, t: string, c: string = BLU.lt, off = 0): string {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * off, ny = Math.cos(a) * off;
  const X1 = x1 + nx, Y1 = y1 + ny, X2 = x2 + nx, Y2 = y2 + ny;
  const tick = (x: number, y: number) => `M${r1(x - 4 * Math.cos(a + Math.PI / 4))} ${r1(y - 4 * Math.sin(a + Math.PI / 4))} L${r1(x + 4 * Math.cos(a + Math.PI / 4))} ${r1(y + 4 * Math.sin(a + Math.PI / 4))}`;
  const ext = off ? ln(`M${r1(x1)} ${r1(y1)} L${r1(X1 + nx * 0.15)} ${r1(Y1 + ny * 0.15)} M${r1(x2)} ${r1(y2)} L${r1(X2 + nx * 0.15)} ${r1(Y2 + ny * 0.15)}`, c, 0.5, { op: 0.6 }) : '';
  const mx = (X1 + X2) / 2, my = (Y1 + Y2) / 2;
  const deg = (a * 180) / Math.PI, up = deg > 90 || deg < -90 ? deg + 180 : deg;
  return ext + ln(`M${r1(X1)} ${r1(Y1)} L${r1(X2)} ${r1(Y2)}`, c, 0.75) + ln(tick(X1, Y1) + tick(X2, Y2), c, 1)
    + `<g transform="translate(${r1(mx)} ${r1(my)}) rotate(${r1(up)})"><rect x="${-t.length * 3.1 - 4}" y="-7" width="${t.length * 6.2 + 8}" height="12" fill="${BG}"/>${val(0, 3, t, c, 'middle', 9.5)}</g>`;
}
/** Small square port with its number (SAE / ISO port numbering on valves). */
export function port(x: number, y: number, n: string, c = MUTED, side: 'n' | 's' | 'e' | 'w' = 'n'): string {
  // the number sits inside the body, so lines can leave the port freely
  const o = { n: [0, 13], s: [0, -6], e: [-6, 3], w: [6, 3] }[side];
  const an = side === 'e' ? 'end' : side === 'w' ? 'start' : 'middle';
  return rect(x - 3, y - 3, 6, 6, c, BG, 1) + val(x + o[0], y + o[1], n, c, an, 8.5);
}

/** Component body: square, neutral, with a mono tag (e.g. "V-03"), a name and an optional spec line. */
export function comp(x: number, y: number, w: number, h: number, name: string, opts: { tag?: string; spec?: string; c?: string; fill?: string; align?: 'middle' | 'start' } = {}): string {
  const c = opts.c || EDGE;
  const al = opts.align || 'middle';
  const tx = al === 'middle' ? x + w / 2 : x + 8;
  const names = name.split('\n');
  const total = names.length * 14 + (opts.spec ? 12 : 0);
  let y0 = y + h / 2 - total / 2 + 11 + (opts.tag ? 4 : 0);
  let s = rect(x, y, w, h, c, opts.fill || BODY, 1);
  if (opts.tag) s += mono(x + 5, y + 10, opts.tag, DIM, 'start', 8);
  names.forEach((n) => { s += sans(tx, y0, n, INK, al, 11.5, 500); y0 += 14; });
  if (opts.spec) s += mono(tx, y0 - 1, opts.spec, MUTED, al, 8.5);
  return s;
}

/** A row of legend keys: [colour, label, style] where style is 'line' | 'dash' | 'box' | 'dot'. */
export function legend(x: number, y: number, items: [string, string, ('line' | 'dash' | 'box' | 'dot')?][], gap = 22): string {
  let cx = x, s = '';
  for (const [c, t, st] of items) {
    const kind = st || 'line';
    if (kind === 'line') s += ln(`M${cx} ${y - 3} h18`, c, 2);
    else if (kind === 'dash') s += ln(`M${cx} ${y - 3} h18`, c, 2, { dash: '4 3' });
    else if (kind === 'dot') s += dot(cx + 5, y - 3, 3.5, c);
    else s += rect(cx, y - 8, 10, 10, c, BG, 1.25);
    const off = kind === 'line' || kind === 'dash' ? 24 : 16;
    s += mono(cx + off, y, t, MUTED, 'start', 8.5);
    cx += off + t.length * 5.9 + gap;
  }
  return s;
}

/** Notes block: numbered or bulleted mono-headed notes in the drawing. */
export function notes(x: number, y: number, head: string, lines: string[], w?: number): string {
  let s = mono(x, y, head, MUTED, 'start', 8.5) + ln(`M${x} ${y + 5} h${w || 180}`, HAIR, 1);
  lines.forEach((l, i) => { s += val(x, y + 21 + i * 14, `${String(i + 1).padStart(2, '0')}`, DIM, 'start', 9) + sans(x + 20, y + 21 + i * 14, l, INK2, 'start', 10.5); });
  return s;
}

/** Zig-zag spring between two points along x (horizontal) or y (vertical). */
export function spring(x: number, y: number, len: number, vertical = false, c = MUTED, n = 6, amp = 6, w = 1.25): string {
  const step = len / (n * 2);
  let d = `M${x} ${y}`;
  for (let i = 1; i <= n * 2; i++) {
    const o = i === n * 2 ? 0 : (i % 2 ? amp : -amp);
    d += vertical ? ` L${r1(x + o)} ${r1(y + i * step)}` : ` L${r1(x + i * step)} ${r1(y + o)}`;
  }
  return ln(d, c, w);
}
/** Coil spring seen side-on between two y values (for valve springs, chamber springs). */
export function coil(cx: number, y1: number, y2: number, r: number, n: number, c = INK2, w = 1.25): string {
  const step = (y2 - y1) / n;
  let d = '';
  for (let i = 0; i < n; i++) d += `M${r1(cx - r)} ${r1(y1 + i * step)} L${r1(cx + r)} ${r1(y1 + (i + 0.5) * step)} `;
  let b = '';
  for (let i = 0; i < n; i++) b += `M${r1(cx + r)} ${r1(y1 + (i + 0.5) * step)} L${r1(cx - r)} ${r1(y1 + (i + 1) * step)} `;
  return ln(b, DIM, w) + ln(d, c, w);
}
/** Gear outline (spur) as a path: n teeth, root radius r, tip radius R. */
export function gear(cx: number, cy: number, r: number, R: number, n: number, rot = 0): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * Math.PI * 2, t = (Math.PI * 2) / n;
    const p = [[r, a0], [R, a0 + t * 0.15], [R, a0 + t * 0.45], [r, a0 + t * 0.6], [r, a0 + t]] as [number, number][];
    p.forEach(([rr, a], j) => { d += `${i === 0 && j === 0 ? 'M' : 'L'}${r1(cx + rr * Math.cos(a))} ${r1(cy + rr * Math.sin(a))} `; });
  }
  return d + 'Z';
}
/** Ground symbol at (x,y), pointing down. */
export function ground(x: number, y: number, c = INK2): string {
  return ln(`M${x} ${y} v6 M${x - 9} ${y + 6} h18 M${x - 6} ${y + 10} h12 M${x - 3} ${y + 14} h6`, c, 1.25);
}
/** Air / fluid gauge face (small round dial). */
export function gauge(cx: number, cy: number, r: number, frac: number, c = INK, label?: string): string {
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, a = a0 + (a1 - a0) * frac;
  let t = '';
  for (let i = 0; i <= 10; i++) { const aa = a0 + ((a1 - a0) * i) / 10; t += `M${r1(cx + (r - 2) * Math.cos(aa))} ${r1(cy + (r - 2) * Math.sin(aa))} L${r1(cx + (r - (i % 5 ? 4 : 6)) * Math.cos(aa))} ${r1(cy + (r - (i % 5 ? 4 : 6)) * Math.sin(aa))} `; }
  return circ(cx, cy, r, EDGE, BG, 1) + ln(t, MUTED, 0.75) + ln(`M${cx} ${cy} L${r1(cx + (r - 5) * Math.cos(a))} ${r1(cy + (r - 5) * Math.sin(a))}`, c, 1.25) + dot(cx, cy, 1.6, c)
    + (label ? mono(cx, cy + r + 10, label, MUTED, 'middle', 8) : '');
}

// ---------- the sheet ----------

const ARROW_COLOURS = [K[6], K[8], K[10], K[12], K[14], RED.base, RED.lt, RED.dk, AMB.base, AMB.lt, AMB.dk, GRN.base, GRN.lt, GRN.dk, BLU.base, BLU.lt, BLU.dk, VIO.base];

/**
 * A complete figure: drawing frame, title block and body. `id` keeps marker and pattern ids unique on the page.
 * The body is drawn in a coordinate space of w × h; the frame adds a 34px header strip above it and a 26px footer.
 */
export function sheet(o: { id: string; code: string; w: number; h: number; title: string; kind?: string }, body: string, foot = '', kind2?: string): string {
  const { id, code, w, h, title } = o, kind = kind2 || o.kind || 'Schematic · not to scale';
  const H = h + 60, pre = id.replace(/[^a-z0-9]/gi, '');
  const defs = ARROW_COLOURS.map((c) => `<marker id="${pre}AH${c.slice(1)}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0.5L8 4L0 7.5z" fill="${c}"/></marker>`).join('')
    + `<pattern id="${pre}HATCH" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${BODY}"/><line x1="0" y1="0" x2="0" y2="5" stroke="${K[6]}" stroke-width="1"/></pattern>`
    + `<pattern id="${pre}HATCHR" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${RED.tint}"/><line x1="0" y1="0" x2="0" y2="5" stroke="${RED.dk}" stroke-width="1"/></pattern>`
    + `<pattern id="${pre}HATCHB" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${BLU.tint}"/><line x1="0" y1="0" x2="0" y2="5" stroke="${BLU.dk}" stroke-width="1"/></pattern>`;
  const tick = (x: number, y: number, dx: number, dy: number) => `M${x + dx * 10} ${y} H${x} V${y + dy * 10}`;
  const frame = rect(0.5, 0.5, w - 1, H - 1, HAIR, 'none', 1)
    + ln(tick(4, 4, 1, 1) + tick(w - 4, 4, -1, 1) + tick(4, H - 4, 1, -1) + tick(w - 4, H - 4, -1, -1), DIM, 1)
    + ln(`M0.5 30.5 H${w - 0.5} M0.5 ${H - 24.5} H${w - 0.5}`, HAIR, 1)
    + dot(16, 16, 3, WHITE)
    + mono(26, 19.5, code, DIM, 'start', 9)
    + mono(32 + code.length * 6.3, 19.5, title, INK2, 'start', 9.5, 500)
    + mono(w - 14, 19.5, kind, DIM, 'end', 8.5)
    + mono(w - 14, H - 9, 'Tek Simulator · course figure', DIM, 'end', 8);
  const content = `<g transform="translate(0 30)">${body}</g><g transform="translate(14 ${H - 9})">${foot}</g>`;
  const all = (frame + content).replace(/url\(#AH/g, `url(#${pre}AH`).replace(/url\(#HATCH/g, `url(#${pre}HATCH`);
  return `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="${escT(title)}" xmlns="http://www.w3.org/2000/svg" font-family="${FONT.sans}"><defs>${defs}</defs>${all}</svg>`;
}

