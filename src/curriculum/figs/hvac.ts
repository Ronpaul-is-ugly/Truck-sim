// HVAC figures: refrigeration cycle with TXV, and the HVAC air box.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED,
  arrow, chev, circ, coil, dot, gauge, legend, ln, mono, notes, pipe, rect, sans, shape, sheet, val,
} from '../fig-kit';

const HIGH = RED.base, LOW = BLU.base;

function core(x: number, y: number, w: number, h: number, c: string): string {
  return rect(x, y, w, h, EDGE, BODY, 1) + Array.from({ length: Math.floor(w / 6) }, (_, i) => ln(`M${x + 4 + i * 6} ${y + 3} v${h - 6}`, DIM, 0.6)).join('')
    + Array.from({ length: 4 }, (_, i) => ln(`M${x + 2} ${y + 8 + i * ((h - 16) / 3)} h${w - 4}`, c, 1.25)).join('');
}

export const AC = sheet({ id: 'ac-cycle', code: 'HVAC·01', w: 920, h: 400, title: 'Refrigeration cycle · R-134a with TXV and receiver-drier' }, [
  // compressor
  circ(450, 80, 40, EDGE, BODY, 1), shape('M432 58 L474 80 L432 102 Z', 'none', INK2, 1.25), circ(450, 80, 52, AMB.base, 'none', 1), mono(450, 20, 'compressor', INK2, 'middle', 8.5),
  mono(510, 36, 'clutch · ECM / pressure switches', AMB.lt, 'start', 7.5),
  // discharge
  pipe('M490 80 H780 V120', HIGH, 2.5), chev(640, 80, 0, HIGH), mono(640, 72, 'discharge · hot vapour · 150–250 psi · 70–90 °C', RED.lt, 'middle', 7.5),
  // condenser
  core(730, 120, 110, 110, HIGH), mono(785, 246, 'condenser', INK2, 'middle', 8.5), mono(785, 257, 'gives heat to outside air', MUTED, 'middle', 7.5),
  ...[0, 1, 2].map((i) => arrow(`M${872} ${140 + i * 36} H${848}`, MUTED, 1)), mono(880, 120, 'ram air', MUTED, 'start', 7.5),
  // liquid line to receiver
  pipe('M785 230 V290 H640', HIGH, 2.5), chev(720, 290, 180, HIGH), mono(720, 304, 'high-pressure liquid', RED.lt, 'middle', 7.5),
  rect(590, 262, 50, 70, EDGE, BODY, 1), rect(596, 290, 38, 36, 'none', RED.tint, 0), ...Array.from({ length: 6 }, (_, i) => dot(604 + (i % 3) * 11, 300 + Math.floor(i / 3) * 10, 1.4, DIM)),
  mono(615, 352, 'receiver-drier', INK2, 'middle', 8), mono(615, 363, 'desiccant · sight glass', MUTED, 'middle', 7.5),
  rect(640, 266, 14, 10, AMB.base, BG, 1), mono(660, 276, 'HP switch', AMB.lt, 'start', 7.5),
  // to TXV
  pipe('M590 290 H330', HIGH, 2.5), chev(460, 290, 180, HIGH),
  // TXV
  rect(290, 270, 40, 40, AMB.base, BODY, 1), ln('M296 304 L324 276', AMB.base, 1.25), shape('M318 276 L324 276 L324 282', 'none', AMB.base, 1.25), mono(310, 330, 'TXV', AMB.lt, 'middle', 8.5), mono(310, 341, 'meters liquid · pressure drop', MUTED, 'middle', 7.5),
  circ(270, 230, 8, AMB.base, BG, 1), ln('M270 238 V270 H290', AMB.base, 1, { dash: '2 2' }), mono(260, 226, 'sensing bulb', AMB.lt, 'end', 7.5),
  // to evaporator
  pipe('M290 290 H200 V230', LOW, 2.5), chev(240, 290, 180, LOW), mono(196, 316, 'low-pressure liquid · 25–40 psi', BLU.lt, 'end', 7.5),
  core(90, 120, 110, 110, LOW), mono(145, 246, 'evaporator', INK2, 'middle', 8.5), mono(145, 257, 'takes heat from cab air', MUTED, 'middle', 7.5),
  ...[0, 1, 2].map((i) => arrow(`M${60} ${140 + i * 36} H${86}`, MUTED, 1)), mono(20, 120, 'cab air', MUTED, 'start', 7.5),
  rect(84, 104, 14, 10, AMB.base, BG, 1), mono(80, 100, 'evap. temp', AMB.lt, 'end', 7.5),
  // suction back to compressor
  pipe('M145 120 V80 H398', LOW, 2.5), chev(280, 80, 0, LOW), mono(280, 72, 'suction · cool vapour · 0–10 °C', BLU.lt, 'middle', 7.5),
  // service ports and gauges
  gauge(370, 130, 16, 0.25, BLU.lt, 'low side'), ln('M370 114 V80', BLU.base, 1), gauge(540, 130, 16, 0.7, RED.lt, 'high side'), ln('M540 114 V80', RED.base, 1),
  // dividing line
  ln('M60 190 H880', HAIR, 1, { dash: '1 4' }),
  notes(390, 180, 'Compression adds heat · expansion drops pressure', ['High side runs from compressor outlet to TXV', 'Low side runs from TXV to compressor inlet', 'Orifice-tube systems: accumulator on the low side'], 330),
].join(''),
  legend(0, 0, [[HIGH, 'high side'], [LOW, 'low side'], [AMB.base, 'control · sensors', 'box'], [MUTED, 'air flow']], 18));

export const HVAC_AIR = sheet({ id: 'hvac-airflow', code: 'HVAC·02', w: 920, h: 380, title: 'HVAC air box · doors, cores and outlets, section' }, [
  // housing
  shape('M20 90 H120 V60 H640 V40 H900 V340 H640 V300 H120 V250 H20 Z', BODY, EDGE, 1), rect(21, 91, 98, 158, 'none', BG, 0),
  // fresh / recirc inlets
  arrow('M20 30 V86', MUTED, 1.25), mono(26, 26, 'fresh air · cowl', MUTED, 'start', 7.5), arrow('M20 290 V254', MUTED, 1.25), mono(26, 304, 'recirc · cab', MUTED, 'start', 7.5),
  ln('M40 90 L100 250', AMB.base, 3), circ(40, 90, 4, AMB.base, BG, 1), mono(60, 52, 'fresh / recirc door', AMB.lt, 'start', 7.5),
  // cabin filter
  rect(126, 70, 16, 220, EDGE, BODY2, 1), ...Array.from({ length: 14 }, (_, i) => ln(`M128 ${78 + i * 15} l12 7 l-12 7`, DIM, 0.75)), mono(134, 318, 'cabin filter', MUTED, 'middle', 7.5),
  // blower
  circ(210, 180, 46, EDGE, BG, 1), ...Array.from({ length: 12 }, (_, i) => ln(`M${210 + 26 * Math.cos(i * Math.PI / 6)} ${180 + 26 * Math.sin(i * Math.PI / 6)} l${(14 * Math.cos(i * Math.PI / 6 + 0.5)).toFixed(1)} ${(14 * Math.sin(i * Math.PI / 6 + 0.5)).toFixed(1)}`, INK2, 1.25)), circ(210, 180, 8, INK2, BODY2, 1),
  mono(210, 244, 'blower', INK2, 'middle', 8), mono(210, 255, 'resistor or PWM module', MUTED, 'middle', 7.5),
  // evaporator
  rect(300, 70, 30, 220, EDGE, BODY, 1), ...Array.from({ length: 18 }, (_, i) => ln(`M302 ${76 + i * 12} h26`, BLU.dk, 1)), mono(315, 318, 'evaporator', BLU.lt, 'middle', 8), mono(315, 329, 'cools · dries', MUTED, 'middle', 7.5),
  rect(300, 290, 30, 10, BLU.base, BLU.tint, 1), ln('M315 300 V350', BLU.dk, 1, { dash: '2 2' }), mono(322, 352, 'condensate drain', MUTED, 'start', 7.5),
  // heater core (lower) and blend door
  rect(440, 190, 30, 100, EDGE, BODY, 1), ...Array.from({ length: 8 }, (_, i) => ln(`M442 ${196 + i * 12} h26`, RED.dk, 1)), mono(455, 318, 'heater core', RED.lt, 'middle', 8), mono(455, 329, 'engine coolant', MUTED, 'middle', 7.5),
  ln('M400 160 L470 130', AMB.base, 3), circ(400, 160, 4, AMB.base, BG, 1), mono(380, 120, 'blend door', AMB.lt, 'middle', 8), mono(380, 131, 'sets temperature', MUTED, 'middle', 7.5),
  ln('M380 175 H640', HAIR, 1, { dash: '2 3' }),
  // flows
  arrow('M230 110 H296', BLU.base, 1.5), arrow('M334 110 H630', BLU.base, 1.5), mono(560, 102, 'cooled air', BLU.lt, 'middle', 7.5),
  arrow('M334 240 H436', BLU.base, 1.5), arrow('M474 240 H560 V150 H630', RED.base, 1.5), mono(560, 262, 'heated air', RED.lt, 'middle', 7.5),
  // mode doors and outlets
  ln('M660 120 L700 80', AMB.base, 3), ln('M660 200 L700 200', AMB.base, 3), ln('M660 280 L700 320', AMB.base, 3), mono(670, 230, 'mode doors', AMB.lt, 'start', 7.5),
  ...[['defrost', 70], ['panel', 190], ['floor', 320]].map(([t, y]) => arrow(`M760 ${y} H900`, MUTED, 1.25) + mono(780, +y - 8, String(t), INK2, 'start', 8.5)),
  rect(740, 140, 12, 12, AMB.base, BG, 1), mono(756, 150, 'actuators', AMB.lt, 'start', 7.5),
].join(''),
  legend(0, 0, [[BLU.base, 'cooled air'], [RED.base, 'heated air'], [AMB.base, 'doors · actuators'], [MUTED, 'inlet / outlet']], 18), 'Section · simplified');

void [GRN, INK, METAL, coil, sans, val];
