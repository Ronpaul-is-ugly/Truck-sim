// EGR system: the high-pressure cooled EGR loop between the exhaust manifold and the intake manifold, with a
// choice of two valve assemblies. EgrModel is headless and self-contained (the EGR page also runs a private copy
// for its what-if duties); EgrSystem runs one inside the shared truck.
//
//   exhaust manifold → EGR cooler → EGR valve → venturi (flow measurement) → mixer → intake manifold
//
// Gas only flows while exhaust manifold pressure is above intake manifold pressure; the VGT makes that difference.
//
// Valve assemblies ("poppet" names a valve's shape, "solenoid" names what moves it, so each choice states both):
//   poppet    two poppet heads on one stem, moved by an electric motor through gears. Exhaust pressure pushes on
//             the two heads in opposite directions and nearly cancels. Large flow area, strong, slower.
//   solenoid  one pintle pulled straight open by a solenoid coil against a return spring. The ECM pulse-width
//             modulates the coil: position is a balance of coil force, spring and gas force. Fast and simple, but
//             it has little force in reserve, less still when the coil is hot, and less flow area.
//
// Reads:   boost, air flow, load, rpm, VGT position, coolant and ambient temperature, module voltage, DPF back
//          pressure, and faults on mech.egr, mech.egrActuator, mech.egrCooler, mech.egrDpHose.
// Writes:  s.egr, s.egrPct (real valve position), s.intakeTempC (charge after the EGR mixes in).
// Pushes back: engine-out NOx and soot in the aftertreatment follow the EGR rate (noxK, pmK), and a leaking
//          cooler uses coolant (physics/enginemech.ts).
//
// Pressures are gauge kPa, temperatures °C, flows kg/h. Values are typical of a 13 to 15 litre engine and show the
// shape of the behaviour; they are not a specification for any make.
import type { System, SimContext } from '../system';
import type { FaultSet } from '../faults';
import type { TruckState } from '../state';
import { commandedPositions } from './powertrain';

export type EgrValveType = 'poppet' | 'solenoid';

export interface EgrValveSpec {
  name: string;
  short: string;
  /** Effective flow area wide open, m². */
  areaM2: number;
  /** Fastest travel, % per second. */
  slewPctS: number;
  /** Most force the actuator can put on the stem, N (the solenoid's depends on voltage and coil heat). */
  maxForceN: number;
  /** Area of the head the pressure difference pushes on, m², and how much of that push reaches the stem. */
  headAreaM2: number;
  gasShare: number;
  springN: number;
  springNPerFull: number;
}

export const EGR_VALVES: Record<EgrValveType, EgrValveSpec> = {
  poppet: { name: 'Dual poppet valve, electric motor', short: 'Poppet · motor', areaM2: 9.5e-4, slewPctS: 250, maxForceN: 320, headAreaM2: 9.6e-4, gasShare: 0.08, springN: 25, springNPerFull: 30 },
  solenoid: { name: 'Single pintle valve, solenoid', short: 'Pintle · solenoid', areaM2: 7.2e-4, slewPctS: 900, maxForceN: 0, headAreaM2: 8.0e-4, gasShare: 1, springN: 20, springNPerFull: 40 },
};

export const EGR_SPEC = {
  /** Solenoid coil: ohms at 20 °C, copper's rise per °C, and newtons per amp. */
  coilOhm20: 4, copperPerC: 0.0039, coilNPerA: 40, maxDuty: 0.95,
  /** Motor: amps to hold, and amps per newton of stem force. */
  motorHoldA: 0.3, motorAPerN: 0.012,
  /** Effective areas of the clean cooler with its pipes, and of the measuring venturi, m². */
  coolerM2: 4.5e-4, venturiM2: 4.2e-4,
  stepMs: 50,
} as const;

export type EgrFault = 'stuckOpen' | 'stuckClosed' | 'sticky' | 'actuatorOpen' | 'coolerPlugged' | 'coolerLeak' | 'dpHose';
export const EGR_FAULTS: { id: EgrFault; part: string; kind: 'stuck' | 'addedOhms' | 'open' | 'leak'; value?: number; name: string; does: string }[] = [
  { id: 'stuckOpen', part: 'mech.egr', kind: 'stuck', value: 45, name: 'Valve carboned, stuck 45% open', does: 'Too much exhaust at idle and light load: less fresh air, more soot, hot intake.' },
  { id: 'stuckClosed', part: 'mech.egr', kind: 'stuck', value: 0, name: 'Valve stuck closed', does: 'No EGR flow. Flame temperature and engine-out NOx climb.' },
  { id: 'sticky', part: 'mech.egr', kind: 'addedOhms', value: 75, name: 'Carbon drag on the stem', does: 'Extra friction. The geared motor pushes through it; the solenoid runs out of force. Try it on both valves.' },
  { id: 'actuatorOpen', part: 'mech.egrActuator', kind: 'open', name: 'Actuator winding open', does: 'No current, no force. The return spring closes either valve.' },
  { id: 'coolerPlugged', part: 'mech.egrCooler', kind: 'addedOhms', value: 1, name: 'EGR cooler plugged with soot', does: 'Restricts flow and insulates the tubes: low flow, large pressure drop across the cooler, hot outlet.' },
  { id: 'coolerLeak', part: 'mech.egrCooler', kind: 'leak', name: 'EGR cooler leaking inside', does: 'Coolant enters the gas: coolant loss, white smoke, and a cooler outlet that reads too cool.' },
  { id: 'dpHose', part: 'mech.egrDpHose', kind: 'addedOhms', value: 1, name: 'Delta-P sensor line sooted up', does: 'Real flow is fine, but the sensor under-reads, so the ECM sees low EGR flow.' },
];

export interface EgrIn {
  running: boolean;
  rpm: number;
  load: number;
  /** ECM valve command, %. */
  cmdPct: number;
  boostKpa: number;
  /** Fresh air, kg/h. */
  airKgH: number;
  fuelKgH: number;
  vgtPct: number;
  coolantC: number;
  ambientC: number;
  volts: number;
  /** Aftertreatment pressure drop, kPa. */
  dpfKpa: number;
}

/** Stations in flow order: intake side, exhaust side, then the EGR loop that joins them. */
export const EGR_STATIONS = [
  { id: 'compOut', name: 'Compressor outlet', side: 'intake' },
  { id: 'cacOut', name: 'Charge air cooler outlet', side: 'intake' },
  { id: 'int', name: 'Intake manifold', side: 'intake' },
  { id: 'exh', name: 'Exhaust manifold', side: 'exhaust' },
  { id: 'turbOut', name: 'Turbine outlet', side: 'exhaust' },
  { id: 'coolIn', name: 'EGR cooler inlet', side: 'egr' },
  { id: 'coolOut', name: 'EGR cooler outlet', side: 'egr' },
  { id: 'valveOut', name: 'After the EGR valve', side: 'egr' },
] as const;
export type EgrStationId = (typeof EGR_STATIONS)[number]['id'];
export interface GasPoint { T: number; P: number }

export interface EgrState {
  valve: EgrValveType;
  cmdPct: number;
  posPct: number;
  st: Record<EgrStationId, GasPoint>;
  /** Exhaust manifold minus intake manifold pressure: what drives EGR. */
  drivingKpa: number;
  coolerDropKpa: number;
  /** Real EGR flow, kg/h, and as a percentage of everything entering the cylinders. */
  flowKgH: number;
  ratePct: number;
  airKgH: number;
  /** What the ECM sees: venturi delta-P and the flow it works out from it. */
  dpReadKpa: number;
  flowReadKgH: number;
  /** Flow this command should give with a clean, healthy system. */
  expectedKgH: number;
  /** Heat the cooler puts into the engine coolant, kW, and its effectiveness, 0–1. */
  coolerKw: number;
  coolerEff: number;
  coolantOutC: number;
  /** Actuator: amps, PWM duty (solenoid), winding temperature and ohms, force needed and available. */
  amps: number;
  dutyPct: number;
  coilC: number;
  coilOhm: number;
  needN: number;
  availN: number;
  /** Engine-out NOx and soot against the same engine with healthy EGR. */
  noxK: number;
  pmK: number;
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const R = 287; // J/kg·K
const BARO = 101;
const CP_AIR = 1.01, CP_EXH = 1.1; // kJ/kg·K

const point = (T: number): GasPoint => ({ T, P: 0 });
export function initialEgr(ambientC = 18, valve: EgrValveType = 'poppet'): EgrState {
  const st = Object.fromEntries(EGR_STATIONS.map((x) => [x.id, point(ambientC)])) as Record<EgrStationId, GasPoint>;
  return {
    valve, cmdPct: 0, posPct: 0, st, drivingKpa: 0, coolerDropKpa: 0, flowKgH: 0, ratePct: 0, airKgH: 0, dpReadKpa: 0, flowReadKgH: 0,
    expectedKgH: 0, coolerKw: 0, coolerEff: 0, coolantOutC: ambientC, amps: 0, dutyPct: 0, coilC: ambientC, coilOhm: EGR_SPEC.coilOhm20,
    needN: 0, availN: 0, noxK: 1, pmK: 1,
  };
}

/** Flow in kg/s through restrictions in series (effective areas, m²). */
function seriesFlow(areas: number[], upKpa: number, downKpa: number, T: number): number {
  if (upKpa <= downKpa || areas.some((a) => a <= 0)) return 0;
  const inv = areas.reduce((s, a) => s + 1 / (a * a), 0);
  const rho = ((upKpa + BARO) * 1000) / (R * (T + 273));
  return Math.sqrt((2 * rho * (upKpa - downKpa) * 1000) / inv);
}

/** Exhaust manifold pressure above the intake manifold before any EGR is drawn off: the VGT sets it. */
export function engineDeltaKpa(e: EgrIn): number {
  if (!e.running) return 0;
  return 2 + 0.55 * e.vgtPct * ((e.airKgH + e.fuelKgH) / 1400) + Math.max(0, e.dpfKpa - 5);
}

export class EgrModel {
  s: EgrState;
  readonly faults = new Map<EgrFault, number>();
  private lowT = 0;
  private hiT = 0;
  private posT = 0;
  private codeSet = new Set<string>();

  constructor(ambientC = 18, valve: EgrValveType = 'poppet') { this.s = initialEgr(ambientC, valve); }

  setValve(v: EgrValveType): void {
    this.s.valve = v;
    this.clearCodes();
  }
  clearCodes(): void { this.codeSet.clear(); this.lowT = this.hiT = this.posT = 0; }

  /** Move the valve toward the command as far as its actuator can. */
  private actuate(dt: number, e: EgrIn): void {
    const s = this.s, v = EGR_VALVES[s.valve], f = this.faults, S = EGR_SPEC;
    const powered = e.running && !f.has('actuatorOpen');
    const drag = f.get('sticky') ?? 0;
    const gasN = Math.max(0, s.drivingKpa) * 1000 * v.headAreaM2 * v.gasShare;
    const closing = v.springN + gasN;
    s.cmdPct = e.running ? e.cmdPct : 0;
    let target = powered ? s.cmdPct : 0;
    s.coilOhm = S.coilOhm20 * (1 + S.copperPerC * (s.coilC - 20));
    const solenoid = s.valve === 'solenoid';
    s.availN = !powered ? 0 : solenoid ? ((S.maxDuty * Math.max(0, e.volts)) / s.coilOhm) * S.coilNPerA : v.maxForceN;
    const need = (x: number) => (x > 0 ? closing + v.springNPerFull * (x / 100) + drag : 0);
    if (powered && need(target) > s.availN) target = clamp(((s.availN - closing - drag) / v.springNPerFull) * 100, 0, target);
    const stuck = f.has('stuckOpen') ? f.get('stuckOpen')! : f.has('stuckClosed') ? f.get('stuckClosed')! : null;
    const slew = v.slewPctS * (drag && !solenoid ? 0.35 : 1);
    const move = clamp(target - s.posPct, -slew * dt, slew * dt);
    if (stuck !== null) s.posPct = stuck; else s.posPct += move;
    s.needN = need(s.cmdPct);
    const fighting = powered && Math.abs(s.posPct - s.cmdPct) > 2;
    if (solenoid) {
      // duty sets average current; when the valve is short of its target the ECM drives the coil to its limit
      const wantN = !powered || s.cmdPct <= 0 ? 0 : fighting && s.posPct < s.cmdPct ? s.availN : Math.min(s.availN, need(s.posPct));
      s.amps = wantN / S.coilNPerA;
      s.dutyPct = e.volts > 1 ? clamp((s.amps * s.coilOhm * 100) / e.volts, 0, 100) : 0;
    } else {
      s.amps = !powered ? 0 : fighting ? S.motorAPerN * v.maxForceN : s.cmdPct > 0 ? S.motorHoldA + S.motorAPerN * drag * 0.3 : 0.1;
      s.dutyPct = clamp(s.amps * 22, 0, 100);
    }
    const heat = solenoid ? 5 * s.amps * s.amps : 2 * s.amps;
    const bodyC = e.running ? 0.55 * e.coolantC + 0.25 * s.st.coolOut.T + 0.2 * e.ambientC : e.ambientC;
    s.coilC += (bodyC + heat - s.coilC) * (1 - Math.exp(-dt / 40));
  }

  step(dt: number, e: EgrIn): void {
    const s = this.s, f = this.faults, S = EGR_SPEC;
    this.actuate(dt, e);
    const lag = (p: GasPoint, T: number, tau: number) => { p.T += (T - p.T) * (1 - Math.exp(-dt / tau)); };
    const st = s.st;
    if (!e.running) {
      for (const x of EGR_STATIONS) { st[x.id].P = 0; lag(st[x.id], e.ambientC, 600); }
      s.drivingKpa = s.coolerDropKpa = s.flowKgH = s.ratePct = s.airKgH = s.dpReadKpa = s.flowReadKgH = s.expectedKgH = s.coolerKw = s.coolerEff = 0;
      s.coolantOutC = e.coolantC;
      s.noxK = s.pmK = 1;
      this.lowT = this.hiT = this.posT = 0;
      return;
    }

    // ---------- pressures and flow ----------
    const boost = e.boostKpa;
    const plugged = f.has('coolerPlugged');
    const coolerA = S.coolerM2 * (plugged ? 0.32 : 1);
    const free = engineDeltaKpa(e);
    const tValve = st.coolOut.T;
    /** EGR flow (kg/s) and the driving pressure left once that flow has relieved the exhaust manifold. */
    const solve = (areaM2: number, coolM2: number, tC: number) => {
      let m = 0, drive = free;
      for (let i = 0; i < 8; i++) {
        drive = free / (1 + 1.2 * (m / (e.airKgH / 3600)));
        m = 0.5 * (m + seriesFlow([coolM2, areaM2], boost + drive, boost, tC));
      }
      return { m, drive };
    };
    const { m, drive } = solve((EGR_VALVES[s.valve].areaM2 * s.posPct) / 100, coolerA, tValve);
    // the reference is the poppet valve in a clean system: that is what the engine's NOx figures are set for
    const good = solve((EGR_VALVES.poppet.areaM2 * s.cmdPct) / 100, S.coolerM2, 1.05 * e.coolantC + 25).m;
    const goodHere = solve((EGR_VALVES[s.valve].areaM2 * s.cmdPct) / 100, S.coolerM2, 1.05 * e.coolantC + 25).m;
    const pExh = boost + drive;
    s.drivingKpa = drive;
    const rho = ((boost + drive + BARO) * 1000) / (R * (tValve + 273));
    s.coolerDropKpa = (m * m) / (2 * rho * coolerA * coolerA) / 1000;
    st.exh.P = pExh;
    st.coolIn.P = pExh - 0.12 * s.coolerDropKpa;
    st.coolOut.P = pExh - s.coolerDropKpa;
    st.valveOut.P = boost + 0.03 * drive;
    st.int.P = boost;
    const air = e.airKgH;
    st.cacOut.P = boost + 3 * (air / 1200) ** 2;
    st.compOut.P = st.cacOut.P + 8 * (air / 1200) ** 2;
    st.turbOut.P = e.dpfKpa + 3 * ((air + e.fuelKgH) / 1200) ** 2;
    s.flowKgH = m * 3600;
    s.airKgH = air;
    s.ratePct = (100 * s.flowKgH) / (s.flowKgH + air);
    s.expectedKgH = goodHere * 3600;

    // ---------- temperatures ----------
    const pr = (st.compOut.P + BARO) / BARO;
    const tComp = (e.ambientC + 273) * (1 + (Math.pow(pr, 0.286) - 1) / 0.74) - 273;
    const tCac = e.ambientC + 5 + 0.12 * (tComp - e.ambientC);
    const through = air + s.flowKgH + e.fuelKgH;
    const tExh = st.int.T + (0.38 * 43000 * e.fuelKgH) / (through * CP_EXH);
    const eps = clamp(0.94 - 1.1 * m, 0.7, 0.94) * (plugged ? 0.72 : 1);
    const leak = f.has('coolerLeak');
    const tIn = st.coolIn.T;
    // coolant boiling into the gas takes heat out of it
    const tOut = e.coolantC + (tIn - e.coolantC) * (1 - eps) * (leak ? 0.25 : 1) - (leak ? 12 : 0);
    s.coolerEff = eps;
    s.coolerKw = m * CP_EXH * Math.max(0, tIn - st.coolOut.T);
    s.coolantOutC = e.coolantC + s.coolerKw / (4.0 * 1.1);
    const a = air * CP_AIR, g = s.flowKgH * CP_EXH;
    // with no flow the loop is only warmed by the parts it is bolted to
    const still = 0.6 * e.coolantC + 0.4 * e.ambientC;
    const flowing = clamp(s.flowKgH / 8, 0, 1);
    lag(st.compOut, tComp, 2);
    lag(st.cacOut, tCac, 6);
    lag(st.exh, tExh, 2.5);
    lag(st.coolIn, still + (st.exh.T - 8 - still) * flowing, 3);
    lag(st.coolOut, still + (tOut - still) * flowing, 4);
    lag(st.valveOut, still + (st.coolOut.T - 3 - still) * flowing, 3);
    lag(st.int, (a * st.cacOut.T + g * st.valveOut.T) / (a + g), 2);
    // the turbine turns heat into work: less left at the outlet the more pressure it drops
    const ptr = (pExh + BARO) / (st.turbOut.P + BARO);
    lag(st.turbOut, (st.exh.T + 273) * (1 - 0.68 * (1 - Math.pow(ptr, -0.248))) - 273 - 12, 4);

    // ---------- what the ECM measures ----------
    const rhoV = ((boost + BARO) * 1000) / (R * (st.valveOut.T + 273));
    const dpReal = (m * m) / (2 * rhoV * S.venturiM2 * S.venturiM2) / 1000;
    s.dpReadKpa = dpReal * (f.has('dpHose') ? 0.2 : 1);
    s.flowReadKgH = Math.sqrt(2 * rhoV * s.dpReadKpa * 1000) * S.venturiM2 * 3600;

    // ---------- effect on combustion ----------
    const rate = m / (m + air / 3600), ref = good / (good + air / 3600);
    s.noxK = clamp(Math.exp(-5 * (rate - ref)), 0.4, 2.6);
    s.pmK = clamp(Math.exp(6 * (rate - ref)), 0.4, 3);
    this.monitor(dt);
  }

  /** The ECM's EGR checks, from its own sensors: a condition has to last before it sets a code. */
  private monitor(dt: number): void {
    const s = this.s;
    const hold = (t: number, on: boolean) => (on ? t + dt : Math.max(0, t - dt));
    this.lowT = hold(this.lowT, s.expectedKgH > 40 && s.flowReadKgH < 0.6 * s.expectedKgH);
    this.hiT = hold(this.hiT, s.flowKgH > 40 && s.st.coolOut.T > 185);
    this.posT = hold(this.posT, Math.abs(s.posPct - s.cmdPct) > 10);
    const set = (id: string, t: number, after: number) => { if (t > after) this.codeSet.add(id); else if (t <= 0) this.codeSet.delete(id); };
    set('flow', this.lowT, 8);
    set('temp', this.hiT, 8);
    set('pos', this.posT, 1.5);
    if (this.faults.has('actuatorOpen')) this.codeSet.add('open'); else this.codeSet.delete('open');
  }
  get codes(): { spn: number; fmi: number; text: string }[] {
    const o: { spn: number; fmi: number; text: string }[] = [];
    if (this.codeSet.has('open')) o.push({ spn: 2791, fmi: 5, text: 'EGR valve control: current below normal or open circuit.' });
    if (this.codeSet.has('pos')) o.push({ spn: 27, fmi: 7, text: 'EGR valve position does not follow the command.' });
    if (this.codeSet.has('flow')) o.push({ spn: 2659, fmi: 18, text: 'EGR mass flow below what this valve position should give.' });
    if (this.codeSet.has('temp')) o.push({ spn: 412, fmi: 16, text: 'EGR temperature after the cooler is high.' });
    return o;
  }
}

/** What-if duties for the page, using the same engine formulas as the truck. */
export type EgrDuty = 'idle' | 'city' | 'cruise' | 'pull' | 'off';
export const EGR_DUTIES: Record<EgrDuty, { name: string; rpm: number; load: number }> = {
  idle: { name: 'Idle', rpm: 650, load: 0.08 },
  city: { name: 'City', rpm: 1200, load: 0.35 },
  cruise: { name: 'Highway', rpm: 1300, load: 0.55 },
  pull: { name: 'Hard pull', rpm: 1500, load: 0.98 },
  off: { name: 'Engine off', rpm: 0, load: 0 },
};
export function egrDutyIn(d: EgrDuty, ambientC = 20): EgrIn {
  const { rpm, load } = EGR_DUTIES[d];
  const run = rpm > 0, c = commandedPositions(run, load, rpm);
  return {
    running: run, rpm, load, cmdPct: c.egr, boostKpa: c.boostKpa, airKgH: c.mafKgh, fuelKgH: run ? (2 + 0.045 * rpm * load) * 0.84 : 0,
    vgtPct: c.vgt, coolantC: run ? 86 + 5 * load : 60, ambientC, volts: run ? 13.9 : 12.4, dpfKpa: run ? 1.5 + 3 * load : 0,
  };
}

function truckIn(s: TruckState): EgrIn {
  return {
    running: s.running, rpm: s.rpm, load: s.load, cmdPct: commandedPositions(s.running, s.load, s.rpm).egr, boostKpa: s.boostKpa,
    airKgH: Math.max(50, s.mafKgh), fuelKgH: s.fuelRateLph * 0.84, vgtPct: s.vgtPct, coolantC: s.coolantC, ambientC: s.ambientC,
    volts: s.batteryV, dpfKpa: s.running ? s.exhaust.dpKpa : 0,
  };
}

export class EgrSystem implements System {
  id = 'egr';
  /** After the powertrain and base engine (boost and air flow are final), before the aftertreatment. */
  order = 160;
  readonly model: EgrModel;
  private acc = 0;
  constructor(state: TruckState) {
    this.model = new EgrModel(state.ambientC, state.egr.valve);
    state.egr = this.model.s;
  }

  init(ctx: SimContext): void {
    this.syncFaults(ctx.faults);
    // start settled for how the truck starts
    const e = truckIn(ctx.state);
    for (let i = 0; i < 1200; i++) this.model.step(0.1, e);
    this.model.clearCodes();
    this.write(ctx.state);
  }
  step(ctx: SimContext): void {
    this.syncFaults(ctx.faults);
    this.acc += ctx.dtMs;
    if (this.acc >= EGR_SPEC.stepMs) {
      this.model.step(this.acc / 1000, truckIn(ctx.state));
      this.acc = 0;
    }
    this.write(ctx.state);
  }
  private syncFaults(F: FaultSet): void {
    const f = this.model.faults;
    f.clear();
    for (const x of EGR_FAULTS) {
      if (x.id === 'stuckClosed') continue;
      const hit = F.has(x.part, x.kind);
      if (!hit) continue;
      const v = hit.value ?? x.value ?? 1;
      f.set(x.id === 'stuckOpen' && v <= 5 ? 'stuckClosed' : x.id, v);
    }
  }
  private write(s: TruckState): void {
    const m = this.model.s;
    s.egr = m;
    s.egrPct = s.running ? m.posPct : 0;
    if (s.running) s.intakeTempC = Math.round(m.st.int.T);
  }
}
