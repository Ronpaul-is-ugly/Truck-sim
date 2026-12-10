// Suspension, steering and undercarriage: the healthy chassis, each fault showing up the way a technician
// would find it, and the ties to the rest of the truck (air springs on the brake supply air, ride height
// setting the driveline angles), all on the one SimEngine.
import { describe, expect, it } from 'vitest';
import { engine } from './helpers';
import {
  CHASSIS_SPEC, CHASSIS_FAULTS, CHASSIS_CHECKS, TRUCK_FAULTS, SYSTEMS, truckStatus, truckLinks, applyTruckFault, type SimEngine,
} from '../src/engine';
import { LABS, LESSON_MODELS } from '../src/curriculum/flow';
import { targetOf } from '../src/ui/truck3d-targets';

const S = CHASSIS_SPEC;
const withFault = (id: string, ms = 20000, opts = {}) => {
  const e = engine(opts);
  const f = CHASSIS_FAULTS.find((x) => x.id === id)!;
  for (const spec of f.faults) e.dispatch({ type: 'injectFault', fault: spec });
  e.run(ms);
  return e;
};
const check = (e: SimEngine, id: string) => e.dispatch({ type: 'chassisCheck', check: id as never }).text ?? '';
const secondOrder = (e: SimEngine) => {
  const ds = e.state.drivetrain.driveshaftRpm / 60;
  return e.state.drivetrain.vibration.filter((p) => Math.abs(p.hz - 2 * ds) < 1).reduce((a, p) => a + p.ips, 0);
};

describe('healthy chassis', () => {
  it('rides at design height on loaded air springs, steers with normal lash and effort, tracks straight', () => {
    const e = engine();
    e.run(10000);
    const c = e.state.chassis;
    expect(Math.abs(c.rideHeightIn - S.rideHeightIn)).toBeLessThan(S.rideTolIn);
    expect(c.springPsi.l).toBeGreaterThan(70);
    expect(c.hcv).toBe('hold');
    expect(c.lashIn).toBeLessThan(1);
    expect(c.effortLb).toBeLessThan(12);
    expect(Math.abs(c.pullDeg)).toBeLessThan(2);
    expect(c.shimmy).toBe(0);
    expect(truckStatus(e).find((s) => s.id === 'chassis')!.level).toBe('ok');
    for (const k of CHASSIS_CHECKS) expect(check(e, k.id).length, k.id).toBeGreaterThan(20);
  });

  it('bobtail, the air springs carry far less pressure at the same ride height', () => {
    const e = engine();
    e.run(5000);
    e.dispatch({ type: 'setLoad', load: 'bobtail' });
    e.run(30000);
    const c = e.state.chassis;
    expect(c.springPsi.l).toBeLessThan(40);
    expect(Math.abs(c.rideHeightIn - S.rideHeightIn)).toBeLessThan(0.3);
  });

  it('Ackermann: turning left, the left (inside) wheel turns more than the right', () => {
    const e = engine({ initial: { driver: { setMph: 0 }, speedMph: 0 } });
    e.dispatch({ type: 'setSteer', deg: 400 });
    e.run(200);
    const w = e.state.chassis.wheelDeg;
    expect(w.l).toBeGreaterThan(w.r);
    expect(w.r).toBeGreaterThan(10);
  });

  it('dumping the air springs drops the frame onto the bumpers; it refills when the dump closes', () => {
    const e = engine({ initial: { driver: { setMph: 0 }, speedMph: 0 } });
    e.run(3000);
    e.dispatch({ type: 'setDump', on: true });
    e.run(20000);
    expect(e.state.chassis.springsFlat).toBe(true);
    e.dispatch({ type: 'setDump', on: false });
    e.run(90000);
    expect(Math.abs(e.state.chassis.rideHeightIn - S.rideHeightIn)).toBeLessThan(0.3);
  });
});

describe('steering faults', () => {
  it('worn drag link, worn gear or loose gear mount add lash; the dry park check finds which', () => {
    expect(withFault('dragLink').state.chassis.lashIn).toBeGreaterThan(1.6);
    const g = withFault('gearMount');
    expect(g.state.chassis.lashIn).toBeGreaterThan(1.6);
    expect(check(g, 'dryPark')).toMatch(/whole steering gear moves/);
    expect(check(withFault('gearWorn'), 'psTest')).toMatch(/leaking past its piston seals/);
  });
  it('a worn kingpin reads over the limit on the dial indicator and shakes at highway speed', () => {
    const e = withFault('kingpin');
    expect(check(e, 'kingpin')).toMatch(/OVER/);
    expect(e.state.chassis.shimmy).toBeGreaterThan(0.2);
  });
  it('a worn pump makes parking hard: low flow and low relief on the tester', () => {
    const e = withFault('psPump', 3000, { initial: { driver: { setMph: 0 }, speedMph: 0 } });
    e.dispatch({ type: 'setSteer', deg: 300 });
    e.run(500);
    expect(e.state.chassis.effortLb).toBeGreaterThan(20);
    expect(check(e, 'psTest')).toMatch(/pump is worn/);
  });
});

describe('alignment', () => {
  it('pulls toward less caster, toward more camber, and toe-out wanders and feathers the tires', () => {
    expect(withFault('casterSplit').state.chassis.pullDeg).toBeLessThan(-4); // pulls left
    expect(withFault('camberBent').state.chassis.pullDeg).toBeGreaterThan(4); // pulls right
    const toe = withFault('toeOut');
    expect(toe.state.chassis.wander).toBeGreaterThan(0.3);
    expect(check(toe, 'tireWear')).toMatch(/feathered/);
    expect(check(toe, 'alignment')).toMatch(/OUT OF SPEC/);
  });
  it('loose U-bolts let the axle walk out of square: thrust angle and dog-tracking', () => {
    const e = withFault('uBolts');
    expect(e.state.chassis.axleSquareIn).toBeGreaterThan(S.axleSquareMaxIn);
    expect(Math.abs(e.state.chassis.thrustDeg)).toBeGreaterThan(S.thrustMaxDeg);
    expect(check(e, 'uBolts')).toMatch(/120 lb-ft/);
  });
});

describe('air ride, tied to the brake air', () => {
  it('a leaking air spring: the leveling valve keeps refilling it from the supply tank', () => {
    const e = withFault('airSpring', 40000);
    expect(e.state.chassis.airUseScfm).toBeGreaterThan(0.4);
    expect(check(e, 'airSpringLeak')).toMatch(/bubbles/);
    expect(truckLinks(e).some((l) => l.from === 'chassis' && l.to === 'brakes')).toBe(true);
  });
  it('engine off, a leaking air spring lets the truck settle', () => {
    const e = engine({ initial: { key: 'off', driver: { setMph: 0 }, speedMph: 0 } });
    e.dispatch({ type: 'injectFault', fault: { part: 'mech.airSpring.lr', kind: 'leak', value: 40 } });
    e.run(120000);
    expect(e.state.chassis.rideHeightIn).toBeLessThan(S.rideHeightIn - 1);
  });
  it('the pressure protection valve keeps the brakes their air even with a big bag leak', () => {
    const e = engine({ initial: { driver: { setMph: 0 }, speedMph: 0 } });
    e.run(3000);
    e.dispatch({ type: 'setKey', key: 'off' });
    e.dispatch({ type: 'injectFault', fault: { part: 'mech.airSpring.rr', kind: 'leak', value: 400 } });
    e.run(300000);
    expect(e.state.air.supplyPsi).toBeGreaterThan(S.ppvClosePsi - 6);
    expect(e.state.airPrimaryPsi).toBeGreaterThan(90);
  });
  it('a stuck leveling valve dumps the springs; the rear rides on its bumpers', () => {
    const e = withFault('hcvStuck');
    expect(e.state.chassis.springsFlat).toBe(true);
    expect(truckStatus(e).find((s) => s.id === 'chassis')!.level).toBe('fault');
    expect(check(e, 'hcvTest')).toMatch(/stuck/);
  });
  it('wrong ride height tips the pinion angles: a 2nd-order driveline vibration the powertrain feels', () => {
    const good = engine();
    good.run(20000);
    const e = engine();
    applyTruckFault(e, 'hcvLink');
    e.run(20000);
    expect(e.state.chassis.rideErrIn).toBeLessThan(-0.5);
    expect(secondOrder(e)).toBeGreaterThan(secondOrder(good) + 0.1);
    expect(truckLinks(e).some((l) => l.from === 'chassis' && l.to === 'powertrain')).toBe(true);
    expect(e.dispatch({ type: 'drivetrainCheck', check: 'angles' }).text).toMatch(/ride height|air ride/);
  });
});

describe('whole truck', () => {
  it('suspension & steering is a system of its own with jobs, cross-system faults and a place on the 3D truck', () => {
    expect(SYSTEMS.some((s) => s.id === 'chassis')).toBe(true);
    const mine = TRUCK_FAULTS.filter((f) => f.system === 'chassis');
    expect(mine.length).toBe(CHASSIS_FAULTS.length + 2);
    expect(mine.filter((f) => f.cross).map((f) => f.victims).flat()).toEqual(expect.arrayContaining(['brakes', 'powertrain']));
    for (const f of mine) for (const spec of f.faults) expect(targetOf(spec.part)?.ids[0], spec.part).toMatch(/^ch:/);
  });
  it('the lab sits just before Whole truck, and its concept models live in the suspension lessons', () => {
    const i = LABS.findIndex((l) => l.tab === 'chassis');
    expect(i).toBe(LABS.length - 2);
    expect(LESSON_MODELS.filter((m) => m.el.startsWith('ch')).map((m) => m.lesson)).toEqual(['ss-steering', 'ss-suspension', 'ss-alignment']);
  });
});
