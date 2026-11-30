// Engine figures: four-stroke cycle, air and EGR path, engine brake, common rail, valve lash, head bolt sequence,
// bore measurement, oil analysis, cooling and lubrication circuits, aftertreatment.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED, VIO, WHITE,
  arrow, balloon, centre, chev, circ, coil, comp, dim, dot, gauge, gear, hatch, leader, legend, ln, mono, notes, para, pipe, port, rect, sans, shape, sheet, spring, val,
} from '../fig-kit';

const rad = (d: number) => (d * Math.PI) / 180;
const f1 = (n: number) => Math.round(n * 10) / 10;

// ---------- four-stroke cycle ----------

function cylinder(cx: number, cyc: number, o: { name: string; range: string; valves: string; gas: string; gasLbl: string; c: { base: string; lt: string; tint: string }; inLift: number; exLift: number; inject?: boolean; flowIn?: boolean; flowOut?: boolean }): string {
  const s: string[] = [];
  const th = rad(cyc % 360), r = 44, L = 128, crankY = 298;
  const pinY = crankY - (r * Math.cos(th) + Math.sqrt(L * L - (r * Math.sin(th)) ** 2));
  const pinX = cx;
  const crownY = pinY - 30;
  const bx = cx - 50;
  // heading
  s.push(mono(cx - 92, 16, o.name, o.c.lt, 'start', 10, 500), val(cx + 92, 16, o.range, MUTED, 'end', 9));
  s.push(ln(`M${cx - 92} 22 h184`, HAIR, 1));
  // head (hatched) with ports
  s.push(hatch(`M${cx - 92} 60 H${cx - 56} C${cx - 52} 60 ${cx - 44} 52 ${cx - 40} 52 H${cx - 22} V92 H${cx + 22} V52 H${cx + 40} C${cx + 44} 52 ${cx + 52} 60 ${cx + 56} 60 H${cx + 92} V92 H${cx - 92} Z`));
  s.push(rect(cx - 92, 40, 184, 20, EDGE, BODY, 1));
  // gas space
  s.push(rect(bx, 92, 100, Math.max(0, crownY - 92), 'none', o.c.tint, 0));
  // liner walls
  s.push(hatch(`M${cx - 62} 92 H${cx - 50} V268 H${cx - 62} Z`), hatch(`M${cx + 50} 92 H${cx + 62} V268 H${cx + 50} Z`));
  s.push(ln(`M${cx - 92} 92 V268 H${cx - 62} M${cx + 92} 92 V268 H${cx + 62}`, EDGE, 1));
  s.push(mono(cx - 77, 260, 'liner', DIM, 'middle', 7));
  // valves (poppet): stem, head, spring
  const valve = (vx: number, lift: number, c: string) => {
    const seat = 92 + lift;
    return ln(`M${vx} 26 V${seat - 4}`, c, 3) + shape(`M${vx - 15} ${seat} L${vx - 4} ${seat - 6} H${vx + 4} L${vx + 15} ${seat} Z`, BODY2, c, 1)
      + coil(vx, 26, 40, 7, 4, MUTED) + rect(vx - 9, 22 - lift * 0.0, 18, 4, EDGE, METAL, 1);
  };
  s.push(valve(cx - 31, o.inLift, o.inLift ? BLU.base : INK2), valve(cx + 31, o.exLift, o.exLift ? RED.lt : INK2));
  s.push(mono(cx - 31, 14 + 22, '', MUTED));
  // injector
  s.push(rect(cx - 5, 26, 10, 60, EDGE, METAL, 1), shape(`M${cx - 5} 86 H${cx + 5} L${cx + 2} 94 H${cx - 2} Z`, METAL, EDGE, 1));
  if (o.inject) {
    [-60, -35, -12, 12, 35, 60].forEach((a) => {
      const ex = cx + Math.sin(rad(a)) * 46, ey = 94 + Math.cos(rad(a)) * 14 + 8;
      s.push(ln(`M${cx} 94 L${f1(ex)} ${f1(ey)}`, RED.base, 1.5, { cap: 'round' }));
    });
  }
  // piston with bowl, rings, pin
  const py = crownY;
  s.push(shape(`M${bx + 1} ${py} H${cx - 30} C${cx - 28} ${py + 16} ${cx - 10} ${py + 18} ${cx} ${py + 8} C${cx + 10} ${py + 18} ${cx + 28} ${py + 16} ${cx + 30} ${py} H${bx + 99} V${py + 58} H${bx + 1} Z`, METAL, INK2, 1));
  s.push(ln(`M${bx + 1} ${py + 7} h98 M${bx + 1} ${py + 13} h98 M${bx + 1} ${py + 19} h98`, EDGE, 1));
  s.push(circ(pinX, pinY, 9, INK2, BODY, 1));
  // rod and crank
  const crX = cx + r * Math.sin(th), crY = crankY - r * Math.cos(th);
  s.push(shape(`M${f1(pinX - 7)} ${f1(pinY)} L${f1(crX - 11)} ${f1(crY)} L${f1(crX + 11)} ${f1(crY)} L${f1(pinX + 7)} ${f1(pinY)} Z`, BODY2, INK2, 1));
  // counterweight + web
  const cwA = th + Math.PI;
  s.push(shape(`M${f1(cx + 40 * Math.cos(cwA - 0.9 + Math.PI / 2))} ${f1(crankY - 40 * Math.sin(cwA - 0.9 + Math.PI / 2))} A40 40 0 0 1 ${f1(cx + 40 * Math.cos(cwA + 0.9 + Math.PI / 2))} ${f1(crankY - 40 * Math.sin(cwA + 0.9 + Math.PI / 2))} L${cx} ${crankY} Z`, BODY, EDGE, 1));
  s.push(circ(cx, crankY, 14, EDGE, BODY, 1), circ(crX, crY, 12, INK2, BODY2, 1), dot(cx, crankY, 2, MUTED));
  s.push(centre(`M${cx} 100 V${crankY + 30}`));
  s.push(arrow(`M${f1(cx + 58 * Math.sin(th - 0.7))} ${f1(crankY - 58 * Math.cos(th - 0.7))} A58 58 0 0 1 ${f1(cx + 58 * Math.sin(th - 0.1))} ${f1(crankY - 58 * Math.cos(th - 0.1))}`, MUTED, 1));
  // flows
  if (o.flowIn) s.push(arrow(`M${cx - 88} 56 C${cx - 60} 56 ${cx - 44} 70 ${cx - 40} 100`, BLU.base, 1.5));
  if (o.flowOut) s.push(arrow(`M${cx + 40} 100 C${cx + 44} 70 ${cx + 60} 56 ${cx + 88} 56`, RED.lt, 1.5));
  // TDC / BDC markers
  s.push(ln(`M${cx + 62} 96 h10 M${cx + 62} 184 h10`, DIM, 0.75), val(cx + 74, 99, 'TDC', DIM, 'start', 7.5), val(cx + 74, 187, 'BDC', DIM, 'start', 7.5));
  // readout
  s.push(mono(cx - 92, 380, o.valves, MUTED, 'start', 8));
  s.push(mono(cx - 92, 394, o.gasLbl, o.c.lt, 'start', 8));
  s.push(val(cx - 92, 410, o.gas, INK2, 'start', 9));
  s.push(val(cx + 92, 410, `θ ${cyc}°`, MUTED, 'end', 9));
  return s.join('');
}

export const FOUR_STROKE = sheet({ id: 'four-stroke', code: 'ENG·01', w: 920, h: 420, title: 'Four-stroke diesel cycle · one cylinder, 720° of crank' }, [
  cylinder(120, 80, { name: '1 Intake', range: '0–180°', valves: 'IN open · EX closed', gasLbl: 'charge air', gas: '≈ 2–3 bar abs · 50 °C', c: BLU, inLift: 12, exLift: 0, flowIn: true }),
  cylinder(345, 290, { name: '2 Compression', range: '180–360°', valves: 'IN closed · EX closed', gasLbl: 'air only, 18:1', gas: '≈ 80–100 bar · 600 °C', c: AMB, inLift: 0, exLift: 0 }),
  cylinder(570, 372, { name: '3 Power', range: '360–540°', valves: 'IN closed · EX closed', gasLbl: 'fuel injected, self-ignites', gas: 'peak ≈ 180–220 bar', c: RED, inLift: 0, exLift: 0, inject: true }),
  cylinder(795, 630, { name: '4 Exhaust', range: '540–720°', valves: 'IN closed · EX open', gasLbl: 'burned gas out', gas: '≈ 450–650 °C to turbine', c: { base: MUTED, lt: INK2, tint: BODY2 }, inLift: 0, exLift: 12, flowOut: true }),
].join(''),
  legend(0, 0, [[BLU.base, 'intake air'], [AMB.base, 'compressed air'], [RED.base, 'fuel spray · combustion'], [RED.lt, 'exhaust flow'], [MUTED, 'crank rotation']], 18),
);

// ---------- air, turbo and EGR ----------

function volute(cx: number, cy: number, r: number, c: string, flip = 1): string {
  return shape(`M${cx} ${cy - r} A${r} ${r} 0 1 ${flip > 0 ? 1 : 0} ${cx - flip * r * 0.94} ${cy - r * 0.34} L${cx - flip * r * 1.25} ${cy - r * 0.34} L${cx - flip * r * 1.25} ${cy - r} Z`, BODY, c, 1)
    + circ(cx, cy, r * 0.45, c, BG, 1) + ln(`M${cx - r * 0.3} ${cy} h${r * 0.6} M${cx} ${cy - r * 0.3} v${r * 0.6}`, c, 0.75);
}

export const TURBO = sheet({ id: 'turbo-egr', code: 'ENG·02', w: 920, h: 420, title: 'Air handling · VGT turbocharger, charge air cooler, cooled EGR' }, [
  // engine block with six cylinders
  rect(400, 150, 330, 120, EDGE, BODY, 1), mono(410, 166, 'engine · 6 cylinders', MUTED, 'start', 8),
  ...[0, 1, 2, 3, 4, 5].map((i) => circ(432 + i * 53, 214, 20, EDGE, BG, 1) + val(432 + i * 53, 217, String(i + 1), DIM, 'middle', 9)),
  // intake manifold (top)
  rect(400, 110, 330, 22, BLU.base, BLU.tint, 1), mono(565, 125, 'intake manifold', BLU.lt, 'middle', 8),
  ...[0, 1, 2, 3, 4, 5].map((i) => pipe(`M${432 + i * 53} 132 V192`, BLU.base, 1.5, true)),
  // exhaust manifold (bottom)
  rect(400, 288, 330, 22, RED.base, RED.tint, 1), mono(565, 303, 'exhaust manifold · pulse', RED.lt, 'middle', 8),
  ...[0, 1, 2, 3, 4, 5].map((i) => pipe(`M${432 + i * 53} 236 V286`, RED.lt, 1.5, true)),
  // air filter
  rect(20, 40, 90, 56, EDGE, BODY, 1), ...Array.from({ length: 9 }, (_, i) => ln(`M${30 + i * 8} 46 l4 8 l-4 8 l4 8 l-4 8 l4 8 l-4 6`, DIM, 0.75)),
  mono(65, 110, 'air cleaner', INK2, 'middle', 8.5), mono(65, 121, 'restriction 25 inH₂O max', MUTED, 'middle', 7.5),
  pipe('M0 68 H20', BLU.base, 2), mono(4, 60, 'fresh air', BLU.lt, 'start', 7.5),
  // MAF / restriction sensor
  pipe('M110 68 H190 V150', BLU.base), rect(132, 60, 16, 16, AMB.base, BG, 1), mono(140, 52, 'MAF', AMB.lt, 'middle', 7.5),
  // turbo: compressor (top) turbine (bottom) on shaft
  volute(200, 200, 40, BLU.base, 1), volute(200, 330, 40, RED.base, 1),
  rect(193, 240, 14, 50, EDGE, METAL, 1), centre('M200 150 V380'), mono(214, 268, 'shaft 100–150 krpm', MUTED, 'start', 7.5),
  mono(150, 205, 'comp.', BLU.lt, 'end', 8), mono(150, 335, 'turbine', RED.lt, 'end', 8),
  // VGT actuator
  rect(110, 360, 50, 22, AMB.base, BG, 1), mono(135, 374, 'VGT act.', AMB.lt, 'middle', 7.5), pipe('M160 371 H170', AMB.base, 1.5),
  // compressor outlet to CAC
  pipe('M240 200 H280 V40 H340', BLU.base), chev(260, 200, 0, BLU.base), mono(244, 192, 'hot boost ≈ 180 °C', BLU.lt, 'start', 7.5),
  // CAC core
  rect(340, 20, 220, 50, EDGE, BODY, 1), ...Array.from({ length: 26 }, (_, i) => ln(`M${348 + i * 8} 24 v42`, DIM, 0.75)),
  mono(450, 84, 'charge air cooler · air-to-air', INK2, 'middle', 8.5), mono(450, 95, 'out ≈ 45 °C above ambient max', MUTED, 'middle', 7.5),
  pipe('M560 40 H760 V121 H730', BLU.base), chev(660, 40, 0, BLU.base),
  // sensors on intake
  rect(742, 70, 16, 16, AMB.base, BG, 1), mono(766, 82, 'MAP · IMT', AMB.lt, 'start', 8),
  // exhaust manifold to turbine
  pipe('M400 299 H300 V330 H240', RED.base), chev(340, 299, 180, RED.base),
  // turbine out to aftertreatment
  pipe('M200 370 V400 H40', RED.base, 2, true), mono(44, 392, 'to aftertreatment', RED.lt, 'start', 8),
  // EGR: from exhaust manifold to cooler to valve to intake
  pipe('M730 299 H800 V250', VIO.base), comp(770, 170, 120, 70, 'EGR cooler', { tag: 'shell + tube', spec: 'coolant ≈ 90 °C' }),
  pipe('M830 170 V120', VIO.base), rect(814, 96, 32, 24, AMB.base, BG, 1), mono(830, 112, 'EGR', AMB.lt, 'middle', 8), mono(808, 112, 'valve', AMB.lt, 'end', 7.5),
  pipe('M830 96 V60 H760', VIO.base), dot(760, 60, 3, BLU.base),
  rect(880, 260, 30, 16, AMB.base, BG, 1), mono(895, 290, 'ΔP', AMB.lt, 'middle', 7.5), ln('M880 268 H800', AMB.base, 0.75, { dash: '2 2' }),
  mono(820, 330, '10–30 % of charge', VIO.base, 'middle', 8),
  // ECM
  comp(520, 340, 110, 50, 'ECM', { tag: 'controls', spec: 'VGT · EGR · fuel' }),
  pipe('M520 365 H170', AMB.base, 1, false, '3 3'), pipe('M630 365 H900 V108 H846', AMB.base, 1, false, '3 3'),
].join(''),
  legend(0, 0, [[BLU.base, 'fresh / boost air'], [RED.base, 'exhaust'], [VIO.base, 'EGR gas'], [AMB.base, 'sensor / actuator'], [AMB.base, 'ECM control', 'dash']], 18),
);

// ---------- engine brake ----------

export const ENGINE_BRAKE = (() => {
  const x0 = 90, y0 = 290, w = 560, h = 230;
  const X = (deg: number) => x0 + ((deg + 180) / 360) * w;
  const Pn = (d: number) => 4 + 46 * Math.exp(-((d / 52) ** 2)) * (d > 0 ? 0.92 : 1);
  const Y = (bar: number) => y0 - (bar / 60) * h;
  const normal: string[] = [], braked: string[] = [];
  for (let d = -180; d <= 180; d += 3) {
    normal.push(`${normal.length ? 'L' : 'M'}${f1(X(d))} ${f1(Y(Pn(d)))}`);
    const pb = d < -12 ? Pn(d) : d < 8 ? Pn(-12) - (Pn(-12) - 3) * ((d + 12) / 20) : 3;
    braked.push(`${braked.length ? 'L' : 'M'}${f1(X(d))} ${f1(Y(pb))}`);
  }
  const s: string[] = [];
  // grid
  for (let b = 0; b <= 60; b += 10) s.push(ln(`M${x0} ${f1(Y(b))} H${x0 + w}`, HAIR, 1), val(x0 - 8, Y(b) + 3, String(b), MUTED, 'end', 8.5));
  for (let d = -180; d <= 180; d += 30) s.push(ln(`M${f1(X(d))} ${y0} V${y0 - h}`, HAIR, 1), val(X(d), y0 + 14, d === 0 ? 'TDC' : `${d}°`, d === 0 ? INK2 : MUTED, 'middle', 8.5));
  s.push(ln(`M${x0} ${y0 - h} V${y0} H${x0 + w}`, EDGE, 1));
  s.push(mono(x0 - 40, y0 - h - 12, 'cylinder pressure · bar', MUTED, 'start', 8), mono(x0 + w, y0 + 30, 'crank angle', MUTED, 'end', 8));
  s.push(mono(X(-90), y0 + 30, 'compression stroke', INK2, 'middle', 8), mono(X(90), y0 + 30, 'expansion stroke', INK2, 'middle', 8));
  // areas
  s.push(ln(normal.join(' '), MUTED, 1.25, { dash: '4 3' }));
  s.push(shape(braked.join(' ') + ` L${X(180)} ${y0} L${X(-180)} ${y0} Z`, AMB.tint, 'none', 0), ln(braked.join(' '), AMB.base, 2));
  s.push(leader(X(40), Y(Pn(40)), X(70), Y(46), 'Brake off', MUTED, 'start', 'gas pushes the piston back down'));
  s.push(leader(X(-12), Y(Pn(-12)), X(-90), Y(56), 'Brake valve event', AMB.lt, 'end', 'exhaust valve cracked ≈ 10–30° BTDC'));
  s.push(leader(X(60), Y(3) - 2, X(100), Y(18), 'Brake on', AMB.lt, 'start', 'compression work absorbed'));
  // valve lift strip
  const ly = 350;
  s.push(mono(x0 - 40, ly - 6, 'exhaust valve lift', MUTED, 'start', 8), ln(`M${x0} ${ly + 30} H${x0 + w}`, EDGE, 1));
  const lift = (a: number, b: number, hgt: number, c: string, dash?: string) => ln(`M${f1(X(a))} ${ly + 30} C${f1(X(a + (b - a) * 0.3))} ${ly + 30 - hgt} ${f1(X(a + (b - a) * 0.7))} ${ly + 30 - hgt} ${f1(X(b))} ${ly + 30}`, c, 1.5, { dash });
  s.push(lift(-30, 8, 14, AMB.base), lift(130, 180, 24, MUTED, '4 3'));
  s.push(mono(X(-11), ly + 44, 'brake lift ≈ 1–2 mm', AMB.lt, 'middle', 8), mono(X(155), ly + 44, 'normal exhaust event', MUTED, 'middle', 8));
  // side panel: how it is made
  s.push(notes(690, 40, 'Compression-release brake', ['Solenoid fed oil runs a slave piston', 'Slave piston opens one exhaust valve', 'Timed by the injector or a brake cam lobe', 'Retarding ≈ 70–90 % of rated power', 'Fuel is cut whenever the brake is on'], 210));
  s.push(rect(700, 210, 200, 120, EDGE, BODY, 1), mono(710, 226, 'housing, simplified', MUTED, 'start', 8));
  s.push(rect(760, 236, 28, 40, AMB.base, AMB.tint, 1), mono(774, 290, 'master', AMB.lt, 'middle', 7.5));
  s.push(rect(820, 236, 28, 50, AMB.base, AMB.tint, 1), mono(834, 300, 'slave', AMB.lt, 'middle', 7.5));
  s.push(pipe('M788 250 H820', AMB.base, 1.5), rect(716, 240, 30, 18, BLU.base, BG, 1), mono(731, 270, 'sol.', BLU.lt, 'middle', 7.5), pipe('M746 249 H760', BLU.base, 1));
  s.push(ln('M834 286 V320', INK2, 3), mono(842, 318, 'to valve bridge', MUTED, 'start', 7.5));
  return sheet({ id: 'engine-brake', code: 'ENG·03', w: 920, h: 420, title: 'Compression-release engine brake · pressure vs crank angle', kind: 'Chart · typical values' }, s.join(''),
    legend(0, 0, [[MUTED, 'brake off', 'dash'], [AMB.base, 'brake on'], [AMB.tint, 'pressure released', 'box']], 18));
})();

// ---------- common rail ----------

export const COMMON_RAIL = sheet({ id: 'common-rail', code: 'FUEL·01', w: 920, h: 420, title: 'High-pressure common rail fuel system' }, [
  // tank
  rect(20, 250, 110, 80, EDGE, BODY, 1), rect(21, 280, 108, 49, 'none', BLU.tint, 0), ln('M21 280 h108', BLU.dk, 1, { dash: '3 2' }), mono(75, 344, 'tank', INK2, 'middle', 8.5),
  ln('M50 250 V290', BLU.base, 1.5), mono(75, 268, 'pickup', DIM, 'middle', 7.5),
  // prefilter / water separator
  pipe('M50 250 V200 H70', BLU.base), rect(70, 170, 46, 70, EDGE, BODY, 1), rect(76, 176, 34, 44, HAIR, 'none', 1),
  ...Array.from({ length: 5 }, (_, i) => ln(`M80 ${182 + i * 8} h26`, DIM, 0.75)),
  rect(84, 224, 18, 12, BLU.dk, BLU.tint, 1), mono(93, 254, 'WIF', AMB.lt, 'middle', 7.5), rect(86, 240, 14, 6, AMB.base, BG, 1),
  mono(93, 162, 'pre-filter', INK2, 'middle', 8), mono(93, 152, 'water sep.', MUTED, 'middle', 7.5),
  // lift pump
  pipe('M116 200 H150', BLU.base), circ(170, 200, 20, EDGE, BODY, 1), shape('M160 188 L184 200 L160 212 Z', 'none', BLU.base, 1),
  mono(170, 236, 'lift pump', INK2, 'middle', 8), mono(170, 247, '4–7 bar', BLU.lt, 'middle', 7.5),
  // main filter
  pipe('M190 200 H220', BLU.base), rect(220, 160, 50, 80, EDGE, BODY, 1), ...Array.from({ length: 8 }, (_, i) => ln(`M226 ${168 + i * 8} h38`, DIM, 0.75)),
  mono(245, 152, 'final filter', INK2, 'middle', 8), mono(245, 254, '2–4 µm', MUTED, 'middle', 7.5),
  // HP pump
  pipe('M270 200 H310', BLU.base), chev(290, 200, 0, BLU.base),
  rect(310, 150, 130, 110, EDGE, BODY, 1), mono(318, 164, 'high-pressure pump', INK2, 'start', 8),
  rect(316, 186, 30, 26, AMB.base, AMB.tint, 1), mono(331, 222, 'IMV', AMB.lt, 'middle', 7.5),
  ...[0, 1].map((i) => rect(362 + i * 36, 178, 22, 44, EDGE, METAL, 1) + ln(`M${373 + i * 36} 222 V236`, INK2, 3)),
  circ(390, 246, 10, EDGE, BG, 1), shape('M378 246 C378 236 402 236 402 246', 'none', INK2, 1.5), mono(420, 252, 'cam', DIM, 'start', 7.5),
  pipe('M346 199 H362', BLU.base, 1.5),
  // HP outlet to rail
  pipe('M412 178 V100 H470', RED.base, 2.5), chev(440, 100, 0, RED.base),
  // rail
  rect(470, 84, 380, 32, RED.base, RED.tint, 1), mono(660, 104, 'common rail · 300 – 2,500 bar', RED.lt, 'middle', 9),
  rect(850, 92, 26, 16, AMB.base, BG, 1), mono(880, 84, 'rail pressure sensor', AMB.lt, 'end', 7.5),
  rect(444, 92, 26, 16, AMB.base, BG, 1), mono(444, 80, 'PRV / limiter', AMB.lt, 'start', 7.5),
  // injectors
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const x = 500 + i * 62;
    return pipe(`M${x} 116 V170`, RED.base, 2) + rect(x - 9, 170, 18, 70, EDGE, METAL, 1) + rect(x - 7, 176, 14, 18, BLU.base, BLU.tint, 1)
      + shape(`M${x - 6} 240 H${x + 6} L${x + 3} 254 H${x - 3} Z`, METAL, EDGE, 1) + ln(`M${x} 254 l-8 10 M${x} 254 v12 M${x} 254 l8 10`, RED.lt, 1)
      + val(x, 282, `#${i + 1}`, MUTED, 'middle', 8.5) + pipe(`M${x + 9} 200 H${x + 20} V300`, DIM, 1, false, '3 2');
  }),
  mono(686, 160, 'injectors · solenoid or piezo, 5–8 events per cycle', MUTED, 'middle', 7.5),
  // return
  pipe('M820 300 H140 V330', DIM, 1, false, '3 2'), mono(480, 314, 'injector leak-off + PRV return to tank (low pressure)', MUTED, 'middle', 7.5),
  pipe('M457 116 V300', DIM, 1, false, '3 2'),
  // ECM and wiring
  comp(560, 340, 140, 56, 'ECM', { tag: 'engine control', spec: 'maps · closed-loop rail' }),
  pipe('M630 340 V320', BLU.base, 1, false, '2 2'),
  pipe('M560 368 H331 V212', AMB.base, 1, false, '3 3'), mono(450, 362, 'IMV current (PWM)', AMB.lt, 'middle', 7.5),
  pipe('M700 368 H896 V100 H876', AMB.base, 1, false, '3 3'), mono(800, 362, 'rail pressure signal 0.5–4.5 V', AMB.lt, 'middle', 7.5),
  ln('M700 380 H890', BLU.base, 1, { dash: '3 3' }), mono(800, 394, 'injector drive (48–100 V peak)', BLU.lt, 'middle', 7.5),
].join(''),
  legend(0, 0, [[BLU.base, 'low-pressure supply'], [RED.base, 'high pressure'], [DIM, 'return', 'dash'], [AMB.base, 'sensor / actuator', 'dash'], [BLU.base, 'injector drive', 'dash']], 18),
);

// ---------- valve lash ----------

export const VALVE_LASH = sheet({ id: 'valve-lash', code: 'ENG·04', w: 920, h: 400, title: 'Setting valve lash · rocker, crosshead and feeler gauge' }, (() => {
  const s: string[] = ['<g transform="translate(70 0)">'];
  // rocker shaft and rocker arm
  s.push(circ(330, 96, 16, EDGE, BODY, 1), circ(330, 96, 6, INK2, BG, 1), centre('M300 96 H360'));
  s.push(shape('M180 84 L330 80 L520 94 L530 112 L330 112 L180 104 Z', METAL, INK2, 1));
  // adjusting screw + locknut on pushrod end
  s.push(rect(186, 62, 16, 46, INK2, BODY, 1), ...[0, 1, 2, 3, 4].map((i) => ln(`M186 ${66 + i * 8} h16`, DIM, 0.75)), rect(182, 66, 24, 10, AMB.base, AMB.tint, 1));
  s.push(leader(194, 70, 120, 40, 'Adjusting screw + locknut', AMB.lt, 'end', 'turn screw, hold, torque nut'));
  // pushrod + lifter + cam
  s.push(ln('M194 112 L200 290', INK2, 6), circ(194, 112, 4, INK2, BG, 1));
  s.push(rect(186, 290, 28, 36, EDGE, METAL, 1), circ(200, 334, 9, EDGE, BODY, 1));
  s.push(leader(196, 200, 120, 200, 'Pushrod', MUTED, 'end'), leader(186, 306, 120, 300, 'Roller lifter', MUTED, 'end'));
  // cam on base circle
  s.push(circ(200, 372, 26, EDGE, BODY, 1), shape('M200 346 C226 346 230 360 226 372 C222 390 200 398 200 398 C200 398 178 390 174 372 C170 360 174 346 200 346 Z', 'none', 'none', 0));
  s.push(shape('M226 372 C234 352 252 344 258 352 C264 362 246 384 226 384 Z', BODY2, AMB.base, 1));
  s.push(leader(200, 398, 120, 360, 'Camshaft', MUTED, 'end', 'lobe away: base circle'));
  // crosshead and valves
  s.push(rect(470, 120, 120, 16, INK2, METAL, 1), mono(600, 132, 'crosshead (bridge)', MUTED, 'start', 8.5));
  s.push(ln('M482 136 V322 M578 136 V322', INK2, 5));
  s.push(coil(482, 160, 260, 16, 8, MUTED), coil(578, 160, 260, 16, 8, MUTED));
  s.push(rect(464, 150, 36, 8, EDGE, METAL, 1), rect(560, 150, 36, 8, EDGE, METAL, 1), rect(464, 260, 36, 6, EDGE, METAL, 1), rect(560, 260, 36, 6, EDGE, METAL, 1));
  s.push(hatch('M420 270 H640 V322 H598 L590 314 H570 L562 322 H502 L494 314 H474 L466 322 H420 Z'));
  s.push(shape('M466 322 L474 314 H490 L498 322 Z', METAL, INK2, 1), shape('M562 322 L570 314 H586 L594 322 Z', METAL, INK2, 1));
  s.push(mono(530, 344, 'two valves, seated (closed)', MUTED, 'middle', 8.5), mono(530, 290, 'cylinder head', DIM, 'middle', 7.5));
  s.push(leader(482, 210, 400, 210, 'Valve spring', MUTED, 'end'));
  // rocker pad + feeler gauge
  s.push(shape('M512 112 L530 112 L528 118 L514 118 Z', INK2, INK2, 1));
  s.push(rect(470, 115, 120, 4, AMB.base, AMB.base, 0), ln('M590 117 H700', AMB.base, 4));
  s.push(leader(660, 117, 700, 70, 'Feeler gauge', AMB.lt, 'start', 'light drag, no bind'));
  s.push(dim(552, 112, 552, 120, '', AMB.lt, 0));
  s.push(leader(330, 96, 360, 40, 'Rocker shaft (pivot)', MUTED, 'start'));
  s.push('</g>');
  // spec table
  s.push(notes(720, 190, 'Lash, this course engine (cold)', ['Intake 0.40 mm · 0.016 in', 'Exhaust 0.60 mm · 0.024 in', 'Set on #1 then #6 TDC compression', 'Recheck after torquing locknut'], 200));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'gauge / adjust point'], [INK2, 'valve train'], [EDGE, 'cut section (head)', 'box']], 18));

// ---------- head bolt sequence ----------

export const TORQUE_SEQ = (() => {
  const seqCols = [4, 3, 5, 2, 6, 1, 7, 0, 8];
  const pos: Record<string, number> = {};
  let n = 1;
  seqCols.forEach((c, i) => { (i % 2 === 0 ? [0, 1] : [1, 0]).forEach((r) => { pos[`${r}-${c}`] = n++; }); });
  const s: string[] = [];
  const X = (c: number) => 80 + c * 76, Y = (r: number) => (r ? 266 : 74);
  s.push(rect(40, 44, 688, 252, EDGE, BODY, 1), mono(40, 30, 'cylinder head, deck side up', MUTED, 'start', 8));
  s.push(arrow('M30 170 H10', MUTED, 1), mono(14, 190, 'front', MUTED, 'start', 7.5));
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    const cx = 112 + i * 112, cy = 170;
    s.push(circ(cx, cy, 46, EDGE, BG, 1), val(cx, cy - 52, `CYL ${i + 1}`, DIM, 'middle', 8));
    [[-18, -18, BLU.dk], [18, -18, BLU.dk], [-18, 18, RED.dk], [18, 18, RED.dk]].forEach(([dx, dy, c]) => s.push(circ(cx + +dx, cy + +dy, 12, c as string, BODY, 1)));
    s.push(circ(cx, cy, 5, EDGE, METAL, 1));
  });
  for (let c = 0; c < 9; c++) for (const r of [0, 1]) {
    const k = pos[`${r}-${c}`], hot = k <= 4;
    s.push(circ(X(c), Y(r), 13, hot ? AMB.base : INK2, BG, 1), circ(X(c), Y(r), 6, EDGE, METAL, 1), val(X(c), Y(r) + (r ? 26 : -18), String(k), hot ? AMB.lt : INK2, 'middle', 10));
  }
  s.push(arrow('M384 120 C330 100 300 110 270 120', AMB.base, 1), arrow('M384 220 C440 240 470 230 500 220', AMB.base, 1));
  s.push(notes(746, 60, 'Stages (example)', ['Clean, lube threads + washers', 'Snug all in order', 'Torque all in order', 'Angle all in order (e.g. 90°)', 'Never reuse TTY bolts'], 160));
  s.push(rect(746, 210, 160, 86, AMB.base, AMB.tint, 1), mono(756, 228, 'Use the maker\'s', AMB.lt, 'start', 8.5), mono(756, 242, 'sequence and values.', AMB.lt, 'start', 8.5), mono(756, 262, 'Pattern shown is a', MUTED, 'start', 8), mono(756, 274, 'centre-out example.', MUTED, 'start', 8));
  return sheet({ id: 'torque-sequence', code: 'ENG·05', w: 920, h: 330, title: 'Cylinder head bolt tightening sequence · 18 bolts, centre out', kind: 'Plan view · example' }, s.join(''),
    legend(0, 0, [[AMB.base, 'first four bolts', 'dot'], [BLU.dk, 'intake valves', 'dot'], [RED.dk, 'exhaust valves', 'dot'], [EDGE, 'injector bore', 'dot']], 18));
})();

// ---------- bore measurement ----------

export const BORE = sheet({ id: 'bore-measure', code: 'ENG·06', w: 920, h: 400, title: 'Measuring a cylinder liner · taper and out-of-round' }, (() => {
  const s: string[] = [];
  s.push(mono(30, 16, 'A · Liner in section', INK2));
  s.push(hatch('M80 40 H100 V340 H80 Z'), hatch('M260 40 H280 V340 H260 Z'), hatch('M60 40 H100 V56 H60 Z'), hatch('M260 40 H300 V56 H260 Z'));
  s.push(centre('M180 30 V350'));
  s.push(ln('M100 70 H260', HAIR, 1, { dash: '1 3' }), mono(108, 66, 'top ring reversal', DIM, 'start', 7.5));
  [[86, 'A', 'top · just below ridge'], [190, 'B', 'middle of ring travel'], [300, 'C', 'bottom · below ring travel']].forEach(([y, k, t]) => {
    s.push(ln(`M100 ${y} H260`, AMB.base, 1, { dash: '5 3' }), balloon(320, +y, k as string, AMB.lt), mono(336, +y + 3, t as string, INK2, 'start', 8.5));
  });
  // dial bore gauge
  s.push(ln('M220 150 V60', INK2, 2), gauge(220, 44, 16, 0.55, INK, ''), rect(120, 186, 120, 10, EDGE, METAL, 1), ln('M120 191 H101 M240 191 H259', INK2, 2), ln('M220 150 V186', INK2, 2));
  s.push(leader(140, 191, 30, 160, 'Dial bore gauge', MUTED, 'start', 'zero on a micrometer'));
  s.push(dim(100, 360, 260, 360, '130.000 mm nominal', BLU.lt));
  // top view
  s.push(mono(520, 16, 'B · Top view at each height', INK2));
  s.push(circ(640, 170, 120, EDGE, BODY, 1), circ(640, 170, 104, EDGE, BG, 1), centre('M500 170 H780 M640 30 V310'));
  s.push(arrow('M538 170 H742', GRN.base, 1.5), arrow('M742 170 H538', GRN.base, 1.5), mono(690, 162, 'X · thrust', GRN.lt, 'middle', 8.5), mono(690, 186, 'across crank', MUTED, 'middle', 7.5));
  s.push(arrow('M640 68 V272', BLU.base, 1.5), arrow('M640 272 V68', BLU.base, 1.5), mono(648, 96, 'Y · axial', BLU.lt, 'start', 8.5), mono(648, 108, 'along crank', MUTED, 'start', 7.5));
  // readings table
  const tx = 790, ty = 40;
  s.push(mono(tx, ty, 'Readings · mm', MUTED, 'start', 8), ln(`M${tx} ${ty + 5} h116`, HAIR, 1));
  s.push(val(tx + 40, ty + 20, 'X', GRN.lt, 'middle', 9), val(tx + 92, ty + 20, 'Y', BLU.lt, 'middle', 9));
  [['A', '130.062', '130.041'], ['B', '130.035', '130.028'], ['C', '130.012', '130.010']].forEach(([k, x, y], i) => {
    s.push(val(tx, ty + 38 + i * 16, k, AMB.lt, 'start', 9), val(tx + 18, ty + 38 + i * 16, x, INK2, 'start', 9), val(tx + 70, ty + 38 + i * 16, y, INK2, 'start', 9));
  });
  s.push(ln(`M${tx} ${ty + 90} h116`, HAIR, 1));
  s.push(mono(tx, ty + 108, 'taper  A−C (X)', MUTED, 'start', 8), val(tx + 116, ty + 108, '0.050', AMB.lt, 'end', 9));
  s.push(mono(tx, ty + 124, 'out-of-round A', MUTED, 'start', 8), val(tx + 116, ty + 124, '0.021', AMB.lt, 'end', 9));
  s.push(mono(tx, ty + 150, 'compare with', DIM, 'start', 7.5), mono(tx, ty + 161, 'the maker\'s limits', DIM, 'start', 7.5));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'gauge planes A B C', 'dash'], [GRN.base, 'thrust (X)'], [BLU.base, 'axial (Y)']], 18), 'Section + plan · example values');

// ---------- oil analysis ----------

export const OIL_ANALYSIS = sheet({ id: 'oil-analysis', code: 'ENG·07', w: 920, h: 350, title: 'Oil analysis · what each element points to', kind: 'Reference · example trend' }, (() => {
  const rows: [string, string, string, { base: string; lt: string; dk: string }, number[], string?][] = [
    ['Fe', 'Iron', 'Liners, gears, crank, cam, rocker parts', AMB, [18, 20, 22, 21, 38], 'rising'],
    ['Cr', 'Chromium', 'Piston rings', AMB, [2, 2, 3, 2, 3]],
    ['Al', 'Aluminium', 'Pistons, some bearings, turbo; with Si = dirt', AMB, [4, 5, 4, 6, 5]],
    ['Cu', 'Copper', 'Bushings, bearings, oil cooler core', AMB, [8, 9, 30, 12, 10], 'spike · recovered'],
    ['Pb', 'Lead', 'Bearing overlays', AMB, [3, 3, 4, 3, 4]],
    ['Si', 'Silicon', 'Dirt through the intake (or sealant)', RED, [6, 7, 6, 18, 24], 'rising'],
    ['Na · K', 'Sodium · potassium', 'Coolant additives: coolant in the oil', RED, [4, 5, 5, 4, 40], 'rising'],
    ['—', 'Fuel · soot · viscosity · TBN', 'Oil condition: dilution, combustion, oil life', BLU, [3, 3, 4, 3, 3]],
  ];
  const s: string[] = [];
  const hy = 14;
  s.push(mono(20, hy, 'Element', MUTED, 'start', 8), mono(110, hy, 'Name', MUTED, 'start', 8), mono(270, hy, 'Usual source in a diesel engine', MUTED, 'start', 8), mono(640, hy, 'ppm · last 5 samples', MUTED, 'start', 8), mono(900, hy, 'flag', MUTED, 'end', 8));
  s.push(ln('M20 20 H900', EDGE, 1));
  rows.forEach(([sym, name, src, c, tr, flag], i) => {
    const y = 44 + i * 36;
    s.push(rect(20, y - 16, 72, 24, c.dk, BG, 1), val(56, y, sym, c.lt, 'middle', 11));
    s.push(sans(110, y, name, INK, 'start', 11.5, 500), sans(270, y, src, INK2, 'start', 11));
    const mx = Math.max(...tr, 10);
    const pts = tr.map((v, j) => `${j ? 'L' : 'M'}${640 + j * 44} ${f1(y + 4 - (v / mx) * 22)}`).join(' ');
    s.push(ln(`M640 ${y + 4} H816`, HAIR, 1), ln(pts, c.base, 1.5), ...tr.map((v, j) => dot(640 + j * 44, y + 4 - (v / mx) * 22, 2, j === 4 ? c.base : MUTED)));
    s.push(val(900, y, (flag || 'steady').toUpperCase(), flag ? c.lt : DIM, 'end', 9));
    s.push(ln(`M20 ${y + 12} H900`, HAIR, 1));
  });
  s.push(mono(20, 340, 'Read the trend for the same unit and oil. A sudden rise matters more than one high number.', INK2, 'start', 8.5));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'wear metal', 'box'], [RED.base, 'contaminant', 'box'], [BLU.base, 'oil condition', 'box']], 18));

// ---------- cooling ----------

export const COOL = sheet({ id: 'cooling-flow', code: 'ENG·08', w: 920, h: 420, title: 'Cooling system · coolant flow on an EGR engine' }, [
  // radiator
  rect(20, 60, 70, 300, EDGE, BODY, 1), ...Array.from({ length: 36 }, (_, i) => ln(`M24 ${66 + i * 8} h62`, DIM, 0.6)),
  rect(14, 50, 82, 12, EDGE, METAL, 1), rect(14, 358, 82, 12, EDGE, METAL, 1),
  mono(55, 390, 'radiator', INK2, 'middle', 8.5), mono(55, 401, 'crossflow', MUTED, 'middle', 7.5),
  // fan
  rect(102, 150, 10, 120, EDGE, METAL, 1), shape('M112 210 L140 180 L146 186 L118 214 Z M112 210 L140 240 L146 234 L118 206 Z', BODY2, EDGE, 1), circ(124, 210, 10, AMB.base, BG, 1),
  mono(150, 276, 'fan + clutch', INK2, 'start', 8), mono(150, 287, 'ECM on/off', AMB.lt, 'start', 7.5),
  // water pump
  circ(250, 300, 28, EDGE, BODY, 1), ...[0, 1, 2, 3, 4, 5].map((i) => ln(`M250 300 l${f1(20 * Math.cos(rad(i * 60)))} ${f1(20 * Math.sin(rad(i * 60)))}`, INK2, 1.25)), circ(250, 300, 5, INK2, BG, 1),
  mono(250, 344, 'water pump', INK2, 'middle', 8), mono(250, 355, 'belt or gear', MUTED, 'middle', 7.5),
  pipe('M90 330 H180 V300 H222', BLU.base), chev(140, 330, 0, BLU.base), mono(140, 322, 'cool', BLU.lt, 'middle', 7.5),
  // oil cooler
  pipe('M278 300 H320', BLU.base), rect(320, 276, 80, 48, EDGE, BODY, 1), ...Array.from({ length: 4 }, (_, i) => ln(`M326 ${284 + i * 10} h68`, AMB.dk, 1)),
  mono(360, 340, 'oil cooler', INK2, 'middle', 8),
  // block jacket
  pipe('M400 300 H430 V240', BLU.base),
  rect(430, 150, 260, 100, EDGE, BODY, 1), mono(440, 166, 'block water jacket', MUTED, 'start', 8),
  ...[0, 1, 2, 3, 4, 5].map((i) => rect(448 + i * 40, 176, 28, 64, EDGE, BG, 1) + mono(462 + i * 40, 212, String(i + 1), DIM, 'middle', 8)),
  // head
  rect(430, 90, 260, 46, EDGE, BODY, 1), mono(440, 106, 'cylinder head', MUTED, 'start', 8), mono(440, 124, 'injector sleeves · valve bridges', DIM, 'start', 7.5),
  ...[0, 1, 2, 3, 4, 5].map((i) => arrow(`M${462 + i * 40} 150 V138`, AMB.base, 1)),
  // to thermostat housing
  pipe('M690 113 H740', RED.base), chev(716, 113, 0, RED.base), rect(740, 90, 70, 56, AMB.base, BODY, 1), mono(775, 104, 'thermostats', AMB.lt, 'middle', 7.5),
  ...[0, 1].map((i) => circ(760 + i * 30, 124, 9, AMB.base, AMB.tint, 1)), mono(775, 160, 'open 82–93 °C', AMB.lt, 'middle', 7.5),
  rect(708, 96, 14, 12, AMB.base, BG, 1), mono(715, 86, 'ECT', AMB.lt, 'middle', 7.5),
  // hot to radiator top
  pipe('M775 90 V30 H55 V50', RED.base), chev(400, 30, 180, RED.base), mono(400, 22, 'hot · thermostat open', RED.lt, 'middle', 7.5),
  // bypass
  pipe('M775 146 V190 H720 V380 H250 V328', AMB.base, 1.5, false, '5 3'), mono(560, 394, 'bypass: cold engine, back to pump inlet', AMB.lt, 'middle', 7.5),
  // EGR cooler branch
  rect(820, 190, 80, 54, EDGE, BODY, 1), ...Array.from({ length: 5 }, (_, i) => ln(`M826 ${198 + i * 9} h68`, VIO.dk, 1)), mono(860, 260, 'EGR cooler', INK2, 'middle', 8),
  pipe('M690 200 H704 V170 H860 V190', BLU.base, 1.25), pipe('M860 244 V280 H810 V146', RED.base, 1.25),
  // heater cores
  rect(520, 300, 90, 40, EDGE, BODY, 1), mono(565, 318, 'heater cores', INK2, 'middle', 8), mono(565, 330, 'cab · sleeper', MUTED, 'middle', 7.5),
  pipe('M640 136 V320 H610', RED.base, 1.25), pipe('M520 320 H500 V360 H260 V330', BLU.base, 1.25), rect(633, 230, 14, 14, AMB.base, BG, 1), mono(653, 241, 'shut-off', AMB.lt, 'start', 7.5),
  // surge tank
  rect(830, 30, 70, 44, EDGE, BODY, 1), rect(831, 52, 68, 21, 'none', BLU.tint, 0), ln('M831 52 h68', BLU.dk, 1, { dash: '3 2' }), mono(865, 44, 'surge tank', INK2, 'middle', 7.5),
  rect(856, 22, 18, 8, INK2, METAL, 1), mono(850, 18, 'cap 15–20 psi', MUTED, 'end', 7.5),
  pipe('M865 74 V84', DIM, 1), pipe('M840 74 V86 H830', DIM, 1, false, '2 2'), pipe('M900 52 H912 V398 H250 V330', BLU.dk, 1, false, '2 2'),
  mono(906, 380, 'fill / make-up', BLU.lt, 'end', 7.5),
].join(''),
  legend(0, 0, [[BLU.base, 'cool coolant'], [RED.base, 'hot coolant'], [AMB.base, 'bypass (cold)', 'dash'], [BLU.dk, 'de-aeration · fill', 'dash'], [AMB.base, 'valve / sensor', 'box']], 18),
);

// ---------- lubrication ----------

export const LUBE = sheet({ id: 'lube-flow', code: 'ENG·09', w: 920, h: 420, title: 'Pressure lubrication circuit · full-flow filtered' }, [
  // pan
  shape('M20 320 H300 V350 L270 392 H50 L20 350 Z', BODY, EDGE, 1), shape('M22 360 H298 L270 390 H50 Z', AMB.tint, 'none', 0), ln('M24 360 H296', AMB.dk, 1, { dash: '3 2' }),
  mono(160, 380, 'oil pan · sump', INK2, 'middle', 8), mono(290, 316, 'dipstick', DIM, 'end', 7.5), ln('M280 300 L270 370', DIM, 1.5),
  // pickup
  pipe('M80 384 V300', AMB.base, 2), rect(66, 380, 28, 8, EDGE, METAL, 1), mono(102, 390, 'pickup screen', MUTED, 'start', 7.5),
  // pump
  `<path d="${gear(80, 270, 14, 19, 10)}" fill="${BODY2}" stroke="${INK2}" stroke-width="1"/>`, `<path d="${gear(112, 270, 14, 19, 10, 0.3)}" fill="${BODY2}" stroke="${INK2}" stroke-width="1"/>`,
  rect(56, 244, 80, 52, EDGE, 'none', 1), mono(96, 236, 'gear pump', INK2, 'middle', 8),
  // relief valve
  pipe('M136 260 H170', AMB.base, 2), rect(150, 196, 30, 40, AMB.base, BODY, 1), spring(165, 200, 24, true, AMB.base, 3, 5), pipe('M165 236 V256', AMB.base, 1), pipe('M180 216 H200 V330', DIM, 1, false, '3 2'),
  mono(186, 192, 'relief', AMB.lt, 'start', 7.5), mono(186, 203, '≈ 100 psi', MUTED, 'start', 7.5),
  // cooler
  pipe('M170 260 H230 V180', AMB.base, 2), rect(208, 120, 60, 60, EDGE, BODY, 1), ...Array.from({ length: 5 }, (_, i) => ln(`M214 ${128 + i * 10} h48`, BLU.dk, 1)),
  mono(238, 112, 'oil cooler', INK2, 'middle', 8), rect(272, 150, 24, 14, AMB.base, BG, 1), mono(284, 176, 'bypass', AMB.lt, 'middle', 7.5),
  pipe('M230 180 V190 H284 V164', AMB.base, 1, false, '2 2'),
  // filters
  pipe('M238 120 V90 H320', AMB.base, 2), chev(290, 90, 0, AMB.base),
  ...[0, 1].map((i) => rect(320 + i * 54, 70, 44, 80, EDGE, BODY, 1) + Array.from({ length: 6 }, (_, j) => ln(`M${326 + i * 54} ${80 + j * 10} h32`, DIM, 0.75)).join('')),
  mono(370, 62, 'full-flow filters', INK2, 'middle', 8), rect(352, 156, 36, 14, AMB.base, BG, 1), mono(370, 184, 'bypass 15–25 psid', AMB.lt, 'middle', 7.5),
  pipe('M342 150 V163 H352', AMB.base, 1, false, '2 2'), pipe('M388 163 H418', AMB.base, 1, false, '2 2'),
  // gallery
  pipe('M418 110 H460', AMB.base, 2), rect(460, 96, 420, 26, AMB.base, AMB.tint, 1), mono(670, 113, 'main oil gallery', AMB.lt, 'middle', 9),
  rect(820, 70, 20, 14, AMB.base, BG, 1), mono(830, 62, 'EOP sensor', AMB.lt, 'middle', 7.5), pipe('M830 84 V96', AMB.base, 1),
  rect(880, 100, 26, 18, AMB.base, BG, 1), mono(893, 92, 'regulator', AMB.lt, 'middle', 7.5),
  // branches
  pipe('M500 96 V50 H540', AMB.base, 1.5), comp(540, 30, 104, 38, 'Turbo bearings', { spec: 'drain must be free' }),
  pipe('M700 96 V50 H660', AMB.base, 1.5), comp(660, 30, 120, 38, 'Rocker shaft', { spec: 'valve train' }),
  // mains and rods
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => pipe(`M${480 + i * 62} 122 V176`, AMB.base, 1.5) + rect(468 + i * 62, 176, 24, 14, EDGE, METAL, 1)),
  ln('M460 183 H880', INK2, 4), mono(670, 204, 'main bearings (7) → cross-drilled crank → rod bearings', MUTED, 'middle', 7.5),
  ...[0, 1, 2, 3, 4, 5].map((i) => circ(511 + i * 62, 183, 6, INK2, BODY2, 1)),
  // cam bearings
  pipe('M840 122 V140 H896 V250 H880', AMB.base, 1.25), ln('M460 250 H880', EDGE, 4), mono(670, 268, 'camshaft bearings · gear train', MUTED, 'middle', 7.5),
  // piston cooling jets
  pipe('M460 122 V136 H430 V300', AMB.base, 1.25), rect(420, 300, 20, 14, AMB.base, BG, 1), mono(430, 330, 'PCJ valve', AMB.lt, 'middle', 7.5),
  ...[0, 1, 2, 3, 4, 5].map((i) => ln(`M${490 + i * 62} 306 L${506 + i * 62} 290`, AMB.base, 1.5) + dot(490 + i * 62, 306, 2, AMB.base)),
  ln('M440 306 H860', AMB.base, 1.25), mono(670, 324, 'piston cooling jets (open ≈ 30 psi)', AMB.lt, 'middle', 7.5),
  // drains
  pipe('M670 340 V356 H300', DIM, 1, false, '3 2'), mono(560, 372, 'everything drains back to the pan', MUTED, 'middle', 7.5),
].join(''),
  legend(0, 0, [[AMB.base, 'pressurised oil'], [AMB.base, 'bypass path', 'dash'], [DIM, 'drain / return', 'dash'], [AMB.base, 'valve / sensor', 'box']], 18),
);

// ---------- aftertreatment ----------

export const AFTER = sheet({ id: 'aftertreatment', code: 'EMS·01', w: 920, h: 380, title: 'Exhaust aftertreatment · DOC, DPF, DEF dosing, SCR, ASC' }, (() => {
  const s: string[] = [];
  const y = 140, h = 90;
  s.push(pipe('M0 185 H40', RED.base, 3));
  // HC doser
  rect(40, 160, 46, 50, EDGE, BODY, 1); s.push(rect(40, 160, 46, 50, EDGE, BODY, 1), rect(54, 132, 18, 28, AMB.base, BG, 1), mono(63, 124, 'HC doser', AMB.lt, 'middle', 7.5), mono(63, 228, 'fuel for regen', MUTED, 'middle', 7.5));
  s.push(pipe('M86 185 H110', RED.base, 3));
  const can = (x: number, w: number, name: string, spec: string, inner: string) => rect(x, y, w, h, EDGE, BODY, 1) + inner + mono(x + w / 2, y + h + 16, name, INK2, 'middle', 9) + mono(x + w / 2, y + h + 28, spec, MUTED, 'middle', 7.5);
  const honey = (x: number, w: number, c: string) => Array.from({ length: Math.floor(w / 8) }, (_, i) => ln(`M${x + 6 + i * 8} ${y + 8} v${h - 16}`, c, 0.75)).join('');
  const wall = (x: number, w: number) => Array.from({ length: 9 }, (_, j) => Array.from({ length: Math.floor((w - 12) / 10) }, (_, i) => ((i + j) % 2 ? rect(x + 6 + i * 10, y + 6 + j * 9, 10, 9, HAIR, BODY2, 0.5) : '')).join('')).join('');
  s.push(can(110, 110, 'DOC', 'oxidises CO, HC, NO → NO₂', honey(110, 110, AMB.dk)));
  s.push(can(240, 160, 'DPF', 'wall-flow · traps soot + ash', wall(240, 160)));
  s.push(pipe('M220 185 H240', RED.base, 3), pipe('M400 185 H430', RED.base, 3));
  // mixer + doser
  s.push(rect(430, y + 10, 100, h - 20, EDGE, BODY, 1), ...[0, 1, 2, 3].map((i) => ln(`M${446 + i * 22} ${y + 16} l12 ${h - 32}`, DIM, 1)));
  s.push(mono(480, y + h + 16, 'DEF mixer', INK2, 'middle', 9), mono(480, y + h + 28, 'decomposition tube', MUTED, 'middle', 7.5));
  s.push(rect(440, y - 30, 22, 30, BLU.base, BG, 1), mono(451, y - 38, 'DEF doser', BLU.lt, 'middle', 7.5), ln(`M451 ${y} l-6 18 M451 ${y} l0 22 M451 ${y} l6 18`, BLU.base, 1));
  s.push(pipe('M530 185 H560', RED.base, 3));
  s.push(can(560, 160, 'SCR', 'NOx + NH₃ → N₂ + H₂O', honey(560, 160, BLU.dk)));
  s.push(pipe('M720 185 H740', RED.base, 3));
  s.push(can(740, 80, 'ASC', 'ammonia slip cat.', honey(740, 80, DIM)));
  s.push(pipe('M820 185 H910', RED.base, 3, true), mono(906, 176, 'tailpipe', MUTED, 'end', 7.5));
  // sensors
  const sens = (x: number, t: string, sub: string, up = true) => {
    const yy = up ? y - 4 : y + h + 4;
    return rect(x - 7, up ? yy - 14 : yy, 14, 14, AMB.base, BG, 1) + mono(x, up ? yy - 20 : yy + 50, t, AMB.lt, 'middle', 7.5) + mono(x, up ? yy - 30 : yy + 60, sub, MUTED, 'middle', 7);
  };
  s.push(sens(98, 'NOx in', 'engine out', false));
  s.push(sens(104, 'EGT 1', '', true), sens(230, 'EGT 2', 'DOC out', true), sens(410, 'EGT 3', 'DPF out', true), sens(735, 'EGT 4', 'SCR out', true));
  s.push(sens(835, 'NOx out', 'tailpipe', true), sens(865, 'PM', 'sensor', false));
  // dP across DPF
  s.push(ln(`M250 ${y + h + 40} V${y + h + 52} H390 V${y + h + 40}`, AMB.base, 1, { dash: '2 2' }), rect(306, y + h + 46, 28, 14, AMB.base, BG, 1), mono(320, y + h + 74, 'ΔP soot load', AMB.lt, 'middle', 7.5));
  // DEF tank
  s.push(rect(530, 30, 120, 54, EDGE, BODY, 1), rect(531, 50, 118, 33, 'none', BLU.tint, 0), mono(590, 44, 'DEF tank · heated', INK2, 'middle', 8));
  s.push(rect(600, 60, 40, 16, BLU.base, BG, 1), mono(620, 71, 'pump', BLU.lt, 'middle', 7));
  s.push(rect(540, 58, 50, 18, AMB.base, BG, 1), mono(565, 70, 'lvl·T·Q', AMB.lt, 'middle', 7));
  s.push(pipe(`M600 68 H580 V20 H451 V${y - 30}`, BLU.base, 1.5), mono(500, 14, 'ISO 22241 DEF · 32.5 % urea', BLU.lt, 'middle', 7.5));
  // notes
  s.push(notes(20, 40, 'Regeneration', ['Passive: NO₂ burns soot at 250–450 °C', 'Active: HC doser lifts DOC out to ≈ 600 °C', 'Ash is not burned; clean or replace DPF'], 260));
  return s.join('');
})(), legend(0, 0, [[RED.base, 'exhaust gas'], [BLU.base, 'DEF'], [AMB.base, 'sensor / doser', 'box']], 18));

void [GRN, WHITE, balloon, para, port, val, sans, gear];
