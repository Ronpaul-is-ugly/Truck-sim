// Powertrain figures: tandem driveline power flow, two-plate clutch, axle differential, driveshaft geometry.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED,
  arrow, centre, circ, coil, comp, dim, dot, gear, hatch, leader, legend, ln, mono, notes, pipe, rect, sans, shape, sheet, val,
} from '../fig-kit';

const f1 = (n: number) => Math.round(n * 10) / 10;

// ---------- power flow ----------

function wheelPair(x: number, y: number): string {
  return rect(x - 20, y - 70, 40, 34, EDGE, BODY, 1) + rect(x - 20, y + 36, 40, 34, EDGE, BODY, 1) + ln(`M${x} ${y - 36} V${y + 36}`, INK2, 5);
}
function ujoint(x: number, y: number): string {
  return circ(x, y, 6, AMB.base, BG, 1.25) + ln(`M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`, AMB.base, 1);
}

export const PT = sheet({ id: 'powertrain-flow', code: 'PT·01', w: 920, h: 400, title: 'Power flow · tandem-drive tractor, plan view' }, (() => {
  const s: string[] = [];
  const cy = 120;
  // engine
  s.push(rect(20, cy - 50, 130, 100, EDGE, BODY, 1), ...[0, 1, 2, 3, 4, 5].map((i) => circ(36 + i * 20, cy, 8, EDGE, BG, 1)), mono(85, cy - 58, 'engine', INK2, 'middle', 8.5));
  s.push(rect(150, cy - 44, 14, 88, RED.base, BODY2, 1), mono(157, cy + 62, 'flywheel', MUTED, 'middle', 7.5));
  // clutch housing
  s.push(shape(`M164 ${cy - 44} L200 ${cy - 34} V${cy + 34} L164 ${cy + 44} Z`, BODY, EDGE, 1), mono(182, cy - 50, 'clutch', INK2, 'middle', 8));
  // transmission
  s.push(rect(200, cy - 34, 150, 68, EDGE, BODY, 1), rect(300, cy - 26, 50, 52, EDGE, BODY2, 1), mono(250, cy - 42, 'transmission', INK2, 'middle', 8.5));
  s.push(mono(250, cy + 3, 'main box', MUTED, 'middle', 7.5), mono(325, cy + 3, 'range', MUTED, 'middle', 7.5));
  s.push(...[0, 1, 2].map((i) => `<path d="${gear(220 + i * 26, cy - 14, 7, 10, 10)}" fill="${BODY2}" stroke="${DIM}" stroke-width=".75"/>`));
  s.push(rect(230, cy + 34, 50, 14, BLU.base, BG, 1), mono(255, cy + 62, 'PTO opening', BLU.lt, 'middle', 7.5));
  // driveshaft
  s.push(ln(`M350 ${cy} H366`, INK2, 5), ujoint(372, cy), ln(`M378 ${cy} H540`, INK2, 8), ujoint(546, cy), mono(460, cy - 12, 'main driveshaft', MUTED, 'middle', 7.5));
  // forward axle
  s.push(wheelPair(620, cy), rect(568, cy - 30, 70, 60, GRN.base, BODY, 1), circ(603, cy, 18, GRN.base, BG, 1), mono(603, cy - 38, 'fwd-rear axle', INK2, 'middle', 8));
  s.push(rect(552, cy - 14, 16, 28, AMB.base, AMB.tint, 1), mono(560, cy + 54, 'IAD', AMB.lt, 'middle', 8), mono(560, cy + 65, 'power divider', MUTED, 'middle', 7.5));
  s.push(ln(`M638 ${cy} H730`, INK2, 5), ujoint(684, cy), mono(700, cy - 10, 'inter-axle shaft', MUTED, 'middle', 7.5));
  // rear axle
  s.push(wheelPair(790, cy), rect(730, cy - 30, 60, 60, GRN.base, BODY, 1), circ(760, cy, 18, GRN.base, BG, 1), mono(760, cy - 38, 'rear-rear axle', INK2, 'middle', 8));
  // flow arrows
  s.push(arrow(`M40 ${cy + 80} H880`, RED.base, 1.25), mono(40, cy + 94, 'torque path', RED.lt, 'start', 7.5));
  // table of ratios
  const tx = 20, ty = 270;
  const rows = [['Stage', 'Ratio', 'Output speed', 'Output torque'], ['Engine', '—', '1,300 rpm', '1,850 lb·ft'], ['Transmission, 1st', '12.80 : 1', '102 rpm', '23,700 lb·ft'], ['Transmission, 10th', '0.73 : 1', '1,781 rpm', '1,350 lb·ft'], ['Axles, 10th (3.36 : 1)', '3.36 : 1', '530 rpm wheels', '4,500 lb·ft total']];
  rows.forEach((r, i) => {
    const y = ty + i * 18;
    r.forEach((c, j) => s.push(i ? val(tx + [0, 220, 360, 540][j], y, c, j ? INK2 : INK, 'start', 9.5) : mono(tx + [0, 220, 360, 540][j], y, c, MUTED, 'start', 8)));
    s.push(ln(`M${tx} ${y + 5} H${tx + 700}`, HAIR, 1));
  });
  s.push(notes(740, ty - 10, 'Rule', ['Torque × ratio, speed ÷ ratio', 'Overall = trans × axle', 'Losses ≈ 2–3 % per mesh'], 160));
  return s.join('');
})(), legend(0, 0, [[INK2, 'shafts'], [AMB.base, 'U-joints · IAD', 'box'], [GRN.base, 'drive axles', 'box'], [BLU.base, 'PTO', 'box']], 18), 'Plan view · example values');

// ---------- clutch ----------

export const CLUTCH = sheet({ id: 'clutch-pack', code: 'PT·02', w: 920, h: 400, title: 'Two-plate pull-type clutch · section through the upper half' }, (() => {
  const s: string[] = [];
  const cy = 300;
  s.push(centre(`M20 ${cy} H900`), mono(24, cy + 14, 'crank / input shaft centre line', DIM, 'start', 7.5));
  s.push(mono(30, 16, 'engine side', MUTED, 'start', 8), mono(890, 16, 'transmission side', MUTED, 'end', 8));
  // flywheel
  s.push(hatch(`M40 40 H110 V${cy - 20} H40 Z`), hatch(`M110 40 H150 V60 H110 Z`));
  s.push(mono(75, cy - 4, 'flywheel', INK2, 'middle', 8));
  s.push(rect(100, cy - 20, 20, 20, EDGE, METAL, 1), mono(110, cy + 30, 'pilot brg', MUTED, 'middle', 7.5));
  // disc 1, intermediate, disc 2, pressure plate
  const disc = (x: number) => rect(x, 70, 6, 150, AMB.base, AMB.tint, 1) + rect(x + 6, 74, 4, 142, INK2, METAL, 1) + rect(x + 10, 70, 6, 150, AMB.base, AMB.tint, 1)
    + ln(`M${x + 8} 216 V${cy - 30}`, INK2, 2) + rect(x - 6, cy - 34, 28, 14, EDGE, METAL, 1) + coil(x + 8, 236, 256, 6, 3, MUTED);
  s.push(disc(118), hatch('M140 60 H164 V230 H140 Z'), disc(166), hatch('M188 56 H222 V234 H188 Z'));
  s.push(leader(126, 100, 126, 40, 'Disc 1', AMB.lt, 'middle', 'facings'));
  s.push(leader(152, 140, 200, 20, 'Intermediate plate', INK2, 'start'));
  s.push(leader(174, 100, 250, 40, 'Disc 2 · damper springs', AMB.lt, 'start'));
  s.push(leader(205, 200, 260, 220, 'Pressure plate', INK2, 'start'));
  // cover + springs
  s.push(shape('M150 40 H300 V60 H240 V250 H222 V60 H150 Z', BODY, EDGE, 1), coil(260, 80, 200, 12, 7, MUTED));
  s.push(leader(300, 50, 340, 70, 'Cover · springs', INK2, 'start', 'clamp load ≈ 3,000–4,000 lbf'));
  // input shaft
  s.push(rect(100, cy - 10, 600, 10, INK2, METAL, 1), ...Array.from({ length: 16 }, (_, i) => ln(`M${120 + i * 6} ${cy - 10} v-4`, DIM, 1)));
  // release sleeve and bearing (pull type)
  s.push(rect(240, cy - 40, 120, 26, EDGE, BODY2, 1), rect(360, cy - 50, 40, 40, AMB.base, AMB.tint, 1), circ(380, cy - 30, 8, AMB.base, BG, 1));
  s.push(leader(380, cy - 50, 320, 150, 'Release bearing', AMB.lt, 'start', 'pulled toward the transmission'));
  s.push(arrow(`M400 ${cy - 64} H440`, AMB.base, 1.5));
  // fork
  s.push(ln(`M392 ${cy - 52} L430 ${cy - 120}`, INK2, 4), circ(432, cy - 124, 5, INK2, BG, 1), mono(424, cy - 134, 'release fork / yoke', MUTED, 'end', 7.5));
  // clutch brake
  s.push(rect(460, cy - 46, 16, 36, RED.base, RED.tint, 1), leader(468, cy - 46, 470, 90, 'Clutch brake', RED.lt, 'start', 'stops input shaft for 1st/reverse'));
  s.push(dim(400, cy - 6, 460, cy - 6, '½ in', BLU.lt, 0));
  s.push(mono(430, cy + 16, 'release travel', BLU.lt, 'middle', 7.5));
  // transmission front
  s.push(hatch(`M516 120 H560 V${cy - 14} H516 Z`), rect(560, 120, 340, 170, EDGE, BODY, 1), mono(730, 140, 'transmission · front case', MUTED, 'middle', 8));
  s.push(rect(522, cy - 30, 30, 16, EDGE, METAL, 1), circ(537, cy - 22, 5, INK2, BG, 1), mono(537, cy + 30, 'input brg', MUTED, 'middle', 7.5));
  s.push(notes(590, 170, 'Adjustment (manual, example)', ['Pedal free travel 1½–2 in', 'Bearing-to-brake gap ½–9/16 in', 'Clutch brake squeeze last 1 in of pedal', 'Self-adjusting clutches: check only'], 300));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'friction · release', 'box'], [RED.base, 'clutch brake', 'box'], [EDGE, 'cut iron', 'box'], [BLU.lt, 'dimension']], 18), 'Half section · simplified');

// ---------- differential ----------

export const DIFF = sheet({ id: 'differential', code: 'PT·03', w: 920, h: 400, title: 'Drive axle carrier · hypoid gear set and differential, plan view' }, (() => {
  const s: string[] = [];
  const cx = 400, cy = 180;
  s.push(centre(`M20 ${cy} H780`), centre(`M${cx} 30 V380`));
  // axle shafts
  s.push(rect(20, cy - 8, 260, 16, INK2, METAL, 1), rect(520, cy - 8, 260, 16, INK2, METAL, 1));
  s.push(mono(60, cy - 16, 'left axle shaft', MUTED, 'start', 8), mono(740, cy - 16, 'right axle shaft', MUTED, 'end', 8));
  // case halves
  s.push(shape(`M${cx - 120} ${cy - 90} H${cx + 120} V${cy + 90} H${cx - 120} Z`, 'none', EDGE, 1));
  s.push(hatch(`M${cx - 120} ${cy - 90} H${cx - 100} V${cy - 14} H${cx - 120} Z`), hatch(`M${cx - 120} ${cy + 14} H${cx - 100} V${cy + 90} H${cx - 120} Z`));
  s.push(hatch(`M${cx + 100} ${cy - 90} H${cx + 120} V${cy - 14} H${cx + 100} Z`), hatch(`M${cx + 100} ${cy + 14} H${cx + 120} V${cy + 90} H${cx + 100} Z`));
  // carrier bearings
  s.push(rect(cx - 150, cy - 30, 30, 60, AMB.base, AMB.tint, 1), rect(cx + 120, cy - 30, 30, 60, AMB.base, AMB.tint, 1));
  s.push(mono(cx - 135, cy - 38, 'carrier brg', AMB.lt, 'middle', 7.5), mono(cx + 220, cy - 38, 'carrier brg', AMB.lt, 'middle', 7.5));
  // side gears
  s.push(shape(`M${cx - 100} ${cy - 40} L${cx - 70} ${cy - 30} V${cy + 30} L${cx - 100} ${cy + 40} Z`, BLU.tint, BLU.base, 1), shape(`M${cx + 100} ${cy - 40} L${cx + 70} ${cy - 30} V${cy + 30} L${cx + 100} ${cy + 40} Z`, BLU.tint, BLU.base, 1));
  s.push(leader(cx - 85, cy + 30, cx - 230, cy + 120, 'Side gear', BLU.lt, 'middle', 'splined to axle shaft'));
  // spider and pinions
  s.push(rect(cx - 6, cy - 70, 12, 140, INK2, METAL, 1));
  s.push(shape(`M${cx - 30} ${cy - 70} L${cx - 22} ${cy - 40} H${cx + 22} L${cx + 30} ${cy - 70} Z`, AMB.tint, AMB.base, 1), shape(`M${cx - 30} ${cy + 70} L${cx - 22} ${cy + 40} H${cx + 22} L${cx + 30} ${cy + 70} Z`, AMB.tint, AMB.base, 1));
  s.push(leader(cx + 26, cy - 60, cx + 70, cy - 130, 'Spider (pinion) gears', AMB.lt, 'start', '4 on the cross'));
  s.push(leader(cx, cy - 20, cx - 60, cy - 130, 'Spider cross', INK2, 'end'));
  // ring gear
  s.push(shape(`M${cx + 120} ${cy - 100} L${cx + 150} ${cy - 80} V${cy + 80} L${cx + 120} ${cy + 100} Z`, GRN.tint, GRN.base, 1), ...Array.from({ length: 14 }, (_, i) => ln(`M${cx + 124} ${cy - 92 + i * 13} l22 6`, GRN.dk, 1)));
  s.push(leader(cx + 150, cy - 70, cx + 230, cy - 130, 'Ring gear', GRN.lt, 'start', 'bolted to the case'));
  // pinion from driveshaft
  s.push(shape(`M${cx + 152} ${cy + 40} L${cx + 200} ${cy + 30} V${cy + 70} L${cx + 152} ${cy + 64} Z`, GRN.tint, GRN.base, 1));
  s.push(rect(cx + 200, cy + 38, 180, 24, INK2, METAL, 1), rect(cx + 230, cy + 32, 26, 36, AMB.base, AMB.tint, 1), rect(cx + 290, cy + 32, 26, 36, AMB.base, AMB.tint, 1));
  s.push(rect(cx + 380, cy + 30, 30, 40, EDGE, BODY2, 1), mono(cx + 395, cy + 86, 'input yoke', MUTED, 'middle', 7.5));
  s.push(leader(cx + 175, cy + 60, cx + 175, cy + 140, 'Drive pinion', GRN.lt, 'middle', 'hypoid · below centre'));
  s.push(mono(cx + 273, cy + 86, 'pinion bearings', AMB.lt, 'middle', 7.5));
  // speed panel
  s.push(notes(620, 300, 'Speeds', ['Straight: spiders do not turn, L = R = case', 'Turning: spiders turn, L + R = 2 × case', 'One wheel spinning: other wheel ≈ 0', 'Diff lock: case and one side locked'], 260));
  s.push(notes(20, 334, 'Set-up checks', ['Ring gear backlash 0.008–0.018 in (typ.)', 'Pattern: centre of tooth, drive side', 'Carrier bearing preload by adjusters'], 300));
  return s.join('');
})(), legend(0, 0, [[GRN.base, 'ring + pinion', 'box'], [BLU.base, 'side gears', 'box'], [AMB.base, 'spiders · bearings', 'box'], [EDGE, 'case (cut)', 'box']], 18), 'Plan section · simplified');

// ---------- U-joint phasing ----------

function yokeEnd(x: number, y: number, ang: number): string {
  return `<g transform="rotate(${ang} ${x} ${y})">${rect(x - 6, y - 16, 12, 32, AMB.base, BG, 1.25)}${ln(`M${x} ${y - 16} V${y + 16}`, AMB.base, 1)}${circ(x, y - 16, 3, AMB.base, BG, 1)}${circ(x, y + 16, 3, AMB.base, BG, 1)}</g>`;
}

export const UJOINT = sheet({ id: 'ujoint-phasing', code: 'PT·04', w: 920, h: 400, title: 'Driveshaft geometry · operating angles and phasing' }, (() => {
  const s: string[] = [];
  // side view
  s.push(mono(30, 16, 'A · Side view', INK2, 'start', 9.5, 500), ln('M30 22 h860', HAIR, 1));
  s.push(rect(20, 60, 140, 60, EDGE, BODY, 1), mono(90, 54, 'transmission', INK2, 'middle', 8), rect(160, 80, 30, 20, EDGE, BODY2, 1));
  const ax = 210, ay = 90, bx = 690, by = 170;
  const a = Math.atan2(by - ay, bx - ax), deg = (a * 180) / Math.PI;
  s.push(yokeEnd(ax, ay, 0));
  // slip yoke and tube
  s.push(`<g transform="rotate(${f1(deg)} ${ax} ${ay})">${rect(ax + 10, ay - 10, 70, 20, INK2, METAL, 1)}${Array.from({ length: 8 }, (_, i) => ln(`M${ax + 14 + i * 8} ${ay - 10} v-3`, DIM, 1)).join('')}${rect(ax + 80, ay - 14, Math.hypot(bx - ax, by - ay) - 92, 28, INK2, BODY2, 1)}</g>`);
  s.push(yokeEnd(bx, by, 0));
  s.push(rect(710, 140, 30, 60, EDGE, BODY2, 1), rect(740, 130, 140, 80, EDGE, BODY, 1), mono(810, 124, 'axle pinion', INK2, 'middle', 8));
  // angle reference lines
  s.push(centre(`M60 ${ay} H330`), centre(`M560 ${by} H880`));
  s.push(ln(`M${ax} ${ay} L${ax + 130 * Math.cos(a)} ${ay + 130 * Math.sin(a)}`, BLU.base, 0.75, { dash: '3 2' }));
  s.push(arrow(`M${ax + 100} ${ay} A100 100 0 0 1 ${f1(ax + 100 * Math.cos(a))} ${f1(ay + 100 * Math.sin(a))}`, AMB.base, 1.25), sans(ax + 108, ay + 12, 'θ1', AMB.lt, 'start', 13));
  s.push(arrow(`M${bx - 100} ${by} A100 100 0 0 1 ${f1(bx - 100 * Math.cos(a))} ${f1(by - 100 * Math.sin(a))}`, AMB.base, 1.25), sans(bx - 112, by - 2, 'θ2', AMB.lt, 'end', 13));
  s.push(leader(260, 96, 260, 160, 'Slip yoke · splines', MUTED, 'middle'), leader(450, 130, 450, 60, 'Tube', MUTED, 'middle', 'balanced, weights welded on'));
  // phasing inset
  s.push(mono(30, 236, 'B · Phasing, looking along the shaft', INK2, 'start', 9.5, 500), ln('M30 242 h400', HAIR, 1));
  s.push(rect(60, 260, 320, 60, INK2, BODY2, 1), yokeEnd(60, 290, 0), yokeEnd(380, 290, 0), ln('M60 266 V314 M380 266 V314', GRN.base, 2));
  s.push(mono(220, 336, 'yoke ears in line = in phase', GRN.lt, 'middle', 8));
  // speed fluctuation chart
  s.push(mono(470, 236, 'C · Output speed over one turn', INK2, 'start', 9.5, 500), ln('M470 242 h420', HAIR, 1));
  const cx0 = 480, cw = 400, cyy = 300;
  const p1: string[] = [], p2: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * Math.PI * 2;
    p1.push(`${i ? 'L' : 'M'}${f1(cx0 + (i / 80) * cw)} ${f1(cyy - 22 * Math.sin(2 * t))}`);
    p2.push(`${i ? 'L' : 'M'}${f1(cx0 + (i / 80) * cw)} ${cyy}`);
  }
  s.push(ln(p1.join(' '), RED.lt, 1.25, { dash: '4 3' }), ln(p2.join(' '), GRN.base, 2));
  s.push(val(cx0 - 6, cyy + 3, '0', MUTED, 'end', 8), val(cx0 + cw, cyy + 40, '360°', MUTED, 'end', 8), val(cx0, cyy + 40, '0°', MUTED, 'start', 8));
  s.push(mono(cx0 + 4, cyy - 30, 'shaft tube: 2 pulses per turn', RED.lt, 'start', 7.5), mono(cx0 + 4, cyy + 16, 'axle input: smooth when angles match', GRN.lt, 'start', 7.5));
  s.push(notes(30, 360, 'Limits (typical)', ['Working angles ≤ 3° · within 1° of each other'], 300));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'U-joint · operating angle'], [GRN.base, 'correct'], [RED.lt, 'tube speed variation', 'dash']], 18), 'Side view · angles exaggerated');

void [BLU, comp, dot, pipe, sans, INK, RED];
