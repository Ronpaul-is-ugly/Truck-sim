import { describe, expect, it } from 'vitest';
import { TRANSMISSIONS, auxPath, auxRatio, mainGear, powerSteps, shiftSteps, speeds, whatMoves, type TransId } from '../src/engine/data/transmissions';

const all = Object.values(TRANSMISSIONS);
const find = (t: TransId, id: string) => TRANSMISSIONS[t].gears.find((x) => x.id === id)!;

describe('transmission power flow', () => {
  it('has the number of forward gears on the badge, each taller than the last', () => {
    for (const t of all) {
      const f = t.gears.filter((x) => !x.reverse);
      expect(f.length).toBe(Number(t.id));
      for (let i = 1; i < f.length; i++) expect(f[i].ratio, `${t.id} ${f[i].id}`).toBeLessThan(f[i - 1].ratio);
      expect(new Set(t.gears.map((x) => x.id)).size).toBe(t.gears.length);
    }
  });
  it('main box × auxiliary matches the published ratio in every gear', () => {
    for (const t of all) for (const x of t.gears) expect(Math.abs((mainGear(t, x.main).ratio * auxRatio(t, x)) / x.ratio - 1), `${t.id} ${x.id}`).toBeLessThan(0.01);
  });
  it('the drawn gears, following the drawn path, turn the output at the published ratio and direction', () => {
    for (const t of all) for (const x of t.gears) {
      const r = 1 / speeds(t, x).output;
      expect(Math.sign(r), `${t.id} ${x.id}`).toBe(x.reverse ? -1 : 1);
      expect(Math.abs(Math.abs(r) / x.ratio - 1), `${t.id} ${x.id}`).toBeLessThan(0.01);
    }
  });
  it('low range always goes out the reduction gear; high range with no split-down is straight through', () => {
    for (const t of all) for (const x of t.gears) {
      const p = auxPath(x);
      if (x.range === 'low') expect(p.to).toBe('reduction');
      else expect(p.from === p.to).toBe(x.split !== 'low');
    }
  });
  it('the 13-speed never splits in low range and the 18-speed always can', () => {
    expect(TRANSMISSIONS[13].gears.some((x) => x.range === 'low' && x.split === 'high')).toBe(false);
    expect(TRANSMISSIONS[18].gears.filter((x) => x.range === 'low' && !x.reverse).length).toBe(10);
  });
  it('knows what moves on a shift, and stands still in neutral', () => {
    expect(whatMoves(find('18', '5L'), find('18', '5H'))).toEqual(['splitter']);
    expect(whatMoves(find('10', '5'), find('10', '6'))).toEqual(['lever', 'range']);
    expect(whatMoves(find('18', '4H'), find('18', '5L'))).toEqual(['lever', 'range', 'splitter']);
    expect(Math.abs(speeds(TRANSMISSIONS[18], null).output)).toBe(0);
    expect(powerSteps(TRANSMISSIONS[10], find('10', '9')).join(' ')).toMatch(/Direct.*Straight through/);
  });
  it('the shift pattern has every lever position once, and odd gears are at the front on a 13 and 18', () => {
    for (const t of all) expect(t.gate.flat().sort()).toEqual(t.main.map((m) => m.id).sort());
    for (const id of ['13', '18'] as const) expect(TRANSMISSIONS[id].gate.map((g) => mainGear(TRANSMISSIONS[id], g[0]).lever)).toEqual(['R', '1 / 5', '3 / 7']);
  });
  it('the knob moves first, the auxiliary only shifts with the power off, and the shift ends in gear', () => {
    for (const t of all) for (const a of t.gears) for (const b of t.gears) {
      if (a === b) continue;
      const s = shiftSteps(t, a, b);
      const end = s[s.length - 1];
      expect(end).toMatchObject({ lever: b.main, power: true, box: { range: b.range, split: b.split } });
      let box = { range: a.range, split: a.split };
      s.slice(0, -1).forEach((x) => {
        if (x.box.range !== box.range || x.box.split !== box.split) expect(x.power, `${t.id} ${a.id}>${b.id}`).toBe(false);
        box = x.box as typeof box;
      });
      expect(end.box).toEqual(box);
    }
    const t = TRANSMISSIONS[18];
    expect(shiftSteps(t, find('18', '5L'), find('18', '5H')).every((x) => x.lever === 'g2')).toBe(true);
    expect(shiftSteps(t, find('18', '4H'), find('18', '5L')).map((x) => x.lever)).toEqual(['od', null, 'g2']);
  });
});
