// DC circuit solver for the Circuits page (Ohm's law, series/parallel, voltage drop, components).
// Nodal analysis: every part is stamped into a conductance matrix and solved with Gaussian elimination. Parts that
// are not linear (diodes, motors, relay coils and contacts, fuses) are iterated until their state stops changing.
// Capacitors are open at DC and use a backward-Euler companion model when a time step is given.
// Node 'g' is the reference (battery negative / chassis ground). No DOM, no randomness.

export type Node = string;

interface Base { id: string; a: Node; b: Node }
/** Battery (or any DC source): a is +, b is −. Thevenin model: EMF behind an internal resistance. */
export interface Battery extends Base { kind: 'battery'; volts: number; rInt: number }
/** Fixed resistance: a resistor, or a wire / connection / ground strap (`wire` changes only how it is drawn and named). */
export interface Res extends Base { kind: 'res' | 'wire'; ohms: number; /** Power rating, W (resistors). */ watts?: number }
export interface Switch extends Base { kind: 'switch'; closed: boolean }
export interface Fuse extends Base { kind: 'fuse'; amps: number; /** 'fuse' blows open; 'breaker' trips and resets (type I). */ type?: 'fuse' | 'breaker' }
/** Incandescent lamp: hot resistance from its rating; cold resistance (what an ohmmeter sees) is far lower. */
export interface Lamp extends Base { kind: 'lamp'; watts: number; volts: number }
/** Diode or LED: a = anode, b = cathode. */
export interface Diode extends Base { kind: 'diode' | 'led'; vf: number }
/** Permanent-magnet DC motor carrying a steady load: a = +. */
export interface Motor extends Base { kind: 'motor'; volts: number; runAmps: number; rArm: number; jammed?: boolean }
/** Relay coil or solenoid winding. Energizes at pullIn volts, drops out below dropOut volts. */
export interface Coil extends Base { kind: 'coil'; ohms: number; pullIn: number; dropOut: number }
/** Contact driven by a coil: normally open (87) unless nc (87a). */
export interface Contact extends Base { kind: 'contact'; coil: string; nc?: boolean }
export interface Cap extends Base { kind: 'cap'; farads: number }

export type Part = Battery | Res | Switch | Fuse | Lamp | Diode | Motor | Coil | Contact | Cap;

/** State carried from one solve to the next (blown fuses, latched coils, capacitor voltages). */
export interface CircuitState {
  blown: string[];
  energized: string[];
  capV: Record<string, number>;
  /** Parts destroyed by overload: a lamp filament or LED burned open, a resistor burned open. */
  failed: string[];
}
export const freshState = (): CircuitState => ({ blown: [], energized: [], capV: {}, failed: [] });

export interface SolveOptions {
  state?: CircuitState;
  /** Time step for capacitors, seconds. Omit for the DC steady state. */
  dt?: number;
  /** Ohmmeter / diode test: lamps read cold, coils stay at rest, the meter is the only source. */
  cold?: boolean;
  /** Extra test parts (the meter's own input resistance or test current). */
  extra?: Part[];
  /** Test current source pushed out of `from` into `to`, amps (ohmmeter). */
  inject?: { from: Node; to: Node; amps: number };
}

export interface PartResult {
  /** Current from a to b through the part, amps (conventional current). */
  i: number;
  /** Voltage a minus b. */
  v: number;
  /** Power taken by the part, watts (negative for a source delivering power). */
  p: number;
}

export interface Solution {
  v: Record<Node, number>;
  parts: Record<string, PartResult>;
  state: CircuitState;
  /** Fuses that blew on this solve. */
  blewNow: string[];
  /** Parts that burned out on this solve. */
  failedNow: string[];
  /** Lamp brightness 0..1.5, motor speed 0..1.2, by part id. */
  output: Record<string, number>;
  /** Parts running over their rating (resistor over its watts, fuse over its amps but not yet blown). */
  hot: string[];
}

const GMIN = 1e-12;
const R_CLOSED = 1e-4;
const R_OPEN = 1e9;
const R_FUSE = 0.004;
/** Ratio of hot to cold filament resistance for a tungsten lamp (typical 10–15). */
export const LAMP_COLD_RATIO = 12;
/** A fuse carries its rating indefinitely and blows quickly above about 135 % of it. */
export const FUSE_BLOW = 1.35;
/** Overloads that burn a part open: LED over 60 mA, lamp over 2× its watts, resistor over 4× its rating. */
export const LED_MAX_AMPS = 0.06;
export const LAMP_BURN = 2;
export const RES_BURN = 4;

export const lampHotOhms = (l: Lamp) => (l.volts * l.volts) / l.watts;

/** Solve A x = b in place (partial pivoting). */
function gauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; [b[p], b[c]] = [b[c], b[p]]; }
    const d = A[c][c] || 1e-30;
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / d;
      if (!f) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = s / (A[r][r] || 1e-30);
  }
  return x;
}

interface Mode {
  diodeOn: Set<string>;
  motorRun: Set<string>;
  energized: Set<string>;
  blown: Set<string>;
  failed: Set<string>;
}

/** Linear model of one part in the current mode: conductance g between a and b plus a current source j (a→b inside the part). */
function model(p: Part, m: Mode, o: SolveOptions): { g: number; j: number } {
  if (m.failed.has(p.id)) return { g: 1 / R_OPEN, j: 0 };
  switch (p.kind) {
    case 'battery': return o.cold ? { g: 1 / R_OPEN, j: 0 } : { g: 1 / p.rInt, j: -p.volts / p.rInt };
    case 'res': case 'wire': return { g: 1 / Math.max(p.ohms, R_CLOSED), j: 0 };
    case 'switch': return { g: 1 / (p.closed ? R_CLOSED : R_OPEN), j: 0 };
    case 'fuse': return { g: 1 / (m.blown.has(p.id) ? R_OPEN : R_FUSE), j: 0 };
    case 'lamp': {
      const r = lampHotOhms(p) / (o.cold ? LAMP_COLD_RATIO : 1);
      return { g: 1 / r, j: 0 };
    }
    case 'diode': case 'led': {
      if (!m.diodeOn.has(p.id)) return { g: 1 / R_OPEN, j: 0 };
      const rOn = p.kind === 'led' ? 15 : 0.05;
      return { g: 1 / rOn, j: -p.vf / rOn };
    }
    case 'motor':
      if (o.cold || p.jammed || !m.motorRun.has(p.id)) return { g: 1 / p.rArm, j: 0 };
      return { g: GMIN, j: p.runAmps };
    case 'coil': return { g: 1 / p.ohms, j: 0 };
    case 'contact': {
      const on = !o.cold && m.energized.has(p.coil);
      const closed = p.nc ? !on : on;
      return { g: 1 / (closed ? 0.003 : R_OPEN), j: 0 };
    }
    case 'cap': {
      if (!o.dt) return { g: 1 / R_OPEN, j: 0 };
      const g = p.farads / o.dt;
      const v0 = o.state?.capV[p.id] || 0;
      return { g, j: -g * v0 };
    }
  }
}

/**
 * Solve the circuit. Iterates nonlinear part states to a fixed point (at most 60 passes), then checks fuses:
 * a fuse over FUSE_BLOW × rating blows and the circuit is solved again.
 */
export function solve(parts: Part[], o: SolveOptions = {}): Solution {
  const all = [...parts, ...(o.extra || [])];
  const nodes: Node[] = [];
  const idx = new Map<Node, number>();
  const add = (n: Node) => { if (n !== 'g' && !idx.has(n)) { idx.set(n, nodes.length); nodes.push(n); } };
  all.forEach((p) => { add(p.a); add(p.b); });
  if (o.inject) { add(o.inject.from); add(o.inject.to); }
  const N = nodes.length;
  const st = o.state || freshState();
  const m: Mode = {
    diodeOn: new Set(),
    motorRun: new Set(all.filter((p) => p.kind === 'motor').map((p) => p.id)),
    energized: new Set(o.cold ? [] : st.energized),
    blown: new Set(st.blown),
    failed: new Set(st.failed || []),
  };
  const blewNow: string[] = [];
  const failedNow: string[] = [];
  let V: number[] = new Array(N).fill(0);
  const volt = (n: Node) => (n === 'g' ? 0 : V[idx.get(n)!]);

  const pass = () => {
    const A = Array.from({ length: N }, () => new Array(N).fill(0));
    const b = new Array(N).fill(0);
    for (let i = 0; i < N; i++) A[i][i] += GMIN;
    for (const p of all) {
      const { g, j } = model(p, m, o);
      const ia = idx.get(p.a), ib = idx.get(p.b);
      if (ia !== undefined) { A[ia][ia] += g; b[ia] -= j; }
      if (ib !== undefined) { A[ib][ib] += g; b[ib] += j; }
      if (ia !== undefined && ib !== undefined) { A[ia][ib] -= g; A[ib][ia] -= g; }
    }
    if (o.inject) {
      const f = idx.get(o.inject.from), t = idx.get(o.inject.to);
      if (f !== undefined) b[f] += o.inject.amps;
      if (t !== undefined) b[t] -= o.inject.amps;
    }
    V = N ? gauss(A, b) : [];
  };

  for (let outer = 0; outer < 16; outer++) {
    for (let it = 0; it < 60; it++) {
      pass();
      let changed = false;
      for (const p of all) {
        const vab = volt(p.a) - volt(p.b);
        if (p.kind === 'diode' || p.kind === 'led') {
          const on = m.diodeOn.has(p.id);
          const rOn = p.kind === 'led' ? 15 : 0.05;
          // on: current must flow forward; off: voltage must stay below vf
          const want = on ? (vab - p.vf) / rOn > 0 : vab > p.vf;
          if (want !== on) { want ? m.diodeOn.add(p.id) : m.diodeOn.delete(p.id); changed = true; }
        } else if (p.kind === 'motor' && !o.cold && !p.jammed) {
          const run = m.motorRun.has(p.id);
          // a loaded motor turns only while the supply can push more than its running current through the armature
          const want = run ? vab > p.runAmps * p.rArm : vab / p.rArm > p.runAmps;
          if (want !== run) { want ? m.motorRun.add(p.id) : m.motorRun.delete(p.id); changed = true; }
        } else if (p.kind === 'coil' && !o.cold) {
          const on = m.energized.has(p.id);
          const want = on ? Math.abs(vab) >= p.dropOut : Math.abs(vab) >= p.pullIn;
          if (want !== on) { want ? m.energized.add(p.id) : m.energized.delete(p.id); changed = true; }
        }
      }
      if (!changed) break;
    }
    // fuses: the worst overload blows first, then solve again
    let worst: Fuse | null = null, ratio = FUSE_BLOW;
    for (const p of all) {
      if (p.kind !== 'fuse' || m.blown.has(p.id)) continue;
      const r = Math.abs((volt(p.a) - volt(p.b)) / R_FUSE) / p.amps;
      if (r > ratio) { ratio = r; worst = p; }
    }
    if (worst) { m.blown.add(worst.id); blewNow.push(worst.id); continue; }
    // then overloads that destroy a part
    let burnt: Part | null = null;
    for (const p of all) {
      if (m.failed.has(p.id) || o.cold) continue;
      const { g, j } = model(p, m, o);
      const vab = volt(p.a) - volt(p.b), i = vab * g + j;
      if (p.kind === 'led' && i > LED_MAX_AMPS) burnt = p;
      else if (p.kind === 'lamp' && vab * i > LAMP_BURN * p.watts) burnt = p;
      else if (p.kind === 'res' && p.watts && vab * i > RES_BURN * p.watts) burnt = p;
      if (burnt) break;
    }
    if (!burnt) break;
    m.failed.add(burnt.id);
    failedNow.push(burnt.id);
  }

  const out: Solution = { v: { g: 0 }, parts: {}, state: { blown: [...m.blown], energized: [...m.energized], capV: { ...st.capV }, failed: [...m.failed] }, blewNow, failedNow, output: {}, hot: [] };
  nodes.forEach((n, i) => (out.v[n] = V[i]));
  for (const p of all) {
    const vab = volt(p.a) - volt(p.b);
    const { g, j } = model(p, m, o);
    const i = vab * g + j;
    out.parts[p.id] = { i, v: vab, p: vab * i };
    if (p.kind === 'lamp') out.output[p.id] = Math.min(1.5, (vab * i) / p.watts);
    if (p.kind === 'led') out.output[p.id] = Math.min(1.5, Math.max(0, i) / 0.02);
    if (p.kind === 'motor') out.output[p.id] = !o.cold && !p.jammed && m.motorRun.has(p.id) ? Math.max(0, (vab - p.runAmps * p.rArm) / (p.volts - p.runAmps * p.rArm)) : 0;
    if (p.kind === 'coil') out.output[p.id] = m.energized.has(p.id) ? 1 : 0;
    if (p.kind === 'cap') out.state.capV[p.id] = vab;
    if (p.kind === 'res' && p.watts && vab * i > p.watts) out.hot.push(p.id);
    if (p.kind === 'fuse' && !m.blown.has(p.id) && Math.abs(i) > p.amps) out.hot.push(p.id);
  }
  return out;
}

// ---------------- meter ----------------

export type CircuitMeterMode = 'dcv' | 'ohm' | 'diode' | 'amps';
/** Digital multimeter input impedance on DC volts. */
export const DMM_INPUT_OHMS = 10e6;
/** Ohmmeter test current and open-circuit voltage. */
export const OHM_TEST_AMPS = 1e-3;
export const OHM_OPEN_VOLTS = 3.0;

export interface CircuitReading {
  /** Number to show, or null with `text` (OL, error). */
  value: number | null;
  unit: 'V' | 'Ω' | 'A';
  text?: string;
  /** Teaching note: why the reading is what it is (wrong hook-up, power on, and so on). */
  note?: string;
}

/**
 * Read the meter on a circuit. Volts: red minus black with the meter's 10 MΩ across the leads. Ohms / diode test:
 * only with every battery disconnected; the meter pushes a small current from red to black and reads the voltage.
 * Amps: an inductive clamp around one part's lead.
 */
export function measure(parts: Part[], mode: CircuitMeterMode, o: { red?: Node | null; black?: Node | null; clamp?: string | null; state?: CircuitState; dt?: number }): CircuitReading {
  if (mode === 'amps') {
    if (!o.clamp) return { value: null, unit: 'A', text: '- - - -', note: 'Click a wire or part to put the amp clamp around it.' };
    const s = solve(parts, { state: o.state, dt: o.dt });
    const r = s.parts[o.clamp];
    return { value: r ? r.i : 0, unit: 'A' };
  }
  if (!o.red || !o.black) return { value: null, unit: mode === 'dcv' || mode === 'diode' ? 'V' : 'Ω', text: '- - - -', note: 'Put both leads on the circuit.' };
  if (mode === 'dcv') {
    if (o.red === o.black) return { value: 0, unit: 'V' };
    const meter: Part = { kind: 'res', id: '__dmm', a: o.red, b: o.black, ohms: DMM_INPUT_OHMS };
    const s = solve(parts, { state: o.state, dt: o.dt, extra: [meter] });
    return { value: (s.v[o.red] ?? 0) - (s.v[o.black] ?? 0), unit: 'V' };
  }
  // ohms and diode test: the circuit must be dead
  const live = parts.some((p) => p.kind === 'battery');
  if (live) return { value: null, unit: mode === 'ohm' ? 'Ω' : 'V', text: 'Err', note: 'There is voltage in the circuit. An ohmmeter supplies its own current, so the reading means nothing (and can damage the meter). Disconnect the battery first.' };
  if (o.red === o.black) return { value: 0, unit: mode === 'ohm' ? 'Ω' : 'V' };
  const s = solve(parts, { cold: true, inject: { from: o.red, to: o.black, amps: OHM_TEST_AMPS } });
  const v = (s.v[o.red] ?? 0) - (s.v[o.black] ?? 0);
  if (mode === 'diode') return v > OHM_OPEN_VOLTS || v < 0 ? { value: null, unit: 'V', text: 'OL' } : { value: v, unit: 'V' };
  const r = v / OHM_TEST_AMPS;
  if (r > 40e6 || r < 0) return { value: null, unit: 'Ω', text: 'OL' };
  return { value: r, unit: 'Ω' };
}

/** Format a reading the way a 4-digit autoranging DMM shows it. */
export function formatReading(r: CircuitReading): { num: string; unit: string } {
  if (r.value === null) return { num: r.text || '- - - -', unit: r.unit };
  const v = r.value, a = Math.abs(v);
  if (r.unit === 'Ω') {
    if (a >= 1e6) return { num: (v / 1e6).toFixed(a >= 10e6 ? 2 : 3), unit: 'MΩ' };
    if (a >= 1e3) return { num: (v / 1e3).toFixed(a >= 10e3 ? 2 : 3), unit: 'kΩ' };
    return { num: v.toFixed(a >= 100 ? 1 : a >= 10 ? 2 : 3), unit: 'Ω' };
  }
  if (r.unit === 'A') {
    if (a < 1) return { num: (v * 1000).toFixed(a < 0.1 ? 1 : 0), unit: 'mA' };
    return { num: v.toFixed(a >= 100 ? 0 : a >= 10 ? 1 : 2), unit: 'A' };
  }
  if (a < 0.2) return { num: (v * 1000).toFixed(a < 0.02 ? 1 : 0), unit: 'mV' };
  return { num: v.toFixed(a >= 100 ? 1 : 2), unit: 'V' };
}
