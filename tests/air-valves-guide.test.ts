// Valves and ports guide: every port points at a real place on the model, and the live state follows the air.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { VALVES, VALVE_OF, liveState } from '../src/anatomy/valves';
import { PARTS } from '../src/anatomy/info';
import { PORTS } from '../src/anatomy/practice';
import { AirModel } from '../src/anatomy/air-model';

const modelSrc = readFileSync(new URL('../src/anatomy/model.ts', import.meta.url), 'utf8');
const run = (m: AirModel, s: number) => { for (let t = 0; t < s; t += 0.05) m.step(0.05); };

describe('valves and ports guide', () => {
  it('covers real parts, and every port location is a line end or an exhaust on the model', () => {
    for (const g of VALVES) {
      expect(PARTS[g.part], g.part).toBeTruthy();
      expect(g.ports.length).toBeGreaterThan(1);
      expect(g.states.length).toBeGreaterThan(1);
      for (const p of g.ports) {
        if (!p.at) continue;
        const [kind, id, end] = p.at.split(':');
        if (kind === 'line') { expect(PORTS[id], p.at).toBeTruthy(); expect(['0', '1']).toContain(end); }
        else { expect(kind).toBe('vent'); expect(modelSrc.includes(`vents.${id} =`) || modelSrc.includes(`'${id}'`), p.at).toBe(true); }
      }
    }
  });
  it('the relay valve moves through apply, hold and release with the pedal', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 2; m.supply = m.pri = m.sec = 120;
    m.setPark(true); run(m, 1);
    const relay = VALVE_OF.relay;
    const name = () => relay.states[liveState(relay, m)].name;
    expect(name()).toBe('Released');
    m.pedal = 0.5; m.step(0.02);
    expect(name()).toBe('Applying');
    run(m, 2);
    expect(name()).toBe('Holding');
    m.pedal = 0; run(m, 4);
    expect(name()).toBe('Released');
  });
  it('the park control valve follows the knob', () => {
    const m = new AirModel(); m.speed = 1; m.engine = 2; m.supply = m.pri = m.sec = 120;
    const g = VALVE_OF.park;
    expect(g.states[liveState(g, m)].name).toMatch(/Pulled out/);
    m.setPark(true); run(m, 1);
    expect(g.states[liveState(g, m)].name).toMatch(/Pushed in/);
  });
});
