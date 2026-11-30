// Air brake figures: dual-circuit tractor system, trailer system, S-cam foundation brake.
import {
  AMB, BG, BLU, BODY, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED,
  arrow, balloon, centre, chev, circ, coil, comp, dim, dot, gauge, hatch, leader, legend, ln, mono, notes, pipe, port, rect, sans, shape, sheet, val,
} from '../fig-kit';

// ---------- pneumatic symbols ----------

/** Reservoir: a pill-shaped tank with drain valve, tinted by circuit. */
export function tank(x: number, y: number, w: number, h: number, c: { base: string; tint: string; lt: string }, name: string, spec: string, drain = true): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c.tint}" stroke="${c.base}" stroke-width="1"/>`
    + ln(`M${x + h / 2} ${y + 4} V${y + h - 4} M${x + w - h / 2} ${y + 4} V${y + h - 4}`, c.base, 0.5, { op: 0.5 })
    + sans(x + w / 2, y + h / 2 + 1, name, INK, 'middle', 11, 500) + mono(x + w / 2, y + h / 2 + 12, spec, c.lt, 'middle', 8)
    + (drain ? ln(`M${x + w / 2} ${y + h} v6`, EDGE, 1) + rect(x + w / 2 - 4, y + h + 6, 8, 5, MUTED, BG, 1) + ln(`M${x + w / 2 - 6} ${y + h + 14} h12`, MUTED, 0.75) : '');
}
/** One-way check valve: ball against a seat. dir 0 = flow to the right. */
export function check(x: number, y: number, dir: number, c: string): string {
  return `<g transform="translate(${x} ${y}) rotate(${dir})">${rect(-9, -7, 18, 14, EDGE, BG, 1)}${ln('M-3 -6 L3 0 L-3 6', c, 1)}${circ(-1, 0, 3, c, BG, 1)}</g>`;
}
/** Exhaust port (open triangle to atmosphere). */
export function exhaust(x: number, y: number, c = MUTED): string {
  return ln(`M${x} ${y} v5`, c, 1) + shape(`M${x - 5} ${y + 5} H${x + 5} L${x} ${y + 11} Z`, BG, c, 1);
}
/** Brake chamber seen side-on, pushrod pointing in direction dx (+1 right / -1 left). Spring = piggyback spring brake. */
export function chamber(x: number, y: number, dx: 1 | -1, c: string, spring: string | null, type: string): string {
  const w = 30, h = 38;
  const sx = dx > 0 ? x : x - w;
  let s = rect(sx, y - h / 2, w, h, c, BODY, 1) + ln(`M${sx + w / 2} ${y - h / 2 + 3} V${y + h / 2 - 3}`, c, 1.5);
  const rodX = dx > 0 ? sx + w : sx;
  s += ln(`M${rodX} ${y} h${dx * 22}`, INK2, 2) + circ(rodX + dx * 25, y, 3, INK2, BG, 1);
  if (spring) {
    const px = dx > 0 ? sx - 34 : sx + w + 4;
    s += rect(px, y - h / 2, 30, h, spring, BODY, 1) + coil(px + 15, y - h / 2 + 5, y + h / 2 - 5, 10, 5, spring);
  }
  s += mono(spring ? (dx > 0 ? sx - 20 : sx + w + 20) : sx + w / 2, y + h / 2 + 12, type, MUTED, 'middle', 8);
  return s;
}

// ---------- dual-circuit air system ----------

const P = GRN.base, S = RED.base, SUP = BLU.base, PARK = AMB.base;

export const AIR_DUAL = sheet({ id: 'air-dual', code: 'BRK·01', w: 920, h: 470, title: 'Dual-circuit air brake system · tractor' }, [
  // compressor
  circ(56, 82, 24, EDGE, BODY, 1), shape('M46 68 L72 82 L46 96 Z', 'none', INK2, 1),
  mono(56, 124, 'Compressor', INK2, 'middle', 9), mono(56, 135, 'gear driven', MUTED, 'middle', 8),
  balloon(22, 50, 1), rect(48, 50, 16, 8, AMB.base, BG, 1), mono(70, 48, 'UNL', AMB.lt, 'start', 8),
  ln('M56 58 V50 M56 106 v20', EDGE, 1), ln('M20 82 h12', DIM, 3), mono(14, 72, 'drive', DIM, 'middle', 7.5),
  // governor
  comp(14, 166, 104, 44, 'Governor', { tag: '2', spec: 'cut-in 100 · out 125' }),
  pipe('M66 166 V150 H132', AMB.base, 1.25, false, '4 3'), pipe('M56 50 V40 H100 V150', AMB.base, 1.25, false, '4 3'),
  // discharge line
  pipe('M80 82 H130', SUP), chev(104, 82, 0, SUP), mono(105, 74, 'discharge', MUTED, 'middle', 7.5),
  // dryer
  rect(132, 48, 52, 96, EDGE, BODY, 1), rect(140, 58, 36, 56, HAIR, 'none', 1),
  ...Array.from({ length: 24 }, (_, i) => dot(146 + (i % 4) * 8, 63 + Math.floor(i / 4) * 9, 1.2, DIM)),
  ln('M132 128 h52', EDGE, 1), rect(150, 132, 16, 8, AMB.base, BG, 1), exhaust(158, 144, MUTED),
  balloon(158, 32, 3), mono(158, 172, 'Air dryer', INK2, 'middle', 9), mono(158, 183, 'purge · heater', MUTED, 'middle', 8),
  // dryer to supply tank
  pipe('M184 82 H236', SUP), chev(210, 82, 0, SUP),
  tank(236, 60, 150, 44, BLU, 'Supply (wet)', 'reservoir 1'),
  // safety valve
  ln('M262 60 V44', EDGE, 1), rect(254, 30, 16, 14, RED.base, BG, 1), ln('M258 36 h8 M262 32 v8', RED.base, 1), mono(274, 40, 'safety valve 150 psi', RED.lt, 'start', 8),
  balloon(236, 40, 4),
  // to the two checks
  pipe('M386 82 H416 V58 H440', SUP), pipe('M416 82 V176 H440', SUP), dot(416, 82, 2.5, SUP),
  check(452, 58, 0, SUP), check(452, 176, 0, SUP),
  pipe('M461 58 H486', P), pipe('M461 176 H486', S),
  tank(486, 36, 150, 44, GRN, 'Primary', 'rear axles'),
  tank(486, 154, 150, 44, RED, 'Secondary', 'front axle'),
  balloon(470, 30, 5),
  // dash gauge + low-pressure switch
  gauge(560, 128, 15, 0.8, INK), mono(584, 124, 'dash gauge', MUTED, 'start', 8), mono(584, 134, 'dual needle', MUTED, 'start', 8),
  pipe('M545 80 V100', P, 1), pipe('M575 154 V140', S, 1),
  // primary to foot valve 11
  pipe('M636 58 H700 V100', P), chev(668, 58, 0, P),
  pipe('M636 176 H676 V130 H700', S), chev(656, 176, 0, S),
  // foot valve
  rect(700, 92, 92, 76, EDGE, BODY, 1), ln('M700 130 h92', HAIR, 1, { dash: '3 3' }),
  sans(746, 110, 'Foot valve', INK, 'middle', 11.5, 500), mono(746, 122, 'dual circuit', MUTED, 'middle', 8),
  mono(746, 148, 'treadle', MUTED, 'middle', 8), ln('M760 92 L780 70', INK2, 3), circ(781, 69, 3, INK2, BG, 1),
  port(700, 100, '11', P, 'w'), port(700, 130, '21', S, 'w'), port(792, 108, '12', P, 'e'), port(792, 146, '22', S, 'e'),
  exhaust(746, 168), balloon(816, 76, 6),
  // primary tank -> relay valve supply
  pipe('M636 46 H850 V330 H824', P), chev(850, 200, 90, P),
  // foot valve 12 -> relay control 4 (control line, dashed)
  pipe('M792 108 H826 V292 H790', P, 1.5, false, '5 3'), mono(832, 250, 'control', P, 'start', 7.5),
  // foot valve 22 -> QR (front) control
  pipe('M792 146 H812 V236 H280 V300', S, 1.5),
  // relay valve
  comp(730, 300, 94, 58, 'Relay valve', { tag: '7', spec: 'R-12 type' }),
  port(824, 330, '1', P, 'e'), port(790, 300, '4', P, 'n'), port(740, 358, '2', P, 's'), port(812, 358, '2', P, 's'), exhaust(777, 358),
  // rear axle and chambers
  ln('M610 420 H900', METAL, 6), mono(900, 438, 'drive axle', MUTED, 'end', 8),
  pipe('M740 358 V376 H650 V396', P), pipe('M812 358 V376 H880 V396', P),
  chamber(650, 396, -1, P, PARK, '30/30'), chamber(880, 396, 1, P, PARK, '30/30'),
  // front axle and QR valve
  ln('M40 420 H360', METAL, 6), mono(40, 438, 'steer axle', MUTED, 'start', 8),
  comp(242, 300, 76, 40, 'Quick rel.', { tag: '8' }), port(280, 300, '1', S, 'n'), port(242, 330, '2', S, 'w'), port(318, 330, '2', S, 'e'), exhaust(280, 340),
  pipe('M242 330 H110 V396', S), pipe('M318 330 H340 V396', S),
  chamber(110, 396, 1, S, null, 'type 24'), chamber(340, 396, -1, S, null, 'type 24'),
  // park: double check -> park control -> spring brake hold-off
  pipe('M476 58 V250 H520', P, 1.25), dot(476, 58, 2.5, P), pipe('M600 198 V250 H560', S, 1.25),
  `<g>${rect(520, 240, 40, 20, EDGE, BG, 1)}${circ(540, 250, 4, INK2, BG, 1)}</g>`, mono(540, 232, 'double check', MUTED, 'middle', 7.5),
  pipe('M540 260 V290', PARK, 1.5),
  rect(500, 290, 80, 44, PARK, BODY, 1), rect(530, 282, 20, 10, PARK, AMB.tint, 1),
  sans(540, 312, 'Park valve', INK, 'middle', 11, 500), mono(540, 324, 'yellow · push in', AMB.lt, 'middle', 8), balloon(596, 290, 9),
  pipe('M580 312 H620 V396 H684', PARK, 1.5), pipe('M620 396 V402', PARK, 1.5),
  pipe('M684 396 H620 M846 396 V408 H700 V396', PARK, 1.5),
  mono(624, 360, 'hold-off', AMB.lt, 'start', 7.5),
  // low pressure switch
  rect(410, 228, 30, 16, AMB.base, BG, 1), mono(425, 239, 'LP', AMB.lt, 'middle', 8), mono(425, 256, '60 psi warn', MUTED, 'middle', 7.5), pipe('M425 228 V176', S, 1),
  // notes
  notes(30, 238, 'Operating values (typical)', ['Governor cut-out 120–135 psi, cut-in ≥ 100 psi', 'Build 85→100 psi ≤ 45 s at 600–900 rpm', 'Low-air warning at or above 60 psi', 'Leak: ≤ 3 psi/min applied (single unit)'], 196),
].join(''),
  legend(0, 0, [[SUP, 'supply'], [P, 'primary · rear'], [S, 'secondary · front'], [PARK, 'park · hold-off'], [AMB.base, 'governor signal', 'dash'], [P, 'service control', 'dash']], 16),
);

// ---------- trailer ----------

export const TRAILER = sheet({ id: 'trailer-air', code: 'BRK·02', w: 920, h: 400, title: 'Trailer air system · spring brakes' }, [
  // tractor side
  rect(20, 20, 230, 330, HAIR, 'none', 1), mono(32, 38, 'Tractor', MUTED), ln('M260 20 V350', DIM, 1, { dash: '2 4' }), mono(290, 340, 'Gladhands', MUTED, 'middle'),
  comp(40, 60, 120, 52, 'Tractor protection', { tag: 'TP', spec: 'closes 20–45 psi' }),
  rect(170, 70, 50, 32, RED.base, RED.tint, 1), sans(195, 90, 'Red knob', INK, 'middle', 10), mono(195, 118, 'trailer supply', RED.lt, 'middle', 7.5),
  pipe('M160 80 H170', RED.base, 1.25),
  comp(40, 200, 120, 52, 'Foot / hand valve', { tag: 'FV', spec: 'service signal' }),
  pipe('M20 86 H40', GRN.base), pipe('M100 112 V200', GRN.base, 1.5, false, '5 3'), mono(106, 160, 'signal', GRN.lt, 'start', 7.5),
  pipe('M160 226 H200 V100', BLU.base, 1.5, false, '5 3'),
  // gladhands
  circ(290, 90, 12, RED.base, RED.tint, 1), circ(290, 90, 4, RED.base, BG, 1), mono(290, 116, 'supply · red', RED.lt, 'middle', 8),
  circ(290, 236, 12, BLU.base, BLU.tint, 1), circ(290, 236, 4, BLU.base, BG, 1), mono(290, 262, 'service · blue', BLU.lt, 'middle', 8),
  pipe('M220 86 H278', RED.base), pipe('M160 240 H240 V236 H278', BLU.base),
  // trailer frame
  rect(320, 20, 580, 330, HAIR, 'none', 1), mono(332, 38, 'Trailer', MUTED),
  // supply -> spring brake valve
  pipe('M302 90 H380', RED.base), chev(340, 90, 0, RED.base),
  comp(380, 60, 140, 60, 'Spring brake valve', { tag: 'SV', spec: 'charges tank · holds off springs' }),
  port(380, 90, '1', RED.base, 'w'), port(520, 76, '21', AMB.base, 'e'), port(450, 120, '2', MUTED, 's'),
  // trailer reservoir
  pipe('M450 120 V133', INK2), check(450, 142, 90, INK2), pipe('M450 151 V164', INK2),
  tank(380, 164, 140, 36, { base: EDGE, tint: BODY, lt: MUTED }, 'Trailer reservoir', 'supply for service'),
  // service line -> relay
  pipe('M302 236 H600 V268', BLU.base, 1.5, false, '5 3'), chev(450, 236, 0, BLU.base), mono(460, 252, 'control signal', BLU.lt, 'start', 7.5),
  pipe('M520 182 H560 V290 H580', INK2), mono(526, 176, 'supply air', MUTED, 'start', 7.5),
  comp(580, 268, 110, 52, 'Relay valve', { tag: 'RV', spec: 'with ABS mod.' }),
  port(600, 268, '4', BLU.base, 'n'), port(580, 290, '1', INK2, 'w'), port(690, 286, '2', BLU.base, 'e'), port(690, 306, '2', BLU.base, 'e'),
  exhaust(635, 320),
  // chambers
  pipe('M690 286 H726 V195 H741', BLU.base), pipe('M690 306 H876 V195 H859', BLU.base),
  pipe('M520 76 H840 V146', AMB.base), pipe('M760 76 V146', AMB.base), dot(760, 76, 2.5, AMB.base),
  `<g transform="rotate(90 760 180)">${chamber(760, 180, 1, BLU.base, AMB.base, '')}</g>`,
  `<g transform="rotate(90 840 180)">${chamber(840, 180, 1, BLU.base, AMB.base, '')}</g>`,
  mono(800, 130, 'spring brake chambers 30/30', MUTED, 'middle', 8),
  ln('M716 292 H884', METAL, 6), mono(884, 310, 'trailer axle', MUTED, 'end', 8),
  // notes
  notes(340, 296, 'Breakaway', ['Lose the red line: SV exhausts hold-off,', 'springs apply. Tank air is kept by its check.', 'Lose the blue line: no service on trailer.'], 220),
].join(''),
  legend(0, 0, [[RED.base, 'emergency / supply'], [BLU.base, 'service'], [BLU.base, 'control', 'dash'], [AMB.base, 'spring hold-off'], [INK2, 'reservoir supply']], 18),
);

// ---------- S-cam ----------

export const SCAM = sheet({ id: 's-cam', code: 'BRK·03', w: 920, h: 450, title: 'S-cam drum brake · chamber, slack adjuster, shoes' }, (() => {
  const s: string[] = [];
  // left view: chamber, pushrod, slack
  s.push(mono(30, 20, 'A · Actuation, side view', INK2));
  // chamber clamp ring housing
  s.push(shape('M60 110 h90 v130 h-90 z', BODY, EDGE, 1), ln('M60 175 h90', EDGE, 1), rect(56, 171, 98, 8, EDGE, METAL, 1));
  s.push(ln('M66 175 Q105 200 144 175', BLU.base, 1.5), mono(105, 148, 'pressure side', BLU.lt, 'middle', 7.5), mono(105, 228, 'return spring', MUTED, 'middle', 7.5));
  s.push(coil(105, 186, 218, 14, 4, DIM));
  s.push(pipe('M105 60 V110', BLU.base, 2, true), mono(112, 76, 'air in · port', BLU.lt, 'start', 8));
  s.push(rect(98, 240, 14, 10, EDGE, METAL, 1));
  // pushrod down to clevis
  s.push(ln('M105 250 V300', INK2, 3), circ(105, 306, 6, INK2, BG, 1.5), mono(116, 296, 'clevis + pin', MUTED, 'start', 8));
  s.push(ln('M90 268 h30', GRN.base, 1.5), mono(126, 271, 'mark · released', GRN.lt, 'start', 7.5));
  s.push(ln('M90 288 h30', AMB.base, 1.5, { dash: '3 2' }), mono(126, 291, 'mark · applied', AMB.lt, 'start', 7.5));
  s.push(dim(80, 268, 80, 288, '', AMB.lt), mono(74, 282, 'stroke', AMB.lt, 'end', 7.5));
  // slack adjuster arm from clevis to camshaft
  s.push(shape('M101 306 L224 352 L214 366 L95 316 Z', METAL, EDGE, 1));
  s.push(circ(224, 360, 18, EDGE, BODY, 1), circ(224, 360, 9, INK2, BG, 1), ln('M218 356 l12 8 M230 356 l-12 8', DIM, 0.75));
  s.push(leader(160, 330, 250, 300, 'Automatic slack adjuster', MUTED, 'start', 'arm length 5.5–6 in'));
  s.push(leader(224, 378, 250, 392, 'Camshaft · splined', MUTED));
  s.push(arrow('M246 342 A28 28 0 0 1 236 384', AMB.base, 1.5), mono(268, 352, 'apply', AMB.lt, 'start', 7.5));
  s.push(leader(150, 120, 196, 120, 'Service chamber', MUTED, 'start', 'type 30 · 30 in²'));
  // right view: drum
  const cx = 610, cy = 210;
  s.push(mono(420, 20, 'B · Foundation brake, outboard view', INK2));
  s.push(circ(cx, cy, 150, EDGE, 'none', 1), circ(cx, cy, 142, EDGE, 'none', 1));
  s.push(`<path d="M${cx} ${cy - 150} A150 150 0 1 1 ${cx - 0.1} ${cy - 150} Z M${cx} ${cy - 142} A142 142 0 1 0 ${cx + 0.1} ${cy - 142} Z" fill="url(#HATCH)" fill-rule="evenodd"/>`);
  s.push(centre(`M${cx - 165} ${cy} H${cx + 165} M${cx} ${cy - 165} V${cy + 165}`));
  // shoes: two arcs from anchor (bottom) to cam (top)? Real: anchor pins one end, cam the other. Put cam at bottom, anchor at top.
  const shoe = (side: 1 | -1) => {
    const a0 = -80, a1 = 80;
    const pts = (r: number) => [a0, a1].map((d) => { const a = ((90 - d * side * -1) * Math.PI) / 180; return [cx + side * r * Math.sin((d + 90) * Math.PI / 180) * 0 + side * r * Math.cos((d) * Math.PI / 180) * 0, 0]; });
    void pts;
    const R1 = 138, R2 = 124, R3 = 110;
    const arc = (r: number, sw: 0 | 1) => {
      const ta = (-75 * Math.PI) / 180, tb = (75 * Math.PI) / 180;
      const x1 = cx + side * r * Math.cos(ta), y1 = cy + r * Math.sin(ta), x2 = cx + side * r * Math.cos(tb), y2 = cy + r * Math.sin(tb);
      return { x1, y1, x2, y2, d: `A${r} ${r} 0 0 ${sw} ` };
    };
    const o = arc(R1, side > 0 ? 1 : 0), m = arc(R2, side > 0 ? 0 : 1), i = arc(R3, side > 0 ? 1 : 0);
    const lining = `M${o.x1} ${o.y1} ${o.d}${o.x2} ${o.y2} L${(o.x2 + 0)} ${o.y2} L${cx + side * R2 * Math.cos(75 * Math.PI / 180)} ${cy + R2 * Math.sin(75 * Math.PI / 180)} ${m.d}${m.x1} ${m.y1} Z`;
    const table = `M${m.x1} ${m.y1} A${R2} ${R2} 0 0 ${side > 0 ? 1 : 0} ${m.x2} ${m.y2} L${i.x2} ${i.y2} A${R3} ${R3} 0 0 ${side > 0 ? 0 : 1} ${i.x1} ${i.y1} Z`;
    return shape(table, METAL, EDGE, 1) + shape(lining, AMB.tint, AMB.base, 1)
      + ln(`M${cx + side * 117} ${cy - 30} L${cx + side * 117} ${cy + 30}`, EDGE, 6);
  };
  s.push(shoe(1), shoe(-1));
  // anchor pins at top, cam at bottom
  s.push(circ(cx - 28, cy - 122, 8, INK2, BODY, 1), circ(cx + 28, cy - 122, 8, INK2, BODY, 1));
  s.push(ln(`M${cx - 30} ${cy - 104} C${cx - 10} ${cy - 92} ${cx + 10} ${cy - 92} ${cx + 30} ${cy - 104}`, MUTED, 1), coil(cx, cy - 100, cy - 88, 4, 3, MUTED));
  s.push(shape(`M${cx - 30} ${cy + 118} C${cx - 30} ${cy + 96} ${cx} ${cy + 106} ${cx} ${cy + 118} C${cx} ${cy + 130} ${cx + 30} ${cy + 140} ${cx + 30} ${cy + 118} C${cx + 30} ${cy + 104} ${cx + 10} ${cy + 96} ${cx} ${cy + 104} C${cx - 10} ${cy + 112} ${cx - 30} ${cy + 132} ${cx - 30} ${cy + 118} Z`, AMB.tint, AMB.base, 1.25));
  s.push(circ(cx - 34, cy + 116, 7, INK2, BODY, 1), circ(cx + 34, cy + 116, 7, INK2, BODY, 1));
  s.push(ln(`M${cx - 30} ${cy + 92} H${cx + 30}`, MUTED, 1), coil(cx, cy + 88, cy + 96, 4, 2, MUTED));
  // spider/axle
  s.push(circ(cx, cy, 44, EDGE, BODY, 1), circ(cx, cy, 26, EDGE, BG, 1), centre(`M${cx - 52} ${cy} H${cx + 52}`));
  s.push(arrow(`M${cx - 14} ${cy + 146} A30 30 0 0 0 ${cx + 22} ${cy + 146}`, AMB.base, 1.5));
  s.push(leader(cx + 150, cy - 30, 790, 70, 'Drum', MUTED, 'start', '16.5 × 7 in typ.'));
  s.push(leader(cx + 132, cy + 40, 790, 120, 'Lining', AMB.lt, 'start', 'min ¼ in at centre'));
  s.push(leader(cx + 117, cy - 10, 790, 170, 'Shoe table + web', MUTED));
  s.push(leader(cx + 28, cy - 122, 790, 215, 'Anchor pins', MUTED));
  s.push(leader(cx + 20, cy + 116, 790, 260, 'S-cam head', AMB.lt, 'start', 'rotates ~ 25° to apply'));
  s.push(leader(cx + 34, cy + 116, 790, 306, 'Cam rollers', MUTED));
  s.push(leader(cx, cy + 92, 790, 346, 'Return spring', MUTED));
  s.push(leader(cx - 30, cy - 98, 420, 60, 'Retaining spring', MUTED, 'start'));
  s.push(notes(30, 404, 'Readjustment limits (example: type 30 long stroke)', ['Applied stroke ≤ 2.5 in at 90–100 psi', 'Slack arm and pushrod at about 90° when applied'], 250).replace(/^/, ''));
  return s.join('');
})(),
  legend(0, 0, [[BLU.base, 'service air'], [AMB.base, 'cam / lining'], [GRN.base, 'released mark'], [AMB.base, 'applied mark', 'dash']], 18),
);

void [INK, DIM, val, dot, rect, sans, metalNoop];
function metalNoop(): void { /* keeps imports referenced while figures are edited */ }
