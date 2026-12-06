// Plumbing practice hookup logic: which port a held line can go to, hints, and the wrong-pair messages.
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { Practice } from '../src/anatomy/practice';
import type { LineDef } from '../src/anatomy/model';

const CIRCS: Record<string, LineDef['circ']> = { priFoot: 'pri', secFoot: 'sec', priRelay: 'pri', footRelay: 'pri', relayL: 'pri', relayR: 'pri', footQR: 'sec', qrL: 'sec', qrR: 'sec' };
// one straight line per id, far apart, so only the SAME table merges ports
const lines: LineDef[] = Object.entries(CIRCS).map(([id, circ], i) => {
  const a = new THREE.Vector3(i, 0, 0), b = new THREE.Vector3(i, 0, 5);
  const curve = new THREE.CurvePath<THREE.Vector3>(); curve.add(new THREE.LineCurve3(a, b));
  return { id, circ, r: 0.01, curve, len: 5, p: () => 0, flow: id, meshes: [], pts: [a, b] };
});
const portAt = (pr: Practice, line: string, end: 0 | 1) => pr.portOf(line, end)!;

describe('plumbing practice hookup', () => {
  it('a held line shows only the ports that finish it', () => {
    const pr = new Practice(lines); pr.start('service');
    const tank = portAt(pr, 'priFoot', 0);
    expect(tank.name).toBe('Primary tank outlet');
    // the primary tank outlet feeds both the foot valve and the relay valve
    expect(pr.targets(tank).map((q) => q.name).sort()).toEqual(['Foot valve primary supply port', 'Relay valve supply port']);
    pr.click(tank.id);
    expect(pr.glowing().size).toBe(2);
    pr.mode = 'solo';
    expect(pr.glowing().size).toBe(0);
  });
  it('explains a cross-circuit mistake by circuit', () => {
    const pr = new Practice(lines); pr.start('service');
    const a = portAt(pr, 'priFoot', 0), b = portAt(pr, 'secFoot', 1);
    pr.click(a.id);
    expect(pr.click(b.id).kind).toBe('wrong');
    expect(pr.whyWrong(a, b)).toMatch(/primary \(green\).*secondary \(red\)/);
    expect(pr.mistakes).toBe(1);
  });
  it('a hint on the held port reveals its far end, even on my own', () => {
    const pr = new Practice(lines); pr.mode = 'solo'; pr.start('service');
    pr.pick('qrL');
    const h = pr.hint()!;
    expect(h.from.name).toBe('Quick release delivery port');
    expect(pr.glowing().has(h.to.id)).toBe(true);
    expect(pr.click(h.to.id).kind).toBe('connect');
    expect(pr.reveal).toBeNull();
    expect(pr.hints).toBe(1);
  });
  it('connecting every line empties the work order', () => {
    const pr = new Practice(lines); pr.start('service');
    for (const id of pr.job.lines) { pr.pick(id); expect(pr.click(portAt(pr, id, 1).id).kind).toBe('connect'); }
    expect(pr.left).toBe(0);
    expect(pr.mistakes).toBe(0);
  });
});
