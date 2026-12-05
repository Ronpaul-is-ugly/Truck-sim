// Circuits module: the DC solver obeys Ohm's and Kirchhoff's laws, the meter behaves like a real DMM,
// every bench circuit solves and every fault changes what the meter sees, and practice answers match the solver.
import { describe, expect, it } from 'vitest';
import { circuits as C } from '../src/engine';

const near = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b), `${a} vs ${b}`).toBeLessThanOrEqual(Math.abs(b) * tol + 1e-6);
const R = (id: string, a: string, b: string, ohms: number): C.Part => ({ kind: 'res', id, a, b, ohms });
const BAT = (v: number): C.Part => ({ kind: 'battery', id: 'bat', a: 'p', b: 'g', volts: v, rInt: 1e-6 });

describe('circuit solver', () => {
  it("obeys Ohm's law", () => {
    const s = C.solve([BAT(12), R('r', 'p', 'g', 4)]);
    near(s.parts.r.i, 3);
    near(s.parts.r.p, 36);
  });
  it('series: same current, drops add to the source', () => {
    const s = C.solve([BAT(24), R('r1', 'p', 'a', 2), R('r2', 'a', 'b', 4), R('r3', 'b', 'g', 6)]);
    near(s.parts.r1.i, 2); near(s.parts.r3.i, 2);
    near(s.parts.r1.v + s.parts.r2.v + s.parts.r3.v, 24);
  });
  it('parallel: branch currents add, two 120 Ω make 60 Ω', () => {
    const s = C.solve([BAT(12), R('r1', 'p', 'g', 120), R('r2', 'p', 'g', 120)]);
    near(s.parts.bat.i * -1, 0.2);
    const ohm = C.measure([R('r1', 'h', 'l', 120), R('r2', 'h', 'l', 120)], 'ohm', { red: 'h', black: 'l' });
    near(ohm.value!, 60);
  });
  it('fuses blow on overload and stay blown', () => {
    const parts: C.Part[] = [BAT(12), { kind: 'fuse', id: 'f', a: 'p', b: 'x', amps: 10 }, R('r', 'x', 'g', 0.5)];
    const s = C.solve(parts);
    expect(s.blewNow).toEqual(['f']);
    near(s.parts.r.i, 0, 0);
    const again = C.solve([BAT(12), { kind: 'fuse', id: 'f', a: 'p', b: 'x', amps: 10 }, R('r', 'x', 'g', 100)], { state: s.state });
    expect(Math.abs(again.parts.r.i)).toBeLessThan(1e-6);
  });
  it('diodes conduct one way with a forward drop', () => {
    const fwd = C.solve([BAT(12), { kind: 'diode', id: 'd', a: 'p', b: 'x', vf: 0.7 }, R('r', 'x', 'g', 100)]);
    near(fwd.parts.r.v, 11.3, 0.01);
    const rev = C.solve([BAT(12), { kind: 'diode', id: 'd', a: 'x', b: 'p', vf: 0.7 }, R('r', 'x', 'g', 100)]);
    expect(Math.abs(rev.parts.r.i)).toBeLessThan(1e-6);
  });
  it('a relay coil closes its contact and a stalled motor draws more than a running one', () => {
    const parts = (jam: boolean): C.Part[] => [BAT(12.6), { kind: 'coil', id: 'k', a: 'p', b: 'g', ohms: 85, pullIn: 7.5, dropOut: 3.5 },
      { kind: 'contact', id: 'c', a: 'p', b: 'm', coil: 'k' }, { kind: 'motor', id: 'mo', a: 'm', b: 'g', volts: 12.6, runAmps: 15, rArm: 0.35, jammed: jam }];
    const run = C.solve(parts(false)), stall = C.solve(parts(true));
    near(run.parts.mo.i, 15);
    expect(run.output.mo).toBeGreaterThan(0.9);
    expect(stall.parts.mo.i).toBeGreaterThan(30);
  });
  it('capacitor charges to 63 % in one time constant', () => {
    const parts: C.Part[] = [BAT(10), R('r', 'p', 'x', 1000), { kind: 'cap', id: 'c', a: 'x', b: 'g', farads: 1e-3 }];
    let st = C.freshState();
    const dt = 0.001;
    for (let t = 0; t < 1; t += dt) st = C.solve(parts, { state: st, dt }).state;
    near(st.capV.c, 6.32, 0.01);
  });
});

describe('circuit meter', () => {
  it('reads open-circuit voltage across a break through the meter itself', () => {
    const parts: C.Part[] = [BAT(12), { kind: 'switch', id: 's', a: 'p', b: 'x', closed: false }, { kind: 'lamp', id: 'l', a: 'x', b: 'g', watts: 21, volts: 12 }];
    near(C.measure(parts, 'dcv', { red: 'p', black: 'x' }).value!, 12, 0.01);
    near(C.measure(parts, 'dcv', { red: 'x', black: 'g' }).value!, 0, 0);
  });
  it('refuses ohms on a live circuit and reads cold lamps low', () => {
    const lamp: C.Part = { kind: 'lamp', id: 'l', a: 'x', b: 'g', watts: 55, volts: 12.8 };
    expect(C.measure([BAT(12), lamp], 'ohm', { red: 'x', black: 'g' }).text).toBe('Err');
    near(C.measure([lamp], 'ohm', { red: 'x', black: 'g' }).value!, C.lampHotOhms(lamp as C.Lamp) / C.LAMP_COLD_RATIO);
    expect(C.measure([lamp], 'ohm', { red: 'x', black: 'q' }).text).toBe('OL');
  });
  it('diode test reads forward drop one way and OL the other', () => {
    const d: C.Part = { kind: 'diode', id: 'd', a: 'a', b: 'k', vf: 0.7 };
    const f = C.measure([d], 'diode', { red: 'a', black: 'k' });
    expect(f.value!).toBeGreaterThan(0.6); expect(f.value!).toBeLessThan(0.8);
    expect(C.measure([d], 'diode', { red: 'k', black: 'a' }).text).toBe('OL');
  });
});

describe('bench circuits', () => {
  for (const c of C.BENCH) {
    it(`${c.id}: draws, solves and answers its questions`, () => {
      const { p, t } = C.defaults(c);
      const parts = c.build(p, t);
      // every part's nodes are drawable (ground excepted)
      parts.forEach((x) => [x.a, x.b].forEach((n) => { if (n !== 'g') expect(c.pos[n], `${c.id}.${x.id} node ${n}`).toBeDefined(); }));
      c.points.forEach((pt) => expect(c.pos[pt.node], `${c.id} point ${pt.node}`).toBeDefined());
      c.sources.forEach((id) => expect(parts.some((x) => x.id === id)).toBe(true));
      const s = C.solve(parts, { dt: c.id === 'rc' ? 0.01 : undefined });
      expect(s.blewNow, c.id).toEqual([]);
      expect(s.failedNow, c.id).toEqual([]);
      const r = { i: (id: string) => s.parts[id]?.i ?? 0, v: (n: string) => s.v[n] ?? 0, vd: (id: string) => s.parts[id]?.v ?? 0, pw: (id: string) => s.parts[id]?.p ?? 0 };
      c.questions.forEach((q) => expect(Number.isFinite(q.calc(r, p)), q.q).toBe(true));
    });
    for (const f of c.faults) {
      it(`${c.id}/${f.id}: the fault changes a reading`, () => {
        const { p, t } = C.defaults(c);
        const good = C.solve(C.circuitParts(c, p, t));
        const bad = C.solve(C.circuitParts(c, p, t, f));
        const diff = c.points.some((pt) => Math.abs((good.v[pt.node] ?? 0) - (bad.v[pt.node] ?? 0)) > 0.05)
          || bad.blewNow.length > 0 || Object.keys(good.parts).some((id) => Math.abs((good.parts[id]?.i ?? 0) - (bad.parts[id]?.i ?? 0)) > 0.05);
        expect(diff).toBe(true);
      });
    }
  }
  it('voltage drop circuit: healthy feed loses well under half a volt, a corroded eyelet several', () => {
    const c = C.benchById.get('vdrop')!;
    const { p, t } = C.defaults(c);
    const good = C.solve(C.circuitParts(c, p, t));
    expect(good.v.bp - good.v.lh).toBeLessThan(0.4);
    const bad = C.solve(C.circuitParts(c, p, t, c.faults.find((f) => f.id === 'eyelet')));
    expect(bad.v.ge - bad.v.fr).toBeGreaterThan(1.5);
    // single strand: ohmmeter sees about half an ohm, but it drops volts under load
    const strand = c.faults.find((f) => f.id === 'strand')!;
    const ohm = C.measure(C.circuitParts(c, p, t, strand, false), 'ohm', { red: 's1', black: 'c0' });
    expect(ohm.value!).toBeLessThan(1);
    const s = C.solve(C.circuitParts(c, p, t, strand));
    expect(s.v.s1 - s.v.c0).toBeGreaterThan(1.2);
  });
  it('relay circuit: seized motor blows the load fuse, shorted diode blows the control fuse, burned contact keeps working slowly', () => {
    const c = C.benchById.get('relay')!;
    const { p, t } = C.defaults(c);
    expect(C.solve(C.circuitParts(c, p, t, c.faults.find((f) => f.id === 'jam'))).blewNow).toContain('f2');
    expect(C.solve(C.circuitParts(c, p, t, c.faults.find((f) => f.id === 'diode'))).blewNow).toContain('f1');
    const slow = C.solve(C.circuitParts(c, p, t, c.faults.find((f) => f.id === 'contact')));
    expect(slow.output.m).toBeGreaterThan(0.2); expect(slow.output.m).toBeLessThan(0.8);
  });
  it('sensor circuit: CTS signal falls as the engine warms and the ECM reads the temperature back', () => {
    const c = C.benchById.get('sensor')!;
    const { t } = C.defaults(c);
    const at = (temp: number) => { const s = C.solve(c.build({ temp, pedal: 0 }, t)); return s.v.es - s.v.rt; };
    expect(at(-20)).toBeGreaterThan(at(20)); expect(at(20)).toBeGreaterThan(at(90));
    near(C.ctsFromVolts(at(90))!, 90, 0.02);
    const open = C.solve(C.circuitParts(c, { temp: 90, pedal: 0 }, t, c.faults[0]));
    expect(open.v.es).toBeGreaterThan(4.9);
  });
  it('LED with no resistor burns out; 12 V lamps on 24 V burn out', () => {
    const d = C.benchById.get('diode')!;
    const s = C.solve(d.build({ v: 12.6, r: 0 }, { rev: false }));
    expect(s.failedNow).toContain('led');
    const par = C.benchById.get('parallel')!;
    const s2 = C.solve(par.build({ v: 25.2 }, { s1: true, s2: true, s3: true }));
    expect(s2.failedNow.length).toBeGreaterThan(0);
  });
});

describe('practice problems', () => {
  it('generates every kind with a finite answer and a worked solution', () => {
    for (const [k] of C.PROBLEM_KINDS) for (let seed = 1; seed < 40; seed++) {
      const pr = C.makeProblem(seed, k);
      expect(Number.isFinite(pr.answer) && pr.answer > 0, `${k} ${seed}`).toBe(true);
      expect(pr.steps.length).toBeGreaterThan(0);
      expect(C.checkAnswer(pr, pr.answer)).toBe(true);
      expect(C.checkAnswer(pr, pr.answer * 1.3)).toBe(false);
    }
  });
  it('series, parallel and series-parallel answers match the solver', () => {
    for (let seed = 1; seed < 60; seed++) {
      for (const k of ['series', 'parallel', 'seriesParallel'] as const) {
        const pr = C.makeProblem(seed, k);
        const g = pr.given;
        const parts: C.Part[] = k === 'series'
          ? [BAT(g.V), R('r1', 'p', 'a', g.R1), R('r2', 'a', 'b', g.R2), R('r3', 'b', 'g', g.R3)]
          : k === 'parallel'
            ? [BAT(g.V), R('r1', 'p', 'g', g.R1), R('r2', 'p', 'g', g.R2), R('r3', 'p', 'g', g.R3)]
            : [BAT(g.V), R('r1', 'p', 'a', g.R1), R('r2', 'a', 'g', g.R2), R('r3', 'a', 'g', g.R3)];
        const s = C.solve(parts);
        const It = -s.parts.bat.i;
        const solverAnswers = [g.V / It, It, s.parts.r1.i, s.parts.r2.v, s.parts.r2.i, k === 'seriesParallel' ? s.v.a : 0];
        expect(solverAnswers.some((x) => Math.abs(x - pr.answer) <= pr.answer * 0.01), `${k} seed ${seed}: ${pr.q} = ${pr.answer}`).toBe(true);
      }
    }
  });
});

describe("Ohm's law workbench (E, I, R, P)", () => {
  it('solves every pair of E, I, R, P back to the same circuit', () => {
    const E = 13.5, R = 3.2, I = E / R, P = E * I;
    const all = { E, I, R, P } as const;
    const keys = ['E', 'I', 'R', 'P'] as const;
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      const r = C.ohmSolve({ [keys[a]]: all[keys[a]], [keys[b]]: all[keys[b]] })!;
      for (const k of keys) expect(r[k]).toBeCloseTo(all[k], 9);
      expect(r.steps.length).toBe(2);
      expect(r.steps.join(' ')).not.toMatch(/\bV ?[=×÷]/);
    }
  });
  it('refuses fewer or more than two values, or non-positive ones', () => {
    expect(C.ohmSolve({ E: 12 })).toBeNull();
    expect(C.ohmSolve({ E: 12, I: 2, R: 6 })).toBeNull();
    expect(C.ohmSolve({ E: 12, R: 0 })).toBeNull();
  });
  it('formats with engineering prefixes', () => {
    expect(C.eng(0.002, 'A')).toBe('2 mA');
    expect(C.eng(2490, 'Ω')).toBe('2.49 kΩ');
    expect(C.eng(0.0015, 'Ω')).toBe('1.5 mΩ');
  });
  it('lamp filament current is below proportional above its rated point and above it below', () => {
    const rated = 55 / 12.8;
    expect(C.lampAmps(12.8, 55, 12.8)).toBeCloseTo(rated, 9);
    expect(C.lampAmps(6.4, 55, 12.8)).toBeGreaterThan(rated / 2);
    expect(C.lampAmps(0, 55, 12.8)).toBe(0);
  });
  it('what-if ratios follow proportion: E × 2 gives I × 2 and P × 4; R × 2 gives I ÷ 2', () => {
    expect(C.whatIf(12, 6, 'E2')).toMatchObject({ iRatio: 2, pRatio: 4 });
    expect(C.whatIf(12, 6, 'R2')).toMatchObject({ iRatio: 0.5, pRatio: 0.5 });
  });
  it('practice problems are written in E, I, R notation', () => {
    for (const [k] of C.PROBLEM_KINDS) for (let seed = 1; seed < 30; seed++) {
      const pr = C.makeProblem(seed, k);
      expect(pr.steps.join(' ')).not.toMatch(/\bV ?[=×÷²]|[×÷] ?V\b/);
    }
  });
  it('wheel answers agree with the solver for the same resistance', () => {
    for (let seed = 1; seed < 40; seed++) {
      const pr = C.makeProblem(seed, 'wheel');
      const g = pr.given as Record<string, number>;
      const r = C.ohmSolve(g)!;
      const res = C.solve([{ kind: 'battery', id: 'b', a: 'p', b: 'g', volts: r.E, rInt: 1e-9 }, { kind: 'res', id: 'x', a: 'p', b: 'g', ohms: r.R }]);
      expect(res.parts.x.i).toBeCloseTo(r.I, 3);
      expect(C.checkAnswer(pr, pr.answer)).toBe(true);
    }
  });
});
