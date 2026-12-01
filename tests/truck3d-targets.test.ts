// The whole-truck 3D model shows every fault on its own part: each fault a whole-truck job or the fault panels can
// put on the truck maps to real parts of the model (not the catch-all), with the cylinder or wheel it is at.
import { describe, expect, it } from 'vitest';
import { TRUCK_FAULTS, PRESETS } from '../src/engine';
import { targetOf } from '../src/ui/truck3d-targets';

const truckParts = (): string[] => {
  const out = new Set<string>();
  for (const t of TRUCK_FAULTS) {
    t.faults.forEach((f) => out.add(f.part));
    for (const p of t.presets ?? []) PRESETS[`${p.cid}/${p.key}`]?.faults.forEach((f) => out.add(f.part));
  }
  return [...out];
};

describe('faults on the 3D truck', () => {
  it('every whole-truck fault lands on a named part of the model', () => {
    const parts = truckParts();
    expect(parts.length).toBeGreaterThan(30);
    for (const part of parts) {
      const t = targetOf(part);
      expect(t, part).not.toBeNull();
      expect(t!.ids.length, part).toBeGreaterThan(0);
      expect(t!.ids, part).not.toEqual(['eng:block']);
    }
  });
  it('cylinder and wheel faults point at their cylinder or wheel', () => {
    expect(targetOf('mech.exhValve3')).toMatchObject({ ids: ['eng:valves'], cyl: 3 });
    expect(targetOf('mech.injector5')?.cyl).toBe(5);
    expect(targetOf('mech.slack.rf')).toMatchObject({ ids: ['slack'], wheel: 'rf' });
    expect(targetOf('mech.springChamber.rr')?.wheel).toBe('rr');
  });
  it('electrical and network faults sit on the electrical hardware', () => {
    expect(targetOf('mech.groundStrap')?.ids).toEqual(['el:strap']);
    expect(targetOf('mech.batteries')?.ids).toEqual(['el:batt4']);
    expect(targetOf('can.termR')?.ids).toEqual(['el:canTermRear']);
    expect(targetOf('can.stub.tcm')?.ids[0]).toBe('el:canStubTcm');
    expect(targetOf('abspwr.fuse')?.ids[0]).toBe('el:absFuse');
    expect(targetOf('map.sensor')?.ids).toEqual(['sn:map']);
  });
});
