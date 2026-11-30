// Second batch of course figures in the Tek drafting style: shop safety, high voltage, frame welding, careers,
// kingpin and brake service, AMT and PTO, performance diagnosis, emissions history, A/C clutch control and PM.
// Original schematics drawn for this course; values are typical figures the lessons cite, the maker's spec wins.
import {
  AMB, BG, BLU, BODY, BODY2, DIM, EDGE, GRN, HAIR, INK, INK2, METAL, MUTED, RED,
  arrow, balloon, centre, circ, coil, comp, dim, dot, gauge, ground, hatch, leader, legend, ln, mono, notes, pipe, rect, sans, shape, sheet, val,
} from '../fig-kit';

// ---------- Foundations ----------

export const STORED_ENERGY = sheet({ id: 'stored-energy', code: 'FND·01', w: 920, h: 380, title: 'Stored energy on a truck · hazard and control before you work' }, (() => {
  const s: string[] = [];
  const rows: [string, string, string, string][] = [
    ['Springs', 'Spring brake chambers, suspension, clutch', 'Cage the spring brake; never open a chamber', RED.base],
    ['Compressed air', 'Tanks to 150 psi, lines, air springs', 'Drain all tanks; block the axle before air work', BLU.base],
    ['Hydraulic', 'Steering, dump and lift cylinders, brakes', 'Lower loads; relieve pressure at the valve', AMB.base],
    ['Electrical', '12/24 V high current; 400–800 V on EVs', 'Disconnect batteries; LOTO; verify zero', AMB.base],
    ['Gravity', 'Raised cabs, bodies, axles on stands', 'Rated stands and props; never trust jacks', RED.base],
    ['Heat and pressure', 'Coolant to 250 °F, DPF regen, turbo', 'Cool down; release cap slowly with PPE', RED.base],
    ['Rotation', 'Fans, belts, driveshafts, PTO', 'Engine off and locked out; chock wheels', AMB.base],
  ];
  s.push(mono(20, 16, 'Energy', MUTED, 'start', 8), mono(210, 16, 'Where it hides', MUTED, 'start', 8), mono(560, 16, 'Control', MUTED, 'start', 8));
  rows.forEach(([e, where, ctl, c], i) => {
    const y = 40 + i * 40;
    s.push(rect(20, y - 14, 10, 10, c, BG, 1.25), sans(40, y - 4, e, INK, 'start', 12, 500), sans(210, y - 4, where, INK2, 'start', 11), sans(560, y - 4, ctl, INK2, 'start', 11));
    s.push(ln(`M20 ${y + 10} H900`, HAIR, 1));
  });
  // chock sketch
  s.push(circ(830, 340, 26, EDGE, BODY, 1), circ(830, 340, 10, DIM, BG, 1), shape('M852 366 L880 366 L880 352 Z', AMB.tint, AMB.base, 1.25), ln('M790 366 H900', EDGE, 1));
  s.push(mono(780, 330, 'wheel chocked', AMB.lt, 'end', 7.5));
  s.push(notes(20, 316, 'Rule', ['Find every energy source before you start.', 'Isolate it, then prove it is at zero.'], 520));
  return s.join('');
})(), legend(0, 0, [[RED.base, 'can kill or crush', 'box'], [AMB.base, 'serious injury', 'box'], [BLU.base, 'pressure', 'box']], 18), 'Checklist');

export const HV_SYSTEM = sheet({ id: 'hv-system', code: 'FND·02', w: 920, h: 400, title: 'Battery-electric truck · high-voltage system and safe shutdown' }, (() => {
  const s: string[] = [];
  const HV = AMB.base;
  s.push(comp(30, 60, 170, 120, 'HV battery pack', { tag: 'HV-01', spec: '400–800 V DC', c: HV }));
  s.push(rect(60, 150, 110, 18, RED.base, RED.tint, 1), mono(115, 163, 'contactors', RED.lt, 'middle', 7.5));
  s.push(comp(30, 230, 170, 56, 'Manual service\ndisconnect', { tag: 'MSD', c: RED.base }));
  s.push(pipe('M115 180 V230', HV, 3, false, '6 3'));
  s.push(comp(300, 60, 150, 70, 'Inverter', { tag: 'HV-02', spec: 'DC → 3-phase AC', c: HV }));
  s.push(comp(540, 60, 150, 70, 'Traction motor', { tag: 'HV-03', c: HV }));
  s.push(comp(300, 170, 150, 60, 'DC-DC converter', { spec: 'HV → 12/24 V', c: HV }));
  s.push(comp(540, 170, 150, 60, 'E-compressor, heaters', { spec: 'HV loads', c: HV }));
  s.push(comp(760, 170, 130, 60, '12/24 V batteries', { spec: 'powers controllers' }));
  s.push(pipe('M200 95 H296', HV, 4), pipe('M450 95 H536', HV, 4), pipe('M250 95 V200 H296', HV, 4), pipe('M450 200 H536', HV, 4), pipe('M450 215 H470 V250 H825 V230', INK2, 2));
  s.push(mono(248, 86, 'orange cables', AMB.lt, 'middle', 7.5));
  // interlock loop
  s.push(pipe('M20 50 H720 V140 H700', BLU.base, 1, false, '3 3'), mono(720, 44, 'HVIL interlock loop', BLU.lt, 'end', 7.5));
  // shutdown steps
  s.push(notes(30, 316, 'De-energize and verify (only if trained and authorised)', [
    'Key off, remove key, wait the maker\'s discharge time.',
    'Disconnect 12/24 V, then remove the MSD; lock and tag it.',
    'Verify zero with a CAT III rated meter: test on a known source, measure, test the meter again.',
    'Wear rated insulating gloves (with leather protectors) and face shield as the maker requires.',
  ], 860));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'high voltage (orange cable)'], [INK2, 'low voltage'], [BLU.base, 'interlock', 'dash'], [RED.base, 'isolation points', 'box']], 18), 'Block diagram · varies by maker');

export const FRAME_WELD = sheet({ id: 'frame-weld', code: 'FND·03', w: 920, h: 400, title: 'Frame rail · drilling and welding rules and electronics protection' }, (() => {
  const s: string[] = [];
  // C-channel section
  s.push(mono(30, 20, 'A · Rail section', INK2));
  s.push(hatch('M60 50 H170 V64 H76 V266 H170 V280 H60 Z'));
  s.push(rect(60, 50, 110, 14, RED.base, 'none', 1.5), rect(60, 266, 110, 14, RED.base, 'none', 1.5));
  s.push(leader(165, 57, 200, 50, 'Top flange', RED.lt, 'start', 'no holes, no welds'), leader(165, 273, 200, 290, 'Bottom flange', RED.lt, 'start', 'no holes, no welds'));
  s.push(leader(68, 165, 200, 165, 'Web', GRN.lt, 'start', 'holes only in the web'));
  s.push(dim(40, 64, 40, 266, 'web height', BLU.lt));
  // side view rail
  s.push(mono(400, 20, 'B · Side view of the web', INK2));
  s.push(rect(400, 50, 490, 200, EDGE, BODY, 1), ln('M400 70 H890 M400 230 H890', RED.base, 1, { dash: '4 3' }));
  s.push(mono(895, 66, 'keep-out', RED.lt, 'end', 7.5), mono(895, 244, 'keep-out', RED.lt, 'end', 7.5));
  [[480, 140], [560, 140], [640, 120], [640, 160]].forEach(([x, y]) => s.push(circ(x, y, 7, GRN.base, BG, 1.25)));
  s.push(dim(480, 140, 560, 140, 'spacing per maker', BLU.lt, 22));
  s.push(circ(740, 74, 7, RED.base, BG, 1.25), ln('M733 67 l14 14 M747 67 l-14 14', RED.base, 1.25), mono(756, 92, 'too close to flange', RED.lt, 'start', 7.5));
  s.push(leader(640, 160, 700, 200, 'Bolted reinforcement', MUTED, 'start', 'Grade 8 or huck bolts per maker'));
  // welding precautions
  s.push(notes(30, 316, 'Before any welding on the truck', [
    'Disconnect batteries (negative first); unplug ECMs near the weld if the maker says so.',
    'Ground clamp on the part being welded, as close to the weld as possible, never across bearings or modules.',
    'Cover fuel tanks, air lines and wiring; fire watch; 35 ft clear of combustibles (OSHA 1910.252).',
  ], 860));
  return s.join('');
})(), legend(0, 0, [[GRN.base, 'allowed', 'box'], [RED.base, 'not allowed', 'box'], [BLU.lt, 'dimension']], 18), 'Typical rules · body builder guide wins');

export const CAREER = sheet({ id: 'career-path', code: 'FND·04', w: 920, h: 370, title: 'Technician career path · training, certification and inspector roles' }, (() => {
  const s: string[] = [];
  const steps: [string, string, string][] = [
    ['Entry level', 'school or apprentice', 'ASE entry-level tests'],
    ['Technician', '2 years experience*', 'ASE T2–T8 tests'],
    ['Master technician', 'pass T2 through T8', 'recertify every 5 years'],
    ['Specialist / lead', 'OEM training', 'engines, electrical, AMT'],
    ['Shop foreman / manager', 'people, cost, PM', 'TMC, fleet systems'],
  ];
  steps.forEach(([t, a, b], i) => {
    const x = 20 + i * 178;
    s.push(comp(x, 40 + (4 - i) * 22, 160, 76, t, { spec: a, c: i === 2 ? GRN.base : EDGE }), mono(x + 80, 136 + (4 - i) * 22, b, MUTED, 'middle', 7.5));
    if (i < 4) s.push(arrow(`M${x + 160} ${78 + (4 - i) * 22} L${x + 178} ${78 + (3 - i) * 22}`, INK2, 1.25));
  });
  s.push(rect(20, 240, 420, 82, BLU.base, BG, 1), mono(30, 258, 'Federal inspector qualifications', BLU.lt, 'start', 8.5));
  s.push(sans(30, 278, 'Annual (periodic) inspector: 49 CFR 396.19', INK2, 'start', 11), sans(30, 296, 'Brake inspector: 49 CFR 396.25', INK2, 'start', 11), sans(30, 314, 'Qualified by training, experience or a state or ASE credential.', MUTED, 'start', 10.5));
  s.push(notes(470, 250, 'Habits that build a career', ['Verify the complaint, fix the cause, prove the repair.', 'Write clear repair orders: complaint, cause, correction.', 'Keep tools calibrated and certifications current.'], 420));
  s.push(mono(20, 342, '* Experience can be partly replaced by formal training. Check ASE rules.', DIM, 'start', 7.5));
  return s.join('');
})(), legend(0, 0, [[GRN.base, 'ASE Master', 'box'], [BLU.base, 'FMCSA roles', 'box']], 18), 'Overview');

// ---------- Chassis and brakes ----------

export const KINGPIN = sheet({ id: 'kingpin-check', code: 'SS·08', w: 920, h: 430, title: 'Kingpin wear check · upper and lower play with dial indicators' }, (() => {
  const s: string[] = [];
  const kx = 300;
  // axle end (beam boss)
  s.push(hatch(`M${kx - 40} 150 H${kx + 40} V250 H${kx - 40} Z`), mono(kx, 270, 'axle beam boss', MUTED, 'middle', 7.5));
  s.push(ln(`M${kx - 40} 200 H120`, EDGE, 1), ln(`M${kx - 40} 230 H120`, EDGE, 1), mono(130, 220, 'I-beam', DIM, 'start', 7.5));
  // knuckle upper and lower bosses
  s.push(shape(`M${kx - 34} 90 H${kx + 34} V146 H${kx - 34} Z`, METAL, EDGE, 1), shape(`M${kx - 34} 254 H${kx + 34} V310 H${kx - 34} Z`, METAL, EDGE, 1));
  s.push(shape(`M${kx + 34} 100 H520 V300 H${kx + 34} V254 H460 V146 H${kx + 34} Z`, BODY2, EDGE, 1), mono(490, 210, 'knuckle', INK2, 'middle', 8));
  s.push(ln('M520 200 H600', INK2, 6), mono(560, 190, 'spindle', MUTED, 'middle', 7.5));
  // kingpin
  s.push(rect(kx - 10, 84, 20, 232, INK2, BODY, 1), centre(`M${kx} 70 V330`));
  s.push(rect(kx - 14, 100, 28, 40, AMB.base, 'none', 1), rect(kx - 14, 260, 28, 40, AMB.base, 'none', 1));
  s.push(leader(kx - 14, 120, 150, 110, 'Upper bushing', AMB.lt, 'end'), leader(kx - 14, 280, 150, 296, 'Lower bushing', AMB.lt, 'end'));
  s.push(rect(kx - 30, 250, 60, 6, BLU.base, BLU.tint, 1), leader(kx + 30, 253, 360, 340, 'Thrust bearing', BLU.lt, 'start'));
  // dial indicators
  s.push(gauge(kx, 44, 18, 0.3, BLU.lt), ln(`M${kx} 62 V84`, BLU.base, 1), mono(kx + 26, 40, 'A · vertical (end) play', BLU.lt, 'start', 8));
  s.push(gauge(640, 300, 18, 0.5, BLU.lt), ln('M622 300 H520', BLU.base, 1), mono(640, 336, 'B · lower side play', BLU.lt, 'middle', 8));
  s.push(gauge(640, 120, 18, 0.5, BLU.lt), ln('M622 120 H520', BLU.base, 1), mono(640, 156, 'C · upper side play', BLU.lt, 'middle', 8));
  s.push(notes(690, 40, 'Method (wheel off ground)', ['A: jack the knuckle, read lift.', 'B: push tire bottom in, out.', 'C: push tire top in, out.', 'Compare with maker limits.', 'Check before aligning.'], 210));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'bushings', 'box'], [BLU.base, 'measurement']], 18), 'Front section · simplified');

export const CALIPER = sheet({ id: 'caliper-rotor', code: 'BRK·09', w: 920, h: 400, title: 'Floating caliper and rotor · section, with the service measurements' }, (() => {
  const s: string[] = [];
  const rx = 330;
  // rotor section (vented)
  s.push(hatch(`M${rx - 22} 40 H${rx - 6} V320 H${rx - 22} Z`), hatch(`M${rx + 6} 40 H${rx + 22} V320 H${rx + 6} Z`));
  [80, 140, 200, 260].forEach((y) => s.push(rect(rx - 6, y, 12, 20, EDGE, BODY, 0.75)));
  s.push(centre(`M${rx} 20 V340`), leader(rx + 22, 300, 420, 330, 'Vented rotor', MUTED, 'start'));
  // pads
  s.push(rect(rx - 44, 90, 18, 130, EDGE, METAL, 1), rect(rx - 26, 96, 4, 118, AMB.base, AMB.tint, 1));
  s.push(rect(rx + 26, 90, 18, 130, EDGE, METAL, 1), rect(rx + 22, 96, 4, 118, AMB.base, AMB.tint, 1));
  s.push(leader(rx - 24, 214, 200, 250, 'Pad lining', AMB.lt, 'end', 'minimum per maker'));
  // caliper body (floating) wrapping around
  s.push(shape(`M${rx + 44} 70 H${rx + 80} V240 H${rx - 120} V70 H${rx - 44} V84 H${rx - 106} V226 H${rx + 66} V84 H${rx + 44} Z`, BODY2, EDGE, 1));
  // piston
  s.push(rect(rx - 100, 110, 52, 90, INK2, BODY, 1), rect(rx - 104, 106, 6, 98, GRN.base, GRN.tint, 1), leader(rx - 101, 210, 120, 280, 'Square-cut seal', GRN.lt, 'end', 'retracts piston'));
  s.push(pipe(`M${rx - 160} 155 H${rx - 106}`, BLU.base, 2, true), mono(rx - 165, 148, 'fluid', BLU.lt, 'end', 7.5));
  s.push(leader(rx - 74, 110, 140, 90, 'Piston', MUTED, 'end'));
  s.push(leader(rx + 80, 160, 440, 150, 'Caliper slides on pins', MUTED, 'start', 'clean and lube'));
  // measurements
  s.push(dim(rx - 22, 340, rx + 22, 340, 'thickness', BLU.lt));
  s.push(gauge(rx + 120, 300, 16, 0.4, BLU.lt), ln(`M${rx + 104} 300 H${rx + 22}`, BLU.base, 1), mono(rx + 140, 300, 'runout', BLU.lt, 'start', 7.5));
  s.push(notes(560, 40, 'Rotor and caliper checks', [
    'Thickness at 8+ points: not below the minimum cast on the rotor.',
    'Thickness variation (parallelism): causes pedal pulsation.',
    'Lateral runout with a dial indicator, wheel nuts torqued.',
    'Pins free; piston returns; no leaks at the seal or boot.',
    'Replace pads as axle sets; bleed after opening the system.',
  ], 340));
  return s.join('');
})(), legend(0, 0, [[BLU.base, 'brake fluid · measurement'], [AMB.base, 'friction', 'box'], [GRN.base, 'seal', 'box']], 18), 'Section · simplified');

// ---------- Powertrain ----------

export const AMT = sheet({ id: 'amt-layout', code: 'PT·05', w: 920, h: 400, title: 'Automated manual transmission · actuators, sensors and controls' }, (() => {
  const s: string[] = [];
  s.push(comp(30, 140, 130, 80, 'Engine', { tag: 'ECM', spec: 'torque on request' }));
  s.push(comp(200, 140, 90, 80, 'Clutch', { spec: 'automated' }));
  s.push(rect(320, 120, 340, 120, EDGE, BODY, 1), mono(490, 184, 'Gearbox (constant mesh, unsynchronised)', INK2, 'middle', 8));
  s.push(comp(700, 140, 110, 80, 'Output', { spec: 'to driveshaft' }));
  s.push(ln('M160 180 H200 M290 180 H320 M660 180 H700', INK2, 5));
  // actuators on top
  s.push(comp(340, 40, 140, 50, 'X-Y shift actuator', { c: AMB.base, spec: 'air or electric' }), comp(500, 40, 140, 50, 'Range / splitter', { c: AMB.base }));
  s.push(comp(200, 40, 110, 50, 'Clutch actuator', { c: AMB.base }));
  s.push(pipe('M410 90 V120', AMB.base, 2, true), pipe('M570 90 V120', AMB.base, 2, true), pipe('M255 90 V140', AMB.base, 2, true));
  s.push(comp(350, 260, 120, 44, 'Inertia brake', { spec: 'slows countershaft', c: AMB.base }), pipe('M410 260 V240', AMB.base, 2, true));
  // sensors
  [[340, 'input speed'], [520, 'countershaft speed'], [640, 'output speed']].forEach(([x, t]) => {
    s.push(circ(+x, 232, 6, BLU.base, BG, 1.25), mono(+x + 10, 252, String(t), BLU.lt, 'start', 7.5));
  });
  // TCU
  s.push(comp(560, 300, 150, 56, 'TCU', { tag: 'TCM', spec: 'shift strategy', c: BLU.base }));
  s.push(pipe('M560 328 H475', BLU.base, 1, false, '3 3'), pipe('M710 328 H880 V20 H95 V136', BLU.base, 1, false, '3 3'), mono(880, 14, 'J1939 CAN: torque and speed requests', BLU.lt, 'end', 7.5));
  s.push(comp(760, 250, 120, 44, 'Shift selector', { spec: 'D · N · R · M' }));
  s.push(notes(30, 300, 'Shift sequence', ['TCU asks ECM to cut torque.', 'Actuator pulls neutral; engine or brake matches speed.', 'Next gear engaged; torque restored.'], 300));
  return s.join('');
})(), legend(0, 0, [[INK2, 'mechanical drive'], [AMB.base, 'actuators', 'box'], [BLU.base, 'sensors and data', 'dash']], 18), 'Block diagram · layout varies by maker');

export const PTO = sheet({ id: 'pto-types', code: 'PT·06', w: 920, h: 420, title: 'Power take-off types and where they are driven from' }, (() => {
  const s: string[] = [];
  s.push(comp(30, 120, 140, 90, 'Engine', { spec: 'front / flywheel PTO' }), comp(200, 120, 70, 90, 'Clutch'));
  s.push(rect(300, 110, 230, 110, EDGE, BODY, 1), mono(415, 102, 'Transmission', INK2, 'middle', 8.5));
  s.push(`<path d="M330 150 h40 v30 h-40 z" fill="${BODY2}" stroke="${DIM}"/>`, mono(350, 196, 'countershaft gear', DIM, 'middle', 7));
  s.push(ln('M170 165 H200 M270 165 H300 M530 165 H760', INK2, 5));
  s.push(comp(760, 125, 130, 80, 'Drive axles'));
  // side mount PTO
  s.push(comp(320, 240, 120, 56, 'Side-mount PTO', { spec: '6- or 8-bolt opening', c: BLU.base }), pipe('M350 180 V240', BLU.base, 2, true));
  s.push(comp(320, 330, 120, 44, 'Hydraulic pump', { c: AMB.base }), pipe('M380 296 V330', AMB.base, 2, true));
  // rear-mount and split shaft
  s.push(comp(560, 240, 140, 56, 'Split-shaft PTO', { spec: 'in the driveshaft', c: BLU.base }), pipe('M630 165 V240', BLU.base, 2, true));
  s.push(comp(30, 240, 140, 56, 'Front crank PTO', { spec: 'engine speed', c: BLU.base }), pipe('M100 210 V240', BLU.base, 2, true));
  s.push(notes(560, 320, 'Speed and torque', ['PTO speed = engine rpm × PTO ratio (maker table).', 'Check the opening torque rating for the job.', 'Interlocks: neutral, brake set, engine speed limit.'], 330));
  s.push(mono(30, 30, 'Engagement: air shift, cable, or hot-shift wet clutch. Live PTOs run with the clutch released.', MUTED, 'start', 8));
  return s.join('');
})(), legend(0, 0, [[INK2, 'driveline'], [BLU.base, 'PTO drive', 'box'], [AMB.base, 'driven equipment', 'box']], 18), 'Block diagram');

// ---------- Engine ----------

export const PERF_FLOW = sheet({ id: 'perf-flow', code: 'ENG·12', w: 920, h: 430, title: 'Low power complaint · diagnostic order' }, (() => {
  const s: string[] = [];
  const steps: [string, string][] = [
    ['1 Verify', 'road test, load, conditions'],
    ['2 Codes', 'active, inactive, freeze frame'],
    ['3 Basics', 'fuel level, filters, air filter, leaks'],
    ['4 Air', 'restriction, boost, CAC leaks'],
    ['5 Fuel', 'supply pressure, restriction, rail'],
    ['6 Exhaust', 'back pressure, DPF ΔP, EGR'],
    ['7 Engine', 'balance, compression, blow-by'],
    ['8 Prove', 'repeat road test, clear codes'],
  ];
  steps.forEach(([t, d], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 20 + col * 225, y = 40 + row * 150;
    s.push(comp(x, y, 190, 70, t, { spec: d, c: i === 7 ? GRN.base : i < 3 ? BLU.base : EDGE, align: 'start' }));
    if (col < 3) s.push(arrow(`M${x + 190} ${y + 35} H${x + 222}`, INK2, 1.25));
  });
  s.push(arrow('M770 110 V140 H115 V186', INK2, 1.25));
  s.push(notes(20, 300, 'Live data to compare with spec at full load', ['Boost pressure and intake temperature.', 'Fuel rail pressure: actual versus desired.', 'Percent load, torque limit reason, derate status.', 'DPF differential pressure and EGR position.'], 440));
  s.push(notes(500, 300, 'Habits', ['Cheapest and most likely first.', 'One change at a time.', 'Record what you found, not only what you replaced.'], 380));
  return s.join('');
})(), legend(0, 0, [[BLU.base, 'always first', 'box'], [GRN.base, 'always last', 'box']], 18), 'Flow chart');

export const EMISSIONS_TIMELINE = sheet({ id: 'emissions-timeline', code: 'FUEL·04', w: 920, h: 400, title: 'US heavy-duty highway limits and the technology that followed' }, (() => {
  const s: string[] = [];
  const x0 = 80, x1 = 880, y0 = 250, Y = (g: number) => y0 - g * 33;
  const X = (yr: number) => x0 + ((yr - 1988) / 24) * (x1 - x0);
  s.push(ln(`M${x0} ${y0} H${x1} M${x0} ${y0} V${Y(6.5)}`, EDGE, 1));
  [0, 1, 2, 3, 4, 5, 6].forEach((g) => s.push(val(x0 - 8, Y(g) + 3, String(g), MUTED, 'end', 9), ln(`M${x0} ${Y(g)} H${x1}`, HAIR, 0.5)));
  s.push(mono(20, Y(6.5) - 6, 'NOx g/bhp-hr', RED.lt, 'start', 7.5));
  [1990, 1994, 1998, 2002, 2007, 2010].forEach((yr) => s.push(val(X(yr), y0 + 14, String(yr), MUTED, 'middle', 9)));
  const nox: [number, number][] = [[1990, 6.0], [1991, 5.0], [1998, 4.0], [2004, 2.4], [2007, 1.2], [2010, 0.2], [2012, 0.2]];
  let d = '';
  nox.forEach(([yr, g], i) => { d += i ? ` H${X(yr)} V${Y(g)}` : `M${X(yr)} ${Y(g)}`; });
  s.push(ln(d, RED.base, 2));
  s.push(val(X(1990) + 4, Y(6.0) - 6, '6.0', RED.lt), val(X(1991) + 4, Y(5.0) - 6, '5.0', RED.lt), val(X(1998) + 4, Y(4.0) - 6, '4.0', RED.lt), val(X(2004) + 4, Y(2.4) - 6, '2.4 (NOx+NMHC)', RED.lt), val(X(2010) + 4, Y(0.2) - 6, '0.20', RED.lt));
  s.push(mono(X(2007) + 50, Y(1.2) - 8, '2007–09 phase-in, ≈1.2 typical', DIM, 'middle', 7));
  // PM markers
  s.push(mono(X(1994), Y(6.9), 'PM 0.10', AMB.lt, 'middle', 7.5), mono(X(2007), Y(6.9), 'PM 0.01', AMB.lt, 'middle', 7.5), ln(`M${X(1994)} ${Y(6.7)} V${y0}`, AMB.base, 0.75, { dash: '2 3' }), ln(`M${X(2007)} ${Y(6.7)} V${y0}`, AMB.base, 0.75, { dash: '2 3' }));
  // tech bands
  const bands: [number, number, string, string][] = [[1988, 1994, 'mechanical pumps common', GRN.base], [1991, 2004, 'electronic injection, timing control', BLU.base], [2002, 2012, 'cooled EGR, VGT', AMB.base], [2007, 2012, 'DPF', AMB.base], [2010, 2012, 'SCR + DEF', RED.base]];
  bands.forEach(([a, b, t, c], i) => { const y = y0 + 30 + i * 14; s.push(rect(X(a), y, X(b) - X(a), 9, c, BG, 1), mono(X(a) + 4, y + 7.5, t, c === GRN.base ? GRN.lt : INK2, 'start', 7)); });
  return s.join('');
})(), legend(0, 0, [[RED.base, 'NOx limit'], [AMB.base, 'PM limit year', 'dash']], 18), 'Simplified · 40 CFR 86 and 1036');

// ---------- Electrical and HVAC ----------

export const AC_CLUTCH = sheet({ id: 'ac-clutch-circuit', code: 'HVAC·03', w: 920, h: 400, title: 'A/C compressor clutch control · switches, relay and protection' }, (() => {
  const s: string[] = [];
  s.push(comp(20, 40, 110, 50, 'Fuse', { spec: 'ignition feed', c: AMB.base }));
  s.push(comp(170, 40, 140, 50, 'HVAC control', { spec: 'A/C request' }));
  s.push(comp(350, 40, 130, 50, 'Low-pressure switch', { spec: 'opens ≈ 25 psi', c: BLU.base }));
  s.push(comp(520, 40, 130, 50, 'High-pressure switch', { spec: 'opens ≈ 350–400 psi', c: RED.base }));
  s.push(comp(690, 40, 110, 50, 'Thermostat', { spec: 'evaporator freeze' }));
  s.push(pipe('M130 65 H170 M310 65 H350 M480 65 H520 M650 65 H690', AMB.base, 2));
  s.push(rect(690, 150, 140, 90, EDGE, BODY, 1), mono(760, 142, 'clutch relay', INK2, 'middle', 8));
  s.push(coil(720, 170, 222, 10, 4, AMB.base), mono(736, 200, '86–85', DIM, 'start', 7.5), ln('M790 222 L812 180', AMB.base, 2), mono(816, 176, '87', DIM, 'start', 7.5), mono(816, 230, '30', DIM, 'start', 7.5));
  s.push(pipe('M800 65 H850 V110 H720 V170', AMB.base, 2), ln('M720 222 V250', INK2, 1.5), ground(720, 250));
  s.push(pipe('M812 240 V280 H880 V30 H75 V40', RED.base, 2, false, '6 3'), mono(880, 24, 'fused battery feed to 30', RED.lt, 'end', 7.5));
  s.push(pipe('M812 180 H860 V330 H560', AMB.base, 2.5));
  // compressor clutch coil with diode
  s.push(circ(500, 330, 34, EDGE, BODY, 1), circ(500, 330, 22, AMB.base, 'none', 1), mono(500, 380, 'compressor clutch coil', INK2, 'middle', 8));
  s.push(ln('M534 330 H560', AMB.base, 2.5), ln('M466 330 H430 V350', INK2, 1.5), ground(430, 350));
  s.push(shape('M470 290 l10 -12 l10 12 z', 'none', GRN.base, 1.25), ln('M470 278 h20', GRN.base, 1.25), mono(480, 270, 'suppression diode', GRN.lt, 'middle', 7.5));
  s.push(notes(20, 140, 'Diagnose a clutch that will not engage', [
    'Check refrigerant charge first; a low charge opens the low-pressure switch.',
    'Command the clutch or jump the relay: does the coil pull in?',
    'Voltage at the coil and its ground while commanded.',
    'Coil resistance (typically a few ohms); air gap per maker.',
  ], 600));
  return s.join('');
})(), legend(0, 0, [[AMB.base, 'switched 12/24 V'], [RED.base, 'battery feed', 'dash'], [BLU.base, 'low side switch', 'box'], [RED.base, 'high side switch', 'box']], 18), 'Typical circuit · many trucks route the request through the ECM');

// ---------- PMI ----------

export const PM_WALK = sheet({ id: 'pm-walkaround', code: 'PMI·04', w: 920, h: 460, title: 'Structured PM inspection · the same order every time' }, (() => {
  const s: string[] = [];
  // tractor plan view
  s.push(rect(140, 120, 120, 150, EDGE, BODY, 1), mono(200, 200, 'cab', INK2, 'middle', 8));
  s.push(rect(60, 140, 80, 110, EDGE, BODY2, 1), mono(100, 200, 'engine', DIM, 'middle', 7.5));
  s.push(rect(260, 150, 520, 90, EDGE, BODY, 1), centre('M40 195 H880'));
  s.push(rect(640, 150, 80, 90, AMB.base, 'none', 1), mono(680, 200, '5th wheel', AMB.lt, 'middle', 7.5));
  [[110, 120], [110, 270], [600, 150], [600, 240], [720, 150], [720, 240]].forEach(([x, y]) => s.push(rect(x - 22, y - 14, 44, 28, EDGE, BG, 1)));
  const st: [number, number, string][] = [
    [200, 70, 'In cab: gauges, lamps, horn, wipers, mirrors, belts, air build-up'],
    [40, 110, 'Engine bay: fluids, belts, hoses, leaks, wiring'],
    [110, 320, 'Left steer: tire, wheel, hub, brake, steering'],
    [420, 320, 'Left side: tanks, fuel, battery box, frame, lines'],
    [700, 320, 'Left drives: tires, hubs, brakes, suspension, slack stroke'],
    [820, 195, 'Rear: lamps, gladhands, 5th wheel, mud flaps'],
    [700, 70, 'Right drives and right side'],
    [400, 70, 'Underneath: driveline, exhaust, air leaks, drain tanks'],
  ];
  st.forEach(([x, y, t], i) => {
    s.push(balloon(x, y, i + 1, i === 0 ? BLU.lt : INK2));
  });
  s.push(arrow('M200 82 L60 110', DIM, 0.75, '2 3'), arrow('M48 118 L104 306', DIM, 0.75, '2 3'), arrow('M122 320 L408 320', DIM, 0.75, '2 3'), arrow('M432 320 L688 320', DIM, 0.75, '2 3'), arrow('M712 316 L812 204', DIM, 0.75, '2 3'), arrow('M816 186 L710 76', DIM, 0.75, '2 3'), arrow('M688 70 L412 70', DIM, 0.75, '2 3'));
  st.forEach(([, , t], i) => {
    const x = 20 + (i % 2) * 450, y = 370 + Math.floor(i / 2) * 20;
    s.push(val(x, y, String(i + 1).padStart(2, '0'), i === 0 ? BLU.lt : DIM, 'start', 9), sans(x + 24, y, t, INK2, 'start', 10.5));
  });
  return s.join('');
})(), legend(0, 0, [[INK2, 'station', 'dot'], [DIM, 'walk order', 'dash']], 18), 'Plan view');

export const CAB_CHECK = sheet({ id: 'cab-inspection', code: 'PMI·05', w: 920, h: 380, title: 'In-cab inspection · what to check from the driver seat' }, (() => {
  const s: string[] = [];
  // windshield and dash outline
  s.push(shape('M60 40 L860 40 L820 150 L100 150 Z', BLU.tint, EDGE, 1), mono(460, 30, 'windshield: cracks in the wiper sweep, chips', BLU.lt, 'middle', 7.5));
  s.push(ln('M300 140 L380 80 M540 140 L620 80', INK2, 2), mono(460, 100, 'wipers and washers', INK2, 'middle', 8));
  s.push(rect(60, 160, 800, 120, EDGE, BODY, 1));
  s.push(gauge(160, 215, 30, 0.82, GRN.lt, 'primary air'), gauge(240, 215, 30, 0.8, RED.lt, 'secondary air'));
  s.push(gauge(340, 215, 30, 0.45, INK, 'oil pressure'), gauge(420, 215, 30, 0.5, INK, 'coolant temp'));
  s.push(rect(480, 190, 130, 50, EDGE, BG, 1), ...[0, 1, 2, 3, 4, 5].map((i) => circ(498 + i * 19, 215, 6, i < 2 ? AMB.base : i < 4 ? RED.base : GRN.base, BG, 1.25)), mono(545, 254, 'warning lamps · bulb check', MUTED, 'middle', 7.5));
  s.push(rect(650, 190, 60, 50, AMB.base, BG, 1), mono(680, 218, 'park', AMB.lt, 'middle', 8), rect(730, 190, 60, 50, RED.base, BG, 1), mono(760, 218, 'trailer', RED.lt, 'middle', 8));
  s.push(mono(720, 254, 'brake valves', MUTED, 'middle', 7.5));
  s.push(notes(60, 300, 'Also check', ['Horn, defroster and heater, seat and belts, steering free play, mirrors adjusted.', 'Fire extinguisher charged and mounted; three warning triangles; spare fuses if required.'], 800));
  return s.join('');
})(), legend(0, 0, [[GRN.base, 'primary air'], [RED.base, 'secondary air · warnings'], [AMB.base, 'caution lamps', 'box']], 18), 'Driver view · simplified');

export const BELT = sheet({ id: 'belt-inspection', code: 'PMI·06', w: 920, h: 400, title: 'Accessory belt · routing, tensioner and wear signs' }, (() => {
  const s: string[] = [];
  const P: [number, number, number, string, string][] = [
    [200, 280, 54, 'Crankshaft', INK2], [120, 120, 34, 'Alternator', INK2], [260, 80, 40, 'Fan / hub', INK2],
    [360, 170, 30, 'A/C compressor', INK2], [330, 270, 22, 'Tensioner', AMB.base],
  ];
  P.forEach(([x, y, r, t, c]) => s.push(circ(x, y, r, c, BODY, 1), circ(x, y, 4, DIM, BG, 1), mono(x, y + r + 12, t, c === AMB.base ? AMB.lt : MUTED, 'middle', 7.5)));
  s.push(ln('M146 297 L96 136 M106 91 L232 52 M298 92 L388 160 M378 194 L348 258 M334 292 L226 328', INK, 3));
  s.push(ln('M330 270 L380 330', AMB.base, 3), circ(380, 330, 8, AMB.base, BG, 1.25), mono(390, 346, 'arm · indicator in range', AMB.lt, 'start', 7.5));
  // wear signs panel
  s.push(mono(480, 20, 'Belt rib section · replace if you see these', INK2, 'start', 8.5));
  const panels: [string, string][] = [['Cracks across ribs', 'many per inch'], ['Chunks missing', 'rib pieces gone'], ['Glazed sides', 'shiny, slipping'], ['Worn ribs', 'gauge drops in']];
  panels.forEach(([t, d], i) => {
    const x = 480 + (i % 2) * 210, y = 40 + Math.floor(i / 2) * 120;
    s.push(rect(x, y, 190, 100, EDGE, BG, 1));
    let rib = `M${x + 15} ${y + 30} `;
    for (let k = 0; k < 6; k++) rib += `l10 30 l10 -30 `;
    s.push(ln(`M${x + 15} ${y + 30} H${x + 135}`, INK2, 1.5), ln(rib, i === 3 ? RED.base : INK2, 1.5));
    if (i === 0) [0, 1, 2, 3].forEach((k) => s.push(ln(`M${x + 25 + k * 30} ${y + 36} l6 14`, RED.base, 1.25)));
    if (i === 1) s.push(shape(`M${x + 55} ${y + 30} l10 30 l10 -30 z`, BG, RED.base, 1.25));
    if (i === 2) s.push(ln(`M${x + 15} ${y + 30} l10 30 M${x + 35} ${y + 30} l10 30`, AMB.base, 3));
    s.push(sans(x + 12, y + 80, t, INK, 'start', 11, 500), mono(x + 178, y + 80, d, MUTED, 'end', 7.5));
  });
  s.push(notes(480, 300, 'Also', ['Spin idler and tensioner pulleys by hand: no noise or wobble.', 'Check alignment; oil or coolant on a belt means fix the leak.'], 420));
  return s.join('');
})(), legend(0, 0, [[INK, 'belt'], [AMB.base, 'automatic tensioner'], [RED.base, 'failure sign']], 18), 'Front view · example routing');

export const COOLANT_CHART = sheet({ id: 'coolant-chart', code: 'PMI·07', w: 920, h: 380, title: 'Ethylene glycol coolant · freeze protection by concentration' }, (() => {
  const s: string[] = [];
  const x0 = 90, x1 = 620, y0 = 40, y1 = 300;
  const X = (p: number) => x0 + (p / 60) * (x1 - x0), Y = (f: number) => y0 + ((40 - f) / 110) * (y1 - y0);
  s.push(ln(`M${x0} ${y0} V${y1} H${x1}`, EDGE, 1));
  [40, 20, 0, -20, -40, -60].forEach((f) => s.push(val(x0 - 8, Y(f) + 3, `${f} °F`, MUTED, 'end', 9), ln(`M${x0} ${Y(f)} H${x1}`, HAIR, 0.5)));
  [0, 10, 20, 30, 40, 50, 60].forEach((p) => s.push(val(X(p), y1 + 14, `${p}%`, MUTED, 'middle', 9)));
  s.push(mono((x0 + x1) / 2, y1 + 30, 'glycol by volume', MUTED, 'middle', 7.5));
  const pts: [number, number][] = [[0, 32], [10, 25], [20, 16], [30, 4], [40, -12], [50, -34], [60, -62]];
  s.push(ln(pts.map(([p, f], i) => `${i ? 'L' : 'M'}${X(p)} ${Y(f)}`).join(' '), BLU.base, 2));
  pts.forEach(([p, f]) => s.push(dot(X(p), Y(f), 3, BLU.lt)));
  s.push(rect(X(40), y0, X(60) - X(40), y1 - y0, GRN.base, 'none', 1), mono(X(50), y0 + 14, 'typical 40–60 %', GRN.lt, 'middle', 7.5));
  s.push(val(X(50) + 8, Y(-34) + 4, '50%: −34 °F', INK2), val(X(60) - 8, Y(-62) + 16, '60%: −62 °F', INK2, 'end'));
  s.push(notes(660, 50, 'Use', ['Test with a refractometer for EG or PG.', 'Most makers: 40–60 % glycol.', 'Above about 60 %: no better protection,', 'and heat transfer gets worse.', 'Use premixed or distilled water.'], 240));
  return s.join('');
})(), legend(0, 0, [[BLU.base, 'freeze point'], [GRN.base, 'typical range', 'box']], 18), 'Approximate values · check the coolant maker\'s chart');

void [METAL, dot, centre, INK, RED, val];
