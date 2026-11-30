// Chassis figures: wheel end, hydraulic brakes, steering linkage, tire wear, alignment angles, fifth wheel.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED,
  arrow, balloon, centre, circ, coil, comp, dim, dot, hatch, leader, legend, ln, mono, notes, pipe, port, rect, sans, shape, sheet, val,
} from '../fig-kit';

// ---------- wheel end ----------

export const WHEEL_END = sheet({ id: 'wheel-end', code: 'CHS·01', w: 920, h: 350, title: 'Wheel end in section · tapered roller bearings, seal, adjusting nut' }, (() => {
  const s: string[] = [];
  const cy = 250; // axle centre line
  s.push(centre(`M20 ${cy} H880`), mono(24, cy - 6, 'axle centre line', DIM, 'start', 7.5));
  // spindle (stepped)
  s.push(hatch(`M20 ${cy - 46} H230 V${cy - 40} H470 V${cy - 32} H560 V${cy - 24} H640 V${cy} H20 Z`));
  s.push(mono(60, cy - 20, 'spindle · axle housing', INK2, 'start', 8.5));
  // threads
  s.push(...Array.from({ length: 10 }, (_, i) => ln(`M${562 + i * 7} ${cy - 24} l3 -4`, DIM, 0.75)));
  // hub (upper half) section
  s.push(hatch(`M200 ${cy - 52} H230 V${cy - 110} H300 V${cy - 190} H340 V${cy - 110} H520 V${cy - 60} H590 V${cy - 52} H520 V${cy - 40} H470 V${cy - 74} H420 V${cy - 74} H300 V${cy - 74} H270 V${cy - 52} Z`));
  s.push(mono(360, cy - 124, 'hub', INK2, 'start', 8.5));
  // stud
  s.push(rect(306, cy - 214, 28, 8, EDGE, METAL, 1), ln(`M320 ${cy - 206} V${cy - 120}`, INK2, 4), mono(346, cy - 196, 'wheel stud', MUTED, 'start', 7.5));
  // drum / brake (inboard)
  s.push(hatch(`M120 ${cy - 200} H300 V${cy - 190} H134 V${cy - 116} H120 Z`), mono(126, cy - 208, 'brake drum (outline)', DIM, 'start', 7.5));
  // inner bearing cone + rollers + cup
  const brg = (x: number, w: number) => shape(`M${x} ${cy - 46} L${x + w} ${cy - 40} V${cy - 56} L${x} ${cy - 66} Z`, AMB.tint, AMB.base, 1)
    + shape(`M${x + 4} ${cy - 62} L${x + w - 4} ${cy - 54} L${x + w - 4} ${cy - 64} L${x + 4} ${cy - 74} Z`, METAL, INK2, 1);
  s.push(brg(232, 50), brg(420, 46));
  s.push(leader(256, cy - 56, 220, cy + 70, 'Inner bearing', AMB.lt, 'middle', 'cone · rollers · cup'));
  s.push(leader(442, cy - 56, 442, cy + 70, 'Outer bearing', AMB.lt, 'middle', 'cone · rollers · cup'));
  // seal
  s.push(rect(204, cy - 66, 22, 20, GRN.base, GRN.tint, 1), ln(`M206 ${cy - 48} l6 -6 l6 6`, GRN.base, 1));
  s.push(leader(214, cy - 50, 90, cy + 70, 'Wheel seal', GRN.lt, 'middle', 'unitized, in hub bore'));
  // lube cavity
  s.push(rect(282, cy - 72, 138, 30, 'none', BLU.tint, 0), mono(351, cy - 54, 'lube cavity', BLU.lt, 'middle', 7.5));
  // spindle nut system
  s.push(rect(476, cy - 52, 22, 20, INK2, METAL, 1), rect(500, cy - 50, 6, 18, AMB.base, AMB.tint, 1), rect(508, cy - 52, 22, 20, INK2, METAL, 1));
  s.push(leader(487, cy - 34, 540, cy + 70, 'Adjusting nut · lock · jam nut', INK2, 'start', 'or one-piece locking nut'));
  // hubcap
  s.push(shape(`M590 ${cy - 52} H640 C660 ${cy - 52} 670 ${cy - 30} 670 ${cy} H650 C650 ${cy - 22} 644 ${cy - 40} 630 ${cy - 40} H590 Z`, BODY, EDGE, 1));
  s.push(rect(600, cy - 60, 30, 8, 'none', BLU.tint, 0), leader(655, cy - 30, 610, cy - 120, 'Hubcap', MUTED, 'start', 'sight window · oil level'));
  // end play dimension
  s.push(arrow(`M720 ${cy - 30} H780`, RED.base, 1.5), arrow(`M780 ${cy - 30} H720`, RED.base, 1.5));
  s.push(mono(750, cy - 40, 'end play', RED.lt, 'middle', 8.5), val(750, cy - 12, '0.001–0.005 in', RED.lt, 'middle', 9));
  s.push(rect(760, cy + 6, 40, 40, EDGE, BODY, 1), circ(780, cy + 26, 14, EDGE, BG, 1), ln(`M780 ${cy + 26} l8 -8`, INK, 1), mono(780, cy + 62, 'dial indicator', MUTED, 'middle', 7.5));
  s.push(notes(700, 40, 'Adjustment · TMC RP 618 (example)', ['Seat: torque 200 ft·lb while rotating', 'Back off, then torque 50 ft·lb', 'Back off 1/6–1/4 turn, lock', 'Check 0.001–0.005 in with a dial', 'Preset hubs: torque only'], 200));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'bearings', 'box'], [GRN.base, 'seal', 'box'], [BLU.base, 'lubricant', 'box'], [RED.base, 'end play (axial)']], 18), 'Half section · upper half');

// ---------- hydraulic brakes ----------

export const HYD_BRAKE = sheet({ id: 'hyd-brake', code: 'BRK·04', w: 920, h: 400, title: 'Hydraulic brakes · booster, dual master cylinder, split circuits' }, (() => {
  const s: string[] = [];
  const PRI = BLU.base, SEC = GRN.base;
  // pedal
  s.push(circ(50, 80, 6, INK2, BG, 1), ln('M50 80 L40 220', INK2, 4), rect(26, 220, 30, 10, EDGE, METAL, 1), ln('M46 140 H120', INK2, 2));
  s.push(mono(30, 250, 'pedal', INK2, 'start', 8), mono(30, 261, 'ratio ≈ 4:1', MUTED, 'start', 7.5), arrow('M20 200 L36 210', AMB.base, 1.5), mono(14, 192, 'F', AMB.lt, 'start', 9));
  // booster
  s.push(rect(120, 100, 110, 80, EDGE, BODY, 1), ln('M175 104 V176', AMB.base, 1.5), coil(200, 112, 168, 10, 4, MUTED), mono(175, 92, 'booster', INK2, 'middle', 8), mono(175, 196, 'power steering oil', AMB.lt, 'middle', 7.5), mono(175, 207, 'or engine vacuum', AMB.lt, 'middle', 7.5));
  s.push(ln('M230 140 H260', INK2, 3));
  // master cylinder in section
  s.push(hatch('M260 110 H560 V118 H272 V162 H560 V170 H260 Z'));
  s.push(rect(272, 118, 288, 44, 'none', BODY2, 0));
  s.push(rect(272, 122, 18, 36, INK2, METAL, 1), rect(380, 122, 18, 36, INK2, METAL, 1));
  s.push(rect(290, 120, 90, 40, 'none', BLU.tint, 0), rect(398, 120, 150, 40, 'none', GRN.tint, 0));
  s.push(coil(340, 130, 150, 6, 3, MUTED), coil(470, 130, 150, 6, 3, MUTED));
  s.push(mono(335, 134, 'primary', BLU.lt, 'middle', 7.5), mono(474, 134, 'secondary', GRN.lt, 'middle', 7.5));
  s.push(rect(300, 64, 70, 40, EDGE, BODY, 1), rect(420, 64, 70, 40, EDGE, BODY, 1), mono(395, 58, 'reservoir · DOT 3/4', MUTED, 'middle', 7.5));
  s.push(pipe('M335 104 V110', PRI, 1.5), pipe('M455 104 V110', SEC, 1.5));
  s.push(mono(410, 190, 'dual (tandem) master cylinder', INK2, 'middle', 8));
  // circuits out
  s.push(pipe('M340 170 V230 H600', PRI), pipe('M480 170 V210 H600', SEC));
  // ABS / HCU
  s.push(rect(600, 190, 90, 60, EDGE, BODY, 1), mono(645, 214, 'ABS HCU', INK2, 'middle', 8.5), mono(645, 226, 'valves · pump', MUTED, 'middle', 7.5), rect(608, 236, 20, 10, AMB.base, BG, 1), rect(634, 236, 20, 10, AMB.base, BG, 1), rect(660, 236, 20, 10, AMB.base, BG, 1));
  s.push(rect(600, 280, 90, 30, AMB.base, BODY, 1), mono(645, 299, 'proportioning', AMB.lt, 'middle', 7.5), pipe('M670 250 V280', SEC, 1.5));
  // calipers front
  const caliper = (x: number, y: number, c: string, lbl: string, sub: string) => rect(x, y - 30, 14, 60, EDGE, METAL, 1) + rect(x + 16, y - 26, 6, 52, AMB.base, AMB.tint, 1) + rect(x + 24, y - 34, 8, 68, INK2, BODY2, 1)
    + rect(x + 34, y - 26, 6, 52, AMB.base, AMB.tint, 1) + shape(`M${x + 42} ${y - 34} H${x + 70} V${y + 34} H${x + 42} Z`, BODY, c, 1) + rect(x + 44, y - 18, 20, 36, c, BG, 1)
    + mono(x + 36, y + 50, lbl, INK2, 'middle', 8) + mono(x + 36, y + 61, sub, MUTED, 'middle', 7.5);
  s.push(caliper(760, 90, PRI, 'front calipers', 'large pistons'), caliper(760, 300, SEC, 'rear calipers', 'or wheel cyl.'));
  s.push(pipe('M690 205 H730 V90 H802', PRI), pipe('M690 225 H720 V300 H802', SEC), pipe('M645 310 V340 H720 V300', SEC, 1.5));
  s.push(mono(780, 30, 'rotor · pads · piston', MUTED, 'middle', 7.5));
  // pressure
  s.push(notes(30, 290, 'Pascal', ['Pressure is equal everywhere in a closed circuit', 'Force at a piston = pressure × piston area', 'Example: 1,000 psi × 3.1 in² = 3,100 lbf', 'Split circuits: a leak leaves the other working'], 300));
  return s.join('');
})(), legend(0, 0, [[BLU.base, 'primary circuit · front'], [GRN.base, 'secondary circuit · rear'], [AMB.base, 'pads · control valves', 'box']], 18), 'Schematic · front/rear split shown');

// ---------- steering linkage ----------

export const STEER_AXLE = sheet({ id: 'steer-axle', code: 'STR·01', w: 920, h: 400, title: 'Steering linkage on a solid front axle · plan view' }, (() => {
  const s: string[] = [];
  // frame rails
  s.push(rect(260, 20, 26, 350, HAIR, BODY, 1), rect(634, 20, 26, 350, HAIR, BODY, 1), mono(273, 386, 'frame rail', DIM, 'middle', 7.5));
  s.push(arrow('M460 20 V0', MUTED, 1), mono(468, 12, 'front', MUTED, 'start', 7.5));
  // axle beam
  s.push(rect(150, 196, 620, 20, EDGE, METAL, 1), centre('M100 206 H820'), mono(460, 210, 'I-beam axle', INK2, 'middle', 8));
  // knuckles + wheels
  const side = (x: number, dir: 1 | -1, steer: number) => {
    const w = [] as string[];
    w.push(circ(x, 206, 14, AMB.base, BODY2, 1), dot(x, 206, 2.5, AMB.base));
    w.push(`<g transform="rotate(${steer} ${x - dir * 40} 206)">${rect(x - dir * 40 - 22, 120, 44, 172, INK2, BODY, 1)}${ln(`M${x - dir * 40 - 22} ${150} h44 M${x - dir * 40 - 22} ${262} h44`, DIM, 0.75)}${centre(`M${x - dir * 40} 100 V312`)}</g>`);
    return w.join('');
  };
  s.push(side(150, 1, 6), side(770, -1, 4));
  // steering arm (left) and tie rod arms
  s.push(ln('M150 206 L220 132', INK2, 5), circ(220, 132, 5, INK2, BG, 1));
  s.push(ln('M150 206 L196 280', INK2, 5), ln('M770 206 L724 280', INK2, 5), circ(196, 280, 5, INK2, BG, 1), circ(724, 280, 5, INK2, BG, 1));
  // tie rod
  s.push(ln('M196 280 H724', GRN.base, 5), rect(270, 274, 30, 12, GRN.base, BG, 1), rect(620, 274, 30, 12, GRN.base, BG, 1));
  s.push(mono(460, 302, 'tie rod · tube + clamps · sets toe', GRN.lt, 'middle', 8.5));
  // steering gear on frame
  s.push(rect(294, 40, 70, 60, EDGE, BODY, 1), mono(329, 32, 'steering gear', INK2, 'middle', 8));
  s.push(ln('M329 40 V20 L360 0', INK2, 3), mono(366, 10, 'column · U-joints', MUTED, 'start', 7.5));
  s.push(pipe('M364 56 H400', BLU.base, 1.25), pipe('M364 80 H400', BLU.dk, 1.25, false, '3 2'), mono(404, 60, 'pressure', BLU.lt, 'start', 7.5), mono(404, 84, 'return', MUTED, 'start', 7.5));
  // pitman arm and drag link
  s.push(circ(310, 90, 7, INK2, BG, 1), ln('M310 90 L300 140', INK2, 6), circ(300, 140, 5, INK2, BG, 1));
  s.push(ln('M300 140 L220 132', AMB.base, 5), mono(250, 126, 'drag link', AMB.lt, 'middle', 8));
  // leaders
  s.push(leader(300, 120, 360, 160, 'Pitman arm', MUTED));
  s.push(leader(190, 160, 100, 60, 'Steering arm', MUTED, 'end'));
  s.push(leader(150, 206, 100, 110, 'Kingpin', AMB.lt, 'end', 'knuckle pivot'));
  s.push(leader(180, 260, 100, 340, 'Tie-rod arm', MUTED, 'end'));
  s.push(leader(285, 280, 330, 340, 'Tie-rod end', GRN.lt, 'start', 'check for 1/8 in play'));
  s.push(notes(690, 40, 'Inspection points', ['Kingpin: play at the tire top', 'Tie-rod ends + drag link: no lash', 'Pitman arm nut · cotter pin', 'Gear mounting bolts torqued'], 180));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'drag link · kingpins'], [GRN.base, 'tie rod'], [BLU.base, 'power steering oil'], [INK2, 'arms']], 18), 'Plan view · left-hand drive');

// ---------- tire wear ----------

function treadPanel(x0: number, name: string, prof: number[], cause: string, check: string, c: { base: string; lt: string }): string {
  const s: string[] = [];
  const w = 150, base = 120, new_ = 50;
  s.push(ln(`M${x0} 22 h${w}`, HAIR, 1), mono(x0, 16, name, c.lt, 'start', 9.5, 500));
  // casing
  s.push(shape(`M${x0} ${base + 36} V${base} H${x0 + w} V${base + 36} C${x0 + w} ${base + 50} ${x0} ${base + 50} ${x0} ${base + 36} Z`, BODY, EDGE, 1));
  s.push(ln(`M${x0 + 6} ${base + 10} H${x0 + w - 6} M${x0 + 6} ${base + 18} H${x0 + w - 6}`, DIM, 0.75, { dash: '4 2' }));
  // tread profile from pts
  const n = prof.length, step = w / (n - 1);
  const top = prof.map((v, i) => `${i ? 'L' : 'M'}${(x0 + i * step).toFixed(1)} ${(new_ + v).toFixed(1)}`).join(' ');
  s.push(shape(`${top} L${x0 + w} ${base} H${x0} Z`, BODY2, INK2, 1));
  // grooves
  [0.25, 0.5, 0.75].forEach((f) => s.push(rect(x0 + w * f - 4, new_ + 8, 8, base - new_ - 8, 'none', BG, 0)));
  s.push(ln(`M${x0 - 6} ${new_} H${x0 + w + 6}`, GRN.base, 1, { dash: '4 3' }));
  s.push(mono(x0, base + 70, 'usual cause', DIM, 'start', 7.5), ...cause.split('\n').map((l, i) => sans(x0, base + 86 + i * 14, l, INK, 'start', 11)));
  s.push(mono(x0, base + 130, 'check', DIM, 'start', 7.5), ...check.split('\n').map((l, i) => sans(x0, base + 146 + i * 14, l, INK2, 'start', 10.5)));
  return s.join('');
}

export const TIRE_WEAR = sheet({ id: 'tire-wear', code: 'TIR·01', w: 920, h: 300, title: 'Tire wear patterns · tread cross-sections' }, [
  treadPanel(20, 'Centre wear', [16, 12, 6, 14, 22, 26, 22, 14, 6, 12, 16].map((v) => v * 0.6 + 4), 'Over-inflation', 'Pressure cold vs\nload/inflation table', AMB),
  treadPanel(200, 'Both shoulders', [26, 16, 8, 4, 2, 2, 2, 4, 8, 16, 26], 'Under-inflation,\noverload', 'Pressure, axle weight,\nvalve stem leaks', AMB),
  treadPanel(380, 'One shoulder', [2, 3, 5, 7, 9, 12, 15, 18, 22, 26, 30], 'Camber; bent axle\nor spindle', 'Camber, kingpin wear,\naxle straightness', RED),
  treadPanel(560, 'Feathered', [6, 2, 8, 4, 10, 6, 12, 8, 14, 10, 16], 'Toe out of spec', 'Toe, tie-rod ends,\nbent tie rod', RED),
  treadPanel(740, 'Cupping', [10, 2, 14, 4, 2, 12, 2, 14, 6, 2, 10], 'Balance, shocks,\nloose parts', 'Seen around the tire:\nshocks, bearings, runout', AMB),
].join(''),
  legend(0, 0, [[GRN.base, 'new tread depth', 'dash'], [INK2, 'worn profile'], [DIM, 'casing plies', 'dash']], 18), 'Cross-section · exaggerated');

// ---------- alignment angles ----------

export const ALIGN = sheet({ id: 'alignment-angles', code: 'STR·02', w: 920, h: 380, title: 'Front-end alignment angles · camber, caster, toe' }, (() => {
  const s: string[] = [];
  // camber, front view
  s.push(ln('M20 22 h260', HAIR, 1), mono(20, 16, 'A · Camber · front view', INK2, 'start', 9.5, 500));
  s.push(ln('M40 300 H260', EDGE, 1), centre('M150 60 V310'));
  s.push(`<g transform="rotate(4 150 300)">${rect(118, 90, 64, 210, INK2, BODY, 1)}${centre('M150 70 V300', AMB.base)}</g>`);
  s.push(mono(160, 72, 'true vertical', DIM, 'start', 7.5), mono(190, 96, 'wheel centre line', AMB.lt, 'start', 7.5));
  s.push(arrow('M150 120 A180 180 0 0 1 164 121', AMB.base, 1));
  s.push(val(150, 330, '+¼° typ. (top out)', AMB.lt, 'middle', 9));
  // caster, side view
  s.push(ln('M320 22 h260', HAIR, 1), mono(320, 16, 'B · Caster · side view, left', INK2, 'start', 9.5, 500));
  s.push(ln('M330 300 H570', EDGE, 1), circ(450, 220, 80, INK2, BODY, 1), circ(450, 220, 30, EDGE, BG, 1), centre('M450 60 V310'));
  s.push(ln('M470 70 L430 300', AMB.base, 2.5), circ(470, 70, 4, AMB.base, BG, 1));
  s.push(mono(480, 76, 'kingpin axis', AMB.lt, 'start', 7.5), arrow('M450 110 A110 110 0 0 1 462 110', AMB.base, 1), val(450, 330, '+3° to +5° typ. (top back)', AMB.lt, 'middle', 9));
  s.push(arrow('M370 50 H330', MUTED, 1), mono(374, 54, 'front', MUTED, 'start', 7.5));
  s.push(dot(430, 300, 3, RED.base), dot(450, 300, 3, GRN.base), mono(420, 290, 'lead', RED.lt, 'end', 7.5));
  // toe, top view
  s.push(ln('M620 22 h280', HAIR, 1), mono(620, 16, 'C · Toe · top view', INK2, 'start', 9.5, 500));
  s.push(arrow('M760 60 V40', MUTED, 1), mono(768, 50, 'front', MUTED, 'start', 7.5));
  s.push(`<g transform="rotate(-3 670 200)">${rect(650, 110, 40, 180, INK2, BODY, 1)}${centre('M670 90 V310', AMB.base)}</g>`);
  s.push(`<g transform="rotate(3 850 200)">${rect(830, 110, 40, 180, INK2, BODY, 1)}${centre('M850 90 V310', AMB.base)}</g>`);
  s.push(dim(675, 120, 845, 120, 'A front', BLU.lt), dim(665, 280, 855, 280, 'B rear', BLU.lt));
  s.push(val(760, 330, 'toe-in = B − A · 1/16 in typ.', AMB.lt, 'middle', 9));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'measured axis'], [DIM, 'reference', 'dash'], [BLU.lt, 'tape / gauge reading']], 18), 'Angles exaggerated');

// ---------- fifth wheel ----------

export const FIFTH_WHEEL = sheet({ id: 'fifth-wheel', code: 'CPL·01', w: 920, h: 380, title: 'Fifth wheel coupling · side section and jaw plan view' }, (() => {
  const s: string[] = [];
  s.push(ln('M20 22 h480', HAIR, 1), mono(20, 16, 'A · Side view, coupled', INK2, 'start', 9.5, 500));
  // trailer upper coupler and kingpin
  s.push(hatch('M30 70 H500 V96 H30 Z'), mono(40, 64, 'trailer upper coupler plate', MUTED, 'start', 8));
  s.push(rect(250, 96, 26, 16, EDGE, METAL, 1), rect(254, 112, 18, 22, AMB.base, AMB.tint, 1), rect(250, 134, 26, 10, AMB.base, AMB.tint, 1));
  s.push(leader(263, 144, 440, 256, 'Kingpin · 2 in', AMB.lt, 'start', 'SAE J700 · check wear'));
  // fifth wheel top plate (greased)
  s.push(shape('M50 98 H480 L470 116 H60 Z', BODY2, INK2, 1), ln('M54 97 H476', AMB.dk, 2), mono(70, 110, 'top plate · greased surface', MUTED, 'start', 7.5));
  // jaws around kingpin shank
  s.push(rect(236, 116, 54, 22, GRN.base, GRN.tint, 1), mono(263, 154, 'locking jaws', GRN.lt, 'middle', 8));
  // brackets and mounting
  s.push(shape('M120 116 L100 190 H170 L180 116 Z', BODY, EDGE, 1), shape('M360 116 L350 190 H420 L400 116 Z', BODY, EDGE, 1));
  s.push(circ(140, 150, 6, INK2, BG, 1), circ(380, 150, 6, INK2, BG, 1), mono(140, 206, 'bracket · pin', MUTED, 'middle', 7.5), mono(380, 206, 'bracket · pin', MUTED, 'middle', 7.5));
  s.push(rect(40, 190, 450, 18, EDGE, METAL, 1), mono(265, 226, 'mounting plate · tractor frame', MUTED, 'middle', 7.5));
  // release handle
  s.push(ln('M290 127 H500', AMB.base, 3), rect(500, 118, 30, 18, AMB.base, BG, 1), mono(515, 154, 'release handle in', AMB.lt, 'middle', 8));
  // gap check
  s.push(dim(500, 96, 500, 98, '', RED.lt), mono(510, 92, 'no gap', RED.lt, 'start', 8));
  s.push(notes(30, 260, 'After coupling', ['Look: no light between plates', 'Jaws closed on the shank, not the head', 'Handle fully in, safety latch down', 'Tug test in low gear, trailer brakes set'], 300));
  // plan view of jaws
  s.push(ln('M620 22 h280', HAIR, 1), mono(620, 16, 'B · Jaws, plan view', INK2, 'start', 9.5, 500));
  s.push(shape('M640 60 H880 V300 C880 330 640 330 640 300 Z', BODY2, EDGE, 1));
  s.push(shape('M720 60 L760 190 L800 60 Z', BG, EDGE, 1), mono(760, 52, 'throat (ramps)', MUTED, 'middle', 7.5));
  s.push(circ(760, 210, 22, AMB.base, AMB.tint, 1), mono(760, 214, 'pin', AMB.lt, 'middle', 8));
  s.push(shape('M730 210 A30 30 0 0 0 760 240 V252 A42 42 0 0 1 718 210 Z', GRN.tint, GRN.base, 1));
  s.push(shape('M790 210 A30 30 0 0 1 760 240 V252 A42 42 0 0 0 802 210 Z', GRN.tint, GRN.base, 1));
  s.push(rect(744, 256, 32, 14, AMB.base, BG, 1), mono(760, 290, 'lock · wedge', AMB.lt, 'middle', 7.5));
  s.push(mono(760, 316, 'jaws wrap the kingpin shank', GRN.lt, 'middle', 8));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'kingpin · lock', 'box'], [GRN.base, 'jaws', 'box'], [RED.base, 'gap check']], 18));

void [BLU, comp, port, balloon, coil, val, dot];
