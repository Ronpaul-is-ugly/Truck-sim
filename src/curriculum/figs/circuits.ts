// Circuits module figures: Ohm's and Watt's law, series/parallel/series-parallel worked examples, a voltage drop
// map, wire size and circuit protection, relay/solenoid/motor behaviour, and sensor circuits. Numbers on the
// drawings come from the same solver the Circuits page uses (src/engine/circuits), so the figures and the bench agree.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, MUTED, RED,
  arrow, circ, dot, ground, ln, mono, notes, para, rect, sans, sheet, val, legend,
} from '../fig-kit';
import { ctsOhms, CTS } from '../../engine/circuits/bench';

const PWR = RED.base, GND = INK2, SIG = AMB.base, METER = BLU.base;

function battery(x: number, y: number, label = '12 V'): string {
  return ln(`M${x - 14} ${y} h28 M${x - 8} ${y + 7} h16 M${x - 14} ${y + 14} h28 M${x - 8} ${y + 21} h16`, INK2, 1.5)
    + val(x + 18, y + 4, '+', PWR, 'start', 11) + val(x + 18, y + 24, '−', MUTED, 'start', 11) + mono(x - 18, y + 14, label, MUTED, 'end', 8);
}
/** Zig-zag resistor centred at (x,y), horizontal or vertical, 36 long. */
function res(x: number, y: number, vertical = false, c = INK): string {
  const pts = [-18, -15, -9, -3, 3, 9, 15, 18].map((d, i) => (i === 0 || i === 7 ? [d, 0] : [d, i % 2 ? -6 : 6]));
  return ln('M' + pts.map(([a, b]) => (vertical ? `${x + b} ${y + a}` : `${x + a} ${y + b}`)).join(' L'), c, 1.6);
}
function lamp(x: number, y: number, r = 11, c = INK2): string {
  return circ(x, y, r, c, BG, 1.25) + ln(`M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7} M${x + r * 0.7} ${y - r * 0.7} L${x - r * 0.7} ${y + r * 0.7}`, c, 1);
}
function meter(x: number, y: number, t: string, c = METER): string {
  return circ(x, y, 14, c, BG, 1.5) + val(x, y + 4, t, c, 'middle', 11);
}
function diode(x: number, y: number, vertical = false, c = INK): string {
  return vertical
    ? `<path d="M${x - 8} ${y - 7} L${x + 8} ${y - 7} L${x} ${y + 7} Z" fill="${BODY2}" stroke="${c}" stroke-width="1.4"/>` + ln(`M${x - 8} ${y + 7} h16`, c, 1.6)
    : `<path d="M${x - 7} ${y - 8} L${x + 7} ${y} L${x - 7} ${y + 8} Z" fill="${BODY2}" stroke="${c}" stroke-width="1.4"/>` + ln(`M${x + 7} ${y - 8} v16`, c, 1.6);
}
function panelHead(x: number, t: string, w = 280): string {
  return mono(x, 16, t, INK2, 'start', 9.5, 500) + ln(`M${x} 22 h${w}`, HAIR, 1);
}

// ---------- ELE·10 Ohm's law and Watt's law ----------

export const OHM = sheet({ id: 'ohm-law', code: 'ELE·10', w: 920, h: 330, title: "Ohm's law and Watt's law · the twelve forms and a worked 12 V / 24 V example", kind: 'Reference' }, (() => {
  const s: string[] = [];
  s.push(panelHead(30, 'A · Ohm\'s law triangle', 230));
  // triangle
  s.push(ln('M145 50 L245 220 L45 220 Z', INK2, 1.5), ln('M80 160 H210 M145 160 V220', DIM, 1));
  s.push(val(145, 130, 'E', AMB.base, 'middle', 34), val(95, 206, 'I', BLU.lt, 'middle', 28), val(195, 206, 'R', GRN.lt, 'middle', 28));
  s.push(sans(30, 250, 'Cover the one you want:', INK2, 'start', 11), val(30, 268, 'E = I × R', AMB.lt, 'start', 10.5), val(110, 268, 'I = E ÷ R', BLU.lt, 'start', 10.5), val(190, 268, 'R = E ÷ I', GRN.lt, 'start', 10.5));
  s.push(mono(30, 290, 'E volts (EMF) · I amps · R ohms', MUTED, 'start', 8));
  // wheel
  s.push(panelHead(300, 'B · Find any value from two others', 280));
  const cx = 440, cy = 160, R0 = 38, R1 = 120;
  s.push(circ(cx, cy, R1, EDGE, BG, 1), circ(cx, cy, R0, INK2, BODY, 1.25), ln(`M${cx - R1} ${cy} H${cx + R1} M${cx} ${cy - R1} V${cy + R1}`, EDGE, 1));
  const quad: [string, string, string[], number, number][] = [
    ['E', AMB.base, ['I × R', '√(P × R)', 'P ÷ I'], -1, -1], ['I', BLU.lt, ['E ÷ R', 'P ÷ E', '√(P ÷ R)'], 1, -1],
    ['R', GRN.lt, ['E ÷ I', 'E² ÷ P', 'P ÷ I²'], -1, 1], ['P', RED.lt, ['E × I', 'I² × R', 'E² ÷ R'], 1, 1],
  ];
  quad.forEach(([k, c, f, sx, sy]) => {
    s.push(val(cx + sx * 17, cy + sy * 14 + 5, k, c, 'middle', 15));
    f.forEach((t, i) => s.push(val(cx + sx * 76, cy + sy * (34 + i * 22) + 4, t, c, 'middle', 11)));
  });
  // worked example
  s.push(panelHead(610, 'C · Same heater, 12 V and 24 V systems', 290));
  [[0, 12.6], [1, 25.2]].forEach(([i, v]) => {
    const y = 60 + i * 120, x = 640;
    const I = v / 2.4, P = v * I;
    s.push(battery(x + 10, y + 26, i ? '24 V' : '12 V'), ln(`M${x + 10} ${y + 26} V${y} H${x + 100} V${y + 22}`, PWR, 2), res(x + 100, y + 40, true), ln(`M${x + 100} ${y + 58} V${y + 80} H${x + 10} V${y + 47}`, GND, 2));
    s.push(mono(x + 112, y + 44, '2.4 Ω', INK2, 'start', 9));
    s.push(val(x + 150, y + 18, `I = ${v} ÷ 2.4`, BLU.lt, 'start', 10), val(x + 150, y + 33, `  = ${I.toFixed(2)} A`, BLU.lt, 'start', 10), val(x + 150, y + 54, `P = ${v} × ${I.toFixed(2)}`, RED.lt, 'start', 10), val(x + 150, y + 69, `  = ${Math.round(P)} W`, RED.lt, 'start', 10));
  });
  s.push(para(620, 290, ['Double the voltage, same resistance:', 'twice the current, four times the power.'], INK2, 'start', 10.5, 15));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'volts', 'dot'], [BLU.lt, 'amps', 'dot'], [GRN.lt, 'ohms', 'dot'], [RED.lt, 'watts', 'dot']], 18));

// ---------- ELE·11 series, parallel, series-parallel ----------

export const SP = sheet({ id: 'series-parallel', code: 'ELE·11', w: 920, h: 340, title: 'Series, parallel and series-parallel · worked examples with the readings you would measure' }, (() => {
  const s: string[] = [];
  // A series: 24 V, 2/4/6
  s.push(panelHead(20, 'A · Series · one path', 270));
  s.push(battery(40, 150, '24 V'), ln('M40 150 V60 H270 V230 H40 V171', PWR, 1.75));
  [[90, 2, 4], [160, 4, 8], [230, 6, 12]].forEach(([x, r, v]) => { s.push(rect(x - 20, 52, 40, 16, BG, BG, 0), res(x, 60), mono(x, 46, `${r} Ω`, INK2, 'middle', 9), val(x, 86, `${v} V`, AMB.lt, 'middle', 10)); });
  s.push(val(160, 250, 'Rt = 2 + 4 + 6 = 12 Ω', INK2, 'middle', 10), val(160, 266, 'I = 24 ÷ 12 = 2 A everywhere', BLU.lt, 'middle', 10), val(160, 282, '4 + 8 + 12 = 24 V (KVL)', AMB.lt, 'middle', 10));
  s.push(arrow('M120 100 H200', BLU.base, 1.25), mono(160, 114, '2 A', BLU.lt, 'middle', 8.5));
  // B parallel: 12 V, 4/6/12
  s.push(panelHead(320, 'B · Parallel · one path per load', 270));
  s.push(battery(340, 150, '12 V'), ln('M340 150 V60 H560 M340 171 V240 H560', PWR, 1.75), ln('M340 240 H560', GND, 1.75));
  [[420, 4, 3], [490, 6, 2], [560, 12, 1]].forEach(([x, r, a]) => { s.push(ln(`M${x} 60 V132 M${x} 168 V240`, INK2, 1.5), res(x, 150, true), mono(x + 10, 154, `${r} Ω`, INK2, 'start', 9), val(x + 10, 196, `${a} A`, BLU.lt, 'start', 10), dot(x, 60, 2.5, INK2), dot(x, 240, 2.5, INK2)); });
  s.push(val(360, 56, '6 A', BLU.lt, 'start', 10), arrow('M360 64 H400', BLU.base, 1.25));
  s.push(val(460, 266, 'Each branch: full 12 V', AMB.lt, 'middle', 10), val(460, 282, 'It = 3 + 2 + 1 = 6 A (KCL)', BLU.lt, 'middle', 10), val(460, 298, 'Rt = 12 ÷ 6 = 2 Ω (< smallest)', INK2, 'middle', 10));
  // C series-parallel: 12 V, 2 + (6||3)
  s.push(panelHead(620, 'C · Series-parallel · reduce, then work back', 280));
  s.push(battery(640, 150, '12 V'), ln('M640 150 V60 H700 M736 60 H780', PWR, 1.75), res(718, 60), mono(718, 46, '2 Ω', INK2, 'middle', 9), val(718, 86, '6 V', AMB.lt, 'middle', 10));
  s.push(ln('M780 60 H860 M640 171 V240 H860', INK2, 1.5));
  [[780, 6, 1], [860, 3, 2]].forEach(([x, r, a]) => { s.push(ln(`M${x} 60 V132 M${x} 168 V240`, INK2, 1.5), res(x, 150, true), mono(x + 10, 154, `${r} Ω`, INK2, 'start', 9), val(x + 10, 196, `${a} A`, BLU.lt, 'start', 10)); });
  s.push(val(820, 118, '6 V', AMB.lt, 'middle', 10));
  s.push(val(760, 266, '6 ∥ 3 = (6×3)÷(6+3) = 2 Ω', INK2, 'middle', 10), val(760, 282, 'Rt = 2 + 2 = 4 Ω · I = 3 A', BLU.lt, 'middle', 10), val(760, 298, '1 A + 2 A = 3 A', BLU.lt, 'middle', 10));
  return s.join('');
})(), legend(0, 0, [[PWR, 'B+ feed'], [GND, 'return'], [AMB.lt, 'voltage drop', 'dot'], [BLU.lt, 'current', 'dot']], 18), 'Circuit schematics');

// ---------- ELE·12 voltage drop map ----------

export const VDROP = sheet({ id: 'vdrop-map', code: 'ELE·12', w: 920, h: 360, title: 'Voltage drop map · headlamp circuit, healthy and with a corroded ground eyelet' }, (() => {
  const s: string[] = [];
  const y0 = 60, yG = 190;
  s.push(battery(60, 110, '12.6 V'), ln(`M60 110 V${y0} H120`, PWR, 2), rect(120, y0 - 7, 34, 14, AMB.base, BG, 1.25), mono(137, y0 - 12, 'fuse 20 A', MUTED, 'middle', 7.5));
  s.push(ln(`M154 ${y0} H220`, PWR, 2), dot(220, y0, 2.5, INK2), dot(250, y0, 2.5, INK2), ln(`M220 ${y0} L250 ${y0}`, INK2, 1.75), mono(235, y0 - 10, 'switch', MUTED, 'middle', 7.5));
  s.push(ln(`M250 ${y0} H420`, PWR, 2), mono(335, y0 - 8, '14 AWG · 16 ft', MUTED, 'middle', 7.5), rect(420, y0 - 9, 8, 18, EDGE, BODY2, 1), rect(428, y0 - 9, 8, 18, EDGE, BODY2, 1), mono(428, y0 - 14, 'C1', MUTED, 'middle', 7.5));
  s.push(ln(`M436 ${y0} H600 V108`, PWR, 2), lamp(600, 125, 16), mono(578, 129, 'headlamp 55 W', INK2, 'end', 8.5), ln(`M600 141 V${yG}`, GND, 2));
  s.push(circ(600, yG, 5, AMB.base, BG, 1.5), mono(612, yG + 18, 'ground eyelet', AMB.lt, 'start', 8), ln(`M595 ${yG} H160`, GND, 4), mono(380, yG + 14, 'frame rail', MUTED, 'middle', 7.5), ln(`M160 ${yG} H60 V131`, GND, 3), mono(110, yG + 14, 'ground strap', MUTED, 'middle', 7.5), ground(60, yG + 4));
  // meters
  s.push(ln(`M54 ${y0 - 4} V30 H330`, METER, 1.1, { dash: '3 2' }), meter(344, 30, 'V1'), ln(`M358 30 H612 V104`, METER, 1.1, { dash: '3 2' }));
  s.push(ln(`M604 104 H700 V111`, METER, 1.1, { dash: '3 2' }), meter(700, 125, 'V2'), ln(`M700 139 V150 H604`, METER, 1.1, { dash: '3 2' }));
  s.push(ln(`M604 162 H760 V215`, METER, 1.1, { dash: '3 2' }), meter(760, 229, 'V3'), ln(`M760 243 V250 H54 V${yG + 2}`, METER, 1.1, { dash: '3 2' }));
  s.push(mono(470, 26, 'V1 · feed side: B+ post to lamp +', BLU.lt, 'start', 8), mono(720, 129, 'V2 · across lamp', BLU.lt, 'start', 8), mono(776, 233, 'V3 · ground side', BLU.lt, 'start', 8), mono(776, 245, 'lamp − to B− post', BLU.lt, 'start', 8));
  // table
  const rows = [['', 'V1 feed', 'V2 lamp', 'V3 ground', 'lamp current', 'what you see'], ['Healthy', '0.26 V', '12.25 V', '0.05 V', '4.1 A', 'full brightness'], ['Corroded eyelet', '0.21 V', '9.71 V', '2.65 V', '3.3 A', 'dim lamp']];
  rows.forEach((r, i) => {
    const y = 288 + i * 18;
    r.forEach((c, j) => s.push(i ? (j ? val(40 + [0, 150, 250, 350, 460, 580][j], y, c, i === 2 && (j === 3 || j === 2) ? RED.lt : INK2, 'start', 10) : sans(40, y, c, INK, 'start', 10.5)) : mono(40 + [0, 150, 250, 350, 460, 580][j], y, c, MUTED, 'start', 8)));
    s.push(ln(`M40 ${y + 5} H860`, HAIR, 1));
  });
  s.push(notes(700, 52, 'Read it like this', ['V1 + V2 + V3 = battery voltage', 'Any side over ≈ 0.3 V: walk it', 'Test only with the lamp ON'], 200));
  return s.join('');
})(), legend(0, 0, [[PWR, 'feed'], [GND, 'ground path'], [METER, 'meter leads', 'dash'], [AMB.base, 'fault location', 'dot']], 18), 'Wiring schematic');

// ---------- ELE·13 wire and circuit protection ----------

export const WIRE = sheet({ id: 'wire-protection', code: 'ELE·13', w: 920, h: 340, title: 'Wire size and circuit protection · copper resistance, blade fuses and SAE J553 breakers', kind: 'Reference' }, (() => {
  const s: string[] = [];
  s.push(panelHead(20, 'A · Copper wire, resistance per foot (typical)', 330));
  const wires: [string, number, number, string][] = [['18 AWG', 6.4, 1.0, 'signals, small lamps'], ['16 AWG', 4.0, 1.3, 'lamps, modules'], ['14 AWG', 2.5, 1.6, 'headlamps, relays'], ['12 AWG', 1.6, 2.0, 'heated mirrors, fans'], ['10 AWG', 1.0, 2.6, 'feeds, blower'], ['8 AWG', 0.63, 3.2, 'alternator, inverter'], ['4 AWG', 0.25, 5.0, 'main feeds'], ['2/0 AWG', 0.08, 8.0, 'battery links'], ['4/0 AWG', 0.05, 10, 'starter cables']];
  wires.forEach(([n, mo, d, u], i) => {
    const y = 44 + i * 30;
    s.push(mono(20, y + 4, n, INK2, 'start', 9), circ(98, y, d, INK2, BODY2, 1), val(124, y + 4, `${mo} mΩ/ft`, AMB.lt, 'start', 10));
    s.push(`<rect x="192" y="${y - 4}" width="${Math.max(2, mo * 12)}" height="8" fill="${AMB.dk}"/>`, sans(276, y + 4, u, MUTED, 'start', 9));
  });
  // fuses
  s.push(panelHead(380, 'B · Blade fuse ratings (colour named)', 230));
  const fz: [string, string][] = [['5 A', 'tan'], ['7.5 A', 'brown'], ['10 A', 'red'], ['15 A', 'blue'], ['20 A', 'yellow'], ['25 A', 'clear'], ['30 A', 'green']];
  fz.forEach(([a, c], i) => {
    const x = 392 + (i % 4) * 56, y = 52 + Math.floor(i / 4) * 92;
    s.push(rect(x, y, 38, 30, EDGE, BODY, 1), rect(x + 6, y + 30, 8, 18, EDGE, BODY2, 1), rect(x + 24, y + 30, 8, 18, EDGE, BODY2, 1), val(x + 19, y + 19, a, INK, 'middle', 10), mono(x + 19, y + 62, c, MUTED, 'middle', 8));
  });
  s.push(para(392, 254, ['Size: next standard rating at or above', '≈ 125 % of continuous load.', 'The wire must be rated above the fuse.'], INK2, 'start', 10.5, 15));
  // breakers
  s.push(panelHead(640, 'C · Circuit breakers (SAE J553)', 260));
  const types: [string, string, string][] = [['Type I', 'automatic reset · cycles', 'M0 0 h20 v26 h18 v-26 h20 v26 h18 v-26 h20 v26 h18 v-26 h20'], ['Type II', 'modified reset · open until power off', 'M0 0 h30 v26 h90 v-26 h20'], ['Type III', 'manual reset · push the button', 'M0 0 h30 v26 h70 v-26 h40']];
  types.forEach(([t, d, path], i) => {
    const y = 50 + i * 88;
    s.push(mono(650, y, t, INK, 'start', 9.5, 600), mono(650, y + 12, d, MUTED, 'start', 8), `<path d="${path}" transform="translate(720 ${y + 26})" fill="none" stroke="${GRN.base}" stroke-width="1.75"/>`, mono(720, y + 64, 'current on', MUTED, 'start', 7.5));
    s.push(arrow(`M700 ${y + 26} V${y + 52}`, RED.lt, 1), mono(696, y + 40, 'fault', RED.lt, 'end', 7.5));
    if (i === 1) s.push(mono(860, y + 64, 'switch off/on', AMB.lt, 'end', 7.5));
    if (i === 2) s.push(mono(860, y + 64, 'reset', AMB.lt, 'end', 7.5));
  });
  return s.join('');
})(), legend(0, 0, [[AMB.dk, 'resistance', 'box'], [GRN.base, 'circuit closed (high)'], [RED.lt, 'overload starts', 'line']], 18));

// ---------- ELE·14 relay, suppression, solenoid, motor ----------

export const RELAYMOTOR = sheet({ id: 'relay-motor', code: 'ELE·14', w: 920, h: 360, title: 'Relay control and load sides, coil spike suppression, starter solenoid windings, motor current vs speed' }, (() => {
  const s: string[] = [];
  s.push(panelHead(20, 'A · Relay with clamping diode', 300));
  s.push(battery(50, 150, '12 V'), ln('M50 150 V50 H300 V70', PWR, 1.75), ln('M80 50 V120 H110', SIG, 1.5), dot(110, 120, 2.5, INK2), ln('M110 120 L134 108', INK2, 1.75), dot(138, 120, 2.5, INK2), mono(124, 140, 'switch', MUTED, 'middle', 7.5));
  s.push(ln('M138 120 H180', SIG, 1.5), rect(170, 130, 20, 50, SIG, BG, 1.25), ln('M180 120 V130 M180 180 V214', SIG, 1.5), ground(180, 214), mono(166, 158, '86', AMB.lt, 'end', 8), mono(166, 206, '85', AMB.lt, 'end', 8));
  s.push(ln('M180 125 H226 V146 M180 205 H226 V170', INK2, 1.25), diode(226, 158, true, INK2), mono(236, 162, 'diode', MUTED, 'start', 7.5));
  s.push(rect(150, 90, 170, 140, DIM, 'none', 0.75), mono(156, 102, 'relay', DIM, 'start', 7.5));
  s.push(dot(300, 70, 2.5, INK2), ln('M300 70 L288 100', INK2, 2), dot(300, 106, 2.5, INK2), mono(310, 74, '30', PWR, 'start', 8), mono(310, 110, '87', PWR, 'start', 8));
  s.push(ln('M300 106 V250', PWR, 1.75), circ(300, 270, 16, INK2, BG, 1.25), val(300, 274, 'M', INK2, 'middle', 11), ground(300, 288), mono(322, 274, 'fan 15 A', INK2, 'start', 8));
  s.push(mono(60, 300, 'coil ≈ 85 Ω · 0.15 A', AMB.lt, 'start', 8), mono(60, 312, 'contact carries the 15 A load', RED.lt, 'start', 8));
  // spike traces
  s.push(panelHead(370, 'B · Coil voltage at switch-off', 230));
  s.push(ln('M380 120 H600 M380 40 V250', EDGE, 1), mono(376, 124, '0', MUTED, 'end', 8), mono(376, 74, '+12', MUTED, 'end', 8));
  s.push(ln('M380 74 H460 V120 L462 236 Q470 120 480 120 H600', RED.base, 1.5), mono(470, 248, 'no diode: −100 V or more', RED.lt, 'start', 8));
  s.push(ln('M380 74 H460 V128 Q480 122 500 120 H600', GRN.base, 1.75), mono(504, 140, 'with diode: ≈ −0.7 V', GRN.lt, 'start', 8));
  s.push(mono(456, 64, 'switch off', MUTED, 'middle', 7.5), ln('M460 68 V74', MUTED, 0.75));
  // solenoid
  s.push(panelHead(630, 'C · Starter solenoid windings', 270));
  s.push(rect(650, 50, 200, 110, EDGE, BODY, 1), mono(660, 66, 'S', AMB.lt, 'start', 9), ln('M660 72 V90 H700', SIG, 1.5));
  s.push(rect(700, 80, 60, 20, SIG, BG, 1.25), mono(730, 94, 'pull-in', AMB.lt, 'middle', 8), ln('M760 90 H820 V170', SIG, 1.5), mono(826, 176, 'to motor (M)', MUTED, 'start', 7.5));
  s.push(ln('M680 90 V130 H700', SIG, 1.5), rect(700, 120, 60, 20, SIG, BG, 1.25), mono(730, 134, 'hold-in', AMB.lt, 'middle', 8), ln('M760 130 H790 V150', SIG, 1.5), ground(790, 150), mono(796, 162, 'case', MUTED, 'start', 7.5));
  s.push(para(650, 200, ['Both windings pull the plunger in.', 'When the main contacts close, M is at', 'battery voltage: pull-in stops flowing,', 'hold-in alone keeps the plunger in.'], INK2, 'start', 10.5, 15));
  // motor curve
  s.push(mono(650, 270, 'D · Motor current vs speed', INK2, 'start', 9.5, 500));
  s.push(ln('M650 350 H880 M650 350 V290', EDGE, 1), ln('M654 300 L870 344', RED.base, 1.75), mono(712, 298, 'stall = highest current', RED.lt, 'start', 7.5), mono(860, 330, 'free speed', MUTED, 'end', 7.5), mono(646, 296, 'A', MUTED, 'end', 7.5), mono(880, 362, 'rpm', MUTED, 'end', 7.5));
  return s.join('');
})(), legend(0, 0, [[PWR, 'load current'], [SIG, 'control / coil'], [GND, 'ground'], [GRN.base, 'with suppression']], 18), 'Schematic and waveforms');

// ---------- ELE·15 sensor circuits ----------

export const SENS = sheet({ id: 'sensor-circuits', code: 'ELE·15', w: 920, h: 360, title: 'Sensor circuits · 5 V reference, NTC thermistor divider, 3-wire potentiometer, Hall-effect and magnetic sensors' }, (() => {
  const s: string[] = [];
  s.push(panelHead(20, 'A · 2-wire thermistor on a pull-up', 280));
  s.push(rect(30, 40, 120, 190, EDGE, BODY, 1), mono(40, 56, 'ECM', INK2, 'start', 9));
  s.push(mono(44, 80, '5 V ref', AMB.lt, 'start', 8), ln('M90 76 V90', AMB.base, 1.5), res(90, 108, true, AMB.base), mono(100, 112, `${CTS.pullUp / 1000} kΩ pull-up`, MUTED, 'start', 7.5));
  s.push(ln('M90 126 V140 H220 V156', SIG, 1.75), dot(90, 140, 2.5, SIG), mono(160, 134, 'signal', AMB.lt, 'middle', 8), res(220, 174, true, INK), mono(232, 178, 'NTC sensor', INK2, 'start', 8));
  s.push(ln('M220 192 V210 H90 V224', GND, 1.5), mono(160, 222, 'return', MUTED, 'middle', 8), ground(90, 224), meter(60, 175, 'V'), ln('M60 161 V140 H90 M60 189 V210 H90', METER, 1, { dash: '3 2' }));
  s.push(val(30, 262, 'Vsig = 5 × Rs ÷ (Rpu + Rs)', INK2, 'start', 10));
  // curve
  s.push(panelHead(320, 'B · Coolant sensor: signal vs temperature', 280));
  const X = (t: number) => 340 + ((t + 20) / 140) * 250, Y = (v: number) => 230 - (v / 5) * 180;
  s.push(ln(`M340 230 H590 M340 50 V230`, EDGE, 1), `<rect x="340" y="${Y(5)}" width="250" height="${Y(4.9) - Y(5)}" fill="${RED.tint}"/>`, `<rect x="340" y="${Y(0.1)}" width="250" height="${Y(0) - Y(0.1)}" fill="${RED.tint}"/>`);
  let d = '';
  for (let t = -20; t <= 120; t += 5) { const r = ctsOhms(t); const v = (5 * r) / (r + CTS.pullUp); d += `${d ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)} `; }
  s.push(ln(d, AMB.base, 2));
  [-20, 20, 60, 100].forEach((t) => s.push(mono(X(t), 244, `${t} °C`, MUTED, 'middle', 7.5)));
  [0, 2.5, 5].forEach((v) => s.push(mono(334, Y(v) + 3, `${v} V`, MUTED, 'end', 7.5)));
  s.push(mono(586, Y(5) + 12, 'FMI 3 · open / high', RED.lt, 'end', 7.5), mono(346, Y(0) - 4, 'FMI 4 · short to ground', RED.lt, 'start', 7.5));
  s.push(val(345, 262, 'Cold engine: high volts', INK2, 'start', 9.5), val(345, 276, 'Hot engine: low volts', INK2, 'start', 9.5));
  // pot and speed sensors
  s.push(panelHead(620, 'C · 3-wire pot and speed sensors', 280));
  s.push(ln('M640 50 H700', AMB.base, 1.5), mono(636, 54, '5 V', AMB.lt, 'end', 8), res(700, 72, true, INK), ln('M700 50 V54 M700 90 V100', INK2, 1.25), ln('M716 76 H740', SIG, 1.5), arrow('M736 72 L708 72', SIG, 1.25), mono(744, 80, 'wiper 0.5–4.5 V', AMB.lt, 'start', 8), ln('M700 100 H640', GND, 1.5), mono(636, 104, 'rtn', MUTED, 'end', 8));
  s.push(mono(640, 140, 'Magnetic (VR): 2 wires, makes its own AC', INK2, 'start', 8));
  let w1 = '', w2 = '';
  for (let x = 0; x <= 240; x += 3) { const f = 0.03 + x * 0.0009; w1 += `${w1 ? 'L' : 'M'}${640 + x} ${(170 - Math.sin(x * f * 2) * (4 + x * 0.06)).toFixed(1)} `; }
  s.push(ln(w1, GRN.base, 1.5), mono(880, 192, 'faster: bigger, quicker', MUTED, 'end', 7.5));
  s.push(mono(640, 220, 'Hall effect: 3 wires, powered, square wave', INK2, 'start', 8));
  for (let k = 0; k < 8; k++) w2 += `${k ? '' : 'M640 262 '}h12 v-28 h18 v28 `;
  s.push(ln(w2, BLU.base, 1.5), mono(880, 280, 'same height at any speed, works at 0 rpm', MUTED, 'end', 7.5));
  return s.join('');
})(), legend(0, 0, [[AMB.base, '5 V reference / signal'], [GND, 'sensor return'], [METER, 'meter', 'dash'], [RED.tint, 'fault zone', 'box']], 18), 'Schematic and curves');


// ---------- ELE·16 The E–I graph and Ohm's law as a diagnostic ----------

export const OHMDX = sheet({ id: 'ohm-graph', code: 'ELE·16', w: 920, h: 330, title: 'E–I graphs for resistors and a lamp filament, and what the current tells you', kind: 'Reference' }, (() => {
  const s: string[] = [];
  s.push(panelHead(30, 'A · Current against voltage', 400));
  const X0 = 70, X1 = 420, Y0 = 280, Y1 = 50, EM = 28, IM = 14;
  const x = (e: number) => X0 + (e / EM) * (X1 - X0), y = (i: number) => Y0 - (i / IM) * (Y0 - Y1);
  for (let e = 0; e <= 28; e += 4) s.push(ln(`M${x(e)} ${Y0} V${Y1}`, e ? HAIR : EDGE, 1), mono(x(e), Y0 + 14, String(e), MUTED, 'middle', 8));
  for (let i = 0; i <= 14; i += 2) s.push(ln(`M${X0} ${y(i)} H${X1}`, i ? HAIR : EDGE, 1), mono(X0 - 6, y(i) + 3, String(i), MUTED, 'end', 8));
  s.push(mono(X1, Y0 + 30, 'E · volts', MUTED, 'end', 8), mono(X0 - 40, Y1 - 18, 'I · amps', MUTED, 'start', 8));
  ([[2, RED.lt], [4, AMB.base], [8, GRN.lt]] as [number, string][]).forEach(([r, c]) => {
    const e1 = Math.min(EM, IM * r);
    s.push(ln(`M${x(0)} ${y(0)} L${x(e1)} ${y(e1 / r)}`, c, 2), val(x(e1) - 4, y(e1 / r) - 7, `${r} Ω`, c, 'end', 10));
  });
  let d = '';
  for (let e = 0; e <= 14.4; e += 0.4) d += `${d ? 'L' : 'M'}${x(e).toFixed(1)} ${y((55 / 12.8) * Math.pow(e / 12.8, 0.55)).toFixed(1)} `;
  s.push(ln(d, BLU.lt, 2, { dash: '5 3' }), val(x(13.6), y(5.0), '55 W lamp', BLU.lt, 'start', 9.5));
  s.push(para(X0 + 8, Y1 + 16, ['Straight line through zero: a resistor.', 'Slope = 1 ÷ R, so a steeper line is a smaller R.', 'The lamp bends over: hotter filament, higher R.'], INK2, 'start', 10, 14));
  // panel B: diagnostic table
  s.push(panelHead(470, 'B · Same voltage applied: what the current says', 420));
  const rows: [string, string, string, string][] = [
    ['Normal', 'I ≈ E ÷ R(spec)', 'Load works as designed', GRN.lt],
    ['Low', 'I below spec', 'Added resistance: corrosion, loose pin, burned switch, bad ground', AMB.base],
    ['Zero', 'I = 0', 'Open circuit: broken wire, blown fuse, open filament or coil', MUTED],
    ['High', 'I above spec', 'Too little resistance: short to ground, shorted coil, stalled motor', RED.lt],
  ];
  rows.forEach(([a, b, c, col], i) => {
    const yy = 52 + i * 56;
    s.push(rect(470, yy, 420, 48, EDGE, BODY, 1), ln(`M470 ${yy} v48`, col, 4), val(484, yy + 20, a.toUpperCase(), col, 'start', 12), val(484, yy + 37, b, INK2, 'start', 9.5));
    const words = c.split(': ');
    s.push(sans(600, yy + 20, words[0] + (words[1] ? ':' : ''), INK, 'start', 11), words[1] ? sans(600, yy + 37, words[1], INK2, 'start', 10) : '');
  });
  s.push(sans(470, 292, 'Then a voltage drop test finds where: the part with the unwanted resistance drops the voltage.', INK2, 'start', 10.5));
  return s.join('');
})(), legend(0, 0, [[RED.lt, '2 Ω'], [AMB.base, '4 Ω'], [GRN.lt, '8 Ω'], [BLU.lt, 'lamp filament', 'dash']], 18), 'Graph and table');
