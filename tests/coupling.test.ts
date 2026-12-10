// One connected truck: every row of the coupling map in the unify-the-engine plan has a test here, so a
// change that cuts a link between two systems shows up as a failure.
import { describe, expect, it } from 'vitest';
import { parked, engine, codes } from './helpers';
import { ACC_SPEC, TRUCK_FAULTS, applyTruckFault, type SimEngine } from '../src/engine';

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

describe('exhaust stream and aftertreatment', () => {
  it('a healthy truck at highway speed: hot bricks, the SCR converts, no aftertreatment codes', () => {
    const e = engine();
    e.run(8000);
    const x = e.state.exhaust;
    expect(x.mdotKgS).toBeGreaterThan(0.1);
    expect(x.docOutC).toBeGreaterThan(280);
    expect(x.scrEff).toBeGreaterThan(0.85);
    expect(e.state.noxOutPpm).toBeLessThan(e.state.noxInPpm * 0.2);
    expect(e.state.conditions.dpf).toBe('normal');
    expect(codes(e, 'acm')).toEqual([]);
  });

  it('more load makes hotter exhaust', () => {
    const light = engine({ initial: { driver: { load: 'bobtail' } } });
    const heavy = engine({ initial: { driver: { load: 'grade' } } });
    light.run(3000);
    heavy.run(3000);
    expect(heavy.state.exhaust.turboOutC).toBeGreaterThan(light.state.exhaust.turboOutC + 60);
  });

  it('a soot-loaded DPF raises back pressure, loads the engine and sets the regen code', () => {
    const ok = engine();
    const sooty = engine({ initial: { conditions: { dpf: 'soot' } } });
    ok.run(6000);
    sooty.run(6000);
    expect(sooty.state.exhaust.dpKpa).toBeGreaterThan(ok.state.exhaust.dpKpa * 2.5);
    expect(sooty.state.load).toBeGreaterThan(ok.state.load);
    expect(sooty.state.fuelRateLph).toBeGreaterThan(ok.state.fuelRateLph);
    expect(codes(sooty, 'acm', 'pending').concat(codes(sooty, 'acm'))).toContain('3251/16');
  });

  it('a plugged DPF makes the ECM derate', () => {
    const e = engine({ initial: { conditions: { dpf: 'plugged' } } });
    e.run(6000);
    expect(e.outputs.acm.dpfPlugged).toBe(true);
    expect(e.outputs.ecm.protect).toBe(true);
  });

  it('a parked regen from the scan tool holds high idle and burns the filter clean', () => {
    const e = engine({ initial: { key: 'run', driver: { setMph: 0, parkBrake: true }, speedMph: 0, conditions: { dpf: 'soot' } } });
    e.run(3000);
    expect(e.scan.parkedRegen()).toBe(0);
    e.run(2000);
    expect(e.state.exhaust.regen).toBe('parked');
    expect(e.state.rpm).toBeGreaterThan(1300);
    let t = 0;
    while (e.state.exhaust.regen === 'parked' && t < 120000) { e.run(1000); t += 1000; }
    expect(e.state.exhaust.regen).toBe('none');
    expect(e.state.exhaust.sootGL).toBeLessThan(1.5);
    expect(e.state.conditions.dpf).toBe('normal');
    expect(e.outputs.acm.regenActiveSinceMs).toBe(null);
    expect(Math.abs(e.state.rpm - 650)).toBeLessThan(30);
  });

  it('a parked regen is refused while the truck moves, and when the filter is clean', () => {
    const moving = engine({ initial: { conditions: { dpf: 'soot' } } });
    moving.run(3000);
    expect(moving.scan.parkedRegen()).toBe(3);
    const clean = parked('run');
    clean.run(1000);
    expect(clean.scan.parkedRegen()).toBe(1);
  });

  it('a crystallised DEF doser: NOx goes straight through and the ACM flags SCR efficiency, not the sensor', () => {
    const e = engine();
    e.dispatch({ type: 'injectFault', fault: { part: 'mech.defDoser', kind: 'stuck' } });
    e.run(90000);
    expect(e.state.noxOutPpm).toBeGreaterThan(e.state.noxInPpm * 0.6);
    const all = codes(e, 'acm', 'pending').concat(codes(e, 'acm'));
    expect(all).toContain('4364/18');
    expect(all).not.toContain('3226/20');
  });
});

describe('trailer air is part of the truck', () => {
  it('charging an empty trailer pulls the tractor tanks down and loads the compressor', () => {
    const e = engine({ initial: { key: 'run', driver: { setMph: 0, parkBrake: true }, speedMph: 0 } });
    e.run(5000);
    expect(e.state.air.trailer.connected).toBe(true);
    e.state.air.trailer.tankPsi = 0;
    e.dispatch({ type: 'setParkBrake', applied: false });
    e.dispatch({ type: 'setTrailerSupply', charged: true });
    const before = Math.max(e.state.airPrimaryPsi, e.state.airSecondaryPsi);
    let low = before, loaded = false;
    for (let i = 0; i < 40; i++) { e.run(250); low = Math.min(low, Math.max(e.state.airPrimaryPsi, e.state.airSecondaryPsi)); loaded ||= e.state.air.compressorLoaded; }
    expect(low).toBeLessThan(before - 15);
    expect(loaded).toBe(true);
    e.run(150000);
    expect(e.state.air.trailer.tankPsi).toBeGreaterThan(100);
    expect(e.state.air.trailer.springApply).toBe(0);
  });

  it('pulling the red knob applies the trailer spring brakes; a bobtail has none', () => {
    const e = engine();
    e.run(2000);
    e.dispatch({ type: 'setTrailerSupply', charged: false });
    e.run(2000);
    expect(e.state.air.trailer.springApply).toBeGreaterThan(0.9);
    const bob = engine({ initial: { driver: { load: 'bobtail' } } });
    bob.run(1000);
    expect(bob.state.air.trailer.connected).toBe(false);
  });

  it('trailer brakes add to the stop', () => {
    const e = engine();
    e.run(2000);
    e.dispatch({ type: 'setBrakePedal', pct: 60 });
    e.run(1500);
    expect(e.state.air.trailer.servicePsi).toBeGreaterThan(40);
  });
});

describe('one fault list', () => {
  it('every aftertreatment part fault is a whole-truck job and goes on the truck', () => {
    const at = TRUCK_FAULTS.filter((f) => f.system === 'aftertreatment' && f.id.startsWith('at.'));
    expect(at.length).toBe(8);
    const e = engine();
    applyTruckFault(e, 'at.doserStuck');
    e.run(2000);
    expect(e.after.model.faults.has('doserStuck')).toBe(true);
  });
});
