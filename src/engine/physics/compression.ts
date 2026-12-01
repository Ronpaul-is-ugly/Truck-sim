// Compression tester (a hands-on check, so it lives with the physics like engineInspect(); the J1939 tools in
// tools/ never see the fault model): a gauge screwed into one injector bore at a time, the fuel disabled, the engine cranked
// on the starter. Everything it reads comes from the same engine the rest of the truck runs on:
//
//   - each cylinder's sealing and leak path (rings, piston, valves, head gasket) from cylinderCondition()
//   - the cranking speed from the batteries, cables and ground (crankVolts()), so a weak battery bank or a
//     corroded ground strap reads low on every cylinder, exactly like it does on a real truck
//   - the wet test: a few drops of oil seal worn rings for a few strokes, but do nothing for a valve or a gasket
//
// It never looks at the fault list directly for the answer: only at what a gauge, an ear or an eye would find.
// No RNG: readings are repeatable, like a good gauge on a warm engine.
import type { TruckState } from '../state';
import type { FaultSet } from '../faults';
import { ENGINE_SPEC, cylinderCondition, compressionPsi, type LeakPath } from './enginemech';
import { POWER_SPEC, crankVolts } from './charging';

export const COMPRESSION_SPEC = {
  /** Cranking speed the spec is written at. */
  specRpm: 200,
  nominalPsi: ENGINE_SPEC.compression.nominalPsi,
  minPsi: ENGINE_SPEC.compression.minPsi,
  maxSpreadPct: ENGINE_SPEC.compression.maxSpreadPct,
  /** A wet reading this much above the dry one means the rings were leaking. */
  wetRisePsi: 15,
  /** Compression strokes per test (read the gauge after 4–6). */
  strokes: 6,
  gaugeMaxPsi: 600,
  /** Book time, minutes. */
  labor: { setup: 45, perCylinder: 3, wet: 2, relative: 10 },
} as const;

export interface CrankInfo {
  /** Cranking speed, rpm (0 = the starter can't turn it). */
  rpm: number;
  /** Battery voltage while cranking. */
  volts: number;
  what: 'normal' | 'slow' | 'barely' | 'none';
}

/** How fast the starter turns the engine with the injectors out (a little faster than with them in). */
export function crankingSpeed(s: TruckState, F: FaultSet): CrankInfo {
  const v = crankVolts(s.power.socPct, F);
  const P = POWER_SPEC;
  if (v >= P.slowCrankV) return { rpm: Math.round(Math.min(230, 200 + (v - P.slowCrankV) * 15)), volts: v, what: 'normal' };
  if (v >= P.noStartV) return { rpm: Math.round(90 + ((v - P.noStartV) / (P.slowCrankV - P.noStartV)) * 80), volts: v, what: 'slow' };
  if (v >= 5) return { rpm: 45, volts: v, what: 'barely' };
  return { rpm: 0, volts: v, what: 'none' };
}

/** Cranking speed changes the reading: slower = more time for air to leak away and more heat lost to the walls. */
export function crankFactor(rpm: number): number {
  if (rpm <= 0) return 0;
  return Math.min(1.03, Math.max(0.45, 1 - 0.0028 * (COMPRESSION_SPEC.specRpm - rpm)));
}

export interface CompressionReading {
  ok: boolean;
  /** Why the test couldn't be done. */
  reason?: string;
  cyl: number;
  wet: boolean;
  crank: CrankInfo;
  /** The needle after each compression stroke. */
  puffs: number[];
  /** Final (held) reading, psi. */
  psi: number;
  /** What you'd see or hear while cranking this cylinder. */
  observe: string[];
}

/** How quickly the needle climbs: healthy builds fast, worn rings build slowly, a valve or gasket stalls early. */
function buildRate(sealing: number, path: LeakPath): number {
  if (sealing >= 0.95) return 0.62;
  if (path === 'crankcase') return 0.38;
  return 0.78;
}

const WHERE: Record<LeakPath, string> = {
  crankcase: 'Air puffs out of the oil fill and the crankcase breather in time with the gauge.',
  exhaust: 'Air hisses out of the tailpipe each time this cylinder comes up on compression.',
  intake: 'Air chuffs back out of the air cleaner each time this cylinder comes up on compression.',
  coolant: 'Bubbles rise in the coolant surge tank in time with this cylinder (cap off, engine cold).',
};

/** Crank one cylinder with the gauge in it. `wet`: a few drops of oil squirted into the bore first. */
export function compressionTest(s: TruckState, F: FaultSet, cyl: number, wet = false): CompressionReading {
  const crank = crankingSpeed(s, F);
  const base = { cyl, wet, crank, puffs: [] as number[], psi: 0, observe: [] as string[] };
  if (s.running) return { ...base, ok: false, reason: 'The engine is running. Shut it off, disable the fuel and pull the injector before you crank it.' };
  if (cyl < 1 || cyl > ENGINE_SPEC.cylinders) return { ...base, ok: false, reason: 'No such cylinder.' };
  if (crank.rpm === 0) return { ...base, ok: false, reason: `The starter won't turn the engine (${crank.volts.toFixed(1)} V at the batteries while cranking). Fix the cranking problem first: a compression test needs a steady cranking speed.` };
  const cond = cylinderCondition(F)[cyl - 1];
  const f = crankFactor(crank.rpm);
  const psi = Math.round(compressionPsi(cond, cyl - 1, wet) * f);
  const b = buildRate(wet && cond.leakPath === 'crankcase' ? Math.min(1, cond.sealing + 0.15) : cond.sealing, cond.leakPath);
  const puffs: number[] = [];
  for (let k = 1; k <= COMPRESSION_SPEC.strokes; k++) puffs.push(Math.round(psi * (1 - (1 - b) ** k)));
  puffs[puffs.length - 1] = psi;
  const observe: string[] = [];
  if (cond.sealing < 0.95 || cond.leakPct > 20) observe.push(WHERE[cond.leakPath]);
  if (cond.leakPath === 'crankcase' && cond.sealing < 0.6) observe.push('A lot of air out of the breather: much more than one worn set of rings would pass.');
  if (crank.what !== 'normal') observe.push(`The starter is turning it only about ${crank.rpm} rpm (spec is written at ${COMPRESSION_SPEC.specRpm} rpm). Every cylinder will read low until the cranking problem is fixed.`);
  if (wet && cond.leakPath !== 'crankcase' && cond.sealing < 0.95) observe.push('The oil made no difference: the leak is not past the rings.');
  return { ...base, ok: true, puffs, psi, observe };
}

export interface CompressionVerdict {
  low: boolean;
  /** % below the highest cylinder. */
  spreadPct: number;
}
/** Judge one reading against the spec and the highest cylinder in the set. */
export function judgeCompression(psi: number, highest: number): CompressionVerdict {
  const spreadPct = highest > 0 ? Math.round(((highest - psi) / highest) * 100) : 0;
  return { low: psi < COMPRESSION_SPEC.minPsi || spreadPct > COMPRESSION_SPEC.maxSpreadPct, spreadPct };
}

export interface RelativeCompression {
  ok: boolean;
  reason?: string;
  /** Each cylinder as a % of the best one (100 = best). */
  pct: number[];
}

/** Electronic relative compression (OEM software): the ECM cranks the engine with the injectors disabled and
 *  compares how much each cylinder slows the crankshaft. Quick and nothing comes apart, but it needs a powered
 *  ECM that talks on the bus, and it only says which cylinder is weak, not why. */
export function relativeCompression(s: TruckState, F: FaultSet, ecmAnswering: boolean): RelativeCompression {
  if (s.running) return { ok: false, reason: 'The test cranks the engine itself: shut it off first.', pct: [] };
  if (!ecmAnswering) return { ok: false, reason: 'The engine ECM isn\'t answering on the bus, so the software can\'t run the test. Find out why the ECM is silent first.', pct: [] };
  const crank = crankingSpeed(s, F);
  if (crank.what === 'none' || crank.what === 'barely') return { ok: false, reason: `Cranking speed too low for the ECM to measure (${crank.volts.toFixed(1)} V while cranking). Test aborted.`, pct: [] };
  const vals = cylinderCondition(F).map((c, i) => compressionPsi(c, i));
  const hi = Math.max(...vals);
  return { ok: true, pct: vals.map((v) => Math.round((v / hi) * 100)) };
}
