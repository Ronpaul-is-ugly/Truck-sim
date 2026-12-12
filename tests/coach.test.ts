// Rule-based diagnostic coach: random jobs, the proving test for every fault, the process tracker, the hint
// ladder and the debrief.
import { describe, expect, it } from 'vitest';
import { engine } from './helpers';
import {
  TRUCK_FAULTS, PROOF, CHECK_GROUPS, JOB_LEVELS, HINT_COST, makeJob, levelPool, jobSteps, nextHint, debrief, stepLabel, applyTruckFault,
  type StepRef,
} from '../src/engine';
import { Rng } from '../src/engine/rng';

const seeded = (seed: number) => {
  const r = new Rng(seed);
  return () => r.next();
};

describe('proving tests', () => {
  it('every whole-truck fault has at least one, and each names a real check or tool', () => {
    for (const f of TRUCK_FAULTS) {
      const p = PROOF[f.id];
      expect(p, f.id).toBeDefined();
      expect(p.length, f.id).toBeGreaterThan(0);
      for (const ref of p) {
        if (['drive', 'scan', 'meter', 'compress'].includes(ref)) continue;
        const [g, id] = ref.split('.');
        expect(CHECK_GROUPS[g as keyof typeof CHECK_GROUPS]?.some((c) => c.id === id), `${f.id} ${ref}`).toBe(true);
        expect(stepLabel(ref)).not.toBe(ref);
      }
    }
    expect(Object.keys(PROOF).every((id) => TRUCK_FAULTS.some((f) => f.id === id))).toBe(true);
  });
});

describe('random jobs', () => {
  it('match their level', () => {
    expect(levelPool('apprentice').every((f) => !f.cross && !f.victims.length)).toBe(true);
    expect(levelPool('master').every((f) => f.cross)).toBe(true);
    const r = seeded(7);
    for (let i = 0; i < 60; i++) {
      const a = makeJob('apprentice', r);
      expect(a.severity).toBe(1);
      expect(a.history).toBeNull();
      expect(a.budgetMin).toBe(120);
      const m = makeJob('master', r);
      expect(TRUCK_FAULTS.find((f) => f.id === m.faultId)!.cross).toBe(true);
      expect(m.severity).toBeGreaterThanOrEqual(1);
      expect(m.severity).toBeLessThanOrEqual(1.4);
      expect(m.unit).toMatch(/^Unit \d{4} · [\d,]+ mi · /);
    }
  });
  it('the same seed gives the same job, and recent faults are skipped', () => {
    expect(makeJob('tech', seeded(3))).toEqual(makeJob('tech', seeded(3)));
    const pool = levelPool('master').map((f) => f.id);
    const avoid = pool.slice(1);
    expect(makeJob('master', seeded(9), avoid).faultId).toBe(pool[0]);
  });
  it('a wrong repair in the history is never the real cause\'s system, unless there are no victims', () => {
    const r = seeded(11);
    let seen = 0;
    for (let i = 0; i < 80; i++) {
      const j = makeJob('master', r);
      const f = TRUCK_FAULTS.find((x) => x.id === j.faultId)!;
      if (/already|replaced|another shop/i.test(f.complaint)) expect(j.history).toBeNull();
      else {
        expect(j.history).toMatch(/^Repair history: .* replaced at another shop \d+ days ago/);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('severity makes a leak or a resistance worse, nothing else', () => {
    const e = engine();
    const [id] = applyTruckFault(e, 'groundStrap', { severity: 1.3 });
    expect(e.faults.list().find((x) => x.id === id)!.value).toBeCloseTo(0.0078, 6);
    const e2 = engine();
    const [id2] = applyTruckFault(e2, 'altWeak', { severity: 1.3 });
    expect(e2.faults.list().find((x) => x.id === id2)!.value).toBe(0.5);
  });
});

describe('process, hints and debrief', () => {
  const plan = { faultId: 'groundStrap', level: 'tech' as const, severity: 1, unit: 'Unit 1234 · 1 mi · Long haul', history: 'Repair history: both batteries replaced at another shop 4 days ago for the same complaint. It didn\'t fix it.', budgetMin: 90 };
  it('ticks the steps off from what was done', () => {
    expect(jobSteps(plan, [], false).map((s) => s.done)).toEqual([false, false, false, false, false]);
    const did: StepRef[] = ['drive', 'scan', 'electrical.voltageDrop'];
    expect(jobSteps(plan, did, false).map((s) => s.done)).toEqual([true, true, true, false, false]);
    expect(jobSteps(plan, did, true).map((s) => s.done)).toEqual([true, true, true, true, true]);
  });
  it('the hint ladder goes process, system, proving test, then stops', () => {
    const h1 = nextHint(plan, [], 0)!;
    expect(h1.rung).toBe(1);
    expect(h1.text).toMatch(/Drive it/);
    expect(nextHint(plan, ['drive'], 0)!.text).toMatch(/Scan tool/);
    const h2 = nextHint(plan, ['drive', 'scan'], 1)!;
    expect(h2.text).toMatch(/electrical/);
    expect(h2.text).toMatch(/Engine only show symptoms/);
    const h3 = nextHint(plan, [], 2)!;
    expect(h3.text).toMatch(/Voltage-drop test/);
    expect(nextHint(plan, [], 3)).toBeNull();
  });
  it('a proved, correct job scores full marks; hints, skipped steps and off-trail tests show up', () => {
    const good = debrief(plan, ['drive', 'scan', 'electrical.batteryTest', 'electrical.voltageDrop'], 'groundStrap', 60, 0);
    expect(good.final).toBe(100);
    expect(good.proved).toBe(true);
    expect(good.offTrail).toEqual([]);
    expect(good.lines.join(' ')).toMatch(/Good work/);

    const guess = debrief(plan, ['chassis.alignment'], 'groundStrap', 60, 2);
    expect(guess.final).toBe(100 - 2 * HINT_COST);
    expect(guess.proved).toBe(false);
    expect(guess.offTrail.length).toBe(1);
    const t = guess.lines.join(' ');
    expect(t).toMatch(/didn't verify/);
    expect(t).toMatch(/never read the modules/);
    expect(t).toMatch(/didn't run the test that proves it/);

    const victim = debrief(plan, ['drive'], 'eng.injector5', 60, 1);
    expect(victim.final).toBe(0);
    expect(victim.lines.join(' ')).toMatch(/both batteries/);
  });
  it('levels have their flat rates', () => {
    expect(JOB_LEVELS.map((l) => l.budgetMin)).toEqual([120, 90, 75]);
  });
});
