// Mechanical fuel injection figures: in-line pump system, port-and-helix metering, VE distributor pump.
import {
  AMB, BG, BLU, GRN, BODY, BODY2, DIM, EDGE, HAIR, INK, INK2, METAL, MUTED, RED,
  arrow, centre, chev, circ, coil, comp, dim, dot, gear, hatch, leader, legend, ln, mono, notes, pipe, rect, shape, sheet, spring, val,
} from '../fig-kit';

const LP = BLU.base, HP = RED.base, RET = DIM;

// ---------- in-line pump system ----------

export const MECHFUEL = sheet({ id: 'mech-fuel-flow', code: 'FUEL·02', w: 920, h: 420, title: 'Mechanical fuel system · in-line injection pump' }, [
  // tank
  rect(20, 280, 120, 80, EDGE, BODY, 1), rect(21, 306, 118, 53, 'none', BLU.tint, 0), ln('M21 306 h118', BLU.dk, 1, { dash: '3 2' }), mono(80, 376, 'tank', INK2, 'middle', 8.5),
  ln('M50 280 V340', LP, 1.5),
  // primary filter / water separator
  pipe('M50 280 V230 H80', LP), rect(80, 190, 50, 80, EDGE, BODY, 1), ...Array.from({ length: 6 }, (_, i) => ln(`M86 ${198 + i * 8} h38`, DIM, 0.75)),
  shape('M86 250 H124 L118 266 H92 Z', BLU.tint, BLU.dk, 1), rect(100, 270, 10, 6, AMB.base, BG, 1),
  mono(105, 182, 'primary filter', INK2, 'middle', 8), mono(105, 172, 'water separator', MUTED, 'middle', 7.5), mono(105, 290, 'drain', AMB.lt, 'middle', 7.5),
  // transfer pump with hand primer
  pipe('M130 230 H180', LP), chev(155, 230, 0, LP), rect(180, 200, 60, 60, EDGE, BODY, 1), rect(194, 210, 32, 30, EDGE, METAL, 1), coil(210, 214, 236, 8, 3, MUTED),
  rect(204, 176, 12, 24, EDGE, METAL, 1), circ(210, 172, 7, INK2, BODY, 1), mono(224, 172, 'hand primer', MUTED, 'start', 7.5),
  mono(210, 276, 'transfer pump', INK2, 'middle', 8), mono(210, 287, '1–2.5 bar · pump cam', BLU.lt, 'middle', 7.5),
  // secondary filter
  pipe('M240 230 H280 V130 H300', LP), rect(300, 90, 50, 80, EDGE, BODY, 1), ...Array.from({ length: 8 }, (_, i) => ln(`M306 ${98 + i * 8} h38`, DIM, 0.75)),
  rect(340, 82, 10, 8, AMB.base, BG, 1), mono(352, 80, 'bleed screw', AMB.lt, 'start', 7.5), mono(325, 186, 'secondary filter', INK2, 'middle', 8), mono(325, 197, 'fine · 5–10 µm', MUTED, 'middle', 7.5),
  // gallery feed to pump
  pipe('M350 130 H400', LP), chev(375, 130, 0, LP),
  // in-line pump body
  rect(400, 100, 330, 130, EDGE, BODY, 1), mono(408, 114, 'in-line injection pump · 6 elements', INK2, 'start', 8),
  rect(400, 124, 330, 10, BLU.base, BLU.tint, 1), mono(565, 132, 'fuel gallery', BLU.lt, 'middle', 7),
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const x = 430 + i * 50;
    return rect(x - 10, 136, 20, 54, EDGE, METAL, 1) + rect(x - 6, 150, 12, 34, INK2, BODY2, 1) + ln(`M${x - 6} 168 L${x + 6} 160`, AMB.base, 1)
      + rect(x - 14, 190, 28, 10, AMB.base, AMB.tint, 1) + circ(x, 212, 8, EDGE, BG, 1) + ln(`M${x} 100 V80`, HP, 1.5)
      + rect(x - 5, 84, 10, 14, EDGE, METAL, 1);
  }),
  ln('M410 195 H720', AMB.base, 2), ...Array.from({ length: 30 }, (_, i) => ln(`M${414 + i * 10} 193 v4`, AMB.dk, 1)), mono(408, 246, 'control rack', AMB.lt, 'start', 7.5),
  ln('M410 212 H720', INK2, 1, { dash: '6 2' }), mono(720, 246, 'camshaft (½ crank speed)', MUTED, 'end', 7.5),
  // timing device front
  circ(380, 212, 18, EDGE, BODY, 1), circ(380, 212, 7, AMB.base, BG, 1), ln('M362 212 H340', INK2, 3), mono(380, 252, 'timing device', AMB.lt, 'middle', 7.5), mono(380, 263, 'advances with rpm', MUTED, 'middle', 7.5),
  // governor at rear
  rect(730, 140, 100, 90, EDGE, BODY, 1), mono(780, 154, 'governor', INK2, 'middle', 8),
  circ(756, 196, 6, INK2, BODY2, 1), circ(804, 196, 6, INK2, BODY2, 1), ln('M756 196 L780 212 L804 196 M780 212 V222', INK2, 1.25),
  spring(780, 160, 30, true, MUTED, 3, 6), ln('M720 195 H745', AMB.base, 2),
  ln('M830 170 L870 150', AMB.base, 3), circ(872, 149, 4, AMB.base, BG, 1), mono(874, 140, 'throttle lever', AMB.lt, 'end', 7.5),
  mono(780, 246, 'flyweights vs spring', MUTED, 'middle', 7.5), mono(780, 257, 'move the rack', MUTED, 'middle', 7.5),
  // overflow valve and return
  rect(700, 96, 18, 12, AMB.base, BG, 1), mono(700, 90, 'overflow valve', AMB.lt, 'end', 7.5),
  pipe('M718 102 H880 V390 H50 V360', RET, 1, false, '3 2'), mono(470, 404, 'overflow + leak-off return to tank (cools pump, purges air)', MUTED, 'middle', 7.5),
  // HP lines up to the nozzle holders
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const x = 430 + i * 50, ny = 30;
    return pipe(`M${x} 80 V${ny + 18}`, HP, 1.5) + rect(x - 7, ny - 14, 14, 32, EDGE, METAL, 1) + coil(x, ny - 10, ny + 4, 4, 3, MUTED)
      + shape(`M${x - 4} ${ny - 14} H${x + 4} L${x + 2} ${ny - 22} H${x - 2} Z`, METAL, EDGE, 1) + val(x + 12, ny + 14, `#${i + 1}`, MUTED, 'start', 8)
      + pipe(`M${x + 7} ${ny - 4} H${x + 18} V8 H880 V102`, RET, 0.75, false, '2 2');
  }),
  mono(700, 26, 'nozzle holders', INK2, 'start', 8), mono(700, 37, 'open 200–300 bar', RED.lt, 'start', 7.5),
  notes(40, 40, 'Firing order 1-5-3-6-2-4', ['Pump runs at half crank speed', 'Each element delivers once per cycle', 'Rack sets quantity, timer sets timing'], 220),
].join(''),
  legend(0, 0, [[LP, 'low pressure (supply)'], [HP, 'high pressure'], [RET, 'return / leak-off', 'dash'], [AMB.base, 'control (rack, governor)']], 18),
);

// ---------- port and helix ----------

function element(x0: number, title: string, shift: number, c: { base: string; lt: string; tint: string }, pct: string, eff: string): string {
  const s: string[] = [];
  const cx = x0 + 100, top = 120, pw = 70, bot = 290;
  s.push(ln(`M${x0} 22 h200`, HAIR, 1), mono(x0, 16, title, c.lt, 'start', 10, 500), val(x0 + 200, 16, pct, MUTED, 'end', 9));
  // barrel in section
  s.push(hatch(`M${cx - 60} 60 H${cx - pw / 2} V${bot} H${cx - 60} Z`), hatch(`M${cx + pw / 2} 60 H${cx + 60} V${bot} H${cx + pw / 2} Z`));
  s.push(rect(cx - 60, 40, 120, 20, EDGE, BODY, 1), rect(cx - 8, 44, 16, 12, RED.base, BG, 1), mono(cx + 14, 54, 'delivery valve', RED.lt, 'start', 7.5));
  // spill / inlet port at y=110 on left
  s.push(rect(cx - 60, 104, 25, 12, 'none', BLU.tint, 0), ln(`M${cx - 60} 104 H${cx - pw / 2} M${cx - 60} 116 H${cx - pw / 2}`, BLU.base, 1), mono(cx - 64, 113, 'port', BLU.lt, 'end', 8));
  // fuel above plunger
  s.push(rect(cx - pw / 2, 60, pw, top - 60, 'none', c.tint, 0));
  // plunger
  s.push(rect(cx - pw / 2, top, pw, bot - top, INK2, METAL, 1));
  // the port is on the left face: the helix edge meets the port line at top + shift
  const hl = top + shift, hr = hl + 54;
  if (shift === 0) s.push(rect(cx - pw / 2, top, 10, 90, EDGE, BODY2, 1));
  s.push(shape(`M${cx - pw / 2} ${shift === 0 ? top + 90 : hl} L${cx + pw / 2} ${shift === 0 ? top + 144 : hr} V${bot - 10} H${cx - pw / 2} Z`, BODY2, EDGE, 1));
  s.push(ln(`M${cx - pw / 2} ${shift === 0 ? top : hl} ${shift === 0 ? `V${top + 90} ` : ''}L${cx + pw / 2} ${shift === 0 ? top + 144 : hr}`, c.base, 1.5));
  if (shift > 0) {
    s.push(ln(`M${cx - pw / 2} ${top} H${cx + 72} M${cx - pw / 2} ${hl} H${cx + 72}`, c.base, 0.75, { dash: '2 2' }));
    s.push(dim(cx + 68, top, cx + 68, hl, '', c.lt), mono(cx + 76, (top + hl) / 2 + 3, eff, c.lt, 'start', 8));
  } else s.push(mono(cx + 64, 150, 'slot under port:', c.lt, 'start', 7.5), mono(cx + 64, 161, 'no delivery', c.lt, 'start', 7.5));
  s.push(mono(cx + pw / 2 + 6, (shift === 0 ? top + 144 : hr) + 4, 'helix', c.lt, 'start', 7.5));
  // rack and control sleeve
  s.push(rect(cx - 44, bot + 6, 88, 16, AMB.base, AMB.tint, 1), ...Array.from({ length: 10 }, (_, i) => ln(`M${cx - 40 + i * 9} ${bot + 22} v5`, AMB.dk, 1)));
  s.push(ln(`M${x0 + 10} ${bot + 34} H${x0 + 190}`, AMB.base, 3), arrow(`M${cx} ${bot + 46} h${(shift / 60) * 40 - 20}`, AMB.base, 1.25));
  s.push(mono(cx, bot + 62, 'rack', AMB.lt, 'middle', 7.5));
  s.push(arrow(`M${cx - 54} ${bot - 20} V${bot - 50}`, INK2, 1), mono(cx - 58, bot - 6, 'cam lift', MUTED, 'start', 7));
  return s.join('');
}

export const HELIX = sheet({ id: 'helix-metering', code: 'FUEL·03', w: 920, h: 400, title: 'Port-and-helix metering · plunger turned by the rack' }, [
  element(30, 'Stop', 0, RED, 'rack 0 %', ''),
  element(330, 'Part load', 34, AMB, 'rack ≈ 50 %', 'short stroke'),
  element(630, 'Full load', 80, GRN, 'rack 100 %', 'long stroke'),
].join(''),
  legend(0, 0, [[BLU.base, 'fill / spill port'], [AMB.base, 'rack and sleeve'], [INK2, 'plunger rising (cam)'], [RED.base, 'delivery to nozzle', 'box']], 18), 'Section · simplified');

// ---------- VE distributor pump ----------

export const VE = sheet({ id: 've-pump', code: 'FUEL·04', w: 920, h: 420, title: 'Bosch VE axial-piston distributor pump · section, simplified' }, [
  // housing
  shape('M60 110 H700 V150 H860 V290 H700 V330 H60 Z', BODY, EDGE, 1), rect(61, 151, 638, 138, 'none', BLU.tint, 0),
  mono(70, 126, 'pump housing · interior filled with fuel at transfer pressure', MUTED, 'start', 8),
  // drive shaft
  ln('M0 220 H260', INK2, 8), centre('M0 220 H880'), mono(10, 208, 'drive shaft', MUTED, 'start', 7.5), mono(10, 240, '½ crank speed', DIM, 'start', 7.5),
  // vane supply pump
  circ(120, 220, 34, EDGE, BODY2, 1), circ(126, 220, 22, INK2, METAL, 1), ...[0, 1, 2, 3].map((i) => ln(`M${126 + 10 * Math.cos(i * Math.PI / 2)} ${220 + 10 * Math.sin(i * Math.PI / 2)} l${18 * Math.cos(i * Math.PI / 2)} ${18 * Math.sin(i * Math.PI / 2)}`, INK2, 2)),
  mono(120, 276, 'vane supply pump', INK2, 'middle', 8), mono(120, 287, 'pressure rises with rpm', BLU.lt, 'middle', 7.5),
  pipe('M60 60 H120 V186', BLU.base, 1.5), mono(64, 52, 'from filter', BLU.lt, 'start', 7.5),
  // pressure regulating valve
  rect(160, 150, 26, 36, AMB.base, BODY, 1), spring(173, 154, 26, true, AMB.base, 3, 5), mono(173, 144, 'pressure reg.', AMB.lt, 'middle', 7.5),
  // cam plate and roller ring
  rect(268, 160, 16, 120, EDGE, METAL, 1), shape('M300 160 C312 175 300 190 312 205 C300 220 312 235 300 250 C312 265 300 275 300 280 H330 V160 Z', BODY2, INK2, 1),
  circ(288, 180, 8, INK2, BODY, 1), circ(288, 260, 8, INK2, BODY, 1), mono(292, 150, 'roller ring', MUTED, 'middle', 7.5), mono(316, 302, 'cam plate', INK2, 'middle', 8),
  mono(316, 313, 'one lobe per cylinder', MUTED, 'middle', 7.5), ln('M260 220 H268', INK2, 8),
  // plunger
  rect(330, 205, 260, 30, INK2, METAL, 1), ln('M330 220 H590', DIM, 0.5),
  arrow('M360 196 H420', INK2, 1), mono(390, 190, 'turns + reciprocates', MUTED, 'middle', 7.5),
  // control collar
  rect(470, 196, 34, 48, AMB.base, AMB.tint, 1), mono(487, 262, 'control collar', AMB.lt, 'middle', 8), mono(487, 273, 'sets end of injection', MUTED, 'middle', 7.5),
  ln('M487 196 V140 L520 110', AMB.base, 2),
  // distributor head
  rect(590, 180, 110, 80, EDGE, BODY2, 1), rect(590, 205, 50, 30, 'none', RED.tint, 0), mono(645, 196, 'high-pressure chamber', RED.lt, 'middle', 7.5),
  ln('M640 220 H700', RED.base, 2), dot(670, 220, 3, RED.base), mono(645, 278, 'distributor slot', MUTED, 'middle', 7.5),
  // delivery valves and outlets
  ...[0, 1, 2].map((i) => {
    const y = 170 + i * 50;
    return rect(700, y, 50, 20, RED.base, BODY, 1) + coil(725, y + 3, y + 17, 6, 3, RED.lt) + pipe(`M750 ${y + 10} H880`, RED.base, 1.5, true) + val(884, y + 13, `to #${i + 1}`, MUTED, 'start', 8);
  }),
  mono(780, 158, 'delivery valves', RED.lt, 'middle', 7.5),
  // ELAB shutoff solenoid
  rect(610, 70, 60, 34, BLU.base, BODY, 1), mono(640, 90, 'ELAB', BLU.lt, 'middle', 8.5), mono(640, 62, 'shut-off solenoid', MUTED, 'middle', 7.5), ln('M640 104 V180', BLU.base, 1.5, { dash: '3 2' }),
  // governor
  rect(360, 30, 200, 70, EDGE, BODY, 1), mono(370, 44, 'flyweight governor', INK2, 'start', 8),
  ...[0, 1].map((i) => circ(400 + i * 40, 76, 8, INK2, BODY2, 1)), ln('M400 76 L420 90 L440 76', INK2, 1.25), ln('M420 90 L520 90 L520 110', AMB.base, 2),
  spring(480, 54, 30, false, MUTED, 3, 5), ln('M560 50 L590 34', AMB.base, 3), circ(592, 33, 4, AMB.base, BG, 1), mono(596, 24, 'throttle', AMB.lt, 'start', 7.5),
  `<path d="${gear(320, 76, 10, 14, 12)}" fill="${BODY2}" stroke="${INK2}" stroke-width="1"/>`, ln('M320 90 V160', DIM, 1, { dash: '2 2' }), mono(320, 56, 'gov. drive', DIM, 'middle', 7.5),
  // timing device below
  rect(220, 340, 160, 40, EDGE, BODY, 1), rect(250, 346, 60, 28, AMB.base, AMB.tint, 1), spring(310, 360, 60, false, MUTED, 4, 8),
  mono(300, 396, 'hydraulic timing piston', INK2, 'middle', 8), mono(300, 407, 'interior pressure turns the roller ring', MUTED, 'middle', 7.5),
  ln('M280 346 V268', AMB.base, 1.5, { dash: '3 2' }),
  // overflow restriction
  rect(690, 112, 20, 14, BLU.base, BG, 1), pipe('M710 119 H900 V60', BLU.dk, 1, false, '3 2'), mono(896, 56, 'overflow restriction → tank', BLU.lt, 'end', 7.5),
].join(''),
  legend(0, 0, [[BLU.base, 'transfer pressure'], [RED.base, 'high pressure'], [AMB.base, 'metering / timing control'], [BLU.dk, 'return', 'dash']], 18), 'Section · simplified');

void [comp, notes, leader, BG, INK, HAIR];
