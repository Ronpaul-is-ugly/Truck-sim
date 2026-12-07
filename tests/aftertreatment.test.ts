import { describe, it, expect } from 'vitest';
import { AftertreatmentModel, dutyEngine, type DutyId } from '../src/aftertreatment/chem';

const run = (m: AftertreatmentModel, d: DutyId, s: number) => { const e = dutyEngine(d); for (let t = 0; t < s; t += 0.5) m.step(0.5, e); };
const warm = () => { const m = new AftertreatmentModel(); run(m, 'highway', 2400); return m; };

describe('aftertreatment model', () => {
  it('cold idle: no light-off, no DEF dosing, NOx straight through', () => {
    const m = new AftertreatmentModel();
    run(m, 'idle', 600);
    expect(m.st[0].T).toBeLessThan(200);
    expect(m.defMlMin).toBe(0);
    expect(m.st[5].nox).toBeGreaterThan(m.st[0].nox * 0.95);
    expect(m.eff.co).toBeLessThan(0.5);
  });
  it('warm highway: DOC cleans CO/HC and makes NO2, DPF traps soot, SCR removes >90% NOx', () => {
    const m = warm();
    const [i, doc, dpf, , , out] = m.st;
    expect(i.T).toBeGreaterThan(330);
    expect(doc.co).toBeLessThan(i.co * 0.05);
    expect(doc.hc).toBeLessThan(i.hc * 0.05);
    expect(doc.no2f).toBeGreaterThan(0.3);
    expect(dpf.pm).toBeLessThan(i.pm * 0.02);
    expect(m.defMlMin).toBeGreaterThan(5);
    expect(m.sensors.scrEff).toBeGreaterThan(0.9);
    expect(out.nh3).toBeLessThan(10);
    expect(out.n2).toBeGreaterThan(300);
    expect(m.codes).toEqual([]);
  });
  it('high soot starts an active regen that burns the filter clean with a hot DOC outlet', () => {
    const m = warm();
    m.setSoot(6);
    let maxDoc = 0;
    run(m, 'highway', 30);
    expect(m.regen).toBe('active');
    for (let t = 0; t < 3000 && m.regen !== 'none'; t += 0.5) { m.step(0.5, dutyEngine('highway')); maxDoc = Math.max(maxDoc, m.Tdoc); }
    expect(maxDoc).toBeGreaterThan(560);
    expect(m.regen).toBe('none');
    expect(m.soot).toBeLessThan(1.5);
  });
  it('parked regen needs the truck stopped and refuses a dangerously full filter', () => {
    const m = warm();
    m.setSoot(7);
    expect(m.requestParked()).toMatch(/stop the truck/);
    run(m, 'idle', 60);
    m.setSoot(12);
    expect(m.requestParked()).toMatch(/too high/);
    m.setSoot(7);
    expect(m.requestParked()).toMatch(/started/);
    expect(m.regen).toBe('parked');
  });
  it('a dead 7th injector aborts the regen and sets the regen temperature code', () => {
    const m = warm();
    m.faults.add('hcDoser');
    m.setSoot(6);
    run(m, 'highway', 900);
    expect(m.regen).toBe('none');
    expect(m.codes.some((c) => c.spn === 3556)).toBe(true);
  });
  it('a stuck DEF doser lets NOx through and sets the SCR efficiency code', () => {
    const m = warm();
    m.faults.add('doserStuck');
    run(m, 'highway', 1200);
    expect(m.sensors.scrEff).toBeLessThan(0.6);
    expect(m.codes.some((c) => c.spn === 4364)).toBe(true);
  });
  it('a high-reading inlet NOx sensor overdoses: ammonia shows up on the outlet NOx sensor', () => {
    const ok = warm();
    const bad = warm();
    bad.faults.add('noxInDrift');
    run(ok, 'highway', 600); run(bad, 'highway', 600);
    expect(bad.defMlMin).toBeGreaterThan(ok.defMlMin * 1.2);
    expect(bad.st[4].nh3).toBeGreaterThan(ok.st[4].nh3);
  });
  it('a cracked DPF passes soot and reads a low delta-P', () => {
    const m = warm();
    const dp = m.dp;
    m.faults.add('dpfCrack');
    run(m, 'highway', 60);
    expect(m.st[2].pm).toBeGreaterThan(m.st[1].pm * 0.3);
    expect(m.dp).toBeLessThan(dp * 0.5);
  });
});
