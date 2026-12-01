// The multimeter on the whole truck's power system reads the same truck the whole-truck jobs fault.
import { describe, expect, it } from 'vitest';
import { engine } from './helpers';
import { applyTruckFault, truckMeasure, type SimEngine, type TruckPoint, type TruckMeterMode, type TruckClamp } from '../src/engine';

const m = (e: SimEngine, mode: TruckMeterMode, red?: TruckPoint, black?: TruckPoint, o: { cranking?: boolean; isolated?: boolean; clamp?: TruckClamp } = {}) =>
  truckMeasure(e.state, e.faults, mode, { cranking: !!o.cranking, isolated: !!o.isolated, net: (r, b, md) => e.meter.measure({ circuit: 'net', red: r, black: b, mode: md }) }, red, black, o.clamp);
const off = (e: SimEngine) => { e.dispatch({ type: 'setKey', key: 'off' }); e.run(500); };

describe('whole-truck multimeter', () => {
  it('healthy truck: charging voltage, clean grounds, 60 Ω on the 9-pin', () => {
    const e = engine();
    e.run(3000);
    expect(m(e, 'dcv', 'bp', 'bn').value!).toBeCloseTo(13.9, 1);
    expect(m(e, 'amps', undefined, undefined, { clamp: 'altCable' }).value!).toBeGreaterThan(40);
    expect(m(e, 'acv', 'bp', 'bn').value!).toBeLessThan(0.5);
    off(e);
    expect(m(e, 'ohm', 'nC', 'nD').value!).toBeCloseTo(60, 0);
    expect(Math.abs(m(e, 'dcv', 'sg', 'bn', { cranking: true }).value!)).toBeLessThan(0.5);
  });
  it('dead alternator: 0 A out and the bank voltage falls below charging', () => {
    const e = engine();
    applyTruckFault(e, 'altDead');
    e.run(20000);
    expect(m(e, 'amps', undefined, undefined, { clamp: 'altCable' }).value).toBe(0);
    expect(m(e, 'dcv', 'bp', 'bn').value!).toBeLessThan(13);
  });
  it('weak alternator: high AC ripple', () => {
    const e = engine();
    applyTruckFault(e, 'altWeak');
    e.run(3000);
    expect(m(e, 'acv', 'bp', 'bn').value!).toBeGreaterThan(0.5);
  });
  it('corroded ground strap: the ground side drops volts while cranking, ohms cannot see it', () => {
    const e = engine();
    applyTruckFault(e, 'groundStrap');
    off(e);
    expect(m(e, 'dcv', 'sg', 'bn', { cranking: true }).value!).toBeGreaterThan(0.5);
    expect(m(e, 'ohm', 'sg', 'bn', { isolated: true }).value!).toBeLessThan(0.5);
  });
  it('bad battery: the fourth reads low once the batteries are disconnected', () => {
    const e = engine();
    applyTruckFault(e, 'weakBattery');
    off(e);
    const each = (['b1', 'b2', 'b3', 'b4'] as TruckPoint[]).map((b) => m(e, 'dcv', b, 'bn', { isolated: true }).value!);
    expect(each[3]).toBeLessThan(each[0] - 0.3);
    expect(m(e, 'dcv', 'b4', 'bn').value).toBe(m(e, 'dcv', 'b1', 'bn').value); // linked in parallel, they all read the same
  });
  it('ABS feed: full voltage with no load, low at the ECU pin under load', () => {
    const e = engine();
    applyTruckFault(e, 'abspwrFuse');
    e.run(2000);
    expect(m(e, 'dcv', 'xp', 'xg').value!).toBeLessThan(11);
    expect(m(e, 'dcv', 'ep', 'eg').value!).toBeGreaterThan(13);
  });
  it('missing terminator: 120 Ω at the 9-pin', () => {
    const e = engine();
    applyTruckFault(e, 'canTerm');
    off(e);
    expect(m(e, 'ohm', 'nC', 'nD').value!).toBeGreaterThan(110);
  });
});
