// The 3D aftertreatment: downpipe from the Tier 4 engine's turbo, DOC + DPF can, DEF doser and mixer pipe,
// SCR + ASC can, tailpipe, sensors, DEF tank and ACM, on a display base beside the same engine the Engine page
// uses. Coordinates are the engine model's (metres): x runs rear (-) to front (+), y up (crank at 0), z left (+)
// to right (-). The turbo is on the right side at (-0.02, 0.68, -0.27); the aftertreatment runs back from it
// along the right frame rail, like a real long-hood tractor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { K } from '../design/palette';
import { MAT, partMats, shell, lathe, pipePath, canvasTex, v3, type PartMats } from '../anatomy/kit';
import type { AftertreatmentModel } from './chem';

export interface PartRec { objs: THREE.Object3D[]; pm: PartMats; anchor: THREE.Vector3 }

export const AY = 0.02;      // can centreline height
export const AZ = -0.8;      // can centreline, right side
export const RC = 0.17;      // can radius (12.5 in DPF can, drawn a little large)
export const RP = 0.062;     // exhaust pipe radius (5 in pipe)
/** x positions along the cans */
export const X = {
  canIn: -0.95, docA: -1.12, docB: -1.40, dpfA: -1.48, dpfB: -1.93, can1Out: -2.08,
  doser: -2.15, mixer: -2.34, can2In: -2.80, scr1A: -2.97, scr1B: -3.27, scr2A: -3.31, scr2B: -3.61, ascA: -3.64, ascB: -3.80, can2Out: -3.95,
};
const BASE_Y = -0.52;

export interface FlowPath {
  /** samples along the centreline: position, unit tangent, two unit normals, and the bore radius there */
  n: number; len: number;
  pos: Float32Array; nrmA: Float32Array; nrmB: Float32Array; rad: Float32Array;
  /** path distance at an x along the cans */
  sAtX(x: number): number;
}

export interface Built {
  root: THREE.Group;
  parts: Map<string, PartRec>;
  path: FlowPath;
  /** where each station's temperature tag sits (DOC in, DOC out, DPF out, SCR in, SCR out, tailpipe) */
  stationAt: THREE.Vector3[];
  /** path distance of each station boundary */
  stationS: number[];
  doserTip: THREE.Vector3; doserDir: THREE.Vector3;
  hcTip: THREE.Vector3; hcDir: THREE.Vector3;
  /** soot dots inside the DPF, deposits at the mixer */
  update(m: AftertreatmentModel, dt: number, now: number): void;
  engine: THREE.Group;
  /** brick and pipe materials that follow the X-ray slider */
  bricks: THREE.MeshStandardMaterial[];
}

// ---------------- textures ----------------
function faceTex(kind: 'open' | 'wall'): THREE.CanvasTexture {
  return canvasTex(256, 256, (c) => {
    const n = 26, s = 256 / n;
    c.fillStyle = '#d8d4cc'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const plugged = kind === 'wall' && (i + j) % 2 === 0;
      c.fillStyle = plugged ? '#bdb8ae' : '#2a2724';
      c.fillRect(i * s + 1.2, j * s + 1.2, s - 2.4, s - 2.4);
    }
  }).tex;
}
function sideTex(): THREE.CanvasTexture {
  const t = canvasTex(256, 64, (c) => {
    c.fillStyle = '#cfcac0'; c.fillRect(0, 0, 256, 64);
    c.fillStyle = 'rgba(0,0,0,.28)';
    for (let x = 0; x < 256; x += 8) c.fillRect(x, 0, 2, 64);
  }).tex;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 1);
  return t;
}

export function buildAftertreatment(): Built {
  const root = new THREE.Group();
  const parts = new Map<string, PartRec>();
  const bricks: THREE.MeshStandardMaterial[] = [];
  const part = (id: string, anchor: THREE.Vector3) => {
    let rec = parts.get(id);
    if (!rec) { rec = { objs: [], pm: partMats(), anchor }; parts.set(id, rec); }
    return rec;
  };
  const place = (id: string, obj: THREE.Object3D) => {
    obj.traverse((o) => { if (!o.userData.noPick) o.userData.part = id; });
    parts.get(id)!.objs.push(obj);
    root.add(obj);
    return obj;
  };
  const alongX = (g: THREE.BufferGeometry) => { g.rotateZ(Math.PI / 2); return g; };

  // ---------------- display base ----------------
  {
    const shape = new THREE.Shape();
    const [x0, x1, z0, z1, r] = [-4.45, 1.45, -1.75, 0.75, 0.3];
    shape.moveTo(x0 + r, z0); shape.lineTo(x1 - r, z0); shape.quadraticCurveTo(x1, z0, x1, z0 + r);
    shape.lineTo(x1, z1 - r); shape.quadraticCurveTo(x1, z1, x1 - r, z1); shape.lineTo(x0 + r, z1);
    shape.quadraticCurveTo(x0, z1, x0, z1 - r); shape.lineTo(x0, z0 + r); shape.quadraticCurveTo(x0, z0, x0 + r, z0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    geo.rotateX(Math.PI / 2);
    const dots = canvasTex(256, 256, (c) => {
      c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = 'rgba(255,255,255,0.10)';
      for (let y = 8; y < 256; y += 16) for (let x = 8; x < 256; x += 16) { c.beginPath(); c.arc(x, y, 1.3, 0, Math.PI * 2); c.fill(); }
    });
    dots.tex.wrapS = dots.tex.wrapT = THREE.RepeatWrapping;
    dots.tex.repeat.set(1.4, 1.4);
    const base = new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: dots.tex, roughness: 0.85, metalness: 0.1 }), new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.6, metalness: 0.2 })]);
    base.position.y = BASE_Y;
    base.userData.noPick = true;
    root.add(base);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 40), new THREE.LineBasicMaterial({ color: K[6] }));
    edge.position.y = BASE_Y; edge.userData.noPick = true;
    root.add(edge);
    const plate = canvasTex(1024, 96, (c) => {
      c.fillStyle = '#111'; c.fillRect(0, 0, 1024, 96);
      c.strokeStyle = '#3a3a3a'; c.lineWidth = 2; c.strokeRect(3, 3, 1018, 90);
      c.fillStyle = '#cccccc'; c.font = '600 34px "IBM Plex Mono", monospace'; c.textBaseline = 'middle';
      c.fillText('EXHAUST AFTERTREATMENT', 28, 36);
      c.fillStyle = '#808080'; c.font = '400 22px "IBM Plex Mono", monospace';
      c.fillText('DOC · DPF · DEF · SCR · ASC   —   TIER 4 INLINE SIX', 28, 70);
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.178), new THREE.MeshBasicMaterial({ map: plate.tex, toneMapped: false }));
    pl.position.set(-3.1, BASE_Y - 0.08, -1.775);
    pl.rotation.y = Math.PI;
    pl.userData.noPick = true;
    root.add(pl);
    // a ghost frame rail so the parts sit where they do on the truck
    const railPm = partMats();
    const rail = new THREE.Shape();
    rail.moveTo(0, 0); rail.lineTo(0.09, 0); rail.lineTo(0.09, 0.012); rail.lineTo(0.012, 0.012); rail.lineTo(0.012, 0.29); rail.lineTo(0.09, 0.29); rail.lineTo(0.09, 0.302); rail.lineTo(0, 0.302);
    const rg = new THREE.ExtrudeGeometry(rail, { depth: 5.4, bevelEnabled: false });
    rg.rotateY(-Math.PI / 2);
    const railM = shell(rg, railPm, 30);
    railM.position.set(1.3, 0.22, -0.47);
    railM.userData.noPick = true; railM.traverse((o) => { o.userData.noPick = true; });
    railPm.glass.opacity = 0.06; railPm.edge.opacity = 0.25;
    root.add(railM);
  }

  // ---------------- the gas path ----------------
  const TY = 0.68, TZ = -0.27;
  const pts = [
    v3(-0.175, TY, TZ), v3(-0.25, TY, TZ), v3(-0.31, 0.56, -0.35), v3(-0.32, 0.3, -0.37), v3(-0.32, AY, -0.37),
    v3(-0.55, AY, -0.37), v3(-0.55, AY, AZ), v3(X.canIn, AY, AZ),
    v3(X.can2Out, AY, AZ), v3(-4.12, AY, AZ), v3(-4.12, 0.95, AZ),
  ];
  const curve = pipePath(pts, 0.1);
  const len = curve.getLength();
  const N = 900;
  const P = new Float32Array(N * 3), A = new Float32Array(N * 3), B2 = new Float32Array(N * 3), R = new Float32Array(N);
  const up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
  const radAtX = (x: number) => {
    if (x > X.canIn || x < X.can2Out) return RP;
    const cone = (a: number, b: number, x0: number) => RP + (RC - RP) * THREE.MathUtils.clamp((a - x0) / (a - b), 0, 1);
    if (x > X.docA) return cone(X.canIn, X.docA, x);
    if (x > X.dpfB) return RC;
    if (x > X.can1Out) return RP + (RC - RP) * THREE.MathUtils.clamp((x - X.can1Out) / (X.dpfB - X.can1Out), 0, 1);
    if (x > X.can2In) return RP;
    if (x > X.scr1A) return RP + (RC - RP) * THREE.MathUtils.clamp((X.can2In - x) / (X.can2In - X.scr1A), 0, 1);
    if (x > X.ascB) return RC;
    return RP + (RC - RP) * THREE.MathUtils.clamp((x - X.can2Out) / (X.ascB - X.can2Out), 0, 1);
  };
  const na = new THREE.Vector3(), nb = new THREE.Vector3();
  const sxTable: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    // CurvePath.getPointAt ignores its target in three r128
    const p = curve.getPointAt(u);
    const t2 = curve.getTangentAt(u);
    na.crossVectors(t2, Math.abs(t2.y) > 0.9 ? side : up).normalize();
    nb.crossVectors(t2, na).normalize();
    P.set([p.x, p.y, p.z], i * 3); A.set([na.x, na.y, na.z], i * 3); B2.set([nb.x, nb.y, nb.z], i * 3);
    const onCans = Math.abs(p.z - AZ) < 1e-3 && Math.abs(p.y - AY) < 1e-3;
    R[i] = onCans ? radAtX(p.x) : RP;
    if (onCans && p.x <= X.canIn + 0.01 && p.x >= X.can2Out - 0.01) sxTable.push([p.x, u * len]);
  }
  const sAtX = (x: number) => {
    for (let i = 1; i < sxTable.length; i++) {
      const [x0, s0] = sxTable[i - 1], [x1, s1] = sxTable[i];
      if ((x0 - x) * (x1 - x) <= 0) return s0 + ((x - x0) / (x1 - x0 || 1)) * (s1 - s0);
    }
    return 0;
  };
  const path: FlowPath = { n: N, len, pos: P, nrmA: A, nrmB: B2, rad: R, sAtX };

  // ---------------- pipes ----------------
  // downpipe (engine part) up to the can inlet, tailpipe after the can
  const downPm = part('engine', v3(-0.1, 0.9, -0.25)).pm;
  const downPts = pts.slice(0, 8).map((p) => p.clone());
  downPts[7] = v3(X.canIn + 0.01, AY, AZ);
  const downCurve = pipePath(downPts, 0.1);
  const downpipe = shell(new THREE.TubeGeometry(downCurve, 160, RP, 20, false), downPm, 40);
  place('engine', downpipe);
  part('tailpipe', v3(-4.12, 0.9, AZ));
  const tailCurve = pipePath([v3(X.can2Out - 0.01, AY, AZ), v3(-4.12, AY, AZ), v3(-4.12, 1.0, AZ)], 0.1);
  place('tailpipe', shell(new THREE.TubeGeometry(tailCurve, 80, RP, 20, false), part('tailpipe', v3(0, 0, 0)).pm, 40));
  // stack tip
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(RP * 1.15, RP * 1.15, 0.12, 24, 1, true), MAT.steel);
  tip.position.set(-4.12, 0.98, AZ); place('tailpipe', tip);

  // ---------------- cans ----------------
  const canProfile = (x0: number, xa: number, xb: number, x1: number): [number, number][] => [
    [RP, x0], [RP + 0.004, x0 + 0.02], [RC, xa], [RC, xb], [RP + 0.004, x1 - 0.02], [RP, x1],
  ];
  const can = (id: string, x0: number, xa: number, xb: number, x1: number) => {
    const prof = canProfile(0, xa - x0, xb - x0, x1 - x0).map(([r, y]) => [r, -y] as [number, number]).reverse();
    const g = lathe(prof, 48);
    g.rotateZ(-Math.PI / 2);
    // lathe is along y from 0 to -(x1-x0); rotated so y -> x
    const m = shell(g, part(id, v3((xa + xb) / 2, AY + RC + 0.05, AZ)).pm, 25);
    m.position.set(x0, AY, AZ);
    place(id, m);
    // V-band clamps and mounting straps
    for (const xx of [xa - 0.01, xb + 0.01]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(RC + 0.004, 0.009, 8, 48), MAT.steel);
      band.rotation.y = Math.PI / 2; band.position.set(xx, AY, AZ); band.userData.noPick = true; root.add(band);
    }
    for (const xx of [xa + 0.08, xb - 0.08]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(RC + 0.012, 0.006, 6, 48, Math.PI * 1.15), MAT.dark);
      strap.rotation.y = Math.PI / 2; strap.rotation.x = -Math.PI * 0.08; strap.position.set(xx, AY, AZ); strap.userData.noPick = true; root.add(strap);
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, Math.abs(AZ - -0.47) - RC), MAT.dark);
      br.position.set(xx, AY + RC * 0.6, (AZ + RC * 0.5 + -0.47) / 2); br.userData.noPick = true; root.add(br);
    }
  };
  can('doc', X.canIn, X.docA - 0.02, X.dpfB + 0.02, X.can1Out);
  // both bricks share can 1: the shell belongs to the DOC, the DPF gets its own labelled anchor
  can('scr', X.can2In, X.scr1A - 0.02, X.ascB + 0.02, X.can2Out);

  // ---------------- bricks ----------------
  const sideMap = sideTex();
  const brick = (id: string, xa: number, xb: number, tint: number, face: 'open' | 'wall') => {
    const len2 = xa - xb;
    const sm = new THREE.MeshStandardMaterial({ color: tint, map: sideMap, roughness: 0.85, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false });
    const fm = new THREE.MeshStandardMaterial({ color: tint, map: faceTex(face), roughness: 0.9, metalness: 0, transparent: true, opacity: 0.8, depthWrite: false });
    bricks.push(sm, fm);
    const g = alongX(new THREE.CylinderGeometry(RC - 0.012, RC - 0.012, len2, 48, 1, false));
    const m = new THREE.Mesh(g, [sm, fm, fm]);
    m.position.set((xa + xb) / 2, AY, AZ);
    m.renderOrder = 3;
    part(id, v3((xa + xb) / 2, AY + RC + 0.04, AZ));
    place(id, m);
    // the mat (intumescent mounting mat) round the brick
    const mat = new THREE.Mesh(alongX(new THREE.CylinderGeometry(RC - 0.004, RC - 0.004, len2, 48, 1, true)), new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 1, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
    mat.position.copy(m.position); mat.userData.noPick = true; root.add(mat);
    return { m, sm, fm };
  };
  const docB = brick('doc', X.docA, X.docB, 0xb9b1a2, 'open');
  const dpfB = brick('dpf', X.dpfA, X.dpfB, 0xe6e1d6, 'wall');
  const scr1 = brick('scr', X.scr1A, X.scr1B, 0xcad3c4, 'open');
  const scr2 = brick('scr', X.scr2A, X.scr2B, 0xcad3c4, 'open');
  const ascB = brick('asc', X.ascA, X.ascB, 0xb8b8c2, 'open');

  // ---------------- decomposition pipe + mixer ----------------
  part('mixer', v3(X.mixer, AY + RP + 0.1, AZ));
  const dec = shell(alongX(new THREE.CylinderGeometry(RP, RP, X.can1Out - X.can2In, 28, 1, true)), part('mixer', v3(0, 0, 0)).pm, 40);
  dec.position.set((X.can1Out + X.can2In) / 2, AY, AZ);
  place('mixer', dec);
  const mixer = new THREE.Group();
  const hub = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 12)), MAT.metal);
  mixer.add(hub);
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.005, RP * 0.92, 0.04), MAT.metal);
    blade.position.y = RP * 0.48;
    const holder = new THREE.Group();
    holder.rotation.x = (i / 6) * Math.PI * 2;
    blade.rotation.y = 0.6;
    holder.add(blade);
    mixer.add(holder);
  }
  mixer.position.set(X.mixer, AY, AZ);
  place('mixer', mixer);
  // urea deposits: white crust on the blades and pipe floor, grows with model.deposit
  const depMat = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 1, transparent: true, opacity: 0 });
  const dep = new THREE.Mesh(alongX(new THREE.CylinderGeometry(RP * 0.97, RP * 0.97, 0.2, 20, 1, true, Math.PI * 0.75, Math.PI * 0.5)), depMat);
  dep.position.set(X.mixer + 0.05, AY, AZ); dep.userData.noPick = true; root.add(dep);

  // ---------------- DEF doser ----------------
  const dAng = Math.PI / 4;
  const doserDir = v3(-Math.sin(dAng), -Math.cos(dAng), 0).normalize();
  const doserTip = v3(X.doser, AY + RP * 0.95, AZ);
  {
    part('doser', v3(X.doser + 0.06, AY + RP + 0.2, AZ));
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.11, 18), MAT.metal);
    body.position.y = 0.075; g.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 18), MAT.dark); cap.position.y = 0.14; g.add(cap);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.025, 6), MAT.steel); boss.position.y = 0.012; g.add(boss);
    const plug = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.022), MAT.dark); plug.position.set(0.0, 0.17, 0); g.add(plug);
    g.position.copy(doserTip);
    g.quaternion.setFromUnitVectors(up, doserDir.clone().negate());
    place('doser', g);
  }

  // ---------------- 7th injector on the downpipe ----------------
  const hcTip = v3(-0.32, 0.42, -0.37 - RP * 0.95);
  const hcDir = v3(0, -0.5, 1).normalize();
  {
    part('hcDoser', v3(-0.32, 0.5, -0.55));
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.08, 14), MAT.brass); body.position.y = 0.05; g.add(body);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 6), MAT.steel); c.position.y = 0.01; g.add(c);
    g.position.copy(hcTip);
    g.quaternion.setFromUnitVectors(up, hcDir.clone().negate());
    place('hcDoser', g);
    const fuel = new THREE.Mesh(new THREE.TubeGeometry(pipePath([hcTip.clone().addScaledVector(hcDir, -0.09), v3(-0.32, 0.5, -0.56), v3(-0.1, 0.5, -0.56), v3(-0.1, 0.3, -0.45)], 0.04), 40, 0.004, 6), MAT.brass);
    fuel.userData.noPick = true; root.add(fuel);
  }

  // ---------------- sensors ----------------
  const sensorAt = new Map<string, THREE.Vector3>();
  const probe = (id: string, x: number, ang: number, big = false, onPipe: { p: THREE.Vector3; n: THREE.Vector3 } | null = null) => {
    const r = radAtX(x);
    const n = onPipe ? onPipe.n : v3(0, Math.cos(ang), -Math.sin(ang));
    const base = onPipe ? onPipe.p : v3(x, AY, AZ).addScaledVector(n, r);
    const g = new THREE.Group();
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(big ? 0.02 : 0.013, big ? 0.02 : 0.013, 0.02, 6), MAT.steel); boss.position.y = 0.01; g.add(boss);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(big ? 0.012 : 0.006, big ? 0.012 : 0.006, big ? 0.07 : 0.05, 10), big ? MAT.steel : MAT.metal);
    body.position.y = big ? 0.055 : 0.045; g.add(body);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, r * 0.6, 6), MAT.spring);
    rod.position.y = -r * 0.3; g.add(rod);
    g.position.copy(base);
    g.quaternion.setFromUnitVectors(up, n);
    part(id, base.clone().addScaledVector(n, 0.12));
    place(id, g);
    // pigtail lead
    const lead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      base.clone().addScaledVector(n, big ? 0.09 : 0.07), base.clone().addScaledVector(n, 0.16).add(v3(0.04, 0.05, 0)), base.clone().addScaledVector(n, 0.2).add(v3(0.1, 0.12, 0)),
    ]), 16, 0.004, 5), MAT.rubber);
    lead.userData.noPick = true; root.add(lead);
    sensorAt.set(id, base.clone().addScaledVector(n, 0.2).add(v3(0.1, 0.12, 0)));
    if (big) {
      // NOx sensor control box on the lead
      const box = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.03, 0.06, 2, 0.006), MAT.dark);
      box.position.copy(sensorAt.get(id)!).add(v3(0.05, 0.02, 0));
      place(id, box);
    }
    return base;
  };
  probe('noxIn', 0, 0, true, { p: v3(-0.42, AY + RP, -0.37), n: v3(0, 1, 0) });
  probe('tDocIn', X.docA + 0.05, 0.5);
  probe('tDocOut', (X.docB + X.dpfA) / 2, 0.5);
  probe('tDpfOut', X.dpfB - 0.06, 0.6);
  probe('tScrIn', X.scr1A + 0.07, 0.5);
  probe('tScrOut', X.ascB - 0.06, 0.6);
  probe('noxOut', 0, 0, true, { p: v3(-4.12 + RP, 0.55, AZ), n: v3(1, 0, 0) });

  // delta-P sensor: two taps on can 1, lines to the sensor on a bracket above
  {
    const at = v3((X.docB + X.dpfB) / 2, AY + RC + 0.13, AZ + 0.06);
    part('dpSensor', at.clone().add(v3(0, 0.07, 0)));
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.05, 0.05, 2, 0.008), MAT.dark);
    body.position.copy(at);
    place('dpSensor', body);
    const plug = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), MAT.rubber); plug.position.copy(at).add(v3(0, 0.035, 0)); place('dpSensor', plug);
    for (const [x, dx] of [[(X.docB + X.dpfA) / 2, 0.02], [X.dpfB - 0.03, -0.02]] as const) {
      const tap = v3(x, AY + RC * Math.cos(0.35), AZ + RC * Math.sin(0.35));
      const c = new THREE.CatmullRomCurve3([tap, tap.clone().add(v3(0, 0.05, 0.01)), v3(at.x + dx, at.y - 0.06, at.z), v3(at.x + dx, at.y - 0.025, at.z)]);
      const line = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.004, 6), MAT.steel);
      place('dpSensor', line);
    }
  }

  // ---------------- DEF tank, pump, line ----------------
  {
    const c = v3(-2.45, -0.12, -1.32);
    part('defTank', c.clone().add(v3(0, 0.32, 0)));
    const pm = part('defTank', v3(0, 0, 0)).pm;
    const g = new RoundedBoxGeometry(0.62, 0.42, 0.4, 3, 0.06);
    const tank = shell(g, pm, 30);
    tank.position.copy(c);
    place('defTank', tank);
    const capM = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), MAT.blue);
    capM.position.copy(c).add(v3(0.18, 0.225, 0)); place('defTank', capM);
    const header = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), MAT.dark);
    header.position.copy(c).add(v3(-0.1, 0.225, 0)); place('defTank', header);
    const pump = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.14, 0.1, 2, 0.015), MAT.dark);
    pump.position.copy(c).add(v3(0.0, 0.0, 0.26)); place('defTank', pump);
    // DEF supply line from the pump to the doser
    const line = new THREE.Mesh(new THREE.TubeGeometry(pipePath([c.clone().add(v3(0.0, 0.08, 0.31)), v3(c.x, 0.27, -1.0), v3(X.doser + 0.13, 0.27, -1.0), v3(X.doser + 0.13, 0.27, AZ), v3(X.doser + 0.09, AY + RP + 0.13, AZ)], 0.05), 60, 0.006, 6), new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.7 }));
    line.userData.noPick = true; root.add(line);
    // fluid in the tank
    const fluidMat = new THREE.MeshStandardMaterial({ color: 0xbfd4e6, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false });
    const fluid = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1, 0.34), fluidMat);
    fluid.userData.noPick = true; fluid.renderOrder = 1;
    root.add(fluid);
    (root.userData as { defFluid?: THREE.Mesh }).defFluid = fluid;
    fluid.userData.c = c;
  }
  // ACM on the tank bracket, with a lead to each sensor
  {
    const at = v3(-3.25, -0.2, -1.32);
    part('acm', at.clone().add(v3(0, 0.08, 0)));
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.06, 0.18, 2, 0.01), MAT.cast);
    box.position.copy(at); place('acm', box);
    for (let i = 0; i < 2; i++) {
      const cn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.05), MAT.rubber); cn.position.copy(at).add(v3(-0.06 + i * 0.12, 0.03, 0.08)); place('acm', cn);
    }
    const wireMat = new THREE.LineBasicMaterial({ color: K[7], transparent: true, opacity: 0.35 });
    for (const [, p] of sensorAt) {
      const mid = v3((p.x + at.x) / 2, Math.max(p.y, at.y) + 0.15, (p.z + at.z) / 2);
      const pts2 = new THREE.QuadraticBezierCurve3(p, mid, at.clone().add(v3(0, 0.03, 0.08))).getPoints(24);
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), wireMat);
      l.userData.noPick = true; root.add(l);
    }
  }

  // ---------------- engine (loaded later) ----------------
  const engine = new THREE.Group();
  root.add(engine);

  // ---------------- stations ----------------
  const tagY = AY + RC + 0.32;
  const stationX = [X.docA - 0.01, X.docB - 0.02, X.dpfB - 0.02, X.scr1A - 0.01, X.scr2B - 0.01, X.ascB - 0.01];
  const stationS = stationX.map(sAtX);
  const stationAt = [v3(X.docA + 0.05, tagY, AZ), v3((X.docB + X.dpfA) / 2, tagY, AZ), v3(X.dpfB - 0.06, tagY, AZ), v3(X.scr1A + 0.07, tagY, AZ), v3((X.scr2B + X.ascA) / 2, tagY, AZ), v3(-4.12, 1.12, AZ)];

  // ---------------- soot on the DPF walls, embers during a burn ----------------
  const NS = 700;
  const sootGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(NS * 3), sCol = new Float32Array(NS * 3);
  for (let i = 0; i < NS; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (RC - 0.02);
    // soot builds from the back of the inlet channels forward, so seed more near the outlet end
    const x = X.dpfA - (1 - Math.pow(Math.random(), 1.6)) * (X.dpfA - X.dpfB);
    sPos.set([x, AY + Math.cos(a) * r, AZ + Math.sin(a) * r], i * 3);
  }
  sootGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sootGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const sootPts = new THREE.Points(sootGeo, new THREE.PointsMaterial({ size: 0.018, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false }));
  sootPts.renderOrder = 4; sootPts.userData.noPick = true; root.add(sootPts);
  const DARK = new THREE.Color('#141414'), EMBER = new THREE.Color('#ff7a1a');

  const heat = new THREE.Color();
  function heatColor(T: number, out: THREE.Color) {
    // nothing visible below 350 °C, then a dull red to orange glow as metal and ceramic really do at 500-650
    const k = THREE.MathUtils.clamp((T - 350) / 300, 0, 1);
    out.setRGB(0.55 * k + 0.45 * k * k, 0.12 * k * k + 0.05 * k, 0.0);
    return out;
  }
  const NH3C = new THREE.Color('#5b3fa0');
  const fluid = (root.userData as { defFluid: THREE.Mesh }).defFluid;

  function update(m: AftertreatmentModel, _dt: number, now: number) {
    heatColor(m.Tdoc, heat); docB.sm.emissive.copy(heat); docB.fm.emissive.copy(heat);
    heatColor(m.Tdpf, heat); dpfB.sm.emissive.copy(heat); dpfB.fm.emissive.copy(heat);
    // soot darkens the filter; it greys out again as it burns
    const s = THREE.MathUtils.clamp(m.soot / 10, 0, 1);
    dpfB.sm.color.setRGB(0.9 - 0.75 * s, 0.88 - 0.74 * s, 0.84 - 0.71 * s);
    dpfB.fm.color.copy(dpfB.sm.color);
    // NH3 stored on the SCR glows violet
    const cov = THREE.MathUtils.clamp(m.nh3Store / m.capacity(m.Tscr), 0, 1);
    for (const b of [scr1, scr2]) {
      heatColor(m.Tscr, heat);
      b.sm.emissive.copy(heat).lerp(NH3C, cov * 0.6);
      b.fm.emissive.copy(b.sm.emissive);
    }
    heatColor(m.Tasc, heat); ascB.sm.emissive.copy(heat); ascB.fm.emissive.copy(heat);
    // soot points: as many showing as the load says; burning ones glow
    const showN = Math.round(NS * THREE.MathUtils.clamp(m.soot / 10, 0, 1));
    const burning = m.burnO2 > 0.01 || m.burnNO2 > 0.0015;
    for (let i = 0; i < NS; i++) {
      const o = i * 3;
      if (i >= showN) { sCol[o] = sCol[o + 1] = sCol[o + 2] = 0; continue; }
      const ember = burning && i > showN * 0.6 && Math.sin(now / 90 + i * 7.3) > (m.burnO2 > 0.01 ? 0.2 : 0.85);
      const c = ember ? EMBER : DARK;
      sCol[o] = c.r; sCol[o + 1] = c.g; sCol[o + 2] = c.b;
    }
    (sootPts.material as THREE.PointsMaterial).blending = THREE.NormalBlending;
    sootGeo.attributes.color.needsUpdate = true;
    // urea deposits
    depMat.opacity = THREE.MathUtils.clamp(m.deposit / 40, 0, 0.9);
    // DEF level
    const c = fluid.userData.c as THREE.Vector3;
    const h = Math.max(0.005, 0.36 * m.defLevel / 100);
    fluid.scale.y = h;
    fluid.position.set(c.x, c.y - 0.18 + h / 2, c.z);
  }

  return { root, parts, path, stationAt, stationS, doserTip, doserDir, hcTip, hcDir, update, engine, bricks };
}
