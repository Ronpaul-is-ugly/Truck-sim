// Compression tester: per-cylinder cranking compression off the shared engine, dry and wet, with the cranking
// speed coming from the batteries and grounds of the same truck.
import { describe, expect, it } from 'vitest';
import { engine } from './helpers';
import { COMPRESSION_SPEC, applyTruckFault, compressionTest, judgeCompression, relativeCompression, type SimEngine } from '../src/engine';

const off = (e: SimEngine) => {
  e.dispatch({ type: 'setKey', key: 'off' });
  e.run(1000);
};
const all = (e: SimEngine, wet = false) => [1, 2, 3, 4, 5, 6].map((n) => compressionTest(e.state, e.faults, n, wet));
const lowOnes = (e: SimEngine) => {
  const r = all(e).map((x) => x.psi);
  const hi = Math.max(...r);
  return r.map((p, i) => [judgeCompression(p, hi).low, i + 1] as const).filter(([l]) => l).map(([, n]) => n);
};

describe('compression tester', () => {
  it('refuses to test a running engine', () => {
    const e = engine();
    e.run(2000);
    expect(compressionTest(e.state, e.faults, 1).ok).toBe(false);
  });
  it('healthy engine: every cylinder in spec, needle builds over the strokes and holds', () => {
    const e = engine();
    off(e);
    const r = all(e);
    expect(r.every((x) => x.ok && x.psi >= COMPRESSION_SPEC.minPsi)).toBe(true);
    expect(lowOnes(e)).toEqual([]);
    for (const x of r) {
      expect(x.puffs).toHaveLength(COMPRESSION_SPEC.strokes);
      expect(x.puffs.at(-1)).toBe(x.psi);
      for (let k = 1; k < x.puffs.length; k++) expect(x.puffs[k]).toBeGreaterThanOrEqual(x.puffs[k - 1]);
      expect(x.crank.what).toBe('normal');
    }
  });
  it('burnt exhaust valve: one cylinder low, wet test no change, hiss at the tailpipe', () => {
    const e = engine();
    applyTruckFault(e, 'eng.exhValve3');
    off(e);
    expect(lowOnes(e)).toEqual([3]);
    const dry = compressionTest(e.state, e.faults, 3);
    const wet = compressionTest(e.state, e.faults, 3, true);
    expect(wet.psi - dry.psi).toBeLessThanOrEqual(COMPRESSION_SPEC.wetRisePsi);
    expect(dry.observe.join(' ')).toMatch(/tailpipe/);
  });
  it('worn rings: all low, wet test rises', () => {
    const e = engine();
    applyTruckFault(e, 'eng.ringsWorn');
    off(e);
    const dry = all(e);
    const wet = all(e, true);
    expect(dry.every((x) => x.psi < COMPRESSION_SPEC.minPsi)).toBe(true);
    dry.forEach((d, i) => expect(wet[i].psi - d.psi).toBeGreaterThan(COMPRESSION_SPEC.wetRisePsi));
    // rings build slowly: the first stroke is a smaller share of the final reading than on a valve leak
    expect(dry[0].puffs[0] / dry[0].psi).toBeLessThan(0.5);
  });
  it('head gasket: the cylinder at the breach is low and bubbles show in the surge tank', () => {
    const e = engine();
    applyTruckFault(e, 'eng.headGasket');
    off(e);
    expect(lowOnes(e)).toEqual([2]);
    expect(compressionTest(e.state, e.faults, 2).observe.join(' ')).toMatch(/surge tank/);
    const d = compressionTest(e.state, e.faults, 2).psi;
    expect(compressionTest(e.state, e.faults, 2, true).psi - d).toBeLessThanOrEqual(COMPRESSION_SPEC.wetRisePsi);
  });
  it('a bad battery slows the cranking: every cylinder reads low, evenly, with a good engine', () => {
    const e = engine();
    applyTruckFault(e, 'weakBattery');
    off(e);
    const r = all(e);
    expect(r[0].crank.what).not.toBe('normal');
    const healthy = engine();
    off(healthy);
    const h = all(healthy);
    r.forEach((x, i) => expect(x.psi).toBeLessThan(h[i].psi));
    // even: the spread stays inside spec, so it doesn't look like one bad cylinder
    expect(lowOnes(e).length === 0 || lowOnes(e).length === 6).toBe(true);
  });
  it('relative compression needs the ECM on the bus and names the weak cylinder', () => {
    const e = engine();
    applyTruckFault(e, 'eng.piston4');
    off(e);
    e.dispatch({ type: 'setKey', key: 'on' });
    e.run(2000);
    expect(relativeCompression(e.state, e.faults, false).ok).toBe(false);
    const r = relativeCompression(e.state, e.faults, true);
    expect(r.ok).toBe(true);
    expect(r.pct.findIndex((p) => p < 90)).toBe(3);
  });
});
