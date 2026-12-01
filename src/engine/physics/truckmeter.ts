// The multimeter on the whole truck's starting and charging system: battery posts, each battery, the main
// cables, starter, alternator, ground strap, the ECM and ABS power feeds and the 9-pin diagnostic connector.
//
// It is a physical measurement (like engineInspect / electricalInspect), so it lives with the physics: it reads
// the same PowerState the charging system writes, and the same parts (alternator, belt, batteries, ground strap,
// ABS feed fuse) the whole-truck jobs put on the truck. The 9-pin pins are measured by the shared circuit solver
// through the `net` callback, so CAN-H/CAN-L read exactly what the bench meter reads.
//
// Every voltage is a node potential relative to the battery bank's negative post. The ground path runs
// battery − → frame rail → engine ground strap → engine block (starter housing, alternator case, ECM ground).
import type { TruckState } from '../state';
import type { FaultSet } from '../faults';
import { POWER_SPEC, crankVolts } from './charging';

export type TruckPoint =
  | 'bp' | 'bn' | 'b1' | 'b2' | 'b3' | 'b4' | 'sb' | 'sg' | 'ab' | 'ag' | 'fr' | 'ep' | 'eg' | 'xp' | 'xg'
  | 'nA' | 'nB' | 'nC' | 'nD';
export type TruckClamp = 'altCable' | 'batCable' | 'starterCable' | 'strap';
export type TruckMeterMode = 'dcv' | 'acv' | 'ohm' | 'amps';

export const TRUCK_POINTS: { id: TruckPoint; name: string }[] = [
  { id: 'bp', name: 'Battery bank + post (main cable)' },
  { id: 'bn', name: 'Battery bank − post (main ground cable)' },
  { id: 'b1', name: 'Battery 1 + post' },
  { id: 'b2', name: 'Battery 2 + post' },
  { id: 'b3', name: 'Battery 3 + post' },
  { id: 'b4', name: 'Battery 4 + post' },
  { id: 'sb', name: 'Starter B+ stud' },
  { id: 'sg', name: 'Starter housing (engine block)' },
  { id: 'ab', name: 'Alternator B+ output terminal' },
  { id: 'ag', name: 'Alternator case' },
  { id: 'fr', name: 'Frame rail (ground stud)' },
  { id: 'ep', name: 'ECM battery + pin' },
  { id: 'eg', name: 'ECM ground pin' },
  { id: 'xp', name: 'ABS ECU power pin' },
  { id: 'xg', name: 'ABS ECU ground pin' },
  { id: 'nA', name: '9-pin A (ground)' },
  { id: 'nB', name: '9-pin B (battery +)' },
  { id: 'nC', name: '9-pin C (CAN-H)' },
  { id: 'nD', name: '9-pin D (CAN-L)' },
];
export const TRUCK_CLAMPS: { id: TruckClamp; name: string }[] = [
  { id: 'altCable', name: 'Alternator output cable' },
  { id: 'batCable', name: 'Battery main + cable' },
  { id: 'starterCable', name: 'Starter cable' },
  { id: 'strap', name: 'Engine ground strap' },
];

/** Resistances of the main cables (training values that match the voltage-drop check). */
const R_POS = 0.0003; // battery + to starter stud
const R_FRAME = 0.00004; // battery − to frame
const R_STRAP = 0.000093; // frame to engine block, clean
const R_ALT = 0.0015; // alternator B+ cable
const R_ECM_FEED = 0.02;
const ABS_LOAD_OHMS = 3.2;
const ECM_LOAD_A = 6;

export interface TruckMeterOpts {
  /** Cranking with the fuel disabled, the reading taken while the starter turns. */
  cranking: boolean;
  /** Battery links and main cables off: each battery stands alone, nothing is powered (ohms allowed). */
  isolated: boolean;
  /** The bench meter on the 9-pin (circuit `net`, nodes A–D). */
  net: (red: string, black: string, mode: 'dcv' | 'acv' | 'ohm') => { text: string; value: number | null };
}
export interface TruckReading {
  text: string;
  value: number | null;
  unit: string;
  note?: string;
}

const gndOhms = (F: FaultSet) => {
  const g = F.has('mech.groundStrap', 'addedOhms');
  return g ? g.value ?? POWER_SPEC.defaultGroundOhms : 0;
};
const absFeedOhms = (F: FaultSet): number | null => {
  const fuse = F.at('abspwr.fuse');
  if (fuse.some((f) => f.kind === 'open')) return null;
  return 0.025 + fuse.filter((f) => f.kind === 'addedOhms').reduce((a, f) => a + (f.value ?? 1.5), 0);
};
const ocv = (soc: number) => POWER_SPEC.ocvEmpty + ((POWER_SPEC.ocvFull - POWER_SPEC.ocvEmpty) * soc) / 100;

/** Can the starter be engaged for a reading? */
export function canCrank(s: TruckState, o: Pick<TruckMeterOpts, 'isolated'>): string | null {
  if (s.running) return 'The engine is running. Shut it off to take cranking readings.';
  if (o.isolated) return 'The batteries are disconnected: nothing to crank with.';
  return null;
}

/** Node potentials (V, relative to the bank − post) for the truck as it is right now. */
function potentials(s: TruckState, F: FaultSet, o: TruckMeterOpts): Record<Exclude<TruckPoint, 'nA' | 'nB' | 'nC' | 'nD'>, number> {
  const p = s.power;
  const gnd = gndOhms(F);
  const weak = F.has('mech.batteries', 'damaged');
  const rest = ocv(p.socPct);
  const single = (i: number) => (weak && i === 4 ? rest - 0.45 : rest);
  if (o.isolated) {
    return { bp: 0, bn: 0, b1: single(1), b2: single(2), b3: single(3), b4: single(4), sb: 0, sg: 0, ab: 0, ag: 0, fr: 0, ep: 0, eg: 0, xp: 0, xg: 0 };
  }
  const crank = o.cranking && !s.running;
  const Rneg = R_FRAME + R_STRAP + gnd;
  let post: number;
  let block: number;
  let frame: number;
  let ab: number;
  let ecmA: number;
  if (crank) {
    const I = POWER_SPEC.starterA;
    post = crankVolts(p.socPct, F) + I * gnd;
    block = I * Rneg; // starter current returns through the block, the strap and the frame
    frame = I * R_FRAME;
    ab = post;
    ecmA = ECM_LOAD_A;
  } else {
    post = p.batteryPostV;
    const altA = s.running ? p.altA : 0;
    // alternator current returns from the batteries to its case through the frame and strap
    block = -altA * Rneg + (s.key !== 'off' ? ECM_LOAD_A * gnd : 0);
    frame = -altA * R_FRAME;
    ab = post + altA * R_ALT;
    ecmA = s.key === 'off' ? 0 : ECM_LOAD_A;
  }
  const on = s.key !== 'off' || crank;
  const ep = post - (on ? ecmA * R_ECM_FEED : 0);
  const eg = block;
  const rf = absFeedOhms(F);
  let xp: number;
  if (rf === null) xp = frame;
  else xp = on ? frame + (post - frame) * (ABS_LOAD_OHMS / (ABS_LOAD_OHMS + rf)) : post; // no load = no drop
  return { bp: post, bn: 0, b1: post, b2: post, b3: post, b4: post, sb: post - (crank ? POWER_SPEC.starterA * R_POS : 0), sg: block, ab, ag: block, fr: frame, ep, eg, xp, xg: frame };
}

const NET: Record<string, string> = { nA: 'A', nB: 'B', nC: 'C', nD: 'D' };
const POS_NET: TruckPoint[] = ['bp', 'b1', 'b2', 'b3', 'b4', 'sb', 'ab', 'ep', 'xp', 'nB'];
const NEG_NET: TruckPoint[] = ['bn', 'sg', 'ag', 'fr', 'eg', 'xg', 'nA'];

function fmtV(v: number): string {
  const a = Math.abs(v);
  return `${v.toFixed(a < 1 ? 3 : a < 10 ? 2 : 1)} V`;
}

/** Ripple a meter on AC volts sees across the charging system (a good alternator's diodes leave very little). */
function ripple(s: TruckState, F: FaultSet): number {
  if (!s.running || !s.power.beltTurning) return 0.01;
  const alt = F.at('mech.alternator')[0];
  if (alt?.kind === 'open') return 0.02;
  if (alt?.kind === 'damaged') return 1.1;
  return 0.08;
}

/** Ohms between two points with the batteries disconnected. */
function ohms(F: FaultSet, a: TruckPoint, b: TruckPoint): number | null {
  const gnd = gndOhms(F);
  const rf = absFeedOhms(F);
  const pos: Partial<Record<TruckPoint, number | null>> = { bp: 0, sb: R_POS, ab: R_ALT, ep: R_ECM_FEED, xp: rf, nB: 0.03 };
  const neg: Partial<Record<TruckPoint, number>> = { bn: 0, fr: R_FRAME, sg: R_FRAME + R_STRAP + gnd, ag: R_FRAME + R_STRAP + gnd, eg: R_FRAME + R_STRAP + gnd, xg: R_FRAME + 0.01, nA: R_FRAME + 0.01 };
  if (a in pos && b in pos) {
    const ra = pos[a];
    const rb = pos[b];
    return ra === null || rb === null || ra === undefined || rb === undefined ? null : Math.abs(ra - rb) + 0.1; // + meter leads
  }
  if (a in neg && b in neg) return Math.abs(neg[a]! - neg[b]!) + 0.1;
  return null;
}

/** Measure between two points (dcv / acv / ohm) or with the amp clamp on a cable. */
export function truckMeasure(s: TruckState, F: FaultSet, mode: TruckMeterMode, o: TruckMeterOpts, red?: TruckPoint, black?: TruckPoint, clamp?: TruckClamp): TruckReading {
  if (mode === 'amps') {
    if (!clamp) return { text: '- - - -', value: null, unit: 'A', note: 'Put the clamp around a cable.' };
    if (o.isolated) return { text: '0.0 A', value: 0, unit: 'A' };
    const p = s.power;
    const crank = o.cranking && !s.running;
    const I = POWER_SPEC.starterA;
    const load = s.key === 'off' ? 0 : s.running ? POWER_SPEC.runLoadA : POWER_SPEC.keyOnLoadA;
    const a = {
      altCable: crank ? 0 : s.running ? p.altA : 0,
      batCable: crank ? -(I + POWER_SPEC.keyOnLoadA) : s.running ? p.batteryA : -load,
      starterCable: crank ? I : 0,
      strap: crank ? I : s.running ? p.altA : 0,
    }[clamp];
    return { text: `${a.toFixed(1)} A`, value: a, unit: 'A', note: clamp === 'batCable' ? '+ = charging the batteries, − = the batteries are discharging.' : undefined };
  }
  if (!red || !black) return { text: '- - - -', value: null, unit: mode === 'ohm' ? 'Ω' : 'V' };
  // both leads on the 9-pin: the shared circuit solver
  if (NET[red] && NET[black]) {
    if (mode === 'ohm' && s.key !== 'off') return { text: 'Err', value: null, unit: 'Ω', note: 'Turn the key OFF before measuring resistance.' };
    const r = o.net(NET[red], NET[black], mode);
    return { text: r.text, value: r.value, unit: mode === 'ohm' ? 'Ω' : 'V' };
  }
  if (mode === 'ohm') {
    if (!o.isolated) return { text: 'Err', value: null, unit: 'Ω', note: 'Disconnect the batteries before measuring resistance: ohms on a live circuit gives false readings and can damage the meter.' };
    if (/^b[1-4]$/.test(red) || /^b[1-4]$/.test(black)) return { text: 'Err', value: null, unit: 'Ω', note: 'Never put an ohmmeter across a battery.' };
    const r = ohms(F, red, black);
    if (r === null) return { text: 'OL', value: Infinity, unit: 'Ω' };
    return { text: `${r.toFixed(1)} Ω`, value: r, unit: 'Ω', note: r < 0.5 && (NEG_NET.includes(red) || POS_NET.includes(red)) ? 'A meter can\'t see a few thousandths of an ohm: a cable that reads 0.1 Ω can still drop volts under the starter\'s 600 A. Use a voltage-drop test with the circuit loaded.' : undefined };
  }
  const v = potentials(s, F, o);
  const at = (pt: TruckPoint): number => {
    if (NET[pt]) {
      if (pt === 'nA') return v.fr;
      if (pt === 'nB') return o.isolated ? 0 : v.bp - 0.03;
      return v.fr + (o.net(NET[pt], 'A', 'dcv').value ?? 0);
    }
    return v[pt as keyof typeof v];
  };
  if (mode === 'acv') {
    const across = POS_NET.includes(red) !== POS_NET.includes(black);
    const r = across ? ripple(s, F) : 0.0;
    return { text: `${r.toFixed(2)} V~`, value: r, unit: 'V~' };
  }
  const d = at(red) - at(black);
  return { text: fmtV(d), value: d, unit: 'V' };
}
