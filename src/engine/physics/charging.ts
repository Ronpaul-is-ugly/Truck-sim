// Charging and starting system: batteries, alternator, the engine's accessory belt, the starter and the
// main cables. It is the link that ties the whole truck together: every control module runs on this
// voltage, the belt that turns the alternator also turns the water pump, and the engine can only start if
// the batteries and cables can carry the starter current.
//
// What it writes, and who reads it:
//   s.power.moduleV        the voltage at the module feeds. The ECM's battery input (SPN 168), the ABS
//                          supply (SPN 627) and every module's brown-out check read it, so a dying charging
//                          system shows up as low-voltage codes, then modules dropping off the J1939 network
//                          (lost-communication codes in the others), then the engine quitting.
//   s.power.noStart        the engine won't start (or just quit because the ECM lost power). Powertrain
//                          reads it to stall the engine; the air compressor stops with it.
//   s.power.coolantRiseC   heat the cooling system can't carry away with the belt off (no water pump).
//
// Battery capacity is time-compressed: a truck with a dead alternator would really run for an hour or
// more on four batteries. Here it runs a few minutes, so a student can watch the whole chain of failures
// in one lesson. A healthy truck holds full charge, so nothing changes until a part fails.
//
// Faults (part modifiers; tools and modules never read them):
//   mech.alternator open          not charging (field circuit / regulator dead)
//   mech.alternator stuck         regulator stuck; value = regulated voltage (overcharging, e.g. 16.3)
//   mech.alternator damaged       open diodes / stator: value = share of rated output left (default 0.5)
//   mech.beltDrive damaged        accessory belt broken: no alternator and no water pump
//   mech.batteries damaged        one battery sulfated / shorted cell: value = internal resistance factor
//   mech.groundStrap addedOhms    corroded engine-to-frame ground; value = ohms (default 0.006)
import type { System, SimContext } from '../system';
import type { FaultSet } from '../faults';
import type { TruckState } from '../state';
import { ACC_SPEC } from './accessories';

export const POWER_SPEC = {
  /** Open-circuit voltage of a fully charged 12 V bank, and at 0 % state of charge. */
  ocvFull: 12.6,
  ocvEmpty: 11.8,
  /** Time-compressed bank capacity, amp-hours (see the note at the top). */
  capacityAh: 4,
  alternatorRatedA: 160,
  regulatedV: 13.9,
  /** Engine rpm where the alternator starts putting out, and where it reaches rated output. */
  altCutInRpm: 450,
  altFullRpm: 1350,
  /** Electrical load with the engine running (ECM, injectors, lights, blower, fans) and key on, engine off. */
  runLoadA: 70,
  keyOnLoadA: 20,
  starterA: 600,
  /** Cranking voltage: below this the starter turns slowly; below the second the ECM resets and it won't start. */
  slowCrankV: 9.6,
  noStartV: 7.0,
  /** Load test at half the cold-cranking rating for 15 s must stay above this. */
  loadTestMinV: 9.6,
  /** Most a cable may drop while cranking (positive side or ground side). */
  cableDropMaxV: 0.5,
  defaultGroundOhms: 0.006,
  /** Voltage below which each module browns out (resets and drops off the network); it comes back 0.8 V higher. */
  brownoutV: { clu: 9.5, tcm: 9.3, abs: 9.1, acm: 9.0, ecm: 8.6 } as Record<'ecm' | 'tcm' | 'abs' | 'acm' | 'clu', number>,
  brownoutHystV: 0.8,
} as const;

export interface PowerState {
  /** Battery state of charge, %. */
  socPct: number;
  /** Alternator output, A. */
  altA: number;
  /** Truck electrical load, A. */
  loadA: number;
  /** Into (+) or out of (−) the batteries, A. */
  batteryA: number;
  /** Voltage across the battery posts. */
  batteryPostV: number;
  /** Voltage at the module power feeds (after the cables and grounds). */
  moduleV: number;
  /** The accessory belt is turning the alternator and water pump. */
  beltTurning: boolean;
  /** Last start attempt: cranking voltage and what the starter did. */
  lastCrankV: number | null;
  crank: 'ok' | 'slow' | 'none' | null;
  /** The engine won't run: it didn't start, or the ECM lost power and it quit. Cleared by turning the key off. */
  noStart: boolean;
  /** The ECM browned out while the engine ran (it quit on the road). */
  ecmReset: boolean;
  /** Extra coolant temperature because the water pump isn't turning, °C. */
  coolantRiseC: number;
  /** Key position on the last step (to catch a start attempt). */
  lastKey: TruckState['key'];
}

export function initialPower(key: TruckState['key'] = 'run'): PowerState {
  const v = key === 'off' ? 12.6 : key === 'on' ? 12.4 : POWER_SPEC.regulatedV;
  return {
    socPct: 100, altA: 0, loadA: 0, batteryA: 0, batteryPostV: v, moduleV: v, beltTurning: key === 'run',
    lastCrankV: null, crank: null, noStart: false, ecmReset: false, coolantRiseC: 0, lastKey: key,
  };
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ocv = (soc: number) => POWER_SPEC.ocvEmpty + ((POWER_SPEC.ocvFull - POWER_SPEC.ocvEmpty) * soc) / 100;
/** Bank internal resistance: low when charged, climbing steeply as it runs flat. */
function bankOhms(soc: number, F: FaultSet | null): number {
  const weak = F?.has('mech.batteries', 'damaged');
  const r = 0.004 + 0.03 * Math.pow(1 - soc / 100, 3);
  return weak ? r * (weak.value ?? 2.5) : r;
}
/** Resistance seen by steady running loads (adds the wiring). */
const runOhms = (soc: number, F: FaultSet | null) => 0.006 + bankOhms(soc, F) + 0.05 * Math.pow(1 - soc / 100, 3);
function groundOhms(F: FaultSet | null): number {
  const g = F?.has('mech.groundStrap', 'addedOhms');
  return g ? g.value ?? POWER_SPEC.defaultGroundOhms : 0;
}

/** Any part of the charging/starting system faulted (a healthy truck keeps the simple fixed voltages). */
function powerFaulted(F: FaultSet): boolean {
  return !!(F.at('mech.alternator').length || F.has('mech.beltDrive') || F.has('mech.batteries') || F.has('mech.groundStrap'));
}

/** Cranking voltage at the starter for a given state of charge and parts. */
export function crankVolts(soc: number, F: FaultSet | null): number {
  return ocv(soc) - POWER_SPEC.starterA * (bankOhms(soc, F) + groundOhms(F));
}

export class ChargingSystem implements System {
  id = 'charging';
  /** Before the powertrain: it decides whether the engine can run this step. */
  order = 90;

  step(ctx: SimContext): void {
    const s = ctx.state;
    const p = s.power;
    const F = ctx.faults;
    const dts = ctx.dtMs / 1000;
    const P = POWER_SPEC;

    // ---- key: off clears the latch; switching to run is a start attempt ----
    if (s.key !== 'run') {
      p.noStart = false;
      p.ecmReset = false;
    }
    if (s.key === 'run' && p.lastKey !== 'run') {
      const v = crankVolts(p.socPct, F);
      p.lastCrankV = v;
      p.crank = v >= P.slowCrankV ? 'ok' : v >= P.noStartV ? 'slow' : 'none';
      if (p.crank === 'none') p.noStart = true;
    }
    p.lastKey = s.key;

    // ---- belt: turns with the engine unless it's broken ----
    const belt = !F.has('mech.beltDrive', 'damaged');
    p.beltTurning = belt && s.running;

    // ---- alternator ----
    const alt = F.at('mech.alternator')[0];
    let capA = 0;
    if (p.beltTurning && alt?.kind !== 'open') {
      capA = P.alternatorRatedA * clamp((s.rpm - P.altCutInRpm) / (P.altFullRpm - P.altCutInRpm), 0, 1);
      if (alt?.kind === 'damaged') capA *= alt.value ?? 0.5;
    }
    const setV = alt?.kind === 'stuck' ? alt.value ?? 16.3 : P.regulatedV;
    p.loadA = s.key === 'off' ? 0 : (s.running ? P.runLoadA : P.keyOnLoadA) + (s.driver.acOn ? ACC_SPEC.acElecA : 0);

    const faulted = powerFaulted(F);
    if (!faulted && p.socPct >= 100) {
      // healthy truck: the voltages every other part of the simulator was built around
      p.batteryPostV = s.key === 'off' ? 12.6 : !s.running ? 12.4 : setV;
      p.altA = s.running ? p.loadA : 0;
      p.batteryA = 0;
    } else {
      const R = runOhms(p.socPct, F);
      const acceptA = Math.max(0, (100 - p.socPct) * 2.5);
      const open = ocv(p.socPct);
      // can the alternator hold its set voltage while feeding the load and charging?
      const wantA = p.loadA + Math.min(acceptA, Math.max(0, (setV - open) / R));
      if (capA > 0 && capA >= p.loadA + 1) {
        const out = Math.min(capA, wantA);
        p.altA = out;
        p.batteryA = out - p.loadA;
        p.batteryPostV = out < wantA ? open + p.batteryA * R : setV;
      } else {
        p.altA = capA;
        p.batteryA = capA - p.loadA;
        p.batteryPostV = open + p.batteryA * R;
      }
      p.socPct = clamp(p.socPct + (p.batteryA * dts * 100) / 3600 / P.capacityAh, 0, 100);
    }
    p.moduleV = Math.max(0, p.batteryPostV - groundOhms(F) * p.loadA);

    // ---- the ECM loses power: the engine quits and won't restart until the key is cycled ----
    if (s.key === 'run' && p.moduleV < P.brownoutV.ecm) {
      if (s.running) p.ecmReset = true;
      p.noStart = true;
    }

    // ---- belt off: no water pump, so coolant temperature climbs while the engine runs ----
    const rise = !belt && s.running ? 0.12 + 0.2 * s.load : -0.15;
    p.coolantRiseC = clamp(p.coolantRiseC + rise * dts, 0, 40);
  }
}

export type ElectricalCheck = 'batteryTest' | 'chargingTest' | 'crankTest' | 'voltageDrop' | 'belt';

export const ELECTRICAL_CHECKS: { id: ElectricalCheck; label: string; minutes: number; needs: 'off' | 'running' | 'any'; how: string }[] = [
  { id: 'batteryTest', label: 'Battery state of charge and load test', minutes: 20, needs: 'off', how: 'Engine off. Open-circuit voltage on each battery, then a load test at half the cold-cranking rating for 15 seconds.' },
  { id: 'chargingTest', label: 'Charging system test (volts and amps)', minutes: 15, needs: 'running', how: 'Voltmeter on the battery posts and an inductive amp clamp on the alternator output cable, engine at fast idle with the loads on.' },
  { id: 'crankTest', label: 'Cranking voltage and starter draw', minutes: 10, needs: 'any', how: 'Voltmeter on the battery posts and amp clamp on the starter cable while cranking with the fuel disabled.' },
  { id: 'voltageDrop', label: 'Voltage-drop test: cables and grounds', minutes: 20, needs: 'any', how: 'While cranking, read across the positive cable (battery post to starter stud) and across the ground path (starter housing to battery negative post).' },
  { id: 'belt', label: 'Inspect the accessory belt and pulleys', minutes: 5, needs: 'any', how: 'Engine off: belt condition, tension, tensioner and the alternator and water pump pulleys.' },
];

/** A hands-on charging/starting check, from the real parts. */
export function electricalInspect(s: TruckState, F: FaultSet, check: ElectricalCheck): string {
  const p = s.power;
  const P = POWER_SPEC;
  const meta = ELECTRICAL_CHECKS.find((c) => c.id === check)!;
  if (meta.needs === 'off' && s.running) return `Shut the engine off first: the ${meta.label.toLowerCase()} is done with the engine stopped.`;
  if (meta.needs === 'running' && !s.running) return `Start the engine first: the ${meta.label.toLowerCase()} is done with it running.`;
  const weak = F.has('mech.batteries', 'damaged');
  const gnd = groundOhms(F);
  const soc = p.socPct;
  const restV = ocv(soc);
  switch (check) {
    case 'batteryTest': {
      const loadV = restV - 300 * bankOhms(soc, F) * (weak ? 1.6 : 1);
      const fails = loadV < P.loadTestMinV;
      const each = weak ? `Three batteries read ${restV.toFixed(2)} V; the fourth reads ${(restV - 0.45).toFixed(2)} V and drops to ${Math.max(3, loadV - 2.2).toFixed(1)} V under load.` : `All four batteries read ${restV.toFixed(2)} V.`;
      return `Open circuit ${restV.toFixed(2)} V: about ${Math.round(soc)} % charged. ${each} Load test holds ${Math.max(3, loadV).toFixed(1)} V (minimum ${P.loadTestMinV} V). ${fails ? (soc < 70 ? '<b>FAILS</b>, but the batteries are discharged: charge them and test again before condemning them.' : '<b>FAILS</b>: the bank can\'t carry the starter load. Find the bad battery.') : 'Passes.'}`;
    }
    case 'chargingTest': {
      const amps = Math.round(p.altA);
      if (!p.beltTurning) return `${p.batteryPostV.toFixed(1)} V at the batteries and falling, 0 A from the alternator. The alternator pulley isn\'t turning.`;
      const alt = F.at('mech.alternator')[0];
      if (alt?.kind === 'open') return `${p.batteryPostV.toFixed(1)} V at the batteries and falling (spec 13.5–14.2 V); 0 A out of the alternator even with every load on. The belt turns it: the alternator isn't charging (field or regulator).`;
      if (alt?.kind === 'stuck') return `<b>${p.batteryPostV.toFixed(1)} V</b> at the batteries: overcharging (spec 13.5–14.2 V). The batteries are gassing. The voltage regulator isn't regulating.`;
      if (alt?.kind === 'damaged') {
        const max = Math.round(P.alternatorRatedA * (alt.value ?? 0.5));
        return `${p.batteryPostV.toFixed(1)} V at the batteries, ${amps} A out. Full-load test: only ${max} A against a ${P.alternatorRatedA} A rating, and the meter shows ${(1.1).toFixed(1)} V AC ripple (good is under 0.5 V): open diodes or a stator winding. It can\'t keep up at idle.`;
      }
      return `${p.batteryPostV.toFixed(1)} V at the batteries, alternator putting out ${amps} A at ${Math.round(s.rpm)} rpm; full-load test reaches about ${P.alternatorRatedA} A. AC ripple under 0.2 V. The charging system is good.${gnd > 0.002 ? ` (The ECM reads ${p.moduleV.toFixed(1)} V at its feed, lower than at the batteries.)` : ''}`;
    }
    case 'crankTest': {
      const v = crankVolts(soc, F);
      const r = v >= P.slowCrankV ? 'normal cranking speed, about 200 rpm' : v >= P.noStartV ? 'slow cranking, about 90 rpm' : 'it barely turns, and the dash lights and the ECM reset';
      return `Cranking: ${v.toFixed(1)} V at the batteries (minimum ${P.slowCrankV} V), starter drawing about ${P.starterA} A: ${r}.${v < P.slowCrankV && gnd === 0 && !weak && soc < 70 ? ' The batteries are low: charge them before going further.' : ''}`;
    }
    case 'voltageDrop': {
      const pos = 0.18;
      const neg = 0.08 + gnd * P.starterA;
      const bad = neg > P.cableDropMaxV;
      return `While cranking: positive side ${pos.toFixed(2)} V, ground side <b>${neg.toFixed(2)} V</b> (most allowed ${P.cableDropMaxV} V each). ${bad ? 'The ground path is losing most of the battery voltage: the engine-to-frame ground strap is corroded. Clean or replace it.' : 'Cables and grounds are good.'}`;
    }
    case 'belt': {
      if (F.has('mech.beltDrive', 'damaged')) return 'The accessory belt is gone: shredded pieces are wrapped around the fan hub. Nothing is turning the alternator or the water pump.';
      return 'The belt is tight, not glazed or cracked; the tensioner and the alternator and water pump pulleys turn smoothly.';
    }
  }
}
