// Whole-truck diagnosis: the charging system ties every module to the same voltage, faults cross from one
// system into others, and the diagnosis layer sees the codes, the silent modules and the effects between
// systems the way a technician would.
import { describe, expect, it } from 'vitest';
import { engine, codes } from './helpers';
import { TRUCK_FAULTS, applyTruckFault, scoreTruckJob, silentModules, truckCodes, truckLinks, truckStatus, type SimEngine } from '../src/engine';

const pairs = (e: SimEngine) => truckLinks(e).map((l) => `${l.from}>${l.to}`);
const restart = (e: SimEngine) => {
  e.dispatch({ type: 'setKey', key: 'off' });
  e.run(1000);
  e.dispatch({ type: 'setKey', key: 'run' });
  e.run(3000);
};

describe('healthy truck', () => {
  it('charges at 13.9 V, every module answers, no effects between systems', () => {
    const e = engine();
    e.run(5000);
    expect(e.state.batteryV).toBeCloseTo(13.9, 5);
    expect(e.state.power.socPct).toBe(100);
    expect(silentModules(e)).toEqual([]);
    expect(truckLinks(e)).toEqual([]);
    expect(truckCodes(e)).toEqual([]);
    expect(truckStatus(e).every((s) => s.level === 'ok')).toBe(true);
  });
  it('restarts normally', () => {
    const e = engine();
    e.run(2000);
    restart(e);
    expect(e.state.running).toBe(true);
    expect(e.state.power.crank).toBe('ok');
  });
  it('every whole-truck fault goes on without errors and has a unique id', () => {
    expect(new Set(TRUCK_FAULTS.map((f) => f.id)).size).toBe(TRUCK_FAULTS.length);
    for (const f of TRUCK_FAULTS) {
      const e = engine();
      expect(() => applyTruckFault(e, f.id)).not.toThrow();
      e.run(200);
    }
  });
});

describe('alternator not charging: one failure, every system complains', () => {
  it('low voltage code first, then ABS, then modules drop off the bus, then the engine quits for good', () => {
    const e = engine();
    e.run(2000);
    applyTruckFault(e, 'altDead');
    e.run(30000);
    expect(codes(e, 'ecm')).toContain('168/18');
    expect(e.state.running).toBe(true);
    e.run(95000);
    expect(codes(e, 'abs')).toContain('627/4');
    expect(e.outputs.abs.absEnabled).toBe(false);
    e.run(30000);
    expect(silentModules(e).map((m) => m.ecu)).toEqual(expect.arrayContaining(['tcm', 'clu']));
    expect(pairs(e)).toContain('electrical>network');
    expect(pairs(e)).toContain('electrical>powertrain');
    expect(e.outputs.tcm.holdGear).toBe(true);
    e.run(40000);
    expect(e.state.running).toBe(false);
    expect(e.state.power.ecmReset).toBe(true);
    expect(pairs(e)).toContain('engine>brakes');
    restart(e);
    expect(e.state.running).toBe(false);
    expect(e.state.power.crank).toBe('none');
    expect(e.dispatch({ type: 'electricalCheck', check: 'batteryTest' }).text).toMatch(/discharged/);
  }, 60000);
});

describe('belt broken: two systems fail together', () => {
  it('nothing charges and the coolant climbs until the ECM derates', () => {
    const e = engine();
    e.run(2000);
    applyTruckFault(e, 'beltBroken');
    e.run(110000);
    expect(e.state.power.altA).toBe(0);
    expect(e.state.coolantC).toBeGreaterThanOrEqual(110);
    expect(e.outputs.ecm.speedCapMph).toBe(45);
    expect(pairs(e)).toEqual(expect.arrayContaining(['engine>electrical', 'engine>powertrain']));
    expect(e.dispatch({ type: 'electricalCheck', check: 'belt' }).text).toMatch(/belt is gone/);
  }, 60000);
});

describe('starting faults', () => {
  it('a bad battery runs fine but won\'t restart; the load test finds it, the charging test is good', () => {
    const e = engine();
    e.run(2000);
    applyTruckFault(e, 'weakBattery');
    e.run(5000);
    expect(e.state.running).toBe(true);
    expect(e.dispatch({ type: 'electricalCheck', check: 'chargingTest' }).text).toMatch(/charging system is good/);
    restart(e);
    expect(e.state.running).toBe(false);
    expect(pairs(e)).toContain('electrical>engine');
    expect(e.dispatch({ type: 'electricalCheck', check: 'batteryTest' }).text).toMatch(/FAILS.*bad battery/);
  });
  it('a corroded ground strap: batteries pass, the voltage-drop test finds the ground side', () => {
    const e = engine();
    e.run(2000);
    applyTruckFault(e, 'groundStrap');
    restart(e);
    expect(e.state.running).toBe(false);
    expect(e.dispatch({ type: 'electricalCheck', check: 'batteryTest' }).text).toMatch(/Passes/);
    expect(e.dispatch({ type: 'electricalCheck', check: 'voltageDrop' }).text).toMatch(/ground strap/);
  });
});

describe('faults that show up in another system', () => {
  it('a big supply tank leak blocks the range shift: the transmission is a victim', () => {
    const e = engine();
    applyTruckFault(e, 'airLowRange');
    e.run(25000);
    expect(e.state.drivetrain.rangeMissed).toBe(true);
    expect(codes(e, 'tcm')).toContain('768/7');
    expect(pairs(e)).toContain('brakes>powertrain');
  }, 30000);
  it('a broken TCM stub: the TCM has power but nobody hears it', () => {
    const e = engine();
    e.run(2000);
    applyTruckFault(e, 'tcmStub');
    e.run(10000);
    expect(silentModules(e).map((m) => m.ecu)).toEqual(['tcm']);
    expect(codes(e, 'ecm')).toContain('639/9');
    expect(pairs(e)).toContain('network>powertrain');
    expect(truckCodes(e).find((c) => c.spn === 639)?.system).toBe('network');
  });
});

describe('scoring the root cause', () => {
  it('right part, right system, a victim, or wrong', () => {
    expect(scoreTruckJob('altDead', 'altDead').score).toBe(100);
    expect(scoreTruckJob('altDead', 'weakBattery').verdict).toBe('right system');
    const v = scoreTruckJob('altDead', 'dt.clutchWorn');
    expect(v.verdict).toBe('victim');
    expect(v.score).toBe(0);
    expect(scoreTruckJob('airLowRange', 'dt.rangeLeak').verdict).toBe('victim');
    expect(scoreTruckJob('altDead', 'aft.none').verdict).toBe('wrong');
    expect(scoreTruckJob('altDead', 'altDead', 150, 90).score).toBe(80);
  });
});
