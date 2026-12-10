// Chassis: suspension, steering and undercarriage. Same truck as everything else.
//
//   Steering   steering wheel -> column -> integral power steering gear on the left frame rail -> pitman arm ->
//              drag link -> left steering arm -> left knuckle on its kingpin, and the tie rod (cross tube) across
//              to the right knuckle. Engine-driven hydraulic pump. Lash, effort, pull, wander and shimmy come out
//              of the parts and the alignment angles.
//   Front      taper-leaf springs on a beam steer axle, shocks. A broken leaf drops that corner.
//   Rear       air ride on the tandem drive axles: trailing arms clamped to the axles with U-bolts, four air
//              springs, shocks, a transverse torque rod on each axle, and one height control (leveling) valve on
//              the frame worked by a link from the forward-rear axle. The air comes from the supply tank through
//              the accessory pressure protection valve, so the air springs use the same air as the brakes, and the
//              PPV shuts them off (55 psi) before they can drain the brakes.
//   Frame      rails, crossmembers, steering gear mounting and the fifth wheel.
//
// Couplings: the leveling valve refills air springs from the supply tank (a leak makes the compressor work and
// the truck settle overnight); low supply air lets the suspension sink; the wrong ride height changes the drive
// axle pinion angles, which the drivetrain feels as a 2nd-order driveline vibration (it reads `rideErrIn`).
//
// Faults are part modifiers (CHASSIS_PARTS). Like the other physics files, only this file and the hands-on
// checks read them; tools and control modules never do. No RNG is used.
import type { System, SimContext } from '../system';
import type { FaultSet } from '../faults';
import type { TruckState } from '../state';

export const CHASSIS_SPEC = {
  suspensionFront: 'Taper-leaf springs (12,000 lb steer axle), double-acting shocks',
  suspensionRear: 'Trailing-arm air ride on 40,000 lb tandem drive axles: 4 air springs, 4 shocks, 2 transverse torque rods, 1 height control valve',
  steering: 'Integral hydraulic power steering gear (recirculating ball, rotary valve, power piston), 20 in steering wheel',
  /** Overall steering ratio: steering wheel degrees per road wheel degree. */
  steerRatio: 20,
  /** Steering wheel turns lock to lock about 5: road wheels about 45° each way at the inside wheel. */
  maxWheelDeg: 45,
  steeringWheelIn: 20,
  /** 49 CFR 393.209, 20 in wheel. */
  maxLashIn: 2.5,
  healthyLashIn: 0.75,
  /** Power steering pump: flow control and relief. */
  psReliefPsi: 2150,
  psFlowGpm: 4.2,
  /** Steering effort at the rim, lb (parked, engine running). */
  effortLb: 8,
  /** Kingpin bushing (radial) play limit and vertical end play, in. Check the axle maker's manual. */
  kingpinPlayMaxIn: 0.010,
  kingpinEndplayIn: { min: 0.001, max: 0.025 },
  /** Alignment targets (beam axle, typical). */
  toeInIn: 0.0625,
  toeTolIn: 0.03125,
  casterDeg: 4.0,
  casterSplitMaxDeg: 0.5,
  camberDeg: 0.25,
  camberTolDeg: 0.5,
  thrustMaxDeg: 0.1,
  /** Rear axles must be square to the frame: wheelbase left vs right. */
  axleSquareMaxIn: 0.125,
  /** Air ride: design ride height (frame to axle reference) and tolerance, in. Makers differ. */
  rideHeightIn: 8.5,
  rideTolIn: 0.125,
  /** Height control valve dead band and time delay. */
  hcvDeadbandIn: 0.15,
  hcvDelayS: 3,
  /** Air spring pressure that holds the load at ride height. */
  springPsi: { bobtail: 28, loaded: 78 },
  /** Supply air below this and the accessory PPV shuts the suspension off. */
  ppvClosePsi: 55,
  ppvOpenPsi: 65,
  /** Front frame-to-axle height on the leaf springs, in. */
  frontHeightIn: 7.5,
  /** U-bolt torque, lb-ft (7/8 in, lubricated). Makers differ: always use their number. */
  uBoltTorqueLbFt: 450,
  /** Fifth wheel: horizontal movement between tractor and trailer. */
  fifthSlackMaxIn: 0.5,
} as const;

/**
 *   mech.airSpring.lr|rr leak         air spring (bag) leaking; value = psi/min at 100 psi (default 40)
 *   mech.levelingValve stuck          height control valve stuck; value +1 = stuck filling, -1 = stuck exhausting
 *   mech.levelingValve drift          leveling valve linkage misadjusted; value = inches the valve thinks it is low (+) or high (-)
 *   mech.suspPpv stuck                suspension pressure protection valve stuck shut: no air to the air springs
 *   mech.shock.lf|rf|lr|rr damaged    worn-out shock absorber
 *   mech.leafSpring.lf|rf damaged     broken leaf in a front spring
 *   mech.kingpin.lf|rf damaged        worn kingpin bushings
 *   mech.tieRodEnd.lf|rf damaged      worn tie rod end
 *   mech.dragLink damaged             worn drag link sockets
 *   mech.steeringGear damaged         steering gear worn inside: lash and internal leakage (hard steering, worse hot)
 *   mech.gearMount damaged            steering gear mounting bolts loose on the frame rail
 *   mech.psPump damaged               power steering pump worn: low flow at idle
 *   mech.psFluid leak                 power steering fluid low: aeration, whine, hard steering
 *   mech.toe drift                    total toe wrong; value = inches, + toe-in (default -0.25 = toe-out)
 *   mech.camber.lf|rf drift           camber wrong (bent spindle / axle); value = degrees (default 1.5)
 *   mech.caster.lf|rf drift           caster wrong (caster shim in backwards, shifted axle); value = degrees (default 1.5)
 *   mech.uBolt.lr damaged             forward-rear axle U-bolts loose: the axle walks in its seat
 *   mech.torqueRod damaged            forward-rear transverse torque rod bushings worn out
 *   mech.frameRail damaged            left frame rail cracked behind the steering gear
 *   mech.crossmember damaged          a crossmember loose (sheared rivets / bolts)
 *   mech.fifthWheel damaged           fifth wheel lock jaw worn / out of adjustment: slack
 */
export const CHASSIS_PARTS = [
  'mech.airSpring.lr', 'mech.airSpring.rr', 'mech.levelingValve', 'mech.suspPpv', 'mech.shock.lf', 'mech.shock.rf', 'mech.shock.lr', 'mech.shock.rr',
  'mech.leafSpring.lf', 'mech.leafSpring.rf', 'mech.kingpin.lf', 'mech.kingpin.rf', 'mech.tieRodEnd.lf', 'mech.tieRodEnd.rf', 'mech.dragLink',
  'mech.steeringGear', 'mech.gearMount', 'mech.psPump', 'mech.psFluid', 'mech.toe', 'mech.camber.lf', 'mech.camber.rf', 'mech.caster.lf', 'mech.caster.rf',
  'mech.uBolt.lr', 'mech.torqueRod', 'mech.frameRail', 'mech.crossmember', 'mech.fifthWheel',
] as const;

export type Corner = 'lf' | 'rf' | 'lr' | 'rr';
export type HcvMode = 'fill' | 'hold' | 'exhaust';

export interface ChassisState {
  /** Steering wheel angle the driver holds, degrees (+ = left). */
  steerWheelDeg: number;
  /** Road wheel angles, degrees (+ = steered left). Inside wheel turns more (Ackermann). */
  wheelDeg: { l: number; r: number };
  /** Free play at the steering wheel rim before the road wheels move, in. */
  lashIn: number;
  /** Steering effort at the rim, lb. */
  effortLb: number;
  /** Power steering: pressure while steering, flow, relief the pump can reach, fluid level %. */
  psPsi: number;
  psGpm: number;
  psReliefPsi: number;
  psFluidPct: number;
  /** Steering wheel angle the driver must hold to go straight at speed (+ = holding left against a right pull). */
  pullDeg: number;
  /** How much the truck wanders (0 = tracks straight, 1 = constant correction). */
  wander: number;
  /** Front-end shimmy at speed, 0–1. */
  shimmy: number;
  /** Damping left in each shock (1 = new). */
  damping: Record<Corner, number>;
  /** Alignment as measured on a rack. */
  toeIn: number;
  camber: { l: number; r: number };
  caster: { l: number; r: number };
  /** Rear axle thrust angle, degrees (+ = thrust line points left of the centerline: the truck dog-tracks). */
  thrustDeg: number;
  /** Forward-rear axle out of square: left wheelbase minus right, in. */
  axleSquareIn: number;
  kingpinPlayIn: { l: number; r: number };
  kingpinEndplayIn: { l: number; r: number };
  /** Front frame-to-axle height on each side, in. */
  frontHeightIn: { l: number; r: number };
  /** Rear air ride height at the forward-rear axle (what the leveling valve sees), in. */
  rideHeightIn: number;
  /** Ride height minus the design height, in (the drivetrain reads this). */
  rideErrIn: number;
  /** Air spring pressures, left and right (both drive axles on a side share one line). */
  springPsi: { l: number; r: number };
  /** Air springs fully deflated, sitting on their internal bumpers. */
  springsFlat: boolean;
  hcv: HcvMode;
  /** Leveling valve arm angle, degrees (+ = up, filling). */
  hcvArmDeg: number;
  /** Suspension air supply through the pressure protection valve. */
  suspFed: boolean;
  /** Dump valve: the driver dumped the air springs (to couple / uncouple). */
  dumped: boolean;
  /** Free air the leveling valve is taking from the supply tank, scfm (averaged). */
  airUseScfm: number;
  /** Frame lean, degrees (+ = left side low). */
  leanDeg: number;
  /** Fifth wheel slack, in. */
  fifthSlackIn: number;
}

export function initialChassis(): ChassisState {
  const S = CHASSIS_SPEC;
  return {
    steerWheelDeg: 0, wheelDeg: { l: 0, r: 0 }, lashIn: S.healthyLashIn, effortLb: S.effortLb, psPsi: 120, psGpm: S.psFlowGpm, psReliefPsi: S.psReliefPsi, psFluidPct: 100,
    pullDeg: 0, wander: 0.05, shimmy: 0, damping: { lf: 1, rf: 1, lr: 1, rr: 1 },
    toeIn: S.toeInIn, camber: { l: S.camberDeg, r: S.camberDeg }, caster: { l: S.casterDeg, r: S.casterDeg + 0.25 }, thrustDeg: 0, axleSquareIn: 0,
    kingpinPlayIn: { l: 0.003, r: 0.003 }, kingpinEndplayIn: { l: 0.008, r: 0.008 }, frontHeightIn: { l: S.frontHeightIn, r: S.frontHeightIn },
    rideHeightIn: S.rideHeightIn, rideErrIn: 0, springPsi: { l: S.springPsi.loaded, r: S.springPsi.loaded }, springsFlat: false, hcv: 'hold', hcvArmDeg: 0,
    suspFed: true, dumped: false, airUseScfm: 0, leanDeg: 0, fifthSlackIn: 0.06,
  };
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const has = (F: FaultSet, p: string, k?: Parameters<FaultSet['has']>[1]) => F.has(p, k);
/** Air spring effective area (in²), all four bags; supply tank volume (in³). */
const BAG_AREA = 4 * 100;
const SUPPLY_VOL = 1400;
const ATM = 14.7;
const H_MIN = 4.0;
const H_MAX = 11.5;

/** Load each drive axle air spring must carry, as the pressure that holds it at ride height. */
export function springNeedPsi(s: TruckState): number {
  return s.driver.load === 'bobtail' ? CHASSIS_SPEC.springPsi.bobtail : CHASSIS_SPEC.springPsi.loaded;
}

export class ChassisSystem implements System {
  id = 'chassis';
  /** after the powertrain (road speed), before the drivetrain (which reads the ride height) and the air system */
  order = 110;
  /** air in the springs, as psi·in at the need pressure (height × pressure, Boyle) */
  private airL = 0;
  private airR = 0;
  private hcvTimer = 0;
  private hcvWant: HcvMode = 'hold';

  init(ctx: SimContext): void {
    const need = springNeedPsi(ctx.state);
    this.airL = this.airR = need * CHASSIS_SPEC.rideHeightIn;
  }

  step(ctx: SimContext): void {
    const s = ctx.state;
    const c = s.chassis;
    const F = ctx.faults;
    const dt = ctx.dtMs / 1000;
    const S = CHASSIS_SPEC;
    const mph = s.speedMph;

    // ================= rear air ride =================
    const need = springNeedPsi(s);
    const ppvStuck = !!has(F, 'mech.suspPpv', 'stuck');
    c.suspFed = s.air.accessoryOpen && !ppvStuck;
    // height each side: the air spring holds the load at `need` psi at whatever height its air puts it
    const height = (air: number) => clamp(air / need, H_MIN, H_MAX);
    const psiOf = (air: number) => air / height(air);
    let hL = height(this.airL), hR = height(this.airR);
    // the valve sits on the frame between the axles and reads the forward-rear axle (average of both sides)
    const h = (hL + hR) / 2;
    const link = has(F, 'mech.levelingValve', 'drift');
    const sensed = h - (link ? link.value ?? 1.0 : 0);
    const err = sensed - S.rideHeightIn;
    const want: HcvMode = err < -S.hcvDeadbandIn ? 'fill' : err > S.hcvDeadbandIn ? 'exhaust' : 'hold';
    // time delay: road bumps don't make it pump and dump
    if (want !== this.hcvWant) { this.hcvWant = want; this.hcvTimer = 0; } else this.hcvTimer += dt;
    let mode: HcvMode = this.hcvTimer >= S.hcvDelayS || want === 'hold' ? want : c.hcv === want ? want : 'hold';
    const stuck = has(F, 'mech.levelingValve', 'stuck');
    if (stuck) mode = (stuck.value ?? 1) >= 0 ? 'fill' : 'exhaust';
    if (c.dumped) mode = 'exhaust';
    c.hcv = mode;
    c.hcvArmDeg = clamp(-err * 9, -25, 25);
    // fill and exhaust rates (psi·in per second), limited by what the supply can push
    const pNow = (psiOf(this.airL) + psiOf(this.airR)) / 2;
    let used = 0; // free air, in³ this step
    if (mode === 'fill' && c.suspFed) {
      const head = Math.max(0, s.air.supplyPsi - pNow);
      const rate = need * 0.45 * clamp(head / 10, 0, 1); // about 0.45 in/s with good supply pressure
      for (const side of ['L', 'R'] as const) {
        const a = side === 'L' ? this.airL : this.airR;
        const before = height(a);
        const na = a + rate * dt;
        const dh = height(na) - before;
        // free air pushed in: area × height change at the bag's absolute pressure (plus a bit to pressurise at the straps)
        used += (BAG_AREA / 2) * (Math.max(0, dh) + (height(na) >= H_MAX ? 0.02 * dt : 0)) * (psiOf(na) + ATM) / ATM;
        if (side === 'L') this.airL = na; else this.airR = na;
      }
    } else if (mode === 'exhaust') {
      const rate = need * (c.dumped ? 1.4 : 0.8);
      this.airL = Math.max(0, this.airL - rate * dt);
      this.airR = Math.max(0, this.airR - rate * dt);
    }
    // leaks (psi/min at 100 psi in the bag): each side's air bleeds through its own leak; the valve refills both
    for (const side of ['lr', 'rr'] as const) {
      const lk = has(F, `mech.airSpring.${side}`, 'leak');
      if (!lk) continue;
      const rate = lk.value ?? 40;
      const a = side === 'lr' ? this.airL : this.airR;
      const loss = ((rate / 6000) * (psiOf(a) / 1) * dt) * height(a); // psi·in
      if (side === 'lr') this.airL = Math.max(0, a - loss); else this.airR = Math.max(0, a - loss);
    }
    // with no supply (PPV shut or stuck) nothing replaces the air the valve lets out over bumps, so the truck settles
    if (!c.suspFed && !c.dumped) {
      const k = ((mph > 5 ? 30 : 2) / 6000) * dt; // about 30 % a minute driving, 2 % a minute parked
      this.airL *= 1 - k;
      this.airR *= 1 - k;
    }
    // the cross-over through the leveling valve evens the two sides out slowly
    const eq = (this.airL - this.airR) * Math.min(1, dt * 0.4);
    this.airL -= eq / 2; this.airR += eq / 2;
    // take the air from the supply tank
    if (used > 0) s.air.supplyPsi = Math.max(0, s.air.supplyPsi - (used * ATM) / SUPPLY_VOL);
    const scfm = (used / 1728) / Math.max(dt, 1e-6) * 60;
    c.airUseScfm += (scfm - c.airUseScfm) * Math.min(1, dt / 20);

    hL = height(this.airL); hR = height(this.airR);
    c.springPsi = { l: Math.round(psiOf(this.airL) * 10) / 10, r: Math.round(psiOf(this.airR) * 10) / 10 };
    c.springsFlat = hL <= H_MIN + 0.01 && hR <= H_MIN + 0.01;
    c.rideHeightIn = (hL + hR) / 2;
    // loose U-bolts let the axle sit a little lower and crooked in its seat
    const loose = !!has(F, 'mech.uBolt.lr', 'damaged');
    c.rideErrIn = c.rideHeightIn - S.rideHeightIn;

    // ================= front: leaf springs =================
    const sag = (w: 'lf' | 'rf') => (has(F, `mech.leafSpring.${w}`, 'damaged') ? 1.1 : 0) + (s.driver.load === 'bobtail' ? -0.35 : 0);
    c.frontHeightIn = { l: S.frontHeightIn - sag('lf'), r: S.frontHeightIn - sag('rf') };
    // lean: rear sides (track 72 in) and front sides (track 80 in)
    const rearLean = Math.atan2(hR - hL, 72) * 57.3;
    const frontLean = Math.atan2(c.frontHeightIn.r - c.frontHeightIn.l, 80) * 57.3;
    c.leanDeg = Math.round(((rearLean + frontLean) / 2) * 100) / 100;

    // ================= shocks =================
    for (const w of ['lf', 'rf', 'lr', 'rr'] as const) c.damping[w] = has(F, `mech.shock.${w}`, 'damaged') ? 0.25 : 1;

    // ================= alignment =================
    const toeF = has(F, 'mech.toe', 'drift');
    const tre = (w: 'lf' | 'rf') => !!has(F, `mech.tieRodEnd.${w}`, 'damaged');
    // a worn tie rod end lets the wheel toe out under rolling drag
    c.toeIn = (toeF ? toeF.value ?? -0.25 : S.toeInIn) - (tre('lf') || tre('rf') ? 0.12 : 0);
    const cam = (w: 'lf' | 'rf') => { const f = has(F, `mech.camber.${w}`, 'drift'); return S.camberDeg + (f ? f.value ?? 1.5 : 0) - (has(F, `mech.kingpin.${w}`, 'damaged') ? 0.4 : 0); };
    c.camber = { l: cam('lf'), r: cam('rf') };
    const cas = (w: 'lf' | 'rf') => { const f = has(F, `mech.caster.${w}`, 'drift'); return S.casterDeg + (w === 'rf' ? 0.25 : 0) + (f ? -(f.value ?? 1.5) : 0) + (has(F, `mech.leafSpring.${w}`, 'damaged') ? -0.6 : 0); };
    c.caster = { l: cas('lf'), r: cas('rf') };
    // forward-rear axle out of square: loose U-bolts let it walk back on one side, a worn torque rod lets it shift
    c.axleSquareIn = (loose ? 0.5 : 0) + (has(F, 'mech.torqueRod', 'damaged') ? 0.25 : 0);
    // tandem thrust: the drive axles' average direction (one axle out by d over a 72 in track)
    c.thrustDeg = Math.round((Math.atan2(c.axleSquareIn, 72) * 57.3 / 2) * 100) / 100;

    // ================= kingpins and linkage play =================
    for (const w of ['l', 'r'] as const) {
      const worn = !!has(F, `mech.kingpin.${w}f`, 'damaged');
      c.kingpinPlayIn[w] = worn ? 0.032 : 0.003;
      c.kingpinEndplayIn[w] = worn ? 0.041 : 0.008;
    }
    const gear = !!has(F, 'mech.steeringGear', 'damaged');
    const mount = !!has(F, 'mech.gearMount', 'damaged');
    c.lashIn = S.healthyLashIn + (gear ? 1.4 : 0) + (mount ? 1.1 : 0) + (has(F, 'mech.dragLink', 'damaged') ? 1.2 : 0) + (tre('lf') || tre('rf') ? 0.7 : 0)
      + (has(F, 'mech.kingpin.lf', 'damaged') || has(F, 'mech.kingpin.rf', 'damaged') ? 0.4 : 0) + (has(F, 'mech.frameRail', 'damaged') ? 0.3 : 0);

    // ================= power steering =================
    const fluidLow = !!has(F, 'mech.psFluid', 'leak');
    c.psFluidPct = fluidLow ? 55 : 100;
    const pumpWorn = !!has(F, 'mech.psPump', 'damaged');
    const rpm = s.running ? s.rpm : 0;
    // the flow control valve holds rated flow from idle up; a worn pump leaks back inside, worst at idle and hot
    const rated = S.psFlowGpm * clamp(rpm / 600, 0, 1);
    c.psGpm = Math.round((pumpWorn ? rated * clamp(0.35 + rpm / 4000, 0, 0.85) : rated) * (fluidLow ? 0.75 : 1) * 10) / 10;
    c.psReliefPsi = !s.running ? 0 : pumpWorn ? 1300 : fluidLow ? 1700 : S.psReliefPsi;
    // pressure needed to steer: high parked, low rolling
    const turning = Math.abs(c.steerWheelDeg) > 5;
    const needPsi = (turning ? (mph < 3 ? 1100 : 350) : 120) * (s.driver.load === 'bobtail' ? 0.8 : 1);
    const gearLeak = gear ? 0.55 : 1;
    const assist = s.running ? clamp(c.psGpm / 3.0, 0, 1) * clamp(c.psReliefPsi / (needPsi * 1.4), 0, 1) * gearLeak : 0;
    c.psPsi = s.running ? Math.round(Math.min(c.psReliefPsi, needPsi / Math.max(0.3, gearLeak))) : 0;
    // with no assist a loaded steer axle parked takes about 70 lb at the rim; rolling, much less
    const manual = mph < 3 ? 70 : 25;
    c.effortLb = Math.round(S.effortLb + (1 - assist) * (manual - S.effortLb));

    // ================= steering geometry =================
    const max = S.maxWheelDeg;
    // lash: the road wheels stay put until the rim moves through the free play
    const lashDeg = (c.lashIn / (Math.PI * S.steeringWheelIn)) * 360;
    const target = c.steerWheelDeg / S.steerRatio;
    const cur = (c.wheelDeg.l + c.wheelDeg.r) / 2;
    const band = lashDeg / 2 / S.steerRatio;
    let mid = cur;
    if (target - cur > band) mid = target - band;
    else if (cur - target > band) mid = target + band;
    mid = clamp(mid, -max * 0.85, max * 0.85);
    // Ackermann: the inside wheel turns more; static toe adds to each wheel (toe-in points both fronts inward)
    const halfToe = (Math.atan2(c.toeIn / 2, 22.5) * 57.3); // 22.5 in tire radius at the rim
    const ack = (a: number) => a * (1 + Math.min(0.18, Math.abs(a) * 0.006));
    const inside = mid >= 0 ? 'l' : 'r';
    const l = inside === 'l' ? ack(mid) : mid * 0.9;
    const r = inside === 'r' ? ack(mid) : mid * 0.9;
    c.wheelDeg = { l: Math.round((l - halfToe) * 100) / 100, r: Math.round((r + halfToe) * 100) / 100 };

    // ================= how it drives =================
    // pull: toward the side with less caster and the side with more camber; dog-tracking rear steers it too;
    // a low corner pulls toward itself. Positive pullDeg = the driver holds the wheel left (the truck pulls right).
    const casterPull = -(c.caster.r - c.caster.l - 0.25) * 9; // less caster on the left -> pulls left (negative)
    const camberPull = (c.camber.r - c.camber.l) * 10;         // more camber on the right -> pulls right (positive)
    const thrustPull = c.thrustDeg * 40;                       // forward-rear axle back on the left: the rear crabs left, the nose goes right
    const sagPull = -(c.frontHeightIn.r - c.frontHeightIn.l) * 4; // a low corner pulls toward itself
    const moving = mph > 15 ? 1 : mph / 15;
    c.pullDeg = Math.round((casterPull + camberPull + thrustPull + sagPull) * moving * 10) / 10;
    const toeErr = Math.abs(c.toeIn - S.toeInIn);
    c.wander = clamp(0.05 + (c.toeIn < 0 ? toeErr * 1.6 : toeErr * 0.6) + Math.max(0, c.lashIn - 1.2) * 0.25 + (c.kingpinPlayIn.l + c.kingpinPlayIn.r - 0.006) * 6
      + (Math.min(c.caster.l, c.caster.r) < 2.5 ? 0.3 : 0) + (c.psFluidPct < 80 ? 0.05 : 0), 0, 1) * moving;
    const shockFront = (2 - c.damping.lf - c.damping.rf) / 2;
    const band45 = mph > 40 && mph < 65 ? 1 : mph > 30 ? 0.5 : 0;
    c.shimmy = clamp(((c.kingpinPlayIn.l + c.kingpinPlayIn.r - 0.006) * 9 + shockFront * 0.35 + (tre('lf') || tre('rf') ? 0.25 : 0) + (has(F, 'mech.dragLink', 'damaged') ? 0.15 : 0)) * band45, 0, 1);

    // ================= fifth wheel =================
    c.fifthSlackIn = has(F, 'mech.fifthWheel', 'damaged') ? 0.75 : 0.06;
  }
}

// ---------------- hands-on checks ----------------
export type ChassisCheck =
  | 'roadTest' | 'dryPark' | 'lash' | 'kingpin' | 'psTest' | 'psFluid' | 'alignment' | 'tireWear' | 'rideHeight' | 'hcvTest' | 'airSpringLeak'
  | 'shocks' | 'springs' | 'uBolts' | 'torqueRods' | 'axleSquare' | 'frame' | 'fifthWheel';

export const CHASSIS_CHECKS: { id: ChassisCheck; label: string; minutes: number; needs?: string }[] = [
  { id: 'roadTest', label: 'Road test: steering, pull, ride', minutes: 15, needs: 'Drive the truck: straight at highway speed, over bumps, and stop and go.' },
  { id: 'tireWear', label: 'Read the tire wear', minutes: 5 },
  { id: 'dryPark', label: 'Dry park check (helper rocks the wheel)', minutes: 10, needs: 'Engine running, wheels on the ground, straight ahead.' },
  { id: 'lash', label: 'Measure steering wheel lash', minutes: 5 },
  { id: 'kingpin', label: 'Kingpin play with a dial indicator', minutes: 25 },
  { id: 'psFluid', label: 'Power steering fluid level and condition', minutes: 3 },
  { id: 'psTest', label: 'Power steering pressure and flow test', minutes: 30 },
  { id: 'alignment', label: 'Alignment rack: toe, camber, caster, thrust', minutes: 45 },
  { id: 'axleSquare', label: 'Measure tandem axle alignment (tram the axles)', minutes: 20 },
  { id: 'rideHeight', label: 'Measure air ride height', minutes: 10 },
  { id: 'hcvTest', label: 'Leveling valve test (move the arm)', minutes: 10 },
  { id: 'airSpringLeak', label: 'Soap test air springs and lines, gauge the bags', minutes: 15 },
  { id: 'shocks', label: 'Inspect shocks (leaks, bounce, heat)', minutes: 10 },
  { id: 'springs', label: 'Inspect leaf springs and front height', minutes: 10 },
  { id: 'uBolts', label: 'Check U-bolt torque', minutes: 15 },
  { id: 'torqueRods', label: 'Pry-bar check torque rods and bushings', minutes: 10 },
  { id: 'frame', label: 'Inspect frame rails, crossmembers, gear mount', minutes: 20 },
  { id: 'fifthWheel', label: 'Fifth wheel lock and slack check', minutes: 15 },
];

const fx = (n: number, d = 3) => n.toFixed(d);
const frac = (n: number) => {
  const s = n < 0 ? '-' : '';
  const x = Math.round(Math.abs(n) * 32);
  if (x === 0) return '0';
  let a = x, b = 32;
  while (a % 2 === 0 && b > 1) { a /= 2; b /= 2; }
  const w = Math.floor(a / b), r = a % b;
  return `${s}${w ? w + (r ? ' ' : '') : ''}${r ? `${r}/${b}` : ''}`;
};

/** What the technician finds. Reads the physical truck (state and parts), like the other mechanical checks. */
export function chassisInspect(s: TruckState, F: FaultSet, check: ChassisCheck): string {
  const c = s.chassis;
  const S = CHASSIS_SPEC;
  const mph = s.speedMph;
  const moving = mph > 20;
  const loaded = s.driver.load !== 'bobtail';
  switch (check) {
    case 'roadTest': {
      if (!moving) return 'Parked, all you can feel is the steering effort. Drive the truck at highway speed (Vehicle control), then road test it.';
      const n: string[] = [];
      if (Math.abs(c.pullDeg) > 4) n.push(`It pulls to the ${c.pullDeg > 0 ? 'right' : 'left'}: you hold the wheel about ${Math.round(Math.abs(c.pullDeg))}° ${c.pullDeg > 0 ? 'left' : 'right'} to go straight, and let go it drifts ${c.pullDeg > 0 ? 'right' : 'left'}.`);
      if (c.wander > 0.3) n.push('It wanders: you are steering all the time to keep it in the lane.');
      if (c.shimmy > 0.25) n.push(`The steering wheel shakes side to side ${mph > 40 && mph < 65 ? 'right at this speed' : 'between about 45 and 60 mph'}, worse after a bump.`);
      if (c.lashIn > 1.6) n.push('There is a lot of free play: the wheel moves a long way before the truck answers.');
      if (c.effortLb > 15) n.push(`Steering is heavy (about ${c.effortLb} lb at the rim)${F.has('mech.steeringGear', 'damaged') ? ', worse once everything is hot' : ''}.`);
      if (c.psFluidPct < 80) n.push('A whine from the power steering pump that rises when you turn the wheel.');
      if (Math.min(c.damping.lf, c.damping.rf) < 0.5) n.push('The front end keeps bouncing after bumps and the steering wheel jiggles.');
      if (Math.min(c.damping.lr, c.damping.rr) < 0.5) n.push('The rear bounces and the cab porpoises on expansion joints.');
      if (Math.abs(c.thrustDeg) > 0.1) n.push('From the following car the tractor dog-tracks: the drive tires run offset from the steer tires.');
      if (F.has('mech.torqueRod', 'damaged')) n.push('A clunk from the rear when you pull away and when you brake.');
      if (F.has('mech.uBolt.lr', 'damaged')) n.push('A clunk from the rear on take-off, and the truck darts slightly when you get on and off the throttle.');
      if (c.fifthSlackIn > 0.4 && loaded) n.push('A hard bang from behind the cab every time you start, shift or brake: the trailer is slamming against the fifth wheel.');
      if (F.has('mech.frameRail', 'damaged')) n.push('A creak from the front left over bumps.');
      if (c.rideErrIn < -0.5 && !c.springsFlat) n.push('The ride is harsh and the rear hits the bump stops on big bumps.');
      if (c.springsFlat) n.push('The rear rides on the air spring bumpers: very harsh, and the cab is tilted back.');
      if (c.rideErrIn > 0.5) n.push('The rear sits high and rides stiff; the cab leans forward.');
      if (Math.abs(c.rideErrIn) > 0.4) n.push('There is a buzz through the floor when pulling hard that fades when you coast.');
      return n.length ? n.join(' ') : 'Tracks straight with the wheel centred, returns to centre after a turn, no shake, no clunks, rides level.';
    }
    case 'tireWear': {
      const w: string[] = [];
      if (c.toeIn < S.toeInIn - S.toeTolIn * 2) w.push('Both steer tires are feathered: run your hand across the tread and the rib edges are sharp going one way (toe-out scrub).');
      else if (c.toeIn > S.toeInIn + 0.1) w.push('Both steer tires are feathered from the outside in (too much toe-in).');
      for (const [side, cam] of [['left', c.camber.l], ['right', c.camber.r]] as const) {
        if (cam > S.camberDeg + 0.8) w.push(`The ${side} steer tire is worn on its outside shoulder (too much positive camber on that side).`);
      }
      if (Math.min(c.damping.lf, c.damping.rf) < 0.5) w.push('Cupping (scalloped dips around the tread) on the steer tire with the worn shock.');
      if (c.kingpinPlayIn.l > S.kingpinPlayMaxIn || c.kingpinPlayIn.r > S.kingpinPlayMaxIn) w.push('Irregular diagonal wipe patterns on the steer tires.');
      if (Math.abs(c.thrustDeg) > 0.1) w.push('The drive tires show heel-and-toe wear and the steer tires are each worn on opposite shoulders: the tandem is pushing the truck sideways.');
      if (c.springsFlat || c.rideErrIn < -1) w.push('The drive tires are flat-spotted and scuffed from the rear bottoming out.');
      return w.length ? w.join(' ') : 'Even wear across all tires, no feathering, cupping or shoulder wear.';
    }
    case 'dryPark': {
      if (!s.running) return 'Start the engine first: with power steering you do the dry park check with the engine running and the wheels on the ground.';
      const p: string[] = [];
      if (F.has('mech.gearMount', 'damaged')) p.push('The whole steering gear moves on the frame rail before the pitman arm does: the mounting bolts are loose (look for shiny fretting marks around them).');
      if (F.has('mech.steeringGear', 'damaged')) p.push('The input shaft turns a long way before the pitman arm moves: the gear is worn inside.');
      if (F.has('mech.dragLink', 'damaged')) p.push('The drag link ball sockets clunk and move before the steering arm follows.');
      for (const w of ['lf', 'rf'] as const) if (F.has(`mech.tieRodEnd.${w}`, 'damaged')) p.push(`The ${w === 'lf' ? 'left' : 'right'} tie rod end moves up and down in its socket.`);
      for (const w of ['lf', 'rf'] as const) if (F.has(`mech.kingpin.${w}`, 'damaged')) p.push(`The ${w === 'lf' ? 'left' : 'right'} knuckle rocks on the kingpin before the wheel turns.`);
      if (F.has('mech.frameRail', 'damaged')) p.push('The rail flexes at a crack just behind the gear mounting.');
      return p.length ? p.join(' ') : 'Every joint moves with the part before it: column, gear, pitman arm, drag link, steering arms, tie rod ends and knuckles are all tight.';
    }
    case 'lash': {
      const v = c.lashIn;
      return `Free play at the rim (20 in wheel${s.running ? ', engine running' : ''}): <b>${v.toFixed(2)} in</b>. 49 CFR 393.209 allows ${S.maxLashIn} in on a 20 in wheel.${v > S.maxLashIn ? ' <b>OVER THE LIMIT</b>: out of service until it is repaired.' : v > 1.5 ? ' Inside the limit but more than a tight system: do a dry park check.' : ''}${s.running ? '' : ' (Measure with the engine running on power steering.)'}`;
    }
    case 'kingpin': {
      const r = (['l', 'r'] as const).map((w) => `${w === 'l' ? 'Left' : 'Right'}: bushing play ${fx(c.kingpinPlayIn[w])} in${c.kingpinPlayIn[w] > S.kingpinPlayMaxIn ? ' <b>OVER</b>' : ''}, vertical end play ${fx(c.kingpinEndplayIn[w])} in${c.kingpinEndplayIn[w] > S.kingpinEndplayIn.max ? ' <b>OVER</b>' : ''}`);
      return `Axle raised, dial indicator on the knuckle, pushing and pulling the tire top and bottom, then a pry bar for end play. ${r.join(' · ')}. Limits: ${S.kingpinPlayMaxIn} in bushing play, ${S.kingpinEndplayIn.min} to ${S.kingpinEndplayIn.max} in end play (check the axle maker's numbers).`;
    }
    case 'psFluid':
      return c.psFluidPct < 80
        ? 'Reservoir below the ADD mark, the fluid is foamy with tiny bubbles, and there is a wet hose fitting at the gear. Low fluid lets the pump suck air: whine and heavy, jerky steering.'
        : 'Level between the marks with the engine warm, clean, no foam or burnt smell.';
    case 'psTest': {
      if (!s.running) return 'Start the engine: the tester goes in the pressure line between the pump and the gear and reads with the engine idling.';
      const lowFlow = c.psGpm < S.psFlowGpm * 0.8;
      const lowRelief = c.psReliefPsi < S.psReliefPsi * 0.9;
      const gear = F.has('mech.steeringGear', 'damaged');
      let t = `Tester valve open: ${c.psGpm.toFixed(1)} gpm at ${Math.round(s.rpm)} rpm (spec ${S.psFlowGpm} gpm from idle up). Valve briefly closed: relief ${c.psReliefPsi.toLocaleString('en-US')} psi (spec ${S.psReliefPsi.toLocaleString('en-US')} psi). `;
      if (lowFlow || lowRelief) t += c.psFluidPct < 80 ? 'Both low and the fluid is aerated: fill and bleed the system, find the leak, then test again.' : 'The pump can\'t make flow or pressure: the pump is worn.';
      else if (gear) t += 'The pump is good, but turning the wheel to the axle stops the pressure only reaches about 1,200 psi and the gear runs hot: the gear is leaking past its piston seals inside.';
      else t += 'Pump flow and relief are in spec, and the gear builds full pressure at each axle stop (the poppets unload just before the stops).';
      return t;
    }
    case 'alignment': {
      const toe = `${frac(c.toeIn)} in ${c.toeIn >= 0 ? 'in' : 'OUT'}`;
      const flag = (bad: boolean) => (bad ? ' <b>OUT OF SPEC</b>' : '');
      const toeBad = Math.abs(c.toeIn - S.toeInIn) > S.toeTolIn;
      const camBad = (x: number) => Math.abs(x - S.camberDeg) > S.camberTolDeg;
      const casBad = Math.abs(c.caster.l - c.caster.r) > S.casterSplitMaxDeg || Math.min(c.caster.l, c.caster.r) < S.casterDeg - 1;
      return `Total toe ${toe} (spec ${frac(S.toeInIn)} in in ± ${frac(S.toeTolIn)})${flag(toeBad)} · camber L ${c.camber.l.toFixed(2)}° R ${c.camber.r.toFixed(2)}° (spec ${S.camberDeg}° ± ${S.camberTolDeg}°)${flag(camBad(c.camber.l) || camBad(c.camber.r))} · caster L ${c.caster.l.toFixed(2)}° R ${c.caster.r.toFixed(2)}° (spec about +${S.casterDeg}°, sides within ${S.casterSplitMaxDeg}°)${flag(casBad)} · thrust angle ${c.thrustDeg.toFixed(2)}° (within ±${S.thrustMaxDeg}°)${flag(Math.abs(c.thrustDeg) > S.thrustMaxDeg)}. On a beam axle only toe is adjusted at the tie rod; camber is not adjustable (a bent spindle or axle is replaced), caster is set with tapered shims between the spring and the axle.`;
    }
    case 'axleSquare': {
      const d = c.axleSquareIn;
      return `Tramming from the kingpins to each drive axle end: forward-rear axle left wheelbase ${d > 0 ? `${frac(d)} in longer than` : 'equal to'} the right; rear-rear axle parallel to the forward-rear within 1/16 in. Spec: square within ${frac(S.axleSquareMaxIn)} in.${d > S.axleSquareMaxIn ? ` <b>OUT</b>: the forward-rear axle has moved${F.has('mech.uBolt.lr', 'damaged') ? ' in its spring seat (look at the U-bolts)' : ''}${F.has('mech.torqueRod', 'damaged') ? ' with the worn torque rod' : ''}.` : ''}`;
    }
    case 'rideHeight': {
      const r = c.rideHeightIn;
      const tag = Math.abs(c.rideErrIn) <= S.rideTolIn ? 'in spec' : c.rideErrIn < 0 ? '<b>LOW</b>' : '<b>HIGH</b>';
      return `${loaded ? 'Loaded' : 'Bobtail'}, on level ground, after driving forward and back to settle it: ride height ${r.toFixed(2)} in at the forward-rear axle (spec ${S.rideHeightIn} ± ${S.rideTolIn} in) ${tag}. Air springs: left ${Math.round(c.springPsi.l)} psi, right ${Math.round(c.springPsi.r)} psi. Front frame height L ${c.frontHeightIn.l.toFixed(2)} in, R ${c.frontHeightIn.r.toFixed(2)} in.${c.springsFlat ? ' The air springs are flat on their bumpers.' : ''}${!c.suspFed ? ' No air is reaching the leveling valve.' : ''}`;
    }
    case 'hcvTest': {
      if (!c.suspFed) {
        const stuck = F.has('mech.suspPpv', 'stuck');
        return stuck
          ? `Supply tank ${Math.round(s.air.supplyPsi)} psi, but the gauge on the leveling valve supply port reads 0: the suspension pressure protection valve is stuck shut. Moving the arm does nothing.`
          : `No air at the leveling valve: the supply tank is at ${Math.round(s.air.supplyPsi)} psi, below where the pressure protection valve opens (${S.ppvOpenPsi} psi). Build air first.`;
      }
      const stuck = F.has('mech.levelingValve', 'stuck');
      if (stuck) return (stuck.value ?? 1) >= 0
        ? 'Arm in the hold (centre) position the valve keeps filling: air keeps going to the springs until the axle hangs on its limits. Pushing the arm down doesn\'t exhaust. The valve is stuck: replace it.'
        : 'Arm in the hold position the valve keeps exhausting out the bottom port; lifting the arm doesn\'t fill. The valve is stuck: replace it.';
      const link = F.has('mech.levelingValve', 'drift');
      const base = `Disconnected the link: arm up fills after about ${S.hcvDelayS} s, arm down exhausts, centred it holds with no leak at the exhaust port.`;
      return link
        ? `${base} The valve is good, but with the link back on and the truck at ${c.rideHeightIn.toFixed(2)} in the arm isn't centred: the linkage rod is ${(link.value ?? 1) > 0 ? 'too short (bent / moved)' : 'too long'}. Set ride height with the centring pin and adjust the link.`
        : `${base} With the link on, the arm is centred at ride height.`;
    }
    case 'airSpringLeak': {
      const l = F.has('mech.airSpring.lr', 'leak'), r = F.has('mech.airSpring.rr', 'leak');
      const where = [l ? 'the left forward-rear air spring' : '', r ? 'the right forward-rear air spring' : ''].filter(Boolean).join(' and ');
      return where
        ? `Soapy water bubbles fast on ${where}: the rubber bellows is cracked at its fold. With the engine off the bags bleed down overnight; running, the leveling valve keeps refilling them (${c.airUseScfm.toFixed(1)} scfm), so the compressor works harder.`
        : 'No bubbles on the air springs, the fittings, the lines or the leveling valve. Engine off, the bag gauges hold steady.';
    }
    case 'shocks': {
      const bad = (['lf', 'rf', 'lr', 'rr'] as const).filter((w) => c.damping[w] < 0.5);
      return bad.length
        ? `${bad.map((w) => ({ lf: 'Left front', rf: 'Right front', lr: 'Left rear', rr: 'Right rear' })[w]).join(', ')}: wet with oil down the body and cold after the drive while the others are warm. It doesn't resist when you push the eye. Replace shocks in axle pairs.`
        : 'All shocks are dry (a light mist is normal), warm after a drive, with good bushings.';
    }
    case 'springs': {
      const bad = (['lf', 'rf'] as const).filter((w) => F.has(`mech.leafSpring.${w}`, 'damaged'));
      return `${bad.length ? `${bad.map((w) => (w === 'lf' ? 'Left' : 'Right')).join(' and ')} front spring: the second leaf is broken just ahead of the axle seat and the pieces have slid; that corner sits ${frac(1.1)} in low and the axle has rolled back (less caster on that side). ` : 'Front springs: no broken or shifted leaves, center bolts and rebound clips in place. '}Front frame height L ${c.frontHeightIn.l.toFixed(2)} in, R ${c.frontHeightIn.r.toFixed(2)} in.`;
    }
    case 'uBolts':
      return F.has('mech.uBolt.lr', 'damaged')
        ? `Forward-rear axle U-bolt nuts turn at about 120 lb-ft (spec ${S.uBoltTorqueLbFt} lb-ft) and there are rust streaks and shiny marks where the axle seat has moved. Loose U-bolts let the axle walk and can shear the center bolt. Realign the axle, then torque in a crossing pattern in steps and re-check after the first few hundred miles.`
        : `All U-bolts hold ${S.uBoltTorqueLbFt} lb-ft; no movement marks at the axle seats.`;
    case 'torqueRods':
      return F.has('mech.torqueRod', 'damaged')
        ? 'Forward-rear transverse torque rod: the rubber bushing is split and the bar moves about 3/8 in when you pry it. Replace the rod (bushings are pressed in).'
        : 'Torque rod bushings are intact; no movement when you pry.';
    case 'frame': {
      const f: string[] = [];
      if (F.has('mech.frameRail', 'damaged')) f.push('A crack runs up the left rail web from a bolt hole just behind the steering gear mounting: a frame repair (and finding why it cracked: the gear mount) before it goes back in service.');
      if (F.has('mech.gearMount', 'damaged')) f.push('The steering gear mounting bolts are below torque with fretting rust around them.');
      if (F.has('mech.crossmember', 'damaged')) f.push('The crossmember between the drive axles has two sheared rivets and moves on the rail.');
      return f.length ? f.join(' ') : 'Rails straight, no cracks at the flanges, bolt holes or spring hangers; crossmembers tight; gear mounting at torque.';
    }
    case 'fifthWheel':
      return c.fifthSlackIn > 0.4
        ? `With the trailer coupled and its brakes set, rocking the tractor shows ${frac(c.fifthSlackIn)} in of fore-aft movement at the kingpin (more than ${frac(S.fifthSlackMaxIn)} in is out of service). The lock jaw is worn and out of adjustment: adjust the lock, and replace the jaw if it won't adjust out.`
        : 'No measurable movement at the kingpin, the lock closes fully behind the kingpin, the release handle is in, and the top plate is greased.';
  }
}
