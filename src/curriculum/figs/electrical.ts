// Electrical figures, drawn as wiring schematics: circuit faults, J1939 backbone, meter hook-ups, starting circuit,
// relay, parasitic draw, seven-way trailer connector.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED, VIO,
  arrow, circ, coil, dot, ground, leader, legend, ln, mono, notes, pipe, rect, sans, shape, sheet, spring, val,
} from '../fig-kit';

const PWR = RED.base, GND = INK2, SIG = AMB.base, METER = BLU.base;

/** Battery symbol (long/short plates). */
function battery(x: number, y: number, label = '12 V'): string {
  return ln(`M${x - 14} ${y} h28 M${x - 8} ${y + 7} h16 M${x - 14} ${y + 14} h28 M${x - 8} ${y + 21} h16`, INK2, 1.5)
    + val(x + 20, y + 4, '+', PWR, 'start', 11) + val(x + 20, y + 24, '−', MUTED, 'start', 11) + mono(x - 20, y + 14, label, MUTED, 'end', 8);
}
/** Fuse symbol on a horizontal wire. */
function fuse(x: number, y: number, amps: string): string {
  return rect(x - 14, y - 6, 28, 12, EDGE, BG, 1) + ln(`M${x - 14} ${y} h28`, INK2, 1) + mono(x, y - 10, amps, MUTED, 'middle', 7.5);
}
/** Connector: two halves with cavities. */
function conn(x: number, y: number, name: string, pin: string): string {
  return rect(x - 8, y - 9, 8, 18, EDGE, BODY2, 1) + rect(x, y - 9, 8, 18, EDGE, BODY2, 1) + ln(`M${x - 4} ${y} h8`, INK2, 1)
    + mono(x, y - 14, name, MUTED, 'middle', 7.5) + val(x, y + 22, pin, DIM, 'middle', 7.5);
}
/** Lamp symbol (circle with cross). */
function lamp(x: number, y: number, r = 12, c = INK2): string {
  return circ(x, y, r, c, BG, 1.25) + ln(`M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7} M${x + r * 0.7} ${y - r * 0.7} L${x - r * 0.7} ${y + r * 0.7}`, c, 1);
}
/** Open switch on a horizontal wire. */
function sw(x: number, y: number, closed = false): string {
  return dot(x, y, 2.5, INK2) + dot(x + 28, y, 2.5, INK2) + ln(closed ? `M${x} ${y} L${x + 28} ${y}` : `M${x} ${y} L${x + 24} ${y - 12}`, INK2, 1.5);
}
/** Meter symbol. */
function meter(x: number, y: number, t: string, c = METER): string {
  return circ(x, y, 14, c, BG, 1.5) + val(x, y + 4, t, c, 'middle', 12);
}
/** Wire label: circuit number and colour code. */
function wl(x: number, y: number, t: string, c = MUTED): string {
  return val(x, y, t, c, 'middle', 8);
}

// ---------- circuit faults ----------

export const CIRC = sheet({ id: 'circuit-faults', code: 'ELE·01', w: 920, h: 360, title: 'A simple circuit and its three faults · open, short to ground, high resistance' }, [
  battery(70, 130), ln('M70 130 V60 H150', PWR, 2), fuse(170, 60, '10 A'), ln('M184 60 H250', PWR, 2), sw(250, 60, true), ln('M278 60 H380', PWR, 2),
  conn(390, 60, 'C214', 'pin 3'), ln('M398 60 H580 M604 60 H600', PWR, 2), wl(480, 52, '18 GA · RD/WH · ckt 112'),
  ln('M604 60 H700 V110', PWR, 2), lamp(700, 128, 16), ln('M700 144 V220', GND, 2), ground(700, 220), mono(714, 226, 'G104 · frame', MUTED, 'start', 7.5),
  ln('M70 151 V220', GND, 2), ground(70, 220), mono(84, 226, 'battery neg. · engine block', MUTED, 'start', 7.5),
  mono(712, 126, 'load', INK2, 'start', 8),
  // fault 1: open
  rect(580, 50, 24, 20, RED.base, BG, 1.25), ln('M584 60 l6 0 M598 60 l6 0', RED.base, 2), mono(592, 92, '1 · open', RED.lt, 'middle', 8.5),
  // fault 2: short to ground
  ln('M330 60 V150', RED.base, 1.5, { dash: '4 3' }), ground(330, 150, RED.base), mono(344, 140, '2 · short to ground', RED.lt, 'start', 8.5),
  // fault 3: high resistance at ground
  shape('M620 220 h6 l4 -6 l6 12 l6 -12 l6 12 l6 -12 l4 6 h6', 'none', AMB.base, 1.5), ln('M600 220 H620 M664 220 H700', GND, 2), ln('M120 220 H600', GND, 2, { dash: '0' }),
  mono(642, 244, '3 · high resistance', AMB.lt, 'middle', 8.5),
  // result table
  ...[['Fault', 'What you see', 'What the meter shows'], ['1 · Open', 'Load dead, fuse OK', '12 V up to the break, 0 V after it'], ['2 · Short to ground', 'Fuse blows at once', 'Low Ω from the wire to ground (fuse out)'], ['3 · High resistance', 'Load dim or slow', 'Voltage drop across the bad joint under load']].map((r, i) => {
    const y = 280 + i * 17;
    return r.map((c, j) => (i ? sans(40 + [0, 180, 380][j], y, c, j ? INK2 : INK, 'start', 10.5) : mono(40 + [0, 180, 380][j], y, c, MUTED, 'start', 8))).join('') + ln(`M40 ${y + 5} H860`, HAIR, 1);
  }),
].join(''),
  legend(0, 0, [[PWR, 'B+ feed'], [GND, 'ground return'], [RED.base, 'fault', 'dash'], [AMB.base, 'resistance']], 18), 'Wiring schematic');

// ---------- CAN backbone ----------

export const CAN = sheet({ id: 'can-backbone', code: 'NET·01', w: 920, h: 310, title: 'SAE J1939 backbone · twisted pair, terminators, stubs, diagnostic connector', kind: 'Network schematic' }, (() => {
  const s: string[] = [];
  const yH = 140, yL = 156;
  // twisted pair drawn as two lines with crossings
  const dh = `M60 ${yH} H860`, dl = `M60 ${yL} H860`;
  s.push(ln(dh, AMB.base, 2), ln(dl, GRN.base, 2));
  for (let x = 70; x < 860; x += 24) s.push(ln(`M${x} ${yH + 2} L${x + 8} ${yL - 2}`, DIM, 0.75));
  s.push(mono(64, yH - 8, 'CAN-H · yellow', AMB.lt, 'start', 8), mono(64, yL + 16, 'CAN-L · green', GRN.lt, 'start', 8));
  s.push(mono(460, yL + 30, 'backbone ≤ 40 m · 250 or 500 kbit/s · shield or unshielded twisted pair', MUTED, 'middle', 7.5));
  // terminators
  const term = (x: number) => rect(x - 14, yH - 8, 28, yL - yH + 16, EDGE, BODY, 1) + shape(`M${x} ${yH + 2} l-4 2 l8 3 l-8 3 l4 2`, 'none', INK2, 1) + mono(x, yH - 14, '120 Ω', INK2, 'middle', 8);
  s.push(term(46), term(874));
  s.push(mono(46, yL + 46, 'terminator', MUTED, 'middle', 7.5), mono(874, yL + 46, 'terminator', MUTED, 'middle', 7.5));
  // modules on stubs
  const mods: [string, string, number, 'up' | 'down'][] = [['Engine ECM', 'SA 0', 150, 'down'], ['Trans TCM', 'SA 3', 290, 'down'], ['ABS', 'SA 11', 430, 'down'], ['Cluster', 'SA 23', 570, 'down'], ['Aftertreatment', 'SA 61', 710, 'down'], ['Body controller', 'SA 33', 360, 'up']];
  for (const [n, sa, x, dir] of mods) {
    const y0 = dir === 'down' ? 230 : 40;
    s.push(rect(x - 54, y0, 108, 48, EDGE, BODY, 1), sans(x, y0 + 21, n, INK, 'middle', 11, 500), val(x, y0 + 36, sa, MUTED, 'middle', 8.5));
    if (dir === 'down') s.push(ln(`M${x - 4} ${yH} V${y0}`, AMB.base, 1.25), ln(`M${x + 4} ${yL} V${y0}`, GRN.base, 1.25), dot(x - 4, yH, 2.5, AMB.base), dot(x + 4, yL, 2.5, GRN.base));
    else s.push(ln(`M${x - 4} ${y0 + 48} V${yH}`, AMB.base, 1.25), ln(`M${x + 4} ${y0 + 48} V${yL}`, GRN.base, 1.25), dot(x - 4, yH, 2.5, AMB.base), dot(x + 4, yL, 2.5, GRN.base));
  }
  s.push(mono(160, 300, 'stub ≤ 1 m each', MUTED, 'middle', 7.5));
  // diagnostic connector
  const dx = 600, dy = 60;
  s.push(ln(`M${dx - 4} ${dy + 40} V${yH}`, AMB.base, 1.25), ln(`M${dx + 4} ${dy + 40} V${yL}`, GRN.base, 1.25));
  s.push(circ(dx, dy + 14, 26, BLU.base, BG, 1.25), ...[[-12, -8, 'C'], [12, -8, 'D'], [-12, 10, 'A'], [12, 10, 'B'], [0, 1, 'E']].map(([ox, oy, t]) => circ(dx + +ox, dy + 14 + +oy, 4, EDGE, BODY2, 1) + val(dx + +ox, dy + 14 + +oy + 14, String(t), DIM, 'middle', 6.5)));
  s.push(mono(dx + 34, dy + 6, '9-pin Deutsch diagnostic', BLU.lt, 'start', 8), mono(dx + 34, dy + 18, 'C = CAN-H · D = CAN-L', MUTED, 'start', 7.5), mono(dx + 34, dy + 30, 'A = ground · B = battery +', MUTED, 'start', 7.5));
  // measurement
  s.push(rect(40, 40, 230, 66, BLU.dk, BG, 1), mono(52, 58, 'Key off, across C–D', BLU.lt, 'start', 8));
  s.push(val(52, 76, '60 Ω   good (two 120 Ω)', GRN.lt, 'start', 9), val(52, 90, '120 Ω  one terminator open', AMB.lt, 'start', 9), val(52, 104 - 0, '≈ 0 Ω  H shorted to L', RED.lt, 'start', 9));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'CAN-H'], [GRN.base, 'CAN-L'], [BLU.base, 'diagnostic connector', 'box']], 18), 'Network schematic');

// ---------- meter hook-up ----------

function meterPanel(x0: number, kind: 'V' | 'A' | 'drop', ttl: string, sub: string, read: string): string {
  const p: string[] = [];
  p.push(ln(`M${x0} 22 h260`, HAIR, 1), mono(x0, 16, ttl, INK2, 'start', 9.5, 500));
  const bx = x0 + 30, ly = x0 + 210;
  p.push(battery(bx, 120));
  if (kind === 'A') p.push(ln(`M${bx} 120 V70 H${x0 + 100}`, PWR, 2), meter(x0 + 120, 70, 'A'), ln(`M${x0 + 134} 70 H${ly} V110`, PWR, 2), mono(x0 + 120, 100, 'in series', METER, 'middle', 7.5));
  else p.push(ln(`M${bx} 120 V70 H${ly} V110`, PWR, 2));
  p.push(lamp(ly, 126, 14), ln(`M${ly} 140 V200 H${bx} V141`, GND, 2));
  if (kind === 'drop') p.push(rect(x0 + 110, 194, 30, 12, AMB.base, BG, 1), mono(x0 + 125, 222, 'ground path', AMB.lt, 'middle', 7.5));
  if (kind === 'V') p.push(ln(`M${ly} 104 H${ly + 30} V112`, METER, 1.25, { dash: '3 2' }), meter(ly + 30, 126, 'V'), ln(`M${ly + 30} 140 V148 H${ly}`, METER, 1.25, { dash: '3 2' }), mono(ly + 30, 166, 'parallel', METER, 'middle', 7.5));
  if (kind === 'drop') p.push(ln(`M${x0 + 100} 200 V240 H${x0 + 111}`, METER, 1.25, { dash: '3 2' }), meter(x0 + 125, 248, 'V'), ln(`M${x0 + 139} 240 H${x0 + 150} V200`, METER, 1.25, { dash: '3 2' }));
  p.push(sans(x0, 284, sub, INK2, 'start', 10.5), val(x0, 300, read, METER, 'start', 9));
  return p.join('');
}

export const METER_FIG = sheet({ id: 'meter-hookup', code: 'ELE·02', w: 920, h: 320, title: 'Connecting a multimeter · voltage, current, voltage drop' }, [
  meterPanel(30, 'V', 'A · Voltage, in parallel', 'Across the part, circuit on.', 'reads 12.4 V across the lamp'),
  meterPanel(330, 'A', 'B · Current, in series', 'Open the circuit, put the meter in it.', 'reads 2.1 A · 10 A jack'),
  meterPanel(630, 'drop', 'C · Voltage drop, under load', 'Across a wire or ground, current flowing.', 'good < 0.2 V per connection'),
].join(''),
  legend(0, 0, [[PWR, 'B+'], [GND, 'ground'], [METER, 'meter leads', 'dash']], 18), 'Wiring schematic');

// ---------- starting circuit ----------

export const STARTING = sheet({ id: 'starting-circuit', code: 'ELE·03', w: 920, h: 380, title: 'Starting circuit · control side and high-current side' }, [
  // batteries in parallel
  ...[0, 1, 2].map((i) => rect(30 + i * 60, 160, 50, 70, EDGE, BODY, 1) + val(42 + i * 60, 176, '+', PWR, 'middle', 11) + val(68 + i * 60, 176, '−', MUTED, 'middle', 11) + mono(55 + i * 60, 210, '12 V', MUTED, 'middle', 8)),
  ln('M42 160 V146 H162 V160', PWR, 3), ln('M68 230 V246 H188 V230', GND, 3), mono(110, 268, 'batteries in parallel · 12 V', INK2, 'middle', 8),
  // positive cable
  ln('M162 146 H600 V170', PWR, 5), mono(380, 138, 'positive cable · 2/0–4/0 AWG', RED.lt, 'middle', 8),
  // ground cable
  ln('M188 246 H700 V230', GND, 5), mono(440, 262, 'ground cable + engine strap', MUTED, 'middle', 8),
  // starter solenoid and motor
  rect(560, 170, 110, 60, EDGE, BODY, 1), mono(615, 186, 'solenoid', INK2, 'middle', 8), val(600, 168, 'B', PWR, 'middle', 9), val(640, 168, 'M', INK2, 'middle', 9), val(576, 222, 'S', AMB.lt, 'middle', 9),
  coil(615, 194, 222, 14, 4, AMB.base),
  circ(730, 200, 34, EDGE, BODY, 1), circ(730, 200, 12, INK2, BODY2, 1), mono(730, 250, 'starter motor', INK2, 'middle', 8), mono(730, 261, '400–800 A cranking', MUTED, 'middle', 7.5),
  ln('M640 172 V158 H730 V166', PWR, 3), `<path d="M764 200 h40" stroke="${INK2}" stroke-width="5"/>`, mono(810, 196, 'pinion to', MUTED, 'start', 7.5), mono(810, 207, 'ring gear', MUTED, 'start', 7.5),
  // control side
  rect(220, 40, 90, 40, EDGE, BODY, 1), mono(265, 58, 'key switch', INK2, 'middle', 8), mono(265, 70, 'START', AMB.lt, 'middle', 7.5),
  ln('M200 146 V60 H220', PWR, 1.25), fuse(200, 110, '15 A'),
  ln('M310 60 H360', SIG, 1.5), rect(360, 40, 90, 40, EDGE, BODY, 1), mono(405, 58, 'neutral switch', INK2, 'middle', 8), mono(405, 70, 'or clutch switch', MUTED, 'middle', 7.5),
  ln('M450 60 H490', SIG, 1.5), rect(490, 30, 110, 60, EDGE, BODY, 1), mono(545, 48, 'start relay', INK2, 'middle', 8), coil(520, 56, 82, 8, 3, SIG), sw(546, 70, false),
  ln('M600 60 H620 V100 H576 V220', SIG, 1.5), mono(626, 96, 'S terminal feed', AMB.lt, 'start', 7.5),
  // meter checks
  ln('M162 150 V300 H260', METER, 1.25, { dash: '3 2' }), meter(274, 300, 'V1'), ln('M288 300 H600 V174', METER, 1.25, { dash: '3 2' }),
  ln('M188 250 V340 H420', METER, 1.25, { dash: '3 2' }), meter(434, 340, 'V2'), ln('M448 340 H700 V234', METER, 1.25, { dash: '3 2' }),
  mono(320, 296, 'V1 · positive side drop', BLU.lt, 'start', 8), mono(480, 336, 'V2 · ground side drop', BLU.lt, 'start', 8),
  notes(740, 290, 'While cranking (typ.)', ['Each side ≤ 0.5 V', 'Battery ≥ 9.6 V', 'Use the maker\'s limits'], 180),
].join(''),
  legend(0, 0, [[PWR, 'high-current B+'], [GND, 'ground'], [SIG, 'control circuit'], [METER, 'meter checks', 'dash']], 18), 'Wiring schematic');

// ---------- relay ----------

export const RELAY = sheet({ id: 'relay', code: 'ELE·04', w: 920, h: 340, title: 'ISO mini relay · terminals 85, 86, 30, 87, 87a' }, [
  mono(30, 16, 'A · Wiring', INK2, 'start', 9.5, 500), ln('M30 22 h560', HAIR, 1),
  rect(250, 60, 140, 160, EDGE, BODY, 1), mono(320, 54, 'relay', MUTED, 'middle', 8),
  coil(280, 90, 190, 10, 6, SIG), ln('M280 80 V90 M280 190 V200', SIG, 1.5),
  ln('M296 140 H336', DIM, 1, { dash: '2 2' }),
  dot(350, 186, 3, INK2), ln('M350 186 L368 104', INK2, 2), dot(372, 96, 3, INK2), dot(372, 160, 3, INK2),
  val(240, 84, '86', SIG, 'end', 11), val(240, 206, '85', SIG, 'end', 11), val(400, 100, '87', PWR, 'start', 11), val(400, 164, '87a', MUTED, 'start', 11), val(360, 206, '30', PWR, 'start', 11),
  // control
  ln('M280 80 H180', SIG, 1.5), rect(100, 60, 80, 40, EDGE, BODY, 1), mono(140, 78, 'switch or', INK2, 'middle', 8), mono(140, 90, 'ECM output', INK2, 'middle', 8),
  ln('M100 80 H60 V60', PWR, 1.25), mono(60, 52, 'B+', RED.lt, 'middle', 8),
  ln('M280 200 V250', GND, 1.5), ground(280, 250),
  mono(140, 130, 'control side', AMB.lt, 'middle', 8), mono(140, 142, '≈ 0.1–0.2 A', MUTED, 'middle', 7.5),
  // load side
  ln('M350 186 V260 H470', PWR, 2.5), fuse(490, 260, '30 A'), ln('M504 260 H560 V280', PWR, 2.5), mono(560, 294, 'B+', RED.lt, 'middle', 8),
  ln('M372 96 H520', PWR, 2.5), lamp(540, 96, 16, GRN.base), ln('M556 96 H580 V140', GND, 2.5), ground(580, 140),
  mono(540, 70, 'load · fan, lamps, motor', GRN.lt, 'middle', 8), mono(480, 230, 'load side · 10–30 A', RED.lt, 'middle', 8),
  // pin view
  mono(640, 16, 'B · Socket, pin view', INK2, 'start', 9.5, 500), ln('M640 22 h250', HAIR, 1),
  rect(680, 60, 170, 170, EDGE, BODY, 1),
  ...[[715, 100, '30', PWR], [815, 100, '87', PWR], [765, 145, '87a', MUTED], [715, 190, '85', SIG], [815, 190, '86', SIG]].map(([x, y, t, c]) => (t === '30' || t === '87' || t === '87a' ? rect(+x - 4, +y - 12, 8, 24, String(c), BODY2, 1) : rect(+x - 12, +y - 4, 24, 8, String(c), BODY2, 1)) + val(+x, +y + 26, String(t), String(c), 'middle', 9)),
  notes(640, 260, 'Bench test', ['85–86 coil ≈ 50–120 Ω', '12 V on the coil: 30–87 < 0.2 Ω'], 250),
].join(''),
  legend(0, 0, [[SIG, 'coil / control'], [PWR, 'switched load current'], [GND, 'ground'], [GRN.base, 'load', 'box']], 18), 'Wiring schematic');

// ---------- parasitic draw ----------

export const PARASITIC = sheet({ id: 'parasitic-draw', code: 'ELE·05', w: 920, h: 340, title: 'Measuring parasitic draw · ammeter in series at the negative post' }, [
  rect(40, 110, 180, 110, EDGE, BODY, 1), rect(64, 98, 26, 12, PWR, BODY2, 1), rect(170, 98, 26, 12, EDGE, BODY2, 1),
  val(77, 94, '+', PWR, 'middle', 12), val(183, 94, '−', MUTED, 'middle', 12), mono(130, 172, 'battery pack', INK2, 'middle', 8.5),
  ln('M77 98 V50 H460', PWR, 3), mono(270, 42, 'positive cable to the truck (all loads)', RED.lt, 'middle', 8),
  // loads cluster
  rect(460, 30, 150, 160, EDGE, BODY, 1), mono(535, 24, 'truck loads', MUTED, 'middle', 7.5),
  ...[['ECM · keep-alive', 60], ['Cluster · clock', 88], ['Telematics', 116], ['Radio memory', 144], ['? fault', 172]].map(([t, y]) => rect(472, +y - 12, 10, 10, t === '? fault' ? RED.base : EDGE, BG, 1) + mono(490, +y - 3, String(t), t === '? fault' ? RED.lt : INK2, 'start', 7.5)),
  ln('M535 190 V250 H300', GND, 3), mono(420, 266, 'frame ground return', MUTED, 'middle', 7.5),
  // negative cable lifted
  rect(260, 240, 40, 20, EDGE, BODY2, 1), mono(280, 280, 'negative cable', INK2, 'middle', 8), mono(280, 291, 'lifted off the post', MUTED, 'middle', 7.5),
  ln('M183 98 V80 H220', METER, 2, { dash: '4 2' }), meter(240, 80, 'A'), ln('M254 80 H330 V240 H300', METER, 2, { dash: '4 2' }),
  mono(240, 112, 'meter in series', BLU.lt, 'middle', 8), val(240, 124, '10 A range first', MUTED, 'middle', 8),
  notes(640, 40, 'Procedure', ['Key off, doors shut, hood switch closed', 'Wait for modules to sleep (10–60 min)', 'Read: typically < 50 mA total', 'Pull fuses one at a time', 'Draw drops: that circuit is the drain'], 250),
  rect(640, 200, 250, 56, AMB.base, AMB.tint, 1), mono(652, 218, 'Never crank or switch on loads', AMB.lt, 'start', 8), mono(652, 232, 'with the meter in the circuit.', AMB.lt, 'start', 8), mono(652, 246, 'Use a jumper to keep modules awake.', MUTED, 'start', 7.5),
].join(''),
  legend(0, 0, [[PWR, 'B+'], [GND, 'ground'], [METER, 'meter in series', 'dash'], [RED.base, 'faulty load', 'box']], 18), 'Wiring schematic');

// ---------- seven-way ----------

export const SEVEN_WAY = sheet({ id: 'seven-way', code: 'ELE·06', w: 920, h: 340, title: 'SAE J560 seven-way trailer connector · pins and wire colours' }, (() => {
  const s: string[] = [];
  const cx = 170, cy = 160;
  const pins: [number, string, string, string, number][] = [
    [1, 'White', 'Ground return', INK2, 8], [2, 'Black', 'Clearance, side marker, ID lamps', INK2, 10], [3, 'Yellow', 'Left turn, hazard', AMB.base, 12],
    [4, 'Red', 'Stop lamps', RED.base, 12], [5, 'Green', 'Right turn, hazard', GRN.base, 12], [6, 'Brown', 'Tail, licence lamps', INK2, 10],
    [7, 'Blue', 'Auxiliary · constant power, trailer ABS', BLU.base, 10],
  ];
  s.push(mono(30, 16, 'A · Socket face (truck side)', INK2, 'start', 9.5, 500), ln('M30 22 h280', HAIR, 1));
  s.push(circ(cx, cy, 110, EDGE, BODY, 1), circ(cx, cy, 98, EDGE, BG, 1), rect(cx - 10, cy - 116, 20, 12, EDGE, BODY2, 1), mono(cx, cy - 124, 'key', DIM, 'middle', 7.5));
  pins.forEach(([n, , , c], i) => {
    const a = i < 6 ? ((-120 + i * 60) * Math.PI) / 180 : 0;
    const x = i < 6 ? cx + 64 * Math.cos(a) : cx, y = i < 6 ? cy + 64 * Math.sin(a) : cy;
    s.push(circ(x, y, 17, c, BODY2, 1.25), val(x, y + 4, String(n), INK, 'middle', 12));
  });
  s.push(mono(cx, cy + 132, 'pin 1 (ground) is the larger pin', MUTED, 'middle', 7.5));
  // table
  const tx = 360;
  s.push(mono(tx, 16, 'B · Circuits', INK2, 'start', 9.5, 500), ln(`M${tx} 22 h530`, HAIR, 1));
  s.push(mono(tx, 44, 'Pin', MUTED, 'start', 8), mono(tx + 40, 44, 'Colour', MUTED, 'start', 8), mono(tx + 130, 44, 'Circuit', MUTED, 'start', 8), mono(tx + 470, 44, 'Gauge', MUTED, 'start', 8));
  pins.forEach(([n, col, fn, c, ga], i) => {
    const y = 70 + i * 30;
    s.push(val(tx + 6, y, String(n), INK, 'start', 11), rect(tx + 40, y - 9, 10, 10, col === 'Black' ? EDGE : c, col === 'White' ? INK : col === 'Black' ? BG : col === 'Brown' ? AMB.dk : c, 1));
    s.push(sans(tx + 58, y, col, INK2, 'start', 11), sans(tx + 130, y, fn, INK, 'start', 11), val(tx + 470, y, `${ga} AWG`, MUTED, 'start', 9));
    s.push(ln(`M${tx} ${y + 10} h530`, HAIR, 1));
  });
  s.push(mono(tx, 300, 'Check: 12.6 V on each circuit with it switched on · ground drop < 0.3 V', MUTED, 'start', 7.5));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'left turn', 'dot'], [RED.base, 'stop', 'dot'], [GRN.base, 'right turn', 'dot'], [BLU.base, 'auxiliary', 'dot'], [INK2, 'lighting · ground', 'dot']], 18), 'Connector · face view');

void [VIO, arrow, leader, pipe, spring, METAL];
