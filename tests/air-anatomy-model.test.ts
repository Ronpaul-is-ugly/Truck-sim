import { describe, it, expect } from 'vitest';
import { AirModel } from '../src/anatomy/air-model';

const run = (m: AirModel, s: number) => { for (let t = 0; t < s; t += 0.02) m.step(0.02); };

describe('anatomy air model', () => {
  it('builds air from empty and cuts out at the governor setting', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 2;
    run(m, 400);
    expect(m.supply).toBeGreaterThan(100);
    expect(m.supply).toBeLessThan(127);
    expect(m.pri).toBeGreaterThan(95);
    expect(m.sec).toBeGreaterThan(95);
  });
  it('governor stuck: the safety valve blows off near 150', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 2; m.supply = 140; m.pri = 140; m.sec = 140;
    m.faults.add('govStuck');
    let max = 0;
    for (let t = 0; t < 120; t += 0.02) { m.step(0.02); max = Math.max(max, m.supply); }
    expect(max).toBeGreaterThan(149);
    expect(max).toBeLessThan(156);
  });
  it('park knob releases the spring brakes and pops out when air is drained', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 0; m.supply = 120; m.pri = 120; m.sec = 120;
    m.setPark(true);
    run(m, 3);
    expect(m.spring).toBe(0);
    m.drain = true;
    run(m, 20);
    expect(m.parkIn).toBe(false);
    expect(m.spring).toBeGreaterThan(0.9);
    expect(m.lowAir).toBe(true);
  });
  it('pedal applies front and rear service brakes from their own circuits', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 0; m.supply = 120; m.pri = 120; m.sec = 120;
    m.setPark(true); run(m, 2);
    m.pedal = 0.75; run(m, 2);
    expect(m.svcF).toBeGreaterThan(90);
    expect(m.svcR).toBeGreaterThan(90);
    expect(m.stroke('lf')).toBeGreaterThan(1);
    expect(m.stroke('lf')).toBeLessThan(1.75);
    m.faults.add('slackLF'); run(m, 1);
    expect(m.stroke('lf')).toBeGreaterThan(1.75);
  });
});

describe('trailer and plumbing practice', () => {
  it('charges the trailer and releases its spring brakes, applies them when the red line is lost', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 2; m.supply = 120; m.pri = 120; m.sec = 120;
    m.setTrailer(true);
    run(m, 40);
    expect(m.tTank).toBeGreaterThan(80);
    expect(m.springAt('tl')).toBe(0);
    m.pedal = 0.6; run(m, 2);
    expect(m.ch.tl).toBeGreaterThan(60);
    m.pedal = 0; m.setTrailer(false); run(m, 4);
    expect(m.springAt('tl')).toBeGreaterThan(0.9);
  });
  it('an open line blows air and starves what is downstream', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 2;
    m.cut = new Set(['wetPri']);
    run(m, 120);
    expect(m.pri).toBeLessThan(1);
    expect(m.vent.cut_wetPri).toBeGreaterThan(0);
    m.cut = new Set(['relayL']);
    m.supply = m.pri = m.sec = 120;
    m.setPark(true); run(m, 1);
    m.pedal = 0.7; run(m, 1);
    expect(m.ch.lr).toBe(0);
    expect(m.ch.rr).toBeGreaterThan(60);
  });
});
