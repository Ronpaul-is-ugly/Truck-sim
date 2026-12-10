// One connected truck: every row of the coupling map in the unify-the-engine plan has a test here, so a
// change that cuts a link between two systems shows up as a failure.
import { describe, expect, it } from 'vitest';
import { parked, engine } from './helpers';
import { ACC_SPEC, type SimEngine } from '../src/engine';

const idleWithFullTanks = () => {
  const e = parked('run');
  e.run(5000);
  return e;
};
/** Bleed the supply tank below cut-in so the governor loads the compressor. */
const bleedAir = (e: SimEngine) => {
  const a = e.state.air;
  a.supplyPsi = 95;
  e.state.airPrimaryPsi = 95;
  e.state.airSecondaryPsi = 95;
};

describe('crankshaft load ledger', () => {
  it('a healthy idling truck carries only the baseline load', () => {
    const e = idleWithFullTanks();
    const a = e.state.accessories;
    expect(e.state.air.compressorLoaded).toBe(false);
    expect(a.extraNm).toBeLessThan(1);
    expect(Math.abs(e.state.rpm - 650)).toBeLessThan(25);
    expect(a.altNm).toBeGreaterThan(15);
  });

  it('a loading air compressor dips idle, then the governor recovers; fuel rate and load rise', () => {
    const e = idleWithFullTanks();
    const fuel0 = e.state.fuelRateLph, load0 = e.state.load;
    bleedAir(e);
    let low = 1e9;
    for (let i = 0; i < 40; i++) { e.run(10); low = Math.min(low, e.state.rpm); }
    expect(e.state.air.compressorLoaded).toBe(true);
    expect(e.state.accessories.compressorNm).toBeGreaterThan(20);
    expect(low).toBeLessThan(640);
    e.run(3000);
    expect(e.state.rpm).toBeGreaterThan(635);
    expect(e.state.load).toBeGreaterThan(load0);
    expect(e.state.fuelRateLph).toBeGreaterThan(fuel0);
  });

  it('an alternator charging flat batteries drags the engine harder (at road speed; at idle it can barely put out)', () => {
    const e = engine();
    e.run(3000);
    const alt0 = e.state.accessories.altNm;
    e.state.power.socPct = 40;
    e.run(2000);
    expect(e.state.power.altA).toBeGreaterThan(120);
    expect(e.state.accessories.altNm).toBeGreaterThan(alt0 * 1.6);
    expect(e.state.accessories.extraNm).toBeGreaterThan(10);
  });

  it('the A/C loads the engine, adds electrical load and pulls the fan in at low speed', () => {
    const e = idleWithFullTanks();
    const amps = e.state.power.loadA;
    e.dispatch({ type: 'setAccessories', ac: true });
    e.run(2000);
    const a = e.state.accessories;
    expect(a.acNm).toBe(ACC_SPEC.acNm);
    expect(a.fanEngaged).toBe(true);
    expect(e.state.power.loadA).toBe(amps + ACC_SPEC.acElecA);
    expect(a.extraNm).toBeGreaterThan(ACC_SPEC.acNm);
  });

  it('a hot engine engages the fan clutch', () => {
    const e = engine();
    e.dispatch({ type: 'injectFault', fault: { part: 'mech.thermostat', kind: 'stuck' } });
    e.run(2000);
    expect(e.state.coolantC).toBeGreaterThanOrEqual(ACC_SPEC.fanOnC);
    expect(e.state.accessories.fanEngaged).toBe(true);
    expect(e.state.accessories.fanNm).toBeGreaterThan(50);
  });

  it('the PTO only engages parked, raises idle and drops out when the truck moves', () => {
    const moving = engine();
    moving.run(500);
    moving.dispatch({ type: 'setAccessories', pto: true });
    expect(moving.state.driver.ptoOn).toBe(false);

    const e = idleWithFullTanks();
    e.dispatch({ type: 'setAccessories', pto: true });
    e.run(3000);
    expect(e.state.driver.ptoOn).toBe(true);
    expect(e.state.rpm).toBeGreaterThan(ACC_SPEC.ptoIdleRpm - 40);
    expect(e.state.accessories.ptoNm).toBe(ACC_SPEC.ptoNm);
    e.dispatch({ type: 'setParkBrake', applied: false });
    e.dispatch({ type: 'setTargetSpeed', mph: 20 });
    e.run(3000);
    expect(e.state.driver.ptoOn).toBe(false);
  });
});
