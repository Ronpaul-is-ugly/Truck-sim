// The crankshaft load ledger: everything the engine turns besides the wheels. Each accessory posts the
// torque it takes from the crankshaft; the powertrain adds the total to the engine's load, so a loaded air
// compressor, an alternator charging flat batteries, an engaged fan clutch, the A/C or a PTO all show up
// as a dip in idle, a higher fuel rate and more percent load, the way they do on a real truck.
//
// Who posts what (read on this step by the powertrain, which runs right after):
//   alternator   from the charging system's output current this step (physics/charging.ts, order 90)
//   compressor   from the governor's loaded/unloaded state (physics/airbrakes.ts, last step's value)
//   fan clutch   engages when the coolant is hot or the A/C head pressure asks for air flow
//   A/C          driver switch (s.driver.acOn)
//   PTO          driver switch (s.driver.ptoOn), only while parked; the ECM raises idle for it
//
// A healthy truck at its usual duty (alternator feeding the normal running load, compressor unloaded, fan
// disengaged) is the baseline the rest of the simulator was built around, so readings only move when
// something extra loads the engine.
import type { System, SimContext } from '../system';
import type { TruckState } from '../state';

export const ACC_SPEC = {
  /** Alternator: mechanical efficiency and the voltage it makes power at. */
  altEff: 0.55,
  altV: 14,
  /** Normal running electrical load the baseline is built on, A (matches POWER_SPEC.runLoadA). */
  baseAltA: 70,
  /** Air compressor torque: unloaded (spinning), and loaded at 0 and at 130 psi supply. */
  compUnloadedNm: 3,
  compLoadedNm: 8,
  compPerPsiNm: 22 / 130,
  /** Fan: torque rises with the square of speed. Engaged ~120 N·m at 1800 rpm; a disengaged clutch drags 8 %. */
  fanK: 3.6e-5,
  fanSlip: 0.08,
  /** Fan clutch engages at this coolant temperature, °C. */
  fanOnC: 96,
  /** A/C compressor, N·m, and the extra electrical load of the blower and clutch coil, A. */
  acNm: 22,
  acElecA: 15,
  /** PTO-driven hydraulic pump at work, N·m, and the elevated idle the ECM holds for it. */
  ptoNm: 150,
  ptoIdleRpm: 1000,
  /** Engine peak torque, N·m (a 13 L rated ~1850 lb·ft): converts accessory torque into engine load. */
  peakNm: 2500,
  /** Idle governor: momentary dip per N·m of sudden extra load, how fast it recovers, and steady droop. */
  dipPerNm: 0.5,
  dipRecoverS: 0.6,
  droopPerNm: 0.03,
} as const;

export interface AccessoryState {
  /** Torque each accessory takes from the crankshaft right now, N·m. */
  altNm: number;
  compressorNm: number;
  fanNm: number;
  acNm: number;
  ptoNm: number;
  totalNm: number;
  /** Torque above the healthy baseline (what changes the engine's readings), N·m. */
  extraNm: number;
  /** Power the accessories take, kW. */
  kw: number;
  fanEngaged: boolean;
  /** Idle speed sag the governor is still correcting, rpm. */
  idleDipRpm: number;
}

export function initialAccessories(): AccessoryState {
  return { altNm: 0, compressorNm: 0, fanNm: 0, acNm: 0, ptoNm: 0, totalNm: 0, extraNm: 0, kw: 0, fanEngaged: false, idleDipRpm: 0 };
}

const omega = (rpm: number) => (Math.max(rpm, 300) * 2 * Math.PI) / 60;
const altTorque = (amps: number, rpm: number) => (ACC_SPEC.altV * amps) / ACC_SPEC.altEff / omega(rpm);
const fanTorque = (rpm: number, engaged: boolean) => ACC_SPEC.fanK * rpm * rpm * (engaged ? 1 : ACC_SPEC.fanSlip);

/** What a healthy truck's accessories take at this speed (alternator on the normal load, compressor unloaded, fan off). */
export function baselineNm(rpm: number): number {
  return altTorque(ACC_SPEC.baseAltA, rpm) + ACC_SPEC.compUnloadedNm + fanTorque(rpm, false);
}

/** Post every accessory's torque into s.accessories (pure: also used for the known-good reference truck). */
export function computeAccessories(s: TruckState, dts: number): void {
  const a = s.accessories;
  const run = s.running;
  const rpm = run ? Math.max(s.rpm, 1) : 0;
  const was = a.extraNm;
  a.fanEngaged = run && (s.coolantC >= ACC_SPEC.fanOnC || (s.driver.acOn && s.speedMph < 20));
  a.altNm = run && s.power.beltTurning ? altTorque(s.power.altA, rpm) : 0;
  a.compressorNm = run ? (s.air.compressorLoaded ? ACC_SPEC.compLoadedNm + ACC_SPEC.compPerPsiNm * s.air.supplyPsi : ACC_SPEC.compUnloadedNm) : 0;
  a.fanNm = run ? fanTorque(rpm, a.fanEngaged) : 0;
  a.acNm = run && s.driver.acOn ? ACC_SPEC.acNm : 0;
  a.ptoNm = run && s.driver.ptoOn ? ACC_SPEC.ptoNm : 0;
  a.totalNm = a.altNm + a.compressorNm + a.fanNm + a.acNm + a.ptoNm;
  a.extraNm = run ? Math.max(0, a.totalNm - baselineNm(rpm)) : 0;
  a.kw = run ? (a.totalNm * omega(rpm)) / 1000 : 0;
  // the governor catches a sudden load within a second; a load coming off doesn't overshoot here
  const jump = a.extraNm - was;
  if (!run) a.idleDipRpm = 0;
  else {
    if (jump > 0) a.idleDipRpm += jump * ACC_SPEC.dipPerNm;
    a.idleDipRpm *= Math.exp(-dts / ACC_SPEC.dipRecoverS);
  }
}

export class AccessorySystem implements System {
  id = 'accessories';
  /** After charging (alternator current) and before the powertrain, which reads the total. */
  order = 95;
  step(ctx: SimContext): void {
    const s = ctx.state;
    // the PTO only works with the truck stopped; it drops out if the truck moves
    if (s.driver.ptoOn && s.speedMph > 1) s.driver.ptoOn = false;
    computeAccessories(s, ctx.dtMs / 1000);
  }
}
