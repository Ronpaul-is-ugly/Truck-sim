// Bench circuits for the Circuits page: each is a small truck circuit the student powers, changes and measures.
// A circuit is data: node positions for the drawing (a 800 × 380 schematic), a builder that turns the student's
// settings into parts for the solver, probe points, questions checked against the solver, and faults a mystery
// job can hide. Every wire segment is a part with a little resistance, so faults can sit anywhere and the amp
// clamp can go around any segment.
import type { Node, Part } from './solver';

export interface Param {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit: string;
  /** Named presets shown as buttons (value, label). */
  presets?: [number, string][];
}
export interface Toggle { id: string; label: string; on: string; off: string; value: boolean }

/** Fault operations applied to the built parts. */
export type FaultOp =
  | { op: 'ohms'; part: string; add: number }
  | { op: 'open'; part: string }
  | { op: 'short'; node: Node; to: Node; ohms?: number }
  | { op: 'jam'; part: string }
  | { op: 'volts'; part: string; volts: number };

export interface BenchFault {
  id: string;
  label: string;
  ops: FaultOp[];
  /** What the student should find with the meter: the tell-tale reading. */
  tell: string;
}

export interface LabQuestion {
  q: string;
  unit: string;
  /** Correct value from the solved circuit (sol.parts[id].i etc.) and the settings. */
  calc: (r: { i: (id: string) => number; v: (n: Node) => number; vd: (id: string) => number; pw: (id: string) => number }, p: Record<string, number>) => number;
  /** Allowed error, fraction of the answer (default 5 %). */
  tol?: number;
}

export interface BenchCircuit {
  id: string;
  title: string;
  short: string;
  /** Course lesson id that teaches it. */
  lesson: string;
  intro: string;
  params: Param[];
  toggles: Toggle[];
  /** Positions of the nodes on the schematic (x, y in a 800 × 380 box). 'g' (ground) has none. */
  pos: Record<Node, [number, number]>;
  /** Probe points the student can put a lead on, with a tag. */
  points: { node: Node; tag: string }[];
  /** Friendly names for parts (shown on the clamp and in the log). Parts not named are plain wire segments. */
  names: Record<string, string>;
  build: (p: Record<string, number>, t: Record<string, boolean>) => Part[];
  /** Ids of the parts that are the power source: removed when the battery is disconnected. */
  sources: string[];
  tryThis: string[];
  questions: LabQuestion[];
  faults: BenchFault[];
  /** Vertical parts whose label goes on the left of the drawing (default right). */
  labLeft?: string[];
  /** Dashed boxes drawn around groups (relay, ECM, sensor): [x, y, w, h, label]. */
  boxes?: [number, number, number, number, string][];
}

const W = (id: string, a: Node, b: Node, ohms = 0.002): Part => ({ kind: 'wire', id, a, b, ohms });
const G = (id: string, a: Node, ohms = 0.002): Part => ({ kind: 'wire', id, a, b: 'g', ohms });
const BAT = (id: string, a: Node, b: Node, volts: number, rInt = 0.01): Part => ({ kind: 'battery', id, a, b, volts, rInt });

/** Coolant temperature sensor: NTC thermistor, B-parameter model. Typical teaching values. */
export const CTS = { r25: 2000, beta: 3600, pullUp: 2490 };
export const ctsOhms = (c: number) => CTS.r25 * Math.exp(CTS.beta * (1 / (c + 273.15) - 1 / 298.15));
/** What the ECM calculates from the CTS signal voltage (inverts the divider and the NTC curve). */
export function ctsFromVolts(v: number, vref = 5): number | null {
  if (v <= 0.05 || v >= vref - 0.05) return null;
  const r = (CTS.pullUp * v) / (vref - v);
  return 1 / (Math.log(r / CTS.r25) / CTS.beta + 1 / 298.15) - 273.15;
}
/** Accelerator pedal sensor: 5 kΩ track, wiper travels 10–90 % of it (0.5–4.5 V). */
export const APS = { track: 5000, pullDown: 100000 };

export const BENCH: BenchCircuit[] = [
  // ------------------------------------------------------------------ 1 · Ohm's law
  {
    id: 'ohm', title: "Ohm's law and Watt's law", short: "Ohm's law", lesson: 'elec-ohm',
    intro: 'One battery, one switch, one resistor. Change the voltage and the resistance and watch the current and the heat. Every reading obeys V = I × R and P = V × I.',
    params: [
      { id: 'v', label: 'Battery', min: 0, max: 28, step: 0.1, value: 12.6, unit: 'V', presets: [[12.6, '12 V system'], [25.2, '24 V system']] },
      { id: 'r', label: 'R1 resistance', min: 0.5, max: 100, step: 0.5, value: 6, unit: 'Ω' },
    ],
    toggles: [{ id: 's1', label: 'Switch S1', on: 'Closed', off: 'Open', value: true }],
    pos: { bp: [120, 80], bn: [120, 300], s1a: [260, 80], s1b: [330, 80], t1: [560, 80], t2: [560, 300] },
    points: [{ node: 'bp', tag: 'B+' }, { node: 's1b', tag: 'S1 out' }, { node: 't1', tag: 'R1 top' }, { node: 't2', tag: 'R1 bottom' }, { node: 'bn', tag: 'B−' }],
    names: { bat: 'Battery', s1: 'Switch S1', r1: 'Resistor R1 (50 W)', w1: 'Wire B+ to S1', w2: 'Wire S1 to R1', w3: 'Ground wire R1 to B−' },
    sources: ['bat'],
    build: (p, t) => [
      BAT('bat', 'bp', 'bn', p.v), W('w1', 'bp', 's1a'), { kind: 'switch', id: 's1', a: 's1a', b: 's1b', closed: t.s1 }, W('w2', 's1b', 't1'),
      { kind: 'res', id: 'r1', a: 't1', b: 't2', ohms: p.r, watts: 50 }, W('w3', 't2', 'bn'), G('gb', 'bn'),
    ],
    tryThis: [
      'Measure volts across R1 (red on R1 top, black on R1 bottom) and clamp the current. Divide: V ÷ I gives the resistance you set.',
      'Double the voltage to the 24 V preset. The current doubles too: resistance did not change.',
      'Halve the resistance. The current doubles and the power (heat) doubles. Set R1 to 1 Ω on 24 V and the resistor cooks: P = V²/R.',
      'Open S1. The current stops, and the full battery voltage appears across the open switch.',
      'Disconnect the battery and measure R1 with the ohmmeter. With the battery connected the meter refuses: never measure ohms on a live circuit.',
    ],
    questions: [
      { q: 'Measure the current through R1. Enter it in amps.', unit: 'A', calc: (r) => Math.abs(r.i('r1')) },
      { q: 'What power is R1 turning into heat right now?', unit: 'W', calc: (r) => Math.abs(r.pw('r1')) },
      { q: 'Using only your two readings, what is R1 (V ÷ I)?', unit: 'Ω', calc: (_r, p) => p.r, tol: 0.06 },
    ],
    faults: [
      { id: 'r1open', label: 'R1 burned open', ops: [{ op: 'open', part: 'r1' }], tell: 'No current. Battery voltage across R1 top to bottom; R1 reads OL with the battery off.' },
      { id: 'sw', label: 'Switch contacts burned (high resistance)', ops: [{ op: 'ohms', part: 's1', add: 1.5 }], tell: 'Several volts dropped across the closed switch (S1 in to S1 out) and less current than V ÷ R1 predicts.' },
      { id: 'gnd', label: 'Corroded ground wire', ops: [{ op: 'ohms', part: 'w3', add: 1.2 }], tell: 'Volts from R1 bottom to B− is well above zero while current flows.' },
    ],
  },
  // ------------------------------------------------------------------ 2 · Series
  {
    id: 'series', title: 'Series circuit', short: 'Series', lesson: 'elec-circuits',
    intro: 'Three resistors in one path. The same current goes through all of them; the battery voltage is shared out in proportion to each resistance; the drops add up to the source.',
    params: [
      { id: 'v', label: 'Battery', min: 0, max: 28, step: 0.1, value: 12, unit: 'V', presets: [[12, '12 V'], [24, '24 V']] },
      { id: 'r1', label: 'R1', min: 1, max: 50, step: 1, value: 2, unit: 'Ω' },
      { id: 'r2', label: 'R2', min: 1, max: 50, step: 1, value: 4, unit: 'Ω' },
      { id: 'r3', label: 'R3', min: 1, max: 50, step: 1, value: 6, unit: 'Ω' },
    ],
    toggles: [],
    pos: { bp: [100, 80], bn: [100, 300], n0: [170, 80], n1: [330, 80], n2: [490, 80], n3: [650, 80], n4: [720, 80], n5: [720, 300] },
    points: [{ node: 'bp', tag: 'B+' }, { node: 'n1', tag: 'A' }, { node: 'n2', tag: 'B' }, { node: 'n3', tag: 'C' }, { node: 'bn', tag: 'B−' }],
    names: { bat: 'Battery', r1: 'R1', r2: 'R2', r3: 'R3', w0: 'Feed wire', w5: 'Return wire' },
    sources: ['bat'],
    build: (p) => [
      BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 'n0'),
      { kind: 'res', id: 'r1', a: 'n0', b: 'n1', ohms: p.r1, watts: 100 }, { kind: 'res', id: 'r2', a: 'n1', b: 'n2', ohms: p.r2, watts: 100 },
      { kind: 'res', id: 'r3', a: 'n2', b: 'n3', ohms: p.r3, watts: 100 }, W('w3', 'n3', 'n4'), W('w4', 'n4', 'n5'), W('w5', 'n5', 'bn'), G('gb', 'bn'),
    ],
    tryThis: [
      'Clamp each resistor in turn. The current is the same everywhere in a series circuit.',
      'Measure the drop across R1 (B+ to A), R2 (A to B) and R3 (B to C). Add them: they equal the battery voltage (Kirchhoff\'s voltage law).',
      'Make R2 much bigger. Its share of the voltage goes up and the current for everything goes down.',
      'Put the black lead on B− and walk the red lead along B+, A, B, C. The voltage steps down at each resistor.',
    ],
    questions: [
      { q: 'What is the total resistance of the circuit?', unit: 'Ω', calc: (_r, p) => p.r1 + p.r2 + p.r3, tol: 0.03 },
      { q: 'Measure the circuit current.', unit: 'A', calc: (r) => Math.abs(r.i('r1')) },
      { q: 'What voltage is dropped across R2?', unit: 'V', calc: (r) => Math.abs(r.vd('r2')) },
    ],
    faults: [
      { id: 'r2open', label: 'R2 open', ops: [{ op: 'open', part: 'r2' }], tell: 'Zero current everywhere. Full battery voltage appears across R2 (A to B); 0 V across R1 and R3.' },
      { id: 'r3short', label: 'R3 shorted (bridged)', ops: [{ op: 'short', node: 'n2', to: 'n3', ohms: 0.01 }], tell: 'Near 0 V across R3; current rises because total resistance fell to R1 + R2.' },
    ],
  },
  // ------------------------------------------------------------------ 3 · Parallel
  {
    id: 'parallel', title: 'Parallel circuit · lamps on one fuse', short: 'Parallel', lesson: 'elec-circuits',
    intro: 'A headlamp, a stop lamp and a marker lamp, each on its own branch and switch, fed through one 15 A fuse. Each branch gets full voltage; the branch currents add up in the fuse.',
    params: [
      { id: 'v', label: 'Battery', min: 0, max: 28, step: 0.1, value: 12.6, unit: 'V', presets: [[12.6, '12 V'], [25.2, '24 V (wrong lamps!)']] },
    ],
    toggles: [
      { id: 's1', label: 'Headlamp switch', on: 'On', off: 'Off', value: true },
      { id: 's2', label: 'Stop lamp switch', on: 'On', off: 'Off', value: true },
      { id: 's3', label: 'Marker switch', on: 'On', off: 'Off', value: true },
    ],
    pos: {
      bp: [80, 70], bn: [80, 320], f0: [140, 70], f1: [240, 70], j1: [330, 70], j2: [490, 70], j3: [650, 70],
      a1: [330, 150], a2: [490, 150], a3: [650, 150], k1: [330, 320], k2: [490, 320], k3: [650, 320], h1: [330, 175], h2: [490, 175], h3: [650, 175],
    },
    points: [{ node: 'bp', tag: 'B+' }, { node: 'f1', tag: 'Fuse out' }, { node: 'h1', tag: 'L1 +' }, { node: 'h2', tag: 'L2 +' }, { node: 'h3', tag: 'L3 +' }, { node: 'k1', tag: 'L1 −' }, { node: 'k3', tag: 'L3 −' }, { node: 'bn', tag: 'B−' }],
    names: { bat: 'Battery', f: 'Fuse F1 15 A', l1: 'L1 headlamp 55 W', l2: 'L2 stop lamp 27 W', l3: 'L3 marker 5 W', w0: 'Feed B+ to fuse', wr: 'Ground return to B−', s1: 'Headlamp switch', s2: 'Stop switch', s3: 'Marker switch' },
    sources: ['bat'],
    build: (p, t) => [
      BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 'f0'), { kind: 'fuse', id: 'f', a: 'f0', b: 'f1', amps: 15 }, W('wf', 'f1', 'j1'), W('wj2', 'j1', 'j2'), W('wj3', 'j2', 'j3'),
      { kind: 'switch', id: 's1', a: 'j1', b: 'a1', closed: t.s1 }, { kind: 'switch', id: 's2', a: 'j2', b: 'a2', closed: t.s2 }, { kind: 'switch', id: 's3', a: 'j3', b: 'a3', closed: t.s3 },
      W('wa1', 'a1', 'h1'), W('wa2', 'a2', 'h2'), W('wa3', 'a3', 'h3'),
      { kind: 'lamp', id: 'l1', a: 'h1', b: 'k1', watts: 55, volts: 12.8 }, { kind: 'lamp', id: 'l2', a: 'h2', b: 'k2', watts: 27, volts: 12.8 }, { kind: 'lamp', id: 'l3', a: 'h3', b: 'k3', watts: 5, volts: 12.8 },
      W('wk3', 'k3', 'k2'), W('wk2', 'k2', 'k1'), W('wr', 'k1', 'bn'), G('gb', 'bn'),
    ],
    tryThis: [
      'Clamp each lamp, then the fuse. The fuse current is the sum of the branch currents (Kirchhoff\'s current law).',
      'Turn the headlamp off. The other lamps stay just as bright: each branch has the full battery voltage.',
      'The 55 W lamp draws the most current, so it has the lowest resistance. Measure the lamps cold with the battery off: a lamp reads far less than V²/W because a cold filament has about a twelfth of its hot resistance.',
      'Try the 24 V preset on these 12 V lamps. Power goes up four times (P = V²/R) and the filaments burn open.',
    ],
    questions: [
      { q: 'Clamp the fuse. What total current is it carrying?', unit: 'A', calc: (r) => Math.abs(r.i('f')) },
      { q: 'What current does the stop lamp (L2) draw?', unit: 'A', calc: (r) => Math.abs(r.i('l2')) },
      { q: 'What is the hot resistance of the headlamp (L1)? Use its voltage and current.', unit: 'Ω', calc: (r) => Math.abs(r.vd('l1') / (r.i('l1') || 1)) },
    ],
    faults: [
      { id: 'short2', label: 'Stop lamp wire chafed to the frame', ops: [{ op: 'short', node: 'a2', to: 'g', ohms: 0.02 }], tell: 'Fuse F1 blows as soon as the stop switch closes; with the fuse out, low ohms from the L2 feed to ground.' },
      { id: 'l1open', label: 'Headlamp filament open', ops: [{ op: 'open', part: 'l1' }], tell: 'Full voltage at L1 + but no current; the lamp reads OL cold.' },
      { id: 'gnd', label: 'Shared ground return corroded', ops: [{ op: 'ohms', part: 'wr', add: 0.6 }], tell: 'All three lamps dim together; several volts from L1 − to B− with the lamps on, less with only the marker on.' },
    ],
  },
  // ------------------------------------------------------------------ 4 · Series-parallel
  {
    id: 'seriesparallel', title: 'Series-parallel · dash light dimmer', short: 'Series-parallel', lesson: 'elec-circuits',
    intro: 'A dimmer (rheostat) in series feeds three instrument lamps in parallel. The dimmer drops part of the voltage; the lamps share what is left. Work it out in steps: the parallel group first, then the series total.',
    params: [
      { id: 'v', label: 'Battery', min: 0, max: 14.4, step: 0.1, value: 12.6, unit: 'V' },
      { id: 'dim', label: 'Dimmer resistance', min: 0, max: 30, step: 0.5, value: 6, unit: 'Ω' },
    ],
    toggles: [],
    pos: { bp: [80, 80], bn: [80, 320], f0: [140, 80], f1: [220, 80], d0: [260, 80], d1: [400, 80], j1: [460, 80], j2: [580, 80], j3: [700, 80], k1: [460, 320], k2: [580, 320], k3: [700, 320] },
    points: [{ node: 'bp', tag: 'B+' }, { node: 'd0', tag: 'Dimmer in' }, { node: 'd1', tag: 'Dimmer out' }, { node: 'j2', tag: 'Lamp +' }, { node: 'k1', tag: 'Lamp −' }, { node: 'bn', tag: 'B−' }],
    names: { bat: 'Battery', f: 'Fuse 5 A', dim: 'Dimmer rheostat', l1: 'Lamp 1 (3 W gauge lamp)', l2: 'Lamp 2 (3 W gauge lamp)', l3: 'Lamp 3 (3 W gauge lamp)', wr: 'Ground return' },
    sources: ['bat'],
    build: (p) => [
      BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 'f0'), { kind: 'fuse', id: 'f', a: 'f0', b: 'f1', amps: 5 }, W('w1', 'f1', 'd0'),
      { kind: 'res', id: 'dim', a: 'd0', b: 'd1', ohms: Math.max(0.01, p.dim), watts: 15 }, W('w2', 'd1', 'j1'), W('w3', 'j1', 'j2'), W('w4', 'j2', 'j3'),
      { kind: 'lamp', id: 'l1', a: 'j1', b: 'k1', watts: 3, volts: 12.8 }, { kind: 'lamp', id: 'l2', a: 'j2', b: 'k2', watts: 3, volts: 12.8 }, { kind: 'lamp', id: 'l3', a: 'j3', b: 'k3', watts: 3, volts: 12.8 },
      W('wk3', 'k3', 'k2'), W('wk2', 'k2', 'k1'), W('wr', 'k1', 'bn'), G('gb', 'bn'),
    ],
    tryThis: [
      'Measure the drop across the dimmer and across the lamps. Together they add to the battery voltage.',
      'Turn the dimmer up: more of the voltage is dropped in the rheostat (as heat), so the lamps dim.',
      'Pull one lamp (fault list: lamp 2 open). The other two get brighter: less total current means less drop across the dimmer.',
      'Work it on paper: each lamp is about 55 Ω hot. Three in parallel ≈ 18 Ω. Add the dimmer for the total, then I = V ÷ Rt.',
    ],
    questions: [
      { q: 'What voltage is dropped across the dimmer?', unit: 'V', calc: (r) => Math.abs(r.v('d0') - r.v('d1')) },
      { q: 'What total current leaves the fuse?', unit: 'A', calc: (r) => Math.abs(r.i('f')) },
      { q: 'What current flows through one gauge lamp?', unit: 'A', calc: (r) => Math.abs(r.i('l2')) },
    ],
    faults: [
      { id: 'l2open', label: 'Gauge lamp 2 burned out', ops: [{ op: 'open', part: 'l2' }], tell: 'Lamp 2 dark, OL cold; the other two lamps a little brighter; lamp voltage higher than before.' },
      { id: 'dimopen', label: 'Dimmer wiper worn open', ops: [{ op: 'open', part: 'dim' }], tell: 'All lamps dark. Battery voltage across the dimmer, 0 V across the lamps.' },
    ],
  },
  // ------------------------------------------------------------------ 5 · Voltage drop
  {
    id: 'vdrop', title: 'Voltage drop · headlamp circuit', short: 'Voltage drop', lesson: 'elec-vdrop',
    intro: 'A real headlamp circuit: battery, fuse, switch, 16 ft of 14 AWG wire, a connector, the lamp, a ground wire, the ground eyelet on the frame, the frame rail and the battery ground strap. A healthy circuit loses only a few tenths of a volt in all of it. Hidden resistance only shows up when current flows.',
    params: [{ id: 'v', label: 'Battery', min: 11, max: 14.4, step: 0.1, value: 12.6, unit: 'V' }],
    toggles: [{ id: 's', label: 'Headlamp switch', on: 'On', off: 'Off', value: true }],
    pos: {
      bp: [60, 70], bn: [60, 320], f0: [110, 70], f1: [190, 70], s0: [230, 70], s1: [300, 70], c0: [470, 70], c1: [520, 70], lp: [700, 70], lh: [700, 130],
      ln: [700, 250], ge: [700, 320], fr: [520, 320], fb: [200, 320],
    },
    points: [
      { node: 'bp', tag: 'B+ post' }, { node: 'f1', tag: 'Fuse out' }, { node: 's1', tag: 'Switch out' }, { node: 'c0', tag: 'C1 in' }, { node: 'c1', tag: 'C1 out' },
      { node: 'lh', tag: 'Lamp +' }, { node: 'ln', tag: 'Lamp −' }, { node: 'ge', tag: 'Eyelet' }, { node: 'fr', tag: 'Frame' }, { node: 'fb', tag: 'Strap' }, { node: 'bn', tag: 'B− post' },
    ],
    labLeft: ['lamp'],
    names: { bat: 'Battery', f: 'Fuse 20 A', s: 'Headlamp switch', wf: 'Feed wire 14 AWG, 16 ft', c: 'Connector C1', wl: 'Lamp lead', lamp: 'Headlamp 55 W', wg: 'Lamp ground wire', eye: 'Ground eyelet G101', frame: 'Frame rail', strap: 'Battery ground strap' },
    sources: ['bat'],
    build: (p, t) => [
      BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 'f0'), { kind: 'fuse', id: 'f', a: 'f0', b: 'f1', amps: 20 }, W('w1', 'f1', 's0'),
      { kind: 'switch', id: 's', a: 's0', b: 's1', closed: t.s }, W('wf', 's1', 'c0', 0.04), W('c', 'c0', 'c1', 0.003), W('wl', 'c1', 'lp', 0.01), W('wl2', 'lp', 'lh'),
      { kind: 'lamp', id: 'lamp', a: 'lh', b: 'ln', watts: 55, volts: 12.8 }, W('wg', 'ln', 'ge', 0.01), W('eye', 'ge', 'fr', 0.002), W('frame', 'fr', 'fb', 0.0005), W('strap', 'fb', 'bn', 0.0005), G('gb', 'bn'),
    ],
    tryThis: [
      'Switch the lamp on. Black lead on B+ post, red lead walking along the feed: fuse out, switch out, C1 in, C1 out, Lamp +. Each reading is the drop so far. A healthy feed loses about 0.2 V.',
      'Now the ground side: black on B− post, red on Lamp −, then Eyelet, Frame, Strap. A healthy ground loses less than 0.1 V.',
      'Switch the lamp off and repeat. Every drop reads 0 V: with no current there is no drop, so a voltage-drop test only works with the circuit on.',
      'Load the "single strand left" fault. Disconnect the battery and measure the feed wire with the ohmmeter: it reads only about half an ohm, which looks fine. Switch it on and the drop across it is about 2 V. That is why technicians trust voltage drop over ohms.',
    ],
    questions: [
      { q: 'With the lamp on, what is the total voltage drop on the feed side (B+ post to Lamp +)?', unit: 'V', calc: (r) => Math.abs(r.v('bp') - r.v('lh')), tol: 0.15 },
      { q: 'What voltage is actually across the lamp?', unit: 'V', calc: (r) => Math.abs(r.v('lh') - r.v('ln')) },
      { q: 'Clamp the circuit. What current does the headlamp draw?', unit: 'A', calc: (r) => Math.abs(r.i('lamp')) },
    ],
    faults: [
      { id: 'eyelet', label: 'Corroded ground eyelet', ops: [{ op: 'ohms', part: 'eye', add: 0.8 }], tell: 'Lamp dim. Lamp − to Eyelet ≈ 0 V but Eyelet to Frame shows the drop (≈ 2 V) with the lamp on.' },
      { id: 'conn', label: 'Corroded connector C1 terminal', ops: [{ op: 'ohms', part: 'c', add: 0.7 }], tell: 'Lamp dim. C1 in to C1 out drops about 2 V with the lamp on; 0 V with it off.' },
      { id: 'strand', label: 'Feed wire down to a single strand', ops: [{ op: 'ohms', part: 'wf', add: 0.5 }], tell: 'Switch out to C1 in drops ≈ 1.5–2 V under load, yet the wire reads only ≈ 0.5 Ω on the ohmmeter.' },
      { id: 'strap', label: 'Loose battery ground strap', ops: [{ op: 'ohms', part: 'strap', add: 0.4 }], tell: 'Strap to B− post drops over a volt with the lamp on. On a real truck it would also slow cranking.' },
      { id: 'open', label: 'Feed wire broken inside the insulation', ops: [{ op: 'open', part: 'wf' }], tell: 'Lamp dead, fuse good. Switch out has 12.6 V; C1 in has 0 V to ground. Across the break: full battery voltage.' },
      { id: 'short', label: 'Feed chafed through to the frame', ops: [{ op: 'short', node: 'c0', to: 'g', ohms: 0.01 }], tell: 'Fuse blows the instant the switch closes. Fuse out, battery off: C1 in reads near 0 Ω to ground.' },
    ],
  },
  // ------------------------------------------------------------------ 6 · Relay
  {
    id: 'relay', title: 'Relay · cooling fan motor', short: 'Relay', lesson: 'elec-relays',
    intro: 'A small dash switch carries a fraction of an amp through the relay coil (85–86). The coil pulls the contact closed, and the contact (30–87) carries the fan motor\'s 15 A. A diode across the coil soaks up the voltage spike when the coil switches off.',
    params: [{ id: 'v', label: 'Battery', min: 9, max: 14.4, step: 0.1, value: 12.6, unit: 'V' }],
    toggles: [{ id: 's', label: 'Fan switch', on: 'On', off: 'Off', value: true }],
    pos: {
      bp: [60, 60], bn: [60, 330], t0: [130, 60], t1: [250, 60], r30: [360, 60], r87: [470, 60], mp: [650, 60], mh: [650, 140], mn: [650, 260],
      c0: [130, 200], c1: [230, 200], c2: [270, 200], c3: [330, 200], r86: [400, 200], r85: [400, 290], d86: [460, 200], d85: [460, 290],
    },
    boxes: [[345, 30, 145, 290, 'RELAY K1']],
    labLeft: ['coil', 'm'],
    points: [
      { node: 'bp', tag: 'B+' }, { node: 't1', tag: 'F2 out' }, { node: 'r30', tag: '30' }, { node: 'r87', tag: '87' }, { node: 'mh', tag: 'Motor +' }, { node: 'mn', tag: 'Motor −' },
      { node: 'c1', tag: 'F1 out' }, { node: 'c3', tag: 'Sw out' }, { node: 'r86', tag: '86' }, { node: 'r85', tag: '85' }, { node: 'bn', tag: 'B−' },
    ],
    names: { bat: 'Battery', f2: 'Fuse F2 20 A (load)', f1: 'Fuse F1 5 A (control)', s: 'Fan switch', coil: 'Relay coil 85–86', k: 'Relay contact 30–87', d: 'Clamping diode', m: 'Fan motor', g85: 'Coil ground', gm: 'Motor ground', w87: 'Wire 87 to motor' },
    sources: ['bat'],
    build: (p, t) => [
      BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 't0'), { kind: 'fuse', id: 'f2', a: 't0', b: 't1', amps: 20 }, W('w30', 't1', 'r30'),
      { kind: 'contact', id: 'k', a: 'r30', b: 'r87', coil: 'coil' }, W('w87', 'r87', 'mp', 0.01), W('wm', 'mp', 'mh'),
      { kind: 'motor', id: 'm', a: 'mh', b: 'mn', volts: 12.6, runAmps: 15, rArm: 0.35 }, G('gm', 'mn', 0.004),
      W('wc', 't0', 'c0'), { kind: 'fuse', id: 'f1', a: 'c0', b: 'c1', amps: 5 }, W('wc1', 'c1', 'c2'), { kind: 'switch', id: 's', a: 'c2', b: 'c3', closed: t.s }, W('w86', 'c3', 'r86'),
      { kind: 'coil', id: 'coil', a: 'r86', b: 'r85', ohms: 85, pullIn: 7.5, dropOut: 3.5 }, W('wd86', 'r86', 'd86'), W('wd85', 'r85', 'd85'),
      { kind: 'diode', id: 'd', a: 'd85', b: 'd86', vf: 0.7 }, G('g85', 'r85'), G('gb', 'bn'),
    ],
    tryThis: [
      'Clamp the coil circuit, then the motor circuit. The switch controls about 0.15 A; the relay contact carries about 15 A.',
      'Voltage-drop the contact: red on 30, black on 87, fan running. A good contact drops under 0.1 V.',
      'Switch off and measure 86 to ground: 0 V. Switch on: battery voltage. If 86 has voltage and 85 is grounded but the fan is off, the relay is the problem.',
      'Load the "fan motor seized" fault. The stalled motor draws far more current than running, and F2 blows. A motor draws the most current when it is not turning.',
      'With the battery off, measure the coil (86 to 85): about 85 Ω. Then use diode test across the diode both ways: about 0.6 V one way, OL the other.',
    ],
    questions: [
      { q: 'What current does the relay coil draw?', unit: 'A', calc: (r) => Math.abs(r.i('coil')) },
      { q: 'What current flows through the relay contact (30 to 87)?', unit: 'A', calc: (r) => Math.abs(r.i('k')) },
      { q: 'What voltage reaches the motor (Motor + to Motor −)?', unit: 'V', calc: (r) => Math.abs(r.v('mh') - r.v('mn')) },
    ],
    faults: [
      { id: 'coilopen', label: 'Relay coil open', ops: [{ op: 'open', part: 'coil' }], tell: 'Fan dead. Battery voltage on 86, 85 grounded, but 0 A in the coil circuit; coil reads OL with the battery off.' },
      { id: 'contact', label: 'Relay contacts burned', ops: [{ op: 'ohms', part: 'k', add: 0.25 }], tell: 'Fan slow. 30 to 87 drops 2–3 V with the fan on (a good contact drops under 0.1 V).' },
      { id: 'jam', label: 'Fan motor seized', ops: [{ op: 'jam', part: 'm' }], tell: 'F2 blows when the fan is switched on: a stalled motor is only its armature resistance. Fuse out, motor reads a fraction of an ohm.' },
      { id: 'g85', label: 'Relay coil ground (85) open', ops: [{ op: 'open', part: 'g85' }], tell: 'Fan dead. 86 and 85 both show battery voltage to ground: the coil has power but no ground.' },
      { id: 'diode', label: 'Clamping diode shorted', ops: [{ op: 'short', node: 'r86', to: 'r85', ohms: 0.01 }], tell: 'F1 (control fuse) blows when the switch is turned on; the coil is bypassed. Battery off: 86 to 85 reads near 0 Ω both ways.' },
      { id: 'gm', label: 'Fan motor ground corroded', ops: [{ op: 'ohms', part: 'gm', add: 0.3 }], tell: 'Fan slow. Motor − to B− drops several volts with the fan on.' },
    ],
  },
  // ------------------------------------------------------------------ 7 · Sensors
  {
    id: 'sensor', title: 'Sensor circuits · 5 V reference, thermistor, potentiometer', short: 'Sensors', lesson: 'elec-semis',
    intro: 'Inside the ECM a regulated 5 V reference feeds a pull-up resistor; the coolant sensor (an NTC thermistor) to ground forms a voltage divider, so the signal voltage falls as the engine warms. The pedal sensor is a potentiometer: 5 V across the track, the wiper picks off 0.5–4.5 V. The ECM sets an FMI 3 or FMI 4 code when a signal leaves that 0.5–4.5 V range.',
    params: [
      { id: 'temp', label: 'Coolant temperature', min: -30, max: 120, step: 1, value: 85, unit: '°C' },
      { id: 'pedal', label: 'Pedal position', min: 0, max: 100, step: 1, value: 20, unit: '%' },
    ],
    toggles: [],
    pos: {
      vo: [80, 40], vg: [80, 340], ref: [140, 40], b80: [140, 80], sig: [230, 80], es: [300, 80], ts: [560, 80], tb: [560, 170], rt: [300, 170], eg: [200, 170],
      b220: [140, 220], rf: [300, 220], ra: [700, 220], wp: [700, 280], pb: [700, 340], ew: [300, 280], aps: [230, 280], pd: [230, 340], er: [300, 340], eb: [200, 340],
    },
    boxes: [[40, 20, 220, 340, 'ECM'], [520, 60, 90, 130, 'COOLANT SENSOR'], [660, 200, 90, 160, 'PEDAL SENSOR']],
    points: [
      { node: 'es', tag: 'CTS sig (ECM)' }, { node: 'ts', tag: 'CTS A' }, { node: 'tb', tag: 'CTS B' }, { node: 'rt', tag: 'CTS rtn (ECM)' },
      { node: 'rf', tag: '5 V ref (ECM)' }, { node: 'ra', tag: 'APS 5 V' }, { node: 'wp', tag: 'APS wiper' }, { node: 'ew', tag: 'APS sig (ECM)' }, { node: 'pb', tag: 'APS rtn' }, { node: 'er', tag: 'APS rtn (ECM)' },
    ],
    labLeft: ['pA', 'pB'],
    names: { vref: 'ECM 5 V regulator', pu: 'Pull-up 2.49 kΩ (in ECM)', wsig: 'CTS signal wire', cts: 'Coolant sensor (NTC)', wret: 'CTS return wire', wref: 'APS 5 V ref wire', pA: 'Pedal track (above wiper)', pB: 'Pedal track (below wiper)', wwip: 'APS signal wire', wret2: 'APS return wire', pdn: 'Pull-down 100 kΩ (in ECM)' },
    sources: ['vref'],
    build: (p) => {
      const f = 0.1 + 0.8 * (p.pedal / 100);
      return [
        BAT('vref', 'vo', 'vg', 5, 10), W('wv', 'vo', 'ref'), W('wv2', 'ref', 'b80'), { kind: 'res', id: 'pu', a: 'b80', b: 'sig', ohms: CTS.pullUp },
        W('wpin', 'sig', 'es'), W('wsig', 'es', 'ts', 0.05), { kind: 'res', id: 'cts', a: 'ts', b: 'tb', ohms: ctsOhms(p.temp) }, W('wret', 'tb', 'rt', 0.05), W('wrg', 'rt', 'eg'),
        W('weg', 'eg', 'eb'), W('weg2', 'eb', 'vg'), G('gv', 'vg'),
        W('wv3', 'b80', 'b220'), W('wrpin', 'b220', 'rf'), W('wref', 'rf', 'ra', 0.05),
        { kind: 'res', id: 'pA', a: 'ra', b: 'wp', ohms: APS.track * (1 - f) }, { kind: 'res', id: 'pB', a: 'wp', b: 'pb', ohms: APS.track * f },
        W('wwip', 'wp', 'ew', 0.05), W('wew', 'ew', 'aps'), { kind: 'res', id: 'pdn', a: 'aps', b: 'pd', ohms: APS.pullDown },
        W('wret2', 'pb', 'er', 0.05), W('wer', 'er', 'pd'), W('wpd', 'pd', 'eb'),
      ];
    },
    tryThis: [
      'Black lead on the CTS return pin, red on the CTS signal pin. Warm the engine: the voltage falls. Cold engines read high (about 4 V), hot engines low (under 1 V).',
      'Unplug the sensor (fault: CTS connector unplugged). The signal rises to 5 V through the pull-up and the ECM sets SPN 110 FMI 3: voltage above normal or shorted high.',
      'Short the signal to ground: 0 V and FMI 4. An open and a short give opposite codes, which tells you where to look.',
      'Sweep the pedal and watch the wiper: 0.5 V at rest to 4.5 V at full throttle. The ECM never expects 0 V or 5 V from a good sensor.',
      'Short the 5 V reference to ground. Both sensors fail at once: several sensor codes together usually means a shared reference or return.',
    ],
    questions: [
      { q: 'What signal voltage is the coolant sensor giving the ECM right now?', unit: 'V', calc: (r) => r.v('es') - r.v('rt') },
      { q: 'What is the pedal sensor signal voltage?', unit: 'V', calc: (r) => r.v('ew') - r.v('er') },
      { q: 'Measure the 5 V reference at the pedal sensor (APS 5 V to APS return).', unit: 'V', calc: (r) => r.v('ra') - r.v('pb') },
    ],
    faults: [
      { id: 'ctsopen', label: 'CTS connector unplugged (open)', ops: [{ op: 'open', part: 'wsig' }], tell: 'CTS signal at the ECM ≈ 5 V; ECM shows −40 °C or no reading and SPN 110 FMI 3.' },
      { id: 'ctsshort', label: 'CTS signal shorted to ground', ops: [{ op: 'short', node: 'es', to: 'g', ohms: 0.05 }], tell: 'CTS signal ≈ 0 V; SPN 110 FMI 4. Unplugging the sensor does not change it.' },
      { id: 'ctsret', label: 'CTS return terminal corroded', ops: [{ op: 'ohms', part: 'wret', add: 1500 }], tell: 'Signal reads higher than it should, so the ECM thinks the engine is colder. Voltage from CTS B to the ECM return pin is far from 0 V.' },
      { id: 'wiper', label: 'Pedal track worn (wiper open)', ops: [{ op: 'open', part: 'pB' }, { op: 'open', part: 'pA' }], tell: 'APS signal ≈ 0 V through the ECM pull-down; SPN 91 FMI 4. The 5 V reference is still good.' },
      { id: 'ref', label: '5 V reference shorted to ground at the pedal', ops: [{ op: 'short', node: 'ra', to: 'g', ohms: 0.1 }], tell: 'Both sensor signals collapse at once; the reference reads near 0 V everywhere. Several sensor codes together point to the shared reference.' },
    ],
  },
  // ------------------------------------------------------------------ 8 · Diodes and LEDs
  {
    id: 'diode', title: 'Diodes and LEDs', short: 'Diodes', lesson: 'elec-semis',
    intro: 'A diode lets current through one way only, and costs about 0.7 V when it conducts (an LED about 2 V). An LED needs a resistor to limit its current; without one it burns out. Reverse the battery and both branches go dark.',
    params: [
      { id: 'v', label: 'Battery', min: 0, max: 28, step: 0.1, value: 12.6, unit: 'V', presets: [[12.6, '12 V'], [25.2, '24 V']] },
      { id: 'r', label: 'LED series resistor', min: 0, max: 2200, step: 10, value: 560, unit: 'Ω' },
    ],
    toggles: [{ id: 'rev', label: 'Battery polarity', on: 'Reversed', off: 'Normal', value: false }],
    pos: { bp: [80, 70], bn: [80, 320], j: [220, 70], r0: [300, 70], r1: [440, 70], la: [560, 70], lk: [560, 320], da: [220, 120], dk: [220, 200], dl: [220, 220], dg: [220, 320] },
    points: [{ node: 'bp', tag: 'Batt A' }, { node: 'r1', tag: 'R out' }, { node: 'la', tag: 'LED anode' }, { node: 'lk', tag: 'LED cathode' }, { node: 'da', tag: 'D1 anode' }, { node: 'dk', tag: 'D1 cathode' }, { node: 'bn', tag: 'Batt B' }],
    names: { bat: 'Battery', r: 'LED resistor', led: 'Indicator LED', d1: 'Blocking diode D1', lamp: 'Lamp 5 W', wl: 'LED ground' },
    sources: ['bat'],
    build: (p, t) => [
      t.rev ? BAT('bat', 'bn', 'bp', p.v) : BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 'j'), W('w1', 'j', 'r0'),
      { kind: 'res', id: 'r', a: 'r0', b: 'r1', ohms: Math.max(0.01, p.r), watts: 0.5 }, W('w2', 'r1', 'la'),
      { kind: 'led', id: 'led', a: 'la', b: 'lk', vf: 2.0 }, W('wl', 'lk', 'dg'),
      W('w3', 'j', 'da'), { kind: 'diode', id: 'd1', a: 'da', b: 'dk', vf: 0.7 }, W('w4', 'dk', 'dl'),
      { kind: 'lamp', id: 'lamp', a: 'dl', b: 'dg', watts: 5, volts: 12.8 }, W('w5', 'dg', 'bn'), G('gb', 'bn'),
    ],
    tryThis: [
      'Measure across D1 while the lamp is lit: about 0.7 V. Across the LED: about 2 V. The rest of the voltage is dropped across the resistor and the lamp.',
      'Work out the LED current: (battery − 2 V) ÷ R. Clamp it to check. Most indicator LEDs want 10–20 mA.',
      'Turn the resistor down to 0 Ω. The LED takes far more current than it can stand and burns open.',
      'Reverse the battery. No current flows anywhere: the diodes block. That is how a diode protects a module from reversed jumper cables.',
      'Disconnect the battery and use diode test on D1: about 0.6 V forward (red on anode), OL reversed. A shorted diode reads near 0 both ways; an open one reads OL both ways.',
    ],
    questions: [
      { q: 'What current flows through the LED?', unit: 'mA', calc: (r) => Math.abs(r.i('led')) * 1000 },
      { q: 'What voltage drops across the blocking diode D1?', unit: 'V', calc: (r) => Math.abs(r.vd('d1')), tol: 0.08 },
      { q: 'What resistor value gives 15 mA in the LED from this battery? (Use 2 V for the LED.)', unit: 'Ω', calc: (_r, p) => (p.v - 2) / 0.015, tol: 0.05 },
    ],
    faults: [
      { id: 'd1open', label: 'Blocking diode open', ops: [{ op: 'open', part: 'd1' }], tell: 'Lamp dark. Battery voltage across D1 with it forward-biased; diode test reads OL both ways.' },
      { id: 'd1short', label: 'Blocking diode shorted', ops: [{ op: 'short', node: 'da', to: 'dk', ohms: 0.01 }], tell: 'Lamp works but also works with the battery reversed: no protection. Diode test reads near 0 V both ways.' },
    ],
  },
  // ------------------------------------------------------------------ 9 · Capacitor
  {
    id: 'rc', title: 'Capacitor · charge and discharge', short: 'Capacitor', lesson: 'elec-semis',
    intro: 'A capacitor stores charge. Through a resistor it charges to 63 % of the supply in one time constant (τ = R × C) and is effectively full after five. Capacitors smooth voltage, filter noise on sensor lines and keep a module alive through a brief dropout.',
    params: [
      { id: 'v', label: 'Battery', min: 1, max: 28, step: 0.1, value: 12, unit: 'V' },
      { id: 'r', label: 'Resistor', min: 1, max: 47, step: 1, value: 10, unit: 'kΩ' },
      { id: 'c', label: 'Capacitor', min: 100, max: 2200, step: 10, value: 470, unit: 'µF' },
    ],
    toggles: [{ id: 'charge', label: 'Switch position', on: 'Charge', off: 'Discharge', value: true }],
    pos: { bp: [80, 80], bn: [80, 320], s0: [160, 80], n1: [300, 80], n2: [520, 80], cp: [620, 80], ct: [620, 170], cb: [620, 230], cg: [620, 320], d0: [300, 200], d1: [300, 320] },
    points: [{ node: 'bp', tag: 'B+' }, { node: 'n1', tag: 'Switch common' }, { node: 'ct', tag: 'C +' }, { node: 'cb', tag: 'C −' }, { node: 'bn', tag: 'B−' }],
    names: { bat: 'Battery', s1: 'Charge contact', s2: 'Discharge contact', r: 'Resistor', c: 'Capacitor' },
    sources: ['bat'],
    build: (p, t) => [
      BAT('bat', 'bp', 'bn', p.v), W('w0', 'bp', 's0'), { kind: 'switch', id: 's1', a: 's0', b: 'n1', closed: t.charge },
      { kind: 'switch', id: 's2', a: 'n1', b: 'd0', closed: !t.charge }, W('wd', 'd0', 'd1'), W('wd2', 'd1', 'bn'),
      { kind: 'res', id: 'r', a: 'n1', b: 'n2', ohms: p.r * 1000 }, W('w2', 'n2', 'cp'), W('w3', 'cp', 'ct'),
      { kind: 'cap', id: 'c', a: 'ct', b: 'cb', farads: p.c * 1e-6 }, W('w4', 'cb', 'cg'), W('w5', 'cg', 'd1'), G('gb', 'bn'),
    ],
    tryThis: [
      'Press Charge and watch the trace. At one time constant (τ = R × C) the capacitor is at 63 % of the battery; at five it is full.',
      'Clamp the resistor while it charges: the current starts at V ÷ R and dies away to zero. A charged capacitor blocks DC.',
      'Switch to Discharge. The capacitor drives current back through the resistor the other way, falling to 37 % in one time constant.',
      'Double R or C and the curve takes twice as long.',
    ],
    questions: [
      { q: 'What is the time constant τ = R × C for these settings?', unit: 's', calc: (_r, p) => p.r * 1000 * p.c * 1e-6, tol: 0.03 },
      { q: 'What capacitor voltage do you expect after one time constant of charging (from empty)?', unit: 'V', calc: (_r, p) => p.v * (1 - Math.exp(-1)), tol: 0.04 },
    ],
    faults: [],
  },
  // ------------------------------------------------------------------ 10 · Battery bank
  {
    id: 'bank', title: 'Batteries in series and parallel · 12 V and 24 V', short: 'Battery bank', lesson: 'elec-circuits',
    intro: 'Two 12 V batteries in parallel make a 12 V bank with twice the capacity; in series they make 24 V. Trucks run parallel banks for 12 V; some starting systems and many buses and off-road machines use 24 V. A weak battery in a parallel bank drags the good one down.',
    params: [
      { id: 'load', label: 'Load', min: 0.5, max: 20, step: 0.1, value: 4, unit: 'Ω' },
      { id: 'b2', label: 'Battery 2 open-circuit voltage', min: 11.6, max: 12.7, step: 0.05, value: 12.65, unit: 'V' },
    ],
    toggles: [{ id: 'series', label: 'Connection', on: 'Series (24 V)', off: 'Parallel (12 V)', value: false }],
    pos: { b1p: [140, 80], b1n: [140, 230], b2p: [320, 80], b2n: [320, 230], k1: [230, 80], k2: [230, 230], lp: [600, 80], ln: [600, 230], q1: [600, 320], q2: [140, 320] },
    points: [{ node: 'b1p', tag: 'B1 +' }, { node: 'b1n', tag: 'B1 −' }, { node: 'b2p', tag: 'B2 +' }, { node: 'b2n', tag: 'B2 −' }, { node: 'lp', tag: 'Load +' }, { node: 'ln', tag: 'Load −' }],
    names: { b1: 'Battery 1', b2: 'Battery 2', load: 'Load', tl: 'Top link', bl: 'Bottom link', sl: 'Series link' },
    sources: ['b1', 'b2'],
    build: (p, t) => t.series
      ? [
        BAT('b1', 'b1p', 'b1n', 12.65, 0.006), BAT('b2', 'b2p', 'b2n', p.b2, 0.006), W('sl', 'b1p', 'k1', 0.0005), W('sl2', 'k1', 'k2', 0.0005), W('sl3', 'k2', 'b2n', 0.0005),
        W('wl', 'b2p', 'lp', 0.0005), { kind: 'res', id: 'load', a: 'lp', b: 'ln', ohms: p.load }, W('wr', 'ln', 'q1', 0.0005), W('wr2', 'q1', 'q2', 0.0005), W('wr3', 'q2', 'b1n', 0.0005), G('gb', 'q2'),
      ]
      : [
        BAT('b1', 'b1p', 'b1n', 12.65, 0.006), BAT('b2', 'b2p', 'b2n', p.b2, 0.006), W('tl', 'b1p', 'k1', 0.0005), W('tl2', 'k1', 'b2p', 0.0005), W('bl', 'b1n', 'k2', 0.0005), W('bl2', 'k2', 'b2n', 0.0005),
        W('wl', 'b2p', 'lp', 0.0005), { kind: 'res', id: 'load', a: 'lp', b: 'ln', ohms: p.load }, W('wr', 'ln', 'b2n', 0.0005), G('gb', 'b1n'),
      ],
    tryThis: [
      'In parallel, measure Load + to Load −: about 12.6 V. Clamp each battery: each supplies about half the load current.',
      'Switch to series and measure again: about 25 V, and the same load now draws twice the current (four times the power).',
      'In parallel, lower battery 2 to 12.0 V (a weak or partly discharged battery) and clamp the links with the load light: current flows from battery 1 into battery 2. A bad battery in a bank flattens the good ones, which is why banks are tested one battery at a time with the links off.',
    ],
    questions: [
      { q: 'What voltage does the load see?', unit: 'V', calc: (r) => Math.abs(r.v('lp') - r.v('ln')) },
      { q: 'What current does the load draw?', unit: 'A', calc: (r) => Math.abs(r.i('load')) },
    ],
    faults: [
      { id: 'weak', label: 'Battery 2 has a shorted cell', ops: [{ op: 'volts', part: 'b2', volts: 10.5 }], tell: 'In parallel the bank sits low and battery 1 pushes current into battery 2 even with no load; battery 2 alone (links off) reads about 10.5 V.' },
    ],
  },
];

export const benchById = new Map(BENCH.map((c) => [c.id, c]));

/** Default settings for a circuit. */
export function defaults(c: BenchCircuit): { p: Record<string, number>; t: Record<string, boolean> } {
  return { p: Object.fromEntries(c.params.map((x) => [x.id, x.value])), t: Object.fromEntries(c.toggles.map((x) => [x.id, x.value])) };
}

/** Apply a fault's operations to built parts (returns new parts; the input is not changed). */
export function applyFault(parts: Part[], f: BenchFault | null | undefined): Part[] {
  if (!f) return parts;
  let out = parts.map((p) => ({ ...p })) as Part[];
  const extra: Part[] = [];
  f.ops.forEach((o, k) => {
    if (o.op === 'short') { out.push({ kind: 'wire', id: `__short${k}`, a: o.node, b: o.to, ohms: o.ohms ?? 0.01 }); return; }
    out = out.map((p) => {
      if (p.id !== o.part) return p;
      if (o.op === 'open') return { kind: 'switch', id: p.id, a: p.a, b: p.b, closed: false };
      if (o.op === 'jam' && p.kind === 'motor') return { ...p, jammed: true };
      if (o.op === 'volts' && p.kind === 'battery') return { ...p, volts: o.volts };
      if (o.op === 'ohms') {
        if (p.kind === 'res' || p.kind === 'wire') return { ...p, ohms: p.ohms + o.add };
        // a switch, contact, fuse or anything else keeps working, with the resistance in series on its b side
        extra.push({ kind: 'wire', id: `${p.id}__r`, a: `${p.id}__x`, b: p.b, ohms: o.add });
        return { ...p, b: `${p.id}__x` } as Part;
      }
      return p;
    });
    out.push(...extra.splice(0));
  });
  return out;
}

/** Build the parts the solver sees: settings, fault, and the battery connected or not. */
export function circuitParts(c: BenchCircuit, p: Record<string, number>, t: Record<string, boolean>, fault?: BenchFault | null, connected = true): Part[] {
  const parts = applyFault(c.build(p, t), fault);
  return connected ? parts : parts.filter((x) => !c.sources.includes(x.id));
}
