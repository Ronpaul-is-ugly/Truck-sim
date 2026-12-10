// Drivetrain: clutch, 10-speed range-type transmission, driveshaft with U-joints and a carrier bearing,
// a tandem drive axle (inter-axle differential / power divider, two wheel differentials, axle shafts)
// and the drive wheel ends.
//
// Same truck as everything else. The powertrain already picks the gear from road speed; this system adds
// what the parts do to it: a worn clutch slips (engine rpm flares above input shaft speed, which the TCM
// sees against the ECM's engine speed), the range shift needs shop air from the air system (low air or a
// leaking range cylinder leaves the transmission stuck in low range, and the TCM sets SPN 768 FMI 7),
// open differentials send torque to the wheel with the least grip, a broken axle shaft stops the truck
// unless the inter-axle differential is locked, and a loose drive wheel bearing pushes the ABS sensor
// away from its tone ring (an ABS code). Vibration and heat come from the real shaft speeds.
//
// Faults are part modifiers (DRIVETRAIN_PARTS). Like the other physics files, only this file and the
// hands-on checks read them; tools and control modules never do. No RNG is used, so the other systems'
// random sequences stay exactly as they were.
import type { System, SimContext } from '../system';
import type { FaultSet } from '../faults';
import type { TruckState, Wheel } from '../state';
import { GEARS, AXLE, REVMI } from './powertrain';

export const DRIVETRAIN_SPEC = {
  transmission: '10-speed twin-countershaft range transmission (5-speed main box × 2-speed planetary range), automated (AMT)',
  mainBox: [2.61, 1.89, 1.38, 1.0, 0.73],
  rangeLow: 4.9,
  rangeHigh: 1.0,
  /** Range shift needs at least this much air at the range valve (shop air regulated from the supply tank). */
  rangeMinPsi: 60,
  clutch: '15.5" twin-plate push-type, self-adjusting',
  /** Engine peak torque, lb-ft (the clutch must hold it with margin). */
  peakTorqueLbFt: 1850,
  axle: 'Tandem drive axles, 3.36:1 single reduction (37-tooth ring, 11-tooth pinion), inter-axle differential with lockout',
  ringTeeth: 37,
  pinionTeeth: 11,
  tireRevsPerMile: REVMI,
  /** Normal operating temperatures, °C. */
  transOilNormalC: [70, 95] as const,
  axleOilNormalC: [70, 105] as const,
  axleOilMaxC: 121,
  /** Wheel bearing endplay, inches (dial indicator). */
  endplayIn: { min: 0.001, max: 0.005 },
  /** Ring and pinion backlash, inches. */
  backlashIn: { min: 0.006, max: 0.018 },
  /** U-joint and slip-yoke play: any visible movement is too much. */
  ujointPlayIn: 0.006,
  /** Driveshaft operating angle (each joint) and the difference between the two joints, degrees. */
  driveshaftAngleDeg: { max: 3, cancelWithin: 1 },
  /** Vibration a driver starts to feel, inches per second (peak). */
  vibrationFeelIps: 0.2,
  /** Wheel lock: don't engage above this speed. */
  diffLockMaxMph: 25,
} as const;

/**
 *   mech.clutch damaged             worn clutch; value = torque it holds as a fraction of engine peak (default 0.6)
 *   mech.rangeCylinder leak         range shift piston seal leaking: can't hold high range, bleeds supply air
 *   mech.transFluid leak            low transmission oil (already read by the powertrain: hot trans oil)
 *   mech.ujoint damaged             worn U-joint (rear joint of the main driveshaft)
 *   mech.driveshaftPhase drift      yokes out of phase; value = degrees (default 90)
 *   mech.carrierBearing damaged     driveshaft center support bearing worn
 *   mech.pinionBearing damaged      forward-rear axle pinion bearing loose (preload lost)
 *   mech.axleFluid leak             forward-rear axle low on gear oil
 *   mech.iadLock stuck              inter-axle differential lockout stuck engaged
 *   mech.wheelBearing.lr|rr damaged loose / worn drive wheel bearing (endplay)
 *   mech.axleShaft.lr|rr damaged    broken axle shaft
 */
export const DRIVETRAIN_PARTS = [
  'mech.clutch', 'mech.rangeCylinder', 'mech.transFluid', 'mech.ujoint', 'mech.driveshaftPhase', 'mech.carrierBearing', 'mech.pinionBearing',
  'mech.axleFluid', 'mech.iadLock', 'mech.wheelBearing.lr', 'mech.wheelBearing.rr', 'mech.axleShaft.lr', 'mech.axleShaft.rr',
] as const;

export interface VibrationPeak {
  hz: number;
  /** Peak velocity, inches per second. */
  ips: number;
}

export interface DrivetrainState {
  range: 'low' | 'high';
  /** The TCM asked for high range and it didn't engage. */
  rangeMissed: boolean;
  /** Air available at the range valve. */
  rangeAirPsi: number;
  clutchSlipPct: number;
  /** Torque leaving the transmission, lb-ft. */
  outputTorqueLbFt: number;
  driveshaftRpm: number;
  pinionRpm: number;
  wheelRpm: number;
  axleOilC: { fwd: number; rear: number };
  iadLocked: boolean;
  diffLocked: boolean;
  /** 1 = the drive wheels can put down all the torque asked for; less = wheels spin / truck can't pull. */
  tractionFactor: number;
  /** Which drive wheel is spinning, if any. */
  spinning: Wheel | null;
  /** Traction control braking a spinning wheel. */
  atcActive: boolean;
  /** Road speed the transmission can reach in its highest available gear. */
  speedCapMph: number;
  /** Drive wheel bearing endplay, inches. */
  endplayIn: Record<'lr' | 'rr', number>;
  vibration: VibrationPeak[];
}

export function initialDrivetrain(): DrivetrainState {
  return {
    range: 'high', rangeMissed: false, rangeAirPsi: 118, clutchSlipPct: 0, outputTorqueLbFt: 0, driveshaftRpm: 0, pinionRpm: 0, wheelRpm: 0,
    axleOilC: { fwd: 82, rear: 80 }, iadLocked: false, diffLocked: false, tractionFactor: 1, spinning: null, atcActive: false, speedCapMph: 999,
    endplayIn: { lr: 0.003, rr: 0.003 }, vibration: [],
  };
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Road speed at a transmission output speed. */
export const mphAtOss = (oss: number) => (oss * 60) / (REVMI * AXLE);

/** How much the ABS sensor signal drops because a loose bearing lets the hub push the sensor back. */
export function wheelSensorGapFactor(cid: string, s: TruckState): number {
  const w = cid === 'wlr' ? 'lr' : cid === 'wrr' ? 'rr' : null;
  if (!w) return 1;
  const e = s.drivetrain.endplayIn[w];
  return e <= 0.008 ? 1 : clamp(1 - (e - 0.008) * 45, 0.2, 1);
}

/** Highest gear the transmission can reach (range locked low = gear 5). */
export function maxAvailableGear(s: TruckState): number {
  return s.drivetrain.range === 'low' && s.drivetrain.rangeMissed ? 5 : 10;
}

const has = (F: FaultSet, p: string, k?: Parameters<FaultSet['has']>[1]) => F.has(p, k);

export class DrivetrainSystem implements System {
  id = 'drivetrain';
  order = 120;

  step(ctx: SimContext): void {
    const s = ctx.state;
    const d = s.drivetrain;
    const F = ctx.faults;
    const dt = ctx.dtMs / 1000;
    const mph = s.speedMph;
    const c = s.driver;

    // ---- range shift: needs air, and a sealed range cylinder ----
    d.rangeAirPsi = s.air.supplyPsi;
    const rangeLeak = has(F, 'mech.rangeCylinder', 'leak');
    if (rangeLeak) {
      // the leaking piston blows supply air out of the transmission breather
      const rate = rangeLeak.value ?? 6; // psi/min at 100 psi on the supply tank
      s.air.supplyPsi = Math.max(0, s.air.supplyPsi - (rate / 6000) * s.air.supplyPsi * dt);
    }
    const highOk = d.rangeAirPsi >= DRIVETRAIN_SPEC.rangeMinPsi && !rangeLeak;
    const wantsHigh = s.running && s.gear >= 5 && s.ossRpm * GEARS[5] >= 1050;
    if (s.gear >= 6) d.range = 'high';
    else if (s.gear >= 1) d.range = 'low';
    d.rangeMissed = wantsHigh && !highOk ? true : highOk ? false : d.rangeMissed;
    if (d.rangeMissed) d.range = 'low';
    d.speedCapMph = maxAvailableGear(s) >= 10 ? 999 : mphAtOss(2100 / GEARS[maxAvailableGear(s) - 1]);

    // ---- clutch: slips when the torque asked for is more than the worn clutch can hold ----
    const worn = has(F, 'mech.clutch', 'damaged');
    const holds = worn ? worn.value ?? 0.6 : 1.6;
    const demand = s.running && s.gear ? s.load : 0;
    d.clutchSlipPct = demand > holds ? clamp(((demand - holds) / holds) * 40, 0, 35) : 0;
    const iss = s.gear ? s.ossRpm * s.gearRatio : s.running ? s.rpm : 0;
    s.issRpm = Math.round(iss);
    if (d.clutchSlipPct > 0) s.rpm = Math.min(2100, iss * (1 + d.clutchSlipPct / 100));
    d.outputTorqueLbFt = s.gear ? s.load * DRIVETRAIN_SPEC.peakTorqueLbFt * Math.min(1, holds) * s.gearRatio * 0.97 : 0;

    // ---- shaft speeds ----
    d.driveshaftRpm = s.ossRpm;
    d.pinionRpm = s.ossRpm;
    d.wheelRpm = (mph * REVMI) / 60;

    // ---- differentials and traction ----
    d.iadLocked = c.iadLock || !!has(F, 'mech.iadLock', 'stuck');
    d.diffLocked = c.diffLock;
    // grip at each drive wheel end, as a share of what the truck needs on dry pavement
    const mu = (side: 'l' | 'r') => (c.road === 'dry' ? 1 : c.road === 'wet' ? 0.9 : side === 'r' ? 0.08 : 0.45); // "ice" = patchy: right side on glare ice
    const broken = (w: 'lr' | 'rr') => !!has(F, `mech.axleShaft.${w}`, 'damaged');
    // forward-rear axle (with the broken-shaft parts) and rear-rear axle; each end can take 1/4 of the drive
    const axleCap = (canBreak: boolean, locked: boolean) => {
      const l = canBreak && broken('lr') ? 0 : mu('l') / 4;
      const r = canBreak && broken('rr') ? 0 : mu('r') / 4;
      return locked ? l + r : 2 * Math.min(l, r);
    };
    // traction control brakes the spinning wheel, which sends torque across an open diff (a partial lock)
    const absOk = ctx.outputs.abs.absEnabled;
    const atcHelp = (l: number, r: number) => 2 * Math.min(l, r) + 0.6 * Math.abs(l - r);
    const fwdOpen = axleCap(true, false);
    const fwd = d.diffLocked ? axleCap(true, true) : absOk && !broken('lr') && !broken('rr') ? atcHelp(mu('l') / 4, mu('r') / 4) : fwdOpen;
    const rear = d.diffLocked ? axleCap(false, true) : absOk ? atcHelp(mu('l') / 4, mu('r') / 4) : axleCap(false, false);
    const cap = d.iadLocked ? fwd + rear : 2 * Math.min(fwd, rear);
    // what the truck is asking for: only matters when pulling hard from low speed or up a grade
    const need = !s.running || c.brake || c.parkBrake ? 0 : 0.9 * (mph < 20 || c.load === 'grade' ? Math.max(0.15, s.load) : 0.15);
    d.tractionFactor = need > 0 ? clamp(cap / need, 0, 1) : 1;
    const anyBroken = broken('lr') || broken('rr');
    d.spinning = null;
    if (need > 0 && d.tractionFactor < 0.98) d.spinning = anyBroken && !d.iadLocked ? (broken('rr') ? 'rr' : 'lr') : 'rr';
    d.atcActive = absOk && !!d.spinning && !anyBroken && !d.diffLocked && c.road !== 'dry' && mph < 25;
    if (d.spinning && !anyBroken && s.wheelsKmh.length === 4) {
      // the ABS only senses the forward-rear axle; a spinning wheel reads fast there
      // with the wheel diff locked both wheels on the axle turn together, so both spin
      const extra = (d.atcActive ? 6 : d.diffLocked ? 8 : 18) * (1 - d.tractionFactor);
      for (const i of d.diffLocked ? [2, 3] : [d.spinning === 'lr' ? 2 : 3]) s.wheelsKmh[i] = s.wheelsKmh[i] + extra;
    }

    // ---- wheel ends ----
    for (const w of ['lr', 'rr'] as const) d.endplayIn[w] = has(F, `mech.wheelBearing.${w}`, 'damaged') ? 0.028 : 0.003;

    // ---- heat: axle oil warms with load and speed; low oil, a bad bearing or wind-up make it hot ----
    const run = mph > 1 ? 1 : 0;
    const base = s.ambientC + run * (45 + 25 * s.load + 0.2 * mph);
    const windup = d.iadLocked && c.road === 'dry' && mph > 15 ? 45 : 0;
    const fwdT = base + windup + (has(F, 'mech.axleFluid', 'leak') ? 70 * run : 0) + (has(F, 'mech.pinionBearing', 'damaged') ? 30 * run : 0);
    const rearT = base - 2 + windup;
    const k = 1 - Math.exp(-dt / 90);
    d.axleOilC.fwd += (fwdT - d.axleOilC.fwd) * k;
    d.axleOilC.rear += (rearT - d.axleOilC.rear) * k;
    if (d.clutchSlipPct > 5) s.transOilC = Math.max(s.transOilC, Math.round(s.transOilC + d.clutchSlipPct * 0.8));

    // ---- vibration: each source at its own shaft order ----
    const sp = clamp(mph / 60, 0, 1.4);
    const peaks: VibrationPeak[] = [];
    const add = (hz: number, ips: number) => {
      if (hz <= 0.5 || ips < 0.01) return;
      const near = peaks.find((p) => Math.abs(p.hz - hz) < 0.6);
      if (near) near.ips += ips;
      else peaks.push({ hz, ips });
    };
    if (s.running) add((s.rpm / 60) * 3, 0.06 + 0.03 * s.load); // firing order: 3 per rev on a six
    const ds = d.driveshaftRpm / 60;
    const wh = d.wheelRpm / 60;
    add(ds, 0.03 * sp + (has(F, 'mech.ujoint', 'damaged') ? 0.32 * sp * sp : 0) + (has(F, 'mech.carrierBearing', 'damaged') ? 0.22 * sp : 0));
    const phase = has(F, 'mech.driveshaftPhase', 'drift');
    // wrong ride height tips the drive axle pinions, so the joint angles stop cancelling (physics/chassis.ts)
    const rideErr = Math.max(0, Math.abs(s.chassis?.rideErrIn ?? 0) - 0.3);
    add(ds * 2, 0.02 * sp + (phase ? (Math.abs(phase.value ?? 90) / 90) * 0.4 * (0.3 + s.load) * sp * sp : 0) + Math.min(0.45, rideErr * 0.32) * (0.3 + s.load) * sp * sp);
    const mesh = (d.pinionRpm * DRIVETRAIN_SPEC.pinionTeeth) / 60;
    add(mesh, 0.015 * sp + (has(F, 'mech.pinionBearing', 'damaged') && s.load > 0.1 ? 0.25 * sp : 0) + (has(F, 'mech.axleFluid', 'leak') ? 0.12 * sp : 0));
    add(wh, 0.04 * sp + (d.endplayIn.lr > 0.01 || d.endplayIn.rr > 0.01 ? 0.26 * sp : 0) + (windup ? 0.15 : 0));
    d.vibration = peaks.sort((a, b) => b.ips - a.ips).map((p) => ({ hz: Math.round(p.hz * 10) / 10, ips: Math.round(p.ips * 1000) / 1000 }));
  }
}

/** Hands-on drivetrain checks. */
export type DrivetrainCheck = 'transFluid' | 'axleFluid' | 'driveshaft' | 'angles' | 'pinion' | 'wheelEnd' | 'irTemp' | 'vibration' | 'listen' | 'rangeTest' | 'clutchTest' | 'diffLocks';

export const DRIVETRAIN_CHECKS: { id: DrivetrainCheck; label: string; minutes: number; needs?: string }[] = [
  { id: 'listen', label: 'Road test: listen and feel', minutes: 15, needs: 'Drive the truck: try cruising, pulling hard (grade) and coasting.' },
  { id: 'vibration', label: 'Vibration analyzer (NVH) on the frame', minutes: 20, needs: 'Needs the truck moving: readings change with road speed.' },
  { id: 'irTemp', label: 'Infrared thermometer: trans, axles, hubs', minutes: 3 },
  { id: 'transFluid', label: 'Transmission oil level and condition', minutes: 10 },
  { id: 'axleFluid', label: 'Axle oil level, condition, magnetic plugs', minutes: 15 },
  { id: 'driveshaft', label: 'Check U-joints, slip yoke and carrier bearing for play', minutes: 15 },
  { id: 'angles', label: 'Driveshaft angles and yoke phasing (inclinometer)', minutes: 20 },
  { id: 'pinion', label: 'Pinion bearing play and ring-gear backlash', minutes: 30 },
  { id: 'wheelEnd', label: 'Drive wheel bearing endplay (dial indicator)', minutes: 20 },
  { id: 'rangeTest', label: 'Range shift test with an air gauge at the range valve', minutes: 15 },
  { id: 'clutchTest', label: 'Clutch slip test with the service tool', minutes: 10, needs: 'Needs a heavy pull: loaded, climbing the grade.' },
  { id: 'diffLocks', label: 'Cycle the differential locks and watch the indicators', minutes: 5 },
];

const C2F = (c: number) => Math.round(c * 1.8 + 32);

/** What the technician finds. Reads the physical truck (state and parts), like the other mechanical checks. */
export function drivetrainInspect(s: TruckState, F: FaultSet, check: DrivetrainCheck): string {
  const d = s.drivetrain;
  const mph = s.speedMph;
  const moving = mph > 5;
  switch (check) {
    case 'transFluid': {
      const low = F.has('mech.transFluid', 'leak');
      return low
        ? 'Oil is below the fill plug: you can\'t reach it with a finger. It smells burnt and is dark. Look for the leak (output seal, PTO cover, cooler lines) and check the cooler.'
        : d.clutchSlipPct > 5 || F.has('mech.clutch', 'damaged')
          ? 'Level is right at the bottom of the fill plug and the oil is clean. (A slipping clutch is in its own dry housing: it won\'t show in the transmission oil.)'
          : 'Level is right at the bottom of the fill plug. The oil is clean and doesn\'t smell burnt.';
    }
    case 'axleFluid': {
      const low = F.has('mech.axleFluid', 'leak');
      const brg = F.has('mech.pinionBearing', 'damaged');
      const fwd = low ? 'Forward-rear axle: about an inch below the fill plug, dark, with a wet pinion seal.' : brg ? 'Forward-rear axle: level OK, but the oil is gray with fine metal and the magnetic drain plug is furry with steel particles.' : 'Forward-rear axle: level at the fill plug, oil clean, a little normal fuzz on the magnet.';
      return `${fwd} Rear-rear axle: level at the fill plug, oil clean.`;
    }
    case 'driveshaft': {
      const parts: string[] = [];
      if (F.has('mech.ujoint', 'damaged')) parts.push('The rear U-joint of the main driveshaft moves about 0.030" when you pry it, and rust-colored powder is coming out of the cap seals.');
      if (F.has('mech.carrierBearing', 'damaged')) parts.push('The center carrier bearing is loose in its rubber cushion and feels rough when you turn the shaft by hand.');
      if (F.has('mech.axleShaft.lr', 'damaged') || F.has('mech.axleShaft.rr', 'damaged')) parts.push('The driveshafts turn but the truck doesn\'t move: with the transmission in neutral, the inter-axle shaft spins freely while one wheel stays still.');
      return parts.length ? parts.join(' ') : 'No play at any U-joint, slip yoke or the carrier bearing. Joints are greased and the yokes are tight.';
    }
    case 'angles': {
      const ph = F.has('mech.driveshaftPhase', 'drift');
      const re = s.chassis?.rideErrIn ?? 0;
      if (!ph && Math.abs(re) > 0.4) {
        const ax = (2.5 + re * 1.4).toFixed(1);
        return `Operating angles: transmission 2.5°, forward-rear axle ${ax}°: they differ by ${Math.abs(re * 1.4).toFixed(1)}°, more than the 1° allowed, so the joints no longer cancel. Yokes are in phase. The axle pinion angle changes with ride height: the air ride is sitting ${re > 0 ? 'high' : 'low'} (check ride height and the leveling valve).`;
      }
      return ph
        ? `Operating angles: transmission 2.5°, forward-rear axle 2.5° (they cancel). But the yokes on the main driveshaft are ${Math.abs(ph.value ?? 90)}° out of phase: the slip yoke was put back one spline set off. The two joints now add instead of cancel: a 2nd-order vibration under load.`
        : 'Operating angles: transmission 2.5°, forward-rear axle 2.5°, inside 3° and within 1° of each other. Yokes are in phase.';
    }
    case 'pinion':
      return F.has('mech.pinionBearing', 'damaged')
        ? 'Forward-rear axle: the pinion yoke moves up and down and in and out about 0.012" by hand (it should have no play: preload lost). Backlash measures 0.024" at the ring gear, over the 0.018" limit.'
        : 'No pinion yoke play. Ring-gear backlash 0.010", inside 0.006–0.018".';
    case 'wheelEnd': {
      const r = (['lr', 'rr'] as const).map((w) => `${w === 'lr' ? 'Left' : 'Right'} rear ${d.endplayIn[w].toFixed(3)}"${d.endplayIn[w] > DRIVETRAIN_SPEC.endplayIn.max ? ' <b>OVER 0.005"</b>' : ''}`);
      const bad = d.endplayIn.lr > 0.01 || d.endplayIn.rr > 0.01;
      return `Endplay: ${r.join(' · ')}.${bad ? ' The loose hub has pushed the ABS wheel speed sensor back from the tone ring, and the bearing cups are pitted.' : ' Both inside 0.001–0.005".'}`;
    }
    case 'irTemp': {
      const hub = d.endplayIn.lr > 0.01 || d.endplayIn.rr > 0.01;
      return `Transmission ${C2F(s.transOilC)} °F · forward-rear axle ${C2F(d.axleOilC.fwd)} °F · rear-rear axle ${C2F(d.axleOilC.rear)} °F · drive hubs ${hub && moving ? 'one hub about 60 °F hotter than the other' : 'even'}.${moving ? '' : ' (Temperatures only mean much right after a drive.)'}`;
    }
    case 'vibration': {
      if (!moving) return 'The analyzer only shows background noise: drive the truck and take the reading at the speed where the problem shows.';
      const top = d.vibration.slice(0, 4).map((p) => `${p.hz.toFixed(1)} Hz at ${p.ips.toFixed(2)} in/s${p.ips >= DRIVETRAIN_SPEC.vibrationFeelIps ? ' <b>(felt)</b>' : ''}`);
      return `At ${mph.toFixed(0)} mph, engine ${Math.round(s.rpm)} rpm, driveshaft ${Math.round(d.driveshaftRpm)} rpm, wheels ${Math.round(d.wheelRpm)} rpm. Peaks: ${top.join(' · ')}. Divide each frequency × 60 by a shaft speed to find its order.`;
    }
    case 'listen': {
      if (!moving && !(s.running && s.gear)) return 'Nothing to hear parked. Drive the truck: cruise, pull hard up the grade, then let it coast.';
      const n: string[] = [];
      const loaded = s.load > 0.3;
      if (F.has('mech.pinionBearing', 'damaged')) n.push(loaded ? 'A whine from the forward-rear axle that rises with road speed. It is loud pulling and fades when you coast.' : 'A faint whine from the axles; it gets louder under power.');
      if (F.has('mech.axleFluid', 'leak')) n.push('A gear howl from the forward-rear axle that gets worse as it warms up.');
      if (d.endplayIn.lr > 0.01 || d.endplayIn.rr > 0.01) n.push('A growl from the rear that changes with road speed but not with engine load or gear.');
      if (F.has('mech.ujoint', 'damaged')) n.push('A clunk when you get on and off the throttle, and a shake through the floor that grows with road speed.');
      if (F.has('mech.carrierBearing', 'damaged')) n.push('A rumble from under the cab that grows with road speed.');
      if (F.has('mech.driveshaftPhase', 'drift')) n.push('A buzzing vibration that is strong when pulling and almost gone when coasting.');
      if (d.iadLocked && s.driver.road === 'dry' && mph > 15) n.push('The rear tires scrub and the truck hops slightly in turns: the inter-axle differential is locked on dry pavement.');
      if (d.clutchSlipPct > 2) n.push(`Pulling hard, engine rpm flares about ${Math.round(d.clutchSlipPct)}% above where it should be for the road speed, and you smell hot clutch.`);
      if (d.rangeMissed) n.push('The transmission won\'t go past 5th: it tries the range shift, falls back, and the engine winds up near governed speed at about 20 mph.');
      if (d.spinning) n.push(`The ${d.spinning === 'lr' ? 'left' : 'right'} rear wheel spins and the truck barely moves${d.atcActive ? '; the ATC lamp flashes as traction control brakes it' : ''}.`);
      return n.length ? n.join(' ') : 'Smooth and quiet: no noise or vibration that changes with speed, load or gear.';
    }
    case 'rangeTest': {
      const leak = F.has('mech.rangeCylinder', 'leak');
      const air = Math.round(d.rangeAirPsi);
      if (air < DRIVETRAIN_SPEC.rangeMinPsi) return `Only ${air} psi at the range valve: there isn't enough air to move the range piston. Fix the air supply first (see the Air brakes page).`;
      return leak
        ? `${air} psi at the range valve, but when high range is selected the gauge on the high-range port drops to about 30 psi and air blows out of the transmission breather: the range piston O-ring is leaking.`
        : `${air} psi at the range valve. The high and low range ports each hold full pressure when selected, and the range shifts cleanly both ways.`;
    }
    case 'clutchTest':
      if (!(s.running && s.gear && s.load > 0.5)) return 'The clutch only slips under a heavy pull. Drive loaded up the grade, then read clutch slip on the service tool.';
      return d.clutchSlipPct > 2
        ? `Clutch slip ${d.clutchSlipPct.toFixed(0)}%: engine ${Math.round(s.rpm)} rpm, input shaft ${s.issRpm} rpm. The clutch can't hold full engine torque: worn friction discs.`
        : `Clutch slip 0%: engine ${Math.round(s.rpm)} rpm and input shaft ${s.issRpm} rpm match under full load.`;
    case 'diffLocks': {
      const stuck = F.has('mech.iadLock', 'stuck');
      return stuck
        ? 'Switching the inter-axle lock off, the indicator stays on and the shift unit doesn\'t move: the lockout collar is stuck engaged (seized shift fork or a bad air shift unit). The wheel diff lock engages and releases normally.'
        : 'Both locks engage with the switch (indicator on after the collar moves) and release when switched off. Remember: wheel diff lock only below 25 mph, never on dry pavement in turns.';
    }
  }
}
