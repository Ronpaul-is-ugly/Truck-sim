// EGR system: both valve assemblies, gas temperatures and pressures, faults, and how it ties into the truck.
import { describe, expect, it } from 'vitest';
import { EgrModel, egrDutyIn, EGR_FAULTS, type EgrDuty, type EgrFault, type EgrIn, type EgrValveType } from '../src/engine';
import { codes, engine, parked } from './helpers';

const VALVES: EgrValveType[] = ['poppet', 'solenoid'];
function settle(valve: EgrValveType, duty: EgrDuty, faults: EgrFault[] = [], over: Partial<EgrIn> = {}, sec = 240) {
  const m = new EgrModel(20, valve);
  for (const f of faults) m.faults.set(f, EGR_FAULTS.find((x) => x.id === f)!.value ?? 1);
  const e = { ...egrDutyIn(duty), ...over };
  for (let t = 0; t < sec; t += 0.05) m.step(0.05, e);
  return m;
}

describe('EGR loop', () => {
  for (const v of VALVES) for (const d of ['idle', 'city', 'cruise', 'pull'] as EgrDuty[])
    it(`${v} at ${d}: pressure falls from exhaust to intake, the cooler cools, no codes`, () => {
      const m = settle(v, d), s = m.s, P = s.st;
      expect(P.exh.P).toBeGreaterThan(P.int.P);
      expect(P.coolIn.P).toBeLessThanOrEqual(P.exh.P);
      expect(P.coolOut.P).toBeLessThanOrEqual(P.coolIn.P);
      expect(P.valveOut.P).toBeLessThanOrEqual(P.coolOut.P);
      expect(P.int.P).toBeLessThanOrEqual(P.valveOut.P);
      expect(P.coolOut.T).toBeLessThan(P.coolIn.T);
      expect(P.coolOut.T).toBeLessThan(185);
      expect(P.turbOut.T).toBeLessThan(P.exh.T);
      expect(P.cacOut.T).toBeLessThan(P.compOut.T);
      expect(P.int.T).toBeGreaterThan(P.cacOut.T);
      expect(s.posPct).toBeCloseTo(s.cmdPct, 0);
      expect(m.codes).toEqual([]);
    });
  it('highway values are in a believable range', () => {
    const s = settle('poppet', 'cruise').s;
    expect(s.st.exh.T).toBeGreaterThan(380); expect(s.st.exh.T).toBeLessThan(560);
    expect(s.st.coolOut.T).toBeGreaterThan(95); expect(s.st.coolOut.T).toBeLessThan(170);
    expect(s.ratePct).toBeGreaterThan(12); expect(s.ratePct).toBeLessThan(28);
    expect(s.noxK).toBeCloseTo(1, 1);
  });
  it('no pressure difference, no flow, however far the valve is open', () => {
    const s = settle('poppet', 'cruise', [], { vgtPct: -3.7 }).s;
    expect(s.posPct).toBeGreaterThan(20);
    expect(s.flowKgH).toBeLessThan(60);
  });
  it('engine off: everything settles to ambient and the valve is shut', () => {
    const m = settle('solenoid', 'cruise');
    for (let t = 0; t < 7200; t += 1) m.step(1, egrDutyIn('off'));
    expect(m.s.posPct).toBe(0);
    expect(m.s.st.exh.T).toBeCloseTo(20, 0);
    expect(m.s.flowKgH).toBe(0);
  });
});

describe('the two valves behave differently', () => {
  it('at the same opening the dual poppet passes more gas', () => {
    expect(settle('poppet', 'cruise').s.flowKgH).toBeGreaterThan(settle('solenoid', 'cruise').s.flowKgH * 1.05);
  });
  it('the solenoid gets there first', () => {
    const at = (v: EgrValveType) => { const m = settle(v, 'idle'); m.step(0.05, egrDutyIn('cruise')); return m.s.posPct; };
    expect(at('solenoid')).toBeGreaterThan(at('poppet') + 5);
  });
  it('the solenoid needs steady current that rises with load; the motor barely needs any to hold', () => {
    expect(settle('solenoid', 'pull').s.amps).toBeGreaterThan(settle('solenoid', 'idle').s.amps);
    expect(settle('solenoid', 'cruise').s.amps).toBeGreaterThan(2 * settle('poppet', 'cruise').s.amps);
  });
  it('carbon drag stops the solenoid but not the geared motor', () => {
    const p = settle('poppet', 'cruise', ['sticky']), s = settle('solenoid', 'cruise', ['sticky']);
    expect(p.s.posPct).toBeCloseTo(p.s.cmdPct, 0);
    expect(p.codes).toEqual([]);
    expect(s.s.posPct).toBeLessThan(s.s.cmdPct - 10);
    expect(s.codes.map((c) => c.spn)).toContain(27);
  });
  it('a hot coil and low voltage cost the solenoid force', () => {
    expect(settle('solenoid', 'cruise', [], { volts: 11 }).s.availN).toBeLessThan(settle('solenoid', 'cruise').s.availN);
  });
});

describe('EGR faults', () => {
  for (const v of VALVES) {
    it(`${v}: stuck open and stuck closed set the position code and move NOx in opposite directions`, () => {
      const o = settle(v, 'idle', ['stuckOpen']), c = settle(v, 'cruise', ['stuckClosed']);
      expect(o.s.noxK).toBeLessThan(0.9); expect(o.s.pmK).toBeGreaterThan(1.1);
      expect(c.s.flowKgH).toBe(0); expect(c.s.noxK).toBeGreaterThan(1.5);
      expect(o.codes.map((x) => x.spn)).toContain(27); expect(c.codes.map((x) => x.spn)).toContain(27);
    });
    it(`${v}: an open winding lets the spring close the valve`, () => {
      const m = settle(v, 'cruise', ['actuatorOpen']);
      expect(m.s.posPct).toBe(0); expect(m.s.amps).toBe(0);
      expect(m.codes.map((c) => c.spn)).toContain(2791);
    });
    it(`${v}: a plugged cooler cuts flow, runs hot and shows a bigger pressure drop`, () => {
      const ok = settle(v, 'cruise').s, m = settle(v, 'cruise', ['coolerPlugged']);
      expect(m.s.flowKgH).toBeLessThan(ok.flowKgH * 0.6);
      expect(m.s.st.coolOut.T).toBeGreaterThan(ok.st.coolOut.T + 40);
      expect(m.s.coolerDropKpa).toBeGreaterThan(ok.coolerDropKpa * 2);
      expect(m.codes.map((c) => c.spn)).toEqual(expect.arrayContaining([2659, 412]));
    });
    it(`${v}: a sooted delta-P line fools the ECM while real flow is fine`, () => {
      const ok = settle(v, 'cruise').s, m = settle(v, 'cruise', ['dpHose']);
      expect(m.s.flowKgH).toBeCloseTo(ok.flowKgH, 0);
      expect(m.codes.map((c) => c.spn)).toEqual([2659]);
    });
  }
});

describe('EGR on the shared truck', () => {
  it('feeds valve position and intake temperature, and a healthy truck has no codes with either valve', () => {
    for (const valve of VALVES) {
      const e = engine();
      expect(e.dispatch({ type: 'setEgrValve', valve }).ok).toBe(true);
      e.run(15000);
      expect(e.state.egr.valve).toBe(valve);
      expect(e.state.egrPct).toBeCloseTo(e.state.egr.cmdPct, 0);
      expect(e.state.intakeTempC).toBe(Math.round(e.state.egr.st.int.T));
      expect(codes(e, 'ecm')).toEqual([]);
      expect(codes(e, 'acm')).toEqual([]);
    }
  });
  it('the ECM sees the carboned solenoid valve through its position sensor', () => {
    const e = engine();
    e.dispatch({ type: 'setEgrValve', valve: 'solenoid' });
    e.dispatch({ type: 'injectFault', fault: { part: 'mech.egr', kind: 'addedOhms', value: 75 } });
    e.run(6000);
    expect(codes(e, 'ecm')).toContain('27/7');
  });
  it('a stuck-closed valve raises the NOx the inlet sensor sees', () => {
    const a = engine(), b = engine();
    b.dispatch({ type: 'injectFault', fault: { part: 'mech.egr', kind: 'stuck', value: 0 } });
    a.run(20000); b.run(20000);
    expect(b.state.noxInPpm).toBeGreaterThan(a.state.noxInPpm * 1.4);
  });
  it('a leaking cooler uses coolant', () => {
    const e = parked('run');
    e.dispatch({ type: 'injectFault', fault: { part: 'mech.egrCooler', kind: 'leak' } });
    e.run(60000);
    expect(e.state.engineMech.coolantLevelPct).toBeLessThan(99);
  });
});
