// Building blocks for the anatomical air brake model: glass housings with drawn edges, glowing air
// volumes, springs, gears and pipes with rounded bends.
import * as THREE from 'three';
import { K, SIGNAL } from '../design/palette';

export type Circ = 'sup' | 'pri' | 'sec' | 'park' | 'trl';
export const CIRC: Record<Circ, { base: string; lt: string; dk: string }> = {
  sup: SIGNAL.blue, pri: SIGNAL.green, sec: SIGNAL.red, park: SIGNAL.amber, trl: SIGNAL.violet,
};

const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
export const MAT = {
  metal: std({ color: 0xb4b8bd, metalness: 0.75, roughness: 0.3 }),
  steel: std({ color: 0x8d9298, metalness: 0.7, roughness: 0.4 }),
  dark: std({ color: 0x2b2d30, metalness: 0.45, roughness: 0.55 }),
  cast: std({ color: 0x3a3d41, metalness: 0.3, roughness: 0.7 }),
  rubber: std({ color: 0x161616, metalness: 0, roughness: 0.95 }),
  spring: std({ color: 0xd9dde1, metalness: 0.85, roughness: 0.22 }),
  brass: std({ color: 0xb59257, metalness: 0.8, roughness: 0.3 }),
  lining: std({ color: 0x5a4a3c, metalness: 0, roughness: 0.95 }),
  bead: std({ color: 0xe9e4d8, metalness: 0, roughness: 0.6 }),
  yellow: std({ color: 0xffc21a, metalness: 0.1, roughness: 0.4 }),
  red: std({ color: 0xd8261c, metalness: 0.2, roughness: 0.45 }),
  blue: std({ color: 0x2f6fd6, metalness: 0.2, roughness: 0.45 }),
  water: new THREE.MeshStandardMaterial({ color: 0x9fb4c0, transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }),
};

for (const mm of Object.values(MAT)) mm.envMapIntensity = mm.metalness > 0.5 ? 0.9 : 0.3;

/** Per-part materials, so a part can be highlighted on its own. */
export interface PartMats { glass: THREE.MeshStandardMaterial; edge: THREE.LineBasicMaterial }
export const ALL_GLASS: THREE.MeshStandardMaterial[] = [];
export function partMats(): PartMats {
  const glass = new THREE.MeshStandardMaterial({
    color: 0xa9b6c2, metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide,
  });
  ALL_GLASS.push(glass);
  const edge = new THREE.LineBasicMaterial({ color: K[11], transparent: true, opacity: 0.55 });
  return { glass, edge };
}

/** A see-through housing: a glass surface plus its hard edges drawn as lines. */
export function shell(geo: THREE.BufferGeometry, pm: PartMats, angle = 28): THREE.Mesh {
  const m = new THREE.Mesh(geo, pm.glass);
  m.renderOrder = 2;
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, angle), pm.edge);
  e.userData.noPick = true;
  m.add(e);
  return m;
}

export function solid(geo: THREE.BufferGeometry, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(geo, mat);
}

/** Air inside a volume: additive glow whose brightness follows the pressure. */
export interface Gas { mat: THREE.MeshBasicMaterial; circ: Circ; get: () => number; k: number }
export const GASES: Gas[] = [];
export function gas(geo: THREE.BufferGeometry, circ: Circ, get: () => number, k = 1): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({ color: CIRC[circ].base, toneMapped: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  GASES.push({ mat, circ, get, k });
  const m = new THREE.Mesh(geo, mat);
  m.userData.noPick = true;
  m.renderOrder = 1;
  return m;
}
export function updateGases() {
  for (const g of GASES) {
    const p = Math.max(0, g.get());
    g.mat.opacity = Math.min(0.55, (p / 130) * 0.42 * g.k);
  }
}

/** Coil spring along +y from 0 to `len`. Scale y to compress it. */
export function springGeo(r: number, len: number, turns: number, wire: number): THREE.BufferGeometry {
  class Helix extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, target = new THREE.Vector3()) {
      const a = t * turns * Math.PI * 2;
      return target.set(Math.cos(a) * r, t * len, Math.sin(a) * r);
    }
  }
  return new THREE.TubeGeometry(new Helix(), Math.ceil(turns * 18), wire, 6, false);
}

/** Spur gear disc in the xy plane (axis z). */
export function gear(r: number, w: number, teeth: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, w, 32), mat);
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const tg = new THREE.BoxGeometry(r * 0.16, r * 0.22, w);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(tg, mat);
    t.position.set(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, 0);
    t.rotation.z = a - Math.PI / 2;
    g.add(t);
  }
  return g;
}

/** Revolved profile (around y) through the given [radius, y] points. */
export function lathe(pts: [number, number][], seg = 32): THREE.BufferGeometry {
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

/** Tank profile: cylinder with domed ends, axis y, total length len + 2*dome. */
export function tankProfile(r: number, len: number, dome: number): [number, number][] {
  const p: [number, number][] = [[0, -len / 2 - dome]];
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); p.push([Math.sin(a) * r, -len / 2 - Math.cos(a) * dome]); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); p.push([Math.cos(a) * r, len / 2 + Math.sin(a) * dome]); }
  p.push([0, len / 2 + dome]);
  return p;
}

/** Orthogonal pipe run through waypoints with rounded bends. */
export function pipePath(pts: THREE.Vector3[], bend = 0.06): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cur = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (i === pts.length - 1) { if (cur.distanceTo(p) > 1e-4) path.add(new THREE.LineCurve3(cur, p.clone())); break; }
    const n = pts[i + 1];
    const dIn = p.clone().sub(pts[i - 1]);
    const dOut = n.clone().sub(p);
    const r = Math.min(bend, dIn.length() / 2.05, dOut.length() / 2.05);
    const a = p.clone().addScaledVector(dIn.normalize(), -r);
    const b = p.clone().addScaledVector(dOut.normalize(), r);
    if (cur.distanceTo(a) > 1e-4) path.add(new THREE.LineCurve3(cur, a));
    path.add(new THREE.QuadraticBezierCurve3(a, p.clone(), b));
    cur = b;
  }
  return path;
}

/** Canvas texture helper. */
export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): { tex: THREE.CanvasTexture; ctx: CanvasRenderingContext2D; redraw: (d?: (c: CanvasRenderingContext2D) => void) => void } {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  draw(ctx);
  return { tex, ctx, redraw: (d) => { (d ?? draw)(ctx); tex.needsUpdate = true; } };
}

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
