// The 3D chassis: frame, steer axle and steering linkage, front leaf springs, the tandem air ride (trailing arms,
// U-bolts, air springs, shocks, torque rods, leveling valve and its air), and the fifth wheel. Built in the shared
// truck's coordinates (metres; x forward, y up, z to the LEFT; steer axle at x 2.2, drive axles at -4.0 and -5.3,
// rails at z ±0.445), so the same parts sit on the Whole truck model (src/ui/truck-chassis3d.ts) and in the lab.
//
// Everything above the springs is in `sprung` (it rises, sinks, pitches and leans with the ride heights);
// axles, knuckles and wheels are in `unsprung`. Links between the two (shocks, air springs, trailing arms, the
// leveling valve link, torque rods, drag link, tie rod) are re-aimed every frame in update().
import * as THREE from 'three';
import { MAT, partMats, shell, lathe, pipePath, gas, v3, type PartMats } from '../anatomy/kit';
import { SIGNAL } from '../design/palette';

export const XF = 2.2;
export const XR = [-4.0, -5.3] as const;
const RZ = 0.445;      // rail web, each side
const RBOT = 0.816;    // rail bottom flange
const RTOP = 1.084;
const WY = 0.52;       // wheel centre height
const TR = 0.52;       // tire radius
const KZ = 0.86;       // kingpin, each side
const IN = 0.0254;

export interface PartRec { objs: THREE.Object3D[]; pm: PartMats; mats: THREE.MeshStandardMaterial[]; anchor: THREE.Vector3; group: THREE.Group }

/** What the model shows: read off the truck state (or a healthy rest pose). */
export interface ChassisView {
  /** road wheel angles, degrees, + = left */
  wheelL: number; wheelR: number;
  steerWheelDeg: number;
  camberL: number; camberR: number; casterL: number; casterR: number;
  /** front frame-height change each side and rear ride-height change each side, inches (+ = higher) */
  frontL: number; frontR: number; rearL: number; rearR: number;
  hcv: 'fill' | 'hold' | 'exhaust';
  hcvArmDeg: number;
  springPsi: number;
  supplyPsi: number;
  suspFed: boolean;
  /** forward-rear axle walked back on the left, in */
  axleSquareIn: number;
  fifthSlackIn: number;
  trailer: boolean;
  mph: number;
  /** extra vertical motion from a bump, m (front, rear) */
  bumpF: number; bumpR: number;
  /** faults on the truck, by part address */
  faults: Set<string>;
}

export const REST: ChassisView = {
  wheelL: 0, wheelR: 0, steerWheelDeg: 0, camberL: 0.25, camberR: 0.25, casterL: 4, casterR: 4.25, frontL: 0, frontR: 0, rearL: 0, rearR: 0,
  hcv: 'hold', hcvArmDeg: 0, springPsi: 78, supplyPsi: 120, suspFed: true, axleSquareIn: 0, fifthSlackIn: 0, trailer: true, mph: 0, bumpF: 0, bumpR: 0, faults: new Set(),
};

export interface BuildOpts {
  /** On the Whole truck: the truck already has rails, wheels, axles, engine and tanks. */
  truck?: boolean;
}

export interface Built {
  root: THREE.Group;
  sprung: THREE.Group;
  unsprung: THREE.Group;
  parts: Map<string, PartRec>;
  /** heading guides for the alignment view */
  guides: THREE.Group;
  /** exaggeration for camber/caster in the alignment view (1 = true) */
  exaggerate: number;
  update(v: ChassisView, dt: number): void;
  /** meshes to tint for each fault part address */
  faultMeshes: Map<string, THREE.Mesh[]>;
}

// ---------------- small geometry helpers ----------------
const UP = new THREE.Vector3(0, 1, 0);
function rodGeo(r: number, seg = 14) { return new THREE.CylinderGeometry(r, r, 1, seg); }
/** aim a unit-length (y) cylinder between two points */
export function aim(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  const len = Math.max(1e-4, d.length());
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
  m.scale.set(1, len, 1);
}
function boxAt(sz: [number, number, number], p: [number, number, number], mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...sz), mat);
  m.position.set(...p);
  return m;
}
function cylAt(r: number, len: number, p: [number, number, number], axis: 'x' | 'y' | 'z', mat: THREE.Material, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.set(...p);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  return m;
}
/** a leaf spring leaf: a thin flat strip following an arc in the x-y plane at side z */
function leafGeo(x0: number, x1: number, yEnds: number, ySag: number, xc: number, thick: number, width: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const u = (x - xc) / Math.max(Math.abs(x0 - xc), Math.abs(x1 - xc));
    pts.push(new THREE.Vector3(x, ySag + (yEnds - ySag) * u * u, 0));
  }
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -thick / 2); shape.lineTo(width / 2, -thick / 2); shape.lineTo(width / 2, thick / 2); shape.lineTo(-width / 2, thick / 2);
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.ExtrudeGeometry(shape, { steps: 36, bevelEnabled: false, extrudePath: curve });
}

export function buildChassis(opts: BuildOpts = {}): Built {
  const truck = !!opts.truck;
  const root = new THREE.Group();
  const sprung = new THREE.Group();
  const unsprung = new THREE.Group();
  root.add(sprung, unsprung);
  const parts = new Map<string, PartRec>();
  const faultMeshes = new Map<string, THREE.Mesh[]>();
  const matCache = new Map<string, THREE.MeshStandardMaterial>();

  function part(id: string, parent: THREE.Group, anchor: THREE.Vector3): PartRec {
    let rec = parts.get(id);
    if (!rec) {
      const group = new THREE.Group();
      group.userData.spot = 'ch:' + id;
      parent.add(group);
      rec = { objs: [group], pm: partMats(), mats: [], anchor, group };
      parts.set(id, rec);
    }
    return rec;
  }
  /** a per-part copy of a kit material, so one part can glow on its own */
  function pmat(id: string, base: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
    const k = id + ':' + base.uuid;
    let m = matCache.get(k);
    if (!m) { m = base.clone(); matCache.set(k, m); parts.get(id)?.mats.push(m); }
    return m;
  }
  function add(id: string, parent: THREE.Group, anchor: THREE.Vector3, ...objs: THREE.Object3D[]) {
    const rec = part(id, parent, anchor);
    for (const o of objs) {
      o.traverse((x) => { if ((x as THREE.Mesh).isMesh && !x.userData.noPick) x.userData.part = id; });
      rec.group.add(o);
    }
    return rec;
  }
  const solidP = (id: string, geo: THREE.BufferGeometry, base: THREE.MeshStandardMaterial) => {
    part(id, sprung, v3(0, 0, 0));
    return new THREE.Mesh(geo, pmat(id, base));
  };
  function tagFault(fault: string, ...ms: THREE.Mesh[]) {
    const l = faultMeshes.get(fault) ?? [];
    l.push(...ms);
    faultMeshes.set(fault, l);
  }
  const dyn: { m: THREE.Object3D; a: () => THREE.Vector3; b: () => THREE.Vector3 }[] = [];
  const W = new THREE.Vector3();
  /** a point fixed to an object, in root coordinates */
  const on = (o: THREE.Object3D, p: THREE.Vector3) => () => root.worldToLocal(o.localToWorld(W.copy(p)).clone());

  // ================= frame =================
  const frameRec = part('frame', sprung, v3(-1.2, RTOP + 0.02, RZ));
  const X0 = 3.05, X1 = -6.0, L = X0 - X1, XC = (X0 + X1) / 2;
  if (!truck) {
    for (const s of [1, -1]) {
      const g = new THREE.Group();
      g.add(shell(new THREE.BoxGeometry(L, 0.28, 0.012), frameRec.pm).translateX(XC).translateY(0.95).translateZ(s * RZ));
      g.add(shell(new THREE.BoxGeometry(L, 0.012, 0.08), frameRec.pm).translateX(XC).translateY(RTOP).translateZ(s * 0.405));
      g.add(shell(new THREE.BoxGeometry(L, 0.012, 0.08), frameRec.pm).translateX(XC).translateY(RBOT).translateZ(s * 0.405));
      add('frame', sprung, frameRec.anchor, g);
    }
    for (const x of [2.95, 2.0, 0.95, -0.6, -1.6, -2.7, -3.35, -5.95]) add('frame', sprung, frameRec.anchor, new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.8), pmat('frame', MAT.dark)).translateX(x).translateY(0.95));
  }
  // the crossmember between the drive axles (its own part: it can come loose)
  {
    const id = 'crossmember';
    part(id, sprung, v3(-4.65, 0.82, 0));
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.8), pmat(id, MAT.dark));
    m.position.set(-4.65, 0.95, 0);
    add(id, sprung, v3(-4.65, 0.82, 0), m);
    tagFault('mech.crossmember', m);
  }
  // crack (only drawn when the rail is cracked)
  {
    const id = 'frameCrack';
    part(id, sprung, v3(2.55, 0.95, 0.46));
    const pts = [v3(2.56, 0.84, 0.452), v3(2.58, 0.9, 0.452), v3(2.55, 0.95, 0.452), v3(2.59, 1.0, 0.452), v3(2.57, 1.06, 0.452)];
    const crack = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.006, 5, false), new THREE.MeshBasicMaterial({ color: SIGNAL.red.base, toneMapped: false }));
    crack.visible = false;
    add(id, sprung, v3(2.57, 0.95, 0.46), crack);
    crack.userData.crack = true;
    tagFault('mech.frameRail', crack);
  }

  // ================= steer axle, knuckles, wheels =================
  const axleRec = part('axleF', unsprung, v3(XF, 0.42, 0));
  if (!truck) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 1.5), pmat('axleF', MAT.cast));
    beam.position.set(XF, 0.46, 0);
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 1.5), pmat('axleF', MAT.cast));
    web.position.set(XF, 0.46, 0);
    add('axleF', unsprung, axleRec.anchor, beam, web);
    for (const s of [1, -1]) add('axleF', unsprung, axleRec.anchor, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.16), pmat('axleF', MAT.cast)).translateX(XF).translateY(0.5).translateZ(s * (KZ - 0.1)));
  }
  // knuckles turn about the kingpins; each has its spindle and (in the lab) its wheel
  const knuckle: Record<'l' | 'r', THREE.Group> = { l: new THREE.Group(), r: new THREE.Group() };
  const kpTilt: Record<'l' | 'r', THREE.Group> = { l: new THREE.Group(), r: new THREE.Group() };
  const wheelG: Record<'l' | 'r', THREE.Group> = { l: new THREE.Group(), r: new THREE.Group() };
  const tires: THREE.Mesh[] = [];
  const steerBall = v3(0.05, 0.16, -0.2);
  const tieBall = { l: v3(-0.21, -0.07, -0.12), r: v3(-0.21, -0.07, 0.12) };
  for (const side of ['l', 'r'] as const) {
    const s = side === 'l' ? 1 : -1;
    const kp = kpTilt[side];
    kp.position.set(XF, 0.52, s * KZ);
    unsprung.add(kp);
    kp.add(knuckle[side]);
    const id = 'knuckle';
    const pinM = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 16), pmat(id, MAT.spring));
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.24, 20), pmat(id, MAT.cast));
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 16), pmat(id, MAT.steel));
    spindle.rotation.x = Math.PI / 2; spindle.position.z = s * 0.08;
    const tieArm = new THREE.Mesh(rodGeo(0.018), pmat('tieRod', MAT.steel));
    aim(tieArm, v3(0, -0.06, 0), tieBall[side]);
    knuckle[side].add(body, spindle);
    kp.add(pinM);
    add(id, unsprung, v3(XF, 0.7, s * KZ), knuckle[side]);
    // the knuckle group itself stays under kp (add() moved it): put it back with the part group following it
    kp.add(knuckle[side]);
    part(id, unsprung, v3(XF, 0.7, KZ)).objs.push(knuckle[side], pinM);
    pinM.userData.part = id; body.userData.part = id; spindle.userData.part = id;
    knuckle[side].add(tieArm); tieArm.userData.part = 'tieRod';
    part('tieRod', unsprung, v3(XF - 0.2, 0.43, 0)).objs.push(tieArm);
    tagFault(`mech.kingpin.${side}f`, body, pinM);
    tagFault(`mech.camber.${side}f`, spindle);
    if (side === 'l') {
      const arm = new THREE.Mesh(rodGeo(0.022), pmat('steerArm', MAT.steel));
      aim(arm, v3(0, 0.1, 0), steerBall);
      const up = new THREE.Mesh(rodGeo(0.024), pmat('steerArm', MAT.steel));
      aim(up, v3(0, 0.0, 0), v3(0, 0.12, 0));
      knuckle.l.add(arm, up);
      arm.userData.part = up.userData.part = 'steerArm';
      part('steerArm', unsprung, v3(XF + 0.05, 0.7, 0.66)).objs.push(arm, up);
    }
    // wheel and tire (lab only: the truck has its own)
    if (!truck) {
      const wg = wheelG[side];
      wg.position.z = s * 0.16;
      knuckle[side].add(wg);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(TR - 0.11, 0.115, 14, 40), MAT.rubber);
      const tread = new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.01, TR - 0.01, 0.2, 40, 1, true), MAT.rubber);
      tread.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 32), MAT.metal);
      rim.rotation.x = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 20), MAT.steel);
      hub.rotation.x = Math.PI / 2;
      const spin = new THREE.Group();
      spin.add(tire, tread, rim, hub);
      // marks so the turning shows
      for (let k = 0; k < 6; k++) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.21), MAT.dark); const a = (k / 6) * Math.PI * 2; n.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); spin.add(n); }
      wg.add(spin);
      tires.push(spin as unknown as THREE.Mesh);
      spin.userData.spin = true;
      add('wheelF', unsprung, v3(XF, WY + TR + 0.05, s * 1.02));
      part('wheelF', unsprung, v3(XF, WY + TR, 1.02)).objs.push(wg);
      wg.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.userData.part = 'wheelF'; });
    }
  }
  // tie rod cross tube and drag link (re-aimed each frame)
  const crossTube = new THREE.Mesh(rodGeo(0.024), pmat('tieRod', MAT.steel));
  const tieEnds = [new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), pmat('tieRod', MAT.dark)), new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), pmat('tieRod', MAT.dark))];
  add('tieRod', unsprung, v3(XF - 0.21, 0.45, 0), crossTube, ...tieEnds);
  tagFault('mech.tieRodEnd.lf', tieEnds[0]); tagFault('mech.tieRodEnd.rf', tieEnds[1]); tagFault('mech.toe', crossTube);
  dyn.push({ m: crossTube, a: on(knuckle.l, tieBall.l), b: on(knuckle.r, tieBall.r) });

  // ================= steering gear, pitman arm, column, wheel, pump =================
  const GX = 2.8, GY = 0.95, GZ = 0.54;
  const gearRec = part('steeringGear', sprung, v3(GX, GY + 0.14, GZ + 0.05));
  {
    const id = 'steeringGear';
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.15), pmat(id, MAT.cast));
    body.position.set(GX, GY, GZ);
    const bore = cylAt(0.075, 0.3, [GX, GY + 0.02, GZ], 'x', pmat(id, MAT.cast));
    const input = cylAt(0.02, 0.12, [GX + 0.17, GY + 0.06, GZ], 'x', pmat(id, MAT.steel));
    const sector = cylAt(0.05, 0.1, [GX - 0.02, GY - 0.08, GZ + 0.07], 'z', pmat(id, MAT.cast));
    const bolts: THREE.Mesh[] = [];
    for (const [dx, dy] of [[-0.08, 0.06], [0.08, 0.06], [-0.08, -0.06], [0.08, -0.06]]) { const b = cylAt(0.014, 0.04, [GX + dx, GY + dy, RZ + 0.012], 'z', pmat(id, MAT.spring), 10); bolts.push(b); }
    add(id, sprung, gearRec.anchor, body, bore, input, sector, ...bolts);
    tagFault('mech.steeringGear', body, bore); tagFault('mech.gearMount', ...bolts);
  }
  const pitmanPivot = new THREE.Group();
  pitmanPivot.position.set(GX - 0.02, GY - 0.08, GZ + 0.12);
  sprung.add(pitmanPivot);
  const pitman = new THREE.Mesh(rodGeo(0.024), pmat('pitman', MAT.steel));
  aim(pitman, v3(0, 0, 0), v3(0, -0.26, 0));
  const pitBall = v3(0, -0.26, 0);
  pitmanPivot.add(pitman);
  pitman.userData.part = 'pitman';
  part('pitman', sprung, v3(GX, GY - 0.3, GZ + 0.14)).objs.push(pitman);
  const dragLink = new THREE.Mesh(rodGeo(0.024), pmat('dragLink', MAT.steel));
  const dragEnds = [new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), pmat('dragLink', MAT.dark)), new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), pmat('dragLink', MAT.dark))];
  add('dragLink', root as THREE.Group, v3((GX + XF) / 2 + 0.05, 0.62, 0.66), dragLink, ...dragEnds);
  tagFault('mech.dragLink', dragLink, ...dragEnds);
  dyn.push({ m: dragLink, a: on(pitmanPivot, pitBall), b: on(knuckle.l, steerBall) });
  // column and steering wheel up into the cab
  const colTop = v3(0.72, 2.02, 0.48), colBot = v3(GX + 0.23, GY + 0.06, GZ);
  const colMid = v3(1.45, 1.6, 0.5);
  {
    const id = 'column';
    const a = new THREE.Mesh(rodGeo(0.02), pmat(id, MAT.steel)); aim(a, colBot, colMid);
    const b = new THREE.Mesh(rodGeo(0.025), pmat(id, MAT.dark)); aim(b, colMid, colTop);
    const uj = [new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), pmat(id, MAT.spring)), new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), pmat(id, MAT.spring))];
    uj[0].position.copy(colBot); uj[1].position.copy(colMid);
    add(id, sprung, colMid.clone().add(v3(0, 0.08, 0)), a, b, ...uj);
  }
  const wheelPivot = new THREE.Group();
  wheelPivot.position.copy(colTop);
  const wheelQ = new THREE.Quaternion().setFromUnitVectors(UP, colTop.clone().sub(colMid).normalize());
  wheelPivot.quaternion.copy(wheelQ);
  sprung.add(wheelPivot);
  {
    const id = 'steerWheel';
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.254, 0.016, 10, 48), pmat(id, MAT.rubber));
    rim.rotation.x = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), pmat(id, MAT.dark));
    const spokes = [0, 2.2, 4.1].map((a) => { const s = new THREE.Mesh(rodGeo(0.012), pmat(id, MAT.dark)); aim(s, v3(0, 0, 0), v3(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25)); return s; });
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.03), new THREE.MeshBasicMaterial({ color: SIGNAL.amber.base, toneMapped: false }));
    mark.position.set(0.254, 0, 0);
    wheelPivot.add(rim, hub, ...spokes, mark);
    for (const o of [rim, hub, ...spokes, mark]) o.userData.part = id;
    part(id, sprung, colTop.clone().add(v3(0, 0.12, 0))).objs.push(wheelPivot);
  }
  {
    const id = 'psPump';
    const pump = cylAt(0.06, 0.12, [2.3, 1.18, 0.36], 'x', pmat(id, MAT.cast));
    const res = cylAt(0.05, 0.12, [2.3, 1.3, 0.36], 'y', pmat(id, MAT.metal));
    const hoseMat = pmat(id, MAT.rubber);
    const p1 = new THREE.Mesh(new THREE.TubeGeometry(pipePath([v3(2.36, 1.16, 0.42), v3(2.55, 1.1, 0.5), v3(2.7, 1.02, 0.56)], 0.05), 24, 0.012, 6), hoseMat);
    const p2 = new THREE.Mesh(new THREE.TubeGeometry(pipePath([v3(2.3, 1.28, 0.42), v3(2.5, 1.2, 0.52), v3(2.88, 1.04, 0.58)], 0.05), 24, 0.012, 6), hoseMat);
    add(id, sprung, v3(2.3, 1.38, 0.36), pump, res, p1, p2);
    tagFault('mech.psPump', pump); tagFault('mech.psFluid', res, p1);
  }

  // ================= front leaf springs and shocks =================
  const leafRec = part('leafSpring', unsprung, v3(XF + 0.4, 0.66, RZ));
  const leafMeshes: Record<'l' | 'r', THREE.Mesh[]> = { l: [], r: [] };
  for (const side of ['l', 'r'] as const) {
    const s = side === 'l' ? 1 : -1;
    const z = s * RZ;
    const leaves: [number, number, number][] = [[1.55, 2.85, 0], [1.68, 2.72, 1], [1.85, 2.55, 2], [2.0, 2.4, 3]];
    for (const [a, b, k] of leaves) {
      const g = leafGeo(a, b, 0.75 - k * 0.012, 0.6 - k * 0.024, XF, 0.022, 0.08);
      const m = new THREE.Mesh(g, pmat('leafSpring', MAT.spring));
      m.position.z = z;
      add('leafSpring', unsprung, leafRec.anchor, m);
      leafMeshes[side].push(m);
    }
    // spring eye at the front hanger, shackle at the rear, U-bolts and seat at the axle
    const hanger = boxAt([0.1, 0.1, 0.09], [2.85, RBOT - 0.04, z], pmat('leafSpring', MAT.cast));
    const shackle = boxAt([0.04, 0.12, 0.09], [1.55, RBOT - 0.06, z], pmat('leafSpring', MAT.cast));
    const seat = boxAt([0.16, 0.05, 0.11], [XF, 0.53, z], pmat('leafSpring', MAT.cast));
    add('leafSpring', sprung, leafRec.anchor, hanger, shackle);
    add('leafSpring', unsprung, leafRec.anchor, seat);
    for (const dx of [-0.065, 0.065]) for (const dz of [-0.055, 0.055]) add('leafSpring', unsprung, leafRec.anchor, cylAt(0.011, 0.2, [XF + dx, 0.6, z + dz], 'y', pmat('leafSpring', MAT.steel), 8));
    tagFault(`mech.leafSpring.${side}f`, ...leafMeshes[side]);
    tagFault(`mech.caster.${side}f`, seat);
  }
  // shocks: body (on the axle) and rod (to the frame bracket)
  const shocks: { body: THREE.Mesh; rod: THREE.Mesh; top: () => THREE.Vector3; bot: () => THREE.Vector3 }[] = [];
  const shockRec = part('shock', unsprung, v3(XF - 0.15, 0.75, 0.55));
  function shock(corner: string, top: THREE.Vector3, bot: THREE.Vector3, topOn: THREE.Object3D, botOn: THREE.Object3D) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 16), pmat('shock', MAT.dark));
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), pmat('shock', MAT.spring));
    add('shock', root as THREE.Group, shockRec.anchor, body, rod);
    const t = on(topOn, top), b = on(botOn, bot);
    shocks.push({ body, rod, top: t, bot: b });
    tagFault(`mech.shock.${corner}`, body);
  }
  shock('lf', v3(XF - 0.2, 0.92, 0.53), v3(XF - 0.1, 0.5, 0.58), sprung, unsprung);
  shock('rf', v3(XF - 0.2, 0.92, -0.53), v3(XF - 0.1, 0.5, -0.58), sprung, unsprung);
  for (const side of ['l', 'r'] as const) { const s = side === 'l' ? 1 : -1; add('shock', sprung, shockRec.anchor, boxAt([0.06, 0.1, 0.08], [XF - 0.2, 0.92, s * 0.5], pmat('shock', MAT.cast))); }

  // ================= drive axles, air ride =================
  const armRec = part('trailingArm', unsprung, v3(XR[0] + 0.3, 0.5, RZ + 0.05));
  const bagRec = part('airSpring', unsprung, v3(XR[0] - 0.4, 0.75, RZ));
  const uRec = part('uBolt', unsprung, v3(XR[0], 0.62, RZ));
  const trRec = part('torqueRod', unsprung, v3(XR[0] - 0.12, 0.8, 0.1));
  const axleG: THREE.Group[] = [];
  const bags: { mesh: THREE.Mesh; glow: THREE.Mesh; top: () => THREE.Vector3; bot: () => THREE.Vector3; side: 'l' | 'r' }[] = [];
  const arms: { a: THREE.Mesh; b: THREE.Mesh; pivot: () => THREE.Vector3; seat: () => THREE.Vector3; tail: () => THREE.Vector3 }[] = [];
  let springPsiNow = 78;
  const bellows = (() => {
    const p: [number, number][] = [[0.0, 0], [0.11, 0.0], [0.13, 0.1], [0.12, 0.5], [0.135, 0.9], [0.11, 1], [0, 1]];
    return lathe(p, 28);
  })();
  XR.forEach((x, ai) => {
    const ag = new THREE.Group();
    ag.position.set(x, 0, 0);
    unsprung.add(ag);
    axleG.push(ag);
    if (!truck) {
      const housing = cylAt(0.08, 1.9, [0, WY, 0], 'z', MAT.cast);
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), MAT.cast);
      bowl.position.set(0, WY, 0);
      const nose = cylAt(0.12, 0.3, [0.2, WY, 0], 'x', MAT.cast);
      ag.add(housing, bowl, nose);
      add('axleR', unsprung, v3(x, 0.8, 0));
      part('axleR', unsprung, v3(XR[0], 0.8, 0)).objs.push(housing, bowl, nose);
      for (const o of [housing, bowl, nose]) o.userData.part = 'axleR';
      for (const s of [1, -1]) for (const dz of [0.98, 1.3]) {
        const spin = new THREE.Group();
        const t = new THREE.Mesh(new THREE.TorusGeometry(TR - 0.11, 0.115, 12, 36), MAT.rubber);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.01, TR - 0.01, 0.2, 36, 1, true), MAT.rubber); tr.rotation.x = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 28), MAT.metal); rim.rotation.x = Math.PI / 2;
        spin.add(t, tr, rim);
        for (let k = 0; k < 6; k++) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.21), MAT.dark); const a = (k / 6) * Math.PI * 2; n.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); spin.add(n); }
        spin.position.set(0, WY, s * dz);
        spin.userData.spin = true;
        ag.add(spin);
        tires.push(spin as unknown as THREE.Mesh);
        spin.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.userData.part = 'wheelR'; });
        part('wheelR', unsprung, v3(XR[1], WY + TR + 0.05, -1.3)).objs.push(spin);
      }
    }
    for (const side of ['l', 'r'] as const) {
      const s = side === 'l' ? 1 : -1;
      const z = s * RZ;
      // hanger on the frame, pivot bushing
      const hanger = boxAt([0.13, 0.22, 0.09], [x + 0.62, RBOT - 0.1, z], pmat('trailingArm', MAT.cast));
      add('trailingArm', sprung, armRec.anchor, hanger);
      const pivot = v3(x + 0.62, 0.64, z);
      const seat = v3(0, 0.40, z);
      const tail = v3(-0.42, 0.5, z);
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.08), pmat('trailingArm', MAT.steel));
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.08), pmat('trailingArm', MAT.steel));
      add('trailingArm', root as THREE.Group, armRec.anchor, a, b);
      arms.push({ a, b, pivot: on(sprung, pivot), seat: on(ag, seat), tail: on(ag, tail) });
      // U-bolts: two around the axle tube, clamping it to the arm seat
      const ub: THREE.Mesh[] = [];
      for (const dx of [-0.075, 0.075]) {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 8, 20, Math.PI), pmat('uBolt', MAT.spring));
        arc.position.set(dx, WY, z);
        arc.rotation.y = Math.PI / 2;
        const l1 = cylAt(0.012, 0.15, [dx, WY - 0.075, z + 0.095], 'y', pmat('uBolt', MAT.spring), 8);
        const l2 = cylAt(0.012, 0.15, [dx, WY - 0.075, z - 0.095], 'y', pmat('uBolt', MAT.spring), 8);
        ag.add(arc, l1, l2);
        ub.push(arc, l1, l2);
      }
      const plate = boxAt([0.22, 0.025, 0.24], [0, 0.37, z], pmat('uBolt', MAT.cast));
      ag.add(plate); ub.push(plate);
      for (const m of ub) m.userData.part = 'uBolt';
      uRec.objs.push(...ub);
      if (ai === 0 && side === 'l') tagFault('mech.uBolt.lr', ...ub);
      // air spring: piston on the arm tail, top plate under the rail
      const bagTop = v3(x - 0.42, RBOT - 0.005, z);
      const mesh = shell(bellows, bagRec.pm, 40);
      const glow = gas(bellows, 'sup', () => springPsiNow, 1.6);
      add('airSpring', root as THREE.Group, bagRec.anchor, mesh, glow);
      const topPlate = cylAt(0.13, 0.02, [x - 0.42, RBOT - 0.012, z], 'y', pmat('airSpring', MAT.dark));
      add('airSpring', sprung, bagRec.anchor, topPlate);
      const piston = cylAt(0.1, 0.06, [-0.42, 0.53, z], 'y', pmat('airSpring', MAT.dark));
      ag.add(piston); piston.userData.part = 'airSpring'; bagRec.objs.push(piston);
      bags.push({ mesh, glow, top: on(sprung, bagTop), bot: on(ag, v3(-0.42, 0.56, z)), side });
      tagFault(`mech.airSpring.${ai === 0 ? side + 'r' : side + 'r'}`, ...(ai === 0 ? [mesh] : []));
      // shock from frame bracket to the arm
      shock(`${side}r`, v3(x + 0.28, 0.93, s * 0.53), v3(0.2, 0.47, s * 0.53), sprung, ag);
      add('shock', sprung, shockRec.anchor, boxAt([0.06, 0.1, 0.08], [x + 0.28, 0.93, s * 0.5], pmat('shock', MAT.cast)));
    }
    // transverse torque rod: axle housing top to a bracket on the left rail
    const tr = new THREE.Mesh(rodGeo(0.025), pmat('torqueRod', MAT.steel));
    const ends = [new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 16), pmat('torqueRod', MAT.rubber)), new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 16), pmat('torqueRod', MAT.rubber))];
    add('torqueRod', root as THREE.Group, trRec.anchor, tr, ...ends);
    const brk = boxAt([0.1, 0.12, 0.06], [x - 0.12, RBOT + 0.02, RZ - 0.04], pmat('torqueRod', MAT.cast));
    add('torqueRod', sprung, trRec.anchor, brk);
    const mount = boxAt([0.1, 0.08, 0.1], [-0.12, 0.72, -0.22], pmat('torqueRod', MAT.cast));
    ag.add(mount); mount.userData.part = 'torqueRod'; trRec.objs.push(mount);
    const ta = on(ag, v3(-0.12, 0.76, -0.22)), tb = on(sprung, v3(x - 0.12, RBOT - 0.02, RZ - 0.08));
    dyn.push({ m: tr, a: ta, b: tb });
    if (ai === 0) tagFault('mech.torqueRod', tr, ...ends);
    ends.forEach((e, k) => { e.userData.endOf = k; e.userData.ta = k === 0 ? ta : tb; });
  });

  // ================= leveling valve, pressure protection valve, suspension air lines =================
  const HX = -4.3, HY = 0.9, HZ = 0.53;
  const hcvRec = part('hcv', sprung, v3(HX, HY + 0.1, HZ + 0.05));
  const hcvArmPivot = new THREE.Group();
  hcvArmPivot.position.set(HX + 0.04, HY - 0.02, HZ + 0.05);
  sprung.add(hcvArmPivot);
  const hcvArmLen = 0.16;
  {
    const id = 'hcv';
    const body = boxAt([0.09, 0.08, 0.06], [HX, HY, HZ], pmat(id, MAT.cast));
    const brk = boxAt([0.12, 0.1, 0.02], [HX, HY + 0.02, RZ + 0.012], pmat(id, MAT.dark));
    const arm = new THREE.Mesh(rodGeo(0.008), pmat(id, MAT.spring));
    aim(arm, v3(0, 0, 0), v3(hcvArmLen, 0, 0));
    hcvArmPivot.add(arm); arm.userData.part = id; hcvRec.objs.push(arm);
    add(id, sprung, hcvRec.anchor, body, brk);
    tagFault('mech.levelingValve', body, arm);
  }
  const hcvLink = new THREE.Mesh(rodGeo(0.007), pmat('hcv', MAT.steel));
  add('hcv', root as THREE.Group, hcvRec.anchor, hcvLink);
  const linkBot = on(axleG[0], v3(-0.3, 0.47, HZ));
  dyn.push({ m: hcvLink, a: on(hcvArmPivot, v3(hcvArmLen, 0, 0)), b: linkBot });
  const PX = -2.95, PY = 0.96, PZ = 0.53;
  {
    const id = 'ppv';
    const b = cylAt(0.03, 0.08, [PX, PY, PZ], 'x', pmat(id, MAT.brass));
    const cap = cylAt(0.022, 0.03, [PX, PY + 0.04, PZ], 'y', pmat(id, MAT.brass));
    add(id, sprung, v3(PX, PY + 0.09, PZ + 0.03), b, cap);
    tagFault('mech.suspPpv', b, cap);
  }
  if (!truck) {
    const id = 'supplyTank';
    const t = cylAt(0.14, 0.85, [-2.55, 0.56, 0.72], 'x', pmat(id, MAT.metal), 32);
    add(id, sprung, v3(-2.55, 0.72, 0.8), t);
  }
  // lines: supply tank -> PPV -> leveling valve -> air springs (blue glow follows pressure)
  const lineMats: { mat: THREE.MeshBasicMaterial; get: () => number }[] = [];
  const lines: { curve: THREE.CurvePath<THREE.Vector3>; kind: 'sup' | 'del' }[] = [];
  function airLine(pts: THREE.Vector3[], kind: 'sup' | 'del', get: () => number) {
    const curve = pipePath(pts, 0.05);
    const core = new THREE.MeshBasicMaterial({ color: SIGNAL.blue.base, toneMapped: false, transparent: true, opacity: 0.6 });
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16, pts.length * 12), 0.009, 6), pmat('airLines', MAT.rubber));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16, pts.length * 12), 0.0045, 6), core);
    glow.userData.noPick = true;
    add('airLines', sprung, v3(-3.6, 0.98, 0.58), hose, glow);
    lineMats.push({ mat: core, get });
    lines.push({ curve, kind });
  }
  let supplyNow = 120, fedNow = true;
  airLine([v3(-2.12, 0.6, 0.72), v3(-2.12, 0.96, 0.72), v3(-2.12, 0.96, 0.55), v3(PX + 0.05, PY, 0.55)], 'sup', () => supplyNow);
  airLine([v3(PX - 0.05, PY, 0.55), v3(HX + 0.02, PY, 0.55), v3(HX + 0.02, HY + 0.04, HZ)], 'sup', () => (fedNow ? supplyNow : 0));
  // delivery: down under the rail, a tee to each air spring (left rail run, cross pipe to the right)
  const tee = v3(HX - 0.08, RBOT - 0.06, 0.35);
  airLine([v3(HX - 0.04, HY, HZ), v3(HX - 0.08, HY, HZ), v3(HX - 0.08, RBOT - 0.06, HZ - 0.03), tee], 'del', () => springPsiNow);
  for (const x of XR) for (const s of [1, -1]) {
    const bx = x - 0.42;
    airLine([tee, v3(tee.x, tee.y, s > 0 ? tee.z : -0.35), v3(bx + 0.18, tee.y, s * 0.35), v3(bx + 0.06, RBOT - 0.04, s * 0.35), v3(bx + 0.06, RBOT - 0.04, s * (RZ - 0.06))], 'del', () => springPsiNow);
  }
  // flow dots on the lines: blue going to the springs while filling, grey out of the exhaust port while exhausting
  const NDOT = 70;
  const dotGeo = new THREE.BufferGeometry();
  const dotPos = new Float32Array(NDOT * 3);
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
  const dotMat = new THREE.PointsMaterial({ size: 0.028, color: SIGNAL.blue.lt, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const dots = new THREE.Points(dotGeo, dotMat);
  dots.frustumCulled = false;
  dots.userData.noPick = true;
  sprung.add(dots);
  const dotS = Float32Array.from({ length: NDOT }, () => Math.random());
  const exhaust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.03, color: 0xbbbbbb, transparent: true, opacity: 0.7, depthWrite: false }));
  const exPos = new Float32Array(30 * 3);
  exhaust.geometry.setAttribute('position', new THREE.BufferAttribute(exPos, 3));
  const exT = Float32Array.from({ length: 30 }, () => Math.random());
  exhaust.frustumCulled = false;
  sprung.add(exhaust);

  // ================= fifth wheel =================
  const FX = -4.55, FY = 1.27;
  const fwRec = part('fifthWheel', sprung, v3(FX, FY + 0.08, 0));
  {
    const id = 'fifthWheel';
    const shape = new THREE.Shape();
    const R = 0.46;
    shape.absarc(0, 0, R, -Math.PI * 0.92, Math.PI * 0.92, false);
    shape.lineTo(-R * 0.98, R * 0.16); shape.lineTo(-0.05, 0.035); shape.lineTo(-0.05, -0.035); shape.lineTo(-R * 0.98, -R * 0.16);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const plate = new THREE.Mesh(geo, pmat(id, MAT.dark));
    plate.position.set(FX, FY - 0.025, 0);
    const jaw = boxAt([0.07, 0.04, 0.1], [FX + 0.04, FY - 0.04, 0], pmat(id, MAT.spring));
    const handle = new THREE.Mesh(rodGeo(0.01), pmat(id, MAT.spring));
    aim(handle, v3(FX + 0.05, FY - 0.05, 0.05), v3(FX + 0.05, FY - 0.08, 0.62));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshStandardMaterial({ color: SIGNAL.amber.base }));
    knob.position.set(FX + 0.05, FY - 0.08, 0.63);
    const brk = [1, -1].map((s) => boxAt([0.6, 0.12, 0.1], [FX, RTOP + 0.06, s * 0.42], pmat(id, MAT.cast)));
    const pins = [1, -1].map((s) => cylAt(0.03, 0.12, [FX, FY - 0.06, s * 0.36], 'z', pmat(id, MAT.steel)));
    add(id, sprung, fwRec.anchor, plate, jaw, handle, knob, ...brk, ...pins);
    tagFault('mech.fifthWheel', jaw);
  }
  // the trailer's kingpin and upper coupler plate (lab, when a trailer is on)
  const trailer = new THREE.Group();
  if (!truck) {
    const kp = cylAt(0.045, 0.1, [0, FY + 0.03, 0], 'y', MAT.steel);
    const flange = cylAt(0.07, 0.02, [0, FY - 0.02, 0], 'y', MAT.steel);
    const pm = partMats();
    const deck = shell(new THREE.BoxGeometry(2.2, 0.04, 2.5), pm);
    deck.position.set(-0.5, FY + 0.1, 0);
    trailer.add(kp, flange, deck);
    trailer.position.x = FX;
    sprung.add(trailer);
    for (const o of [kp, flange, deck]) o.userData.part = 'kingpinTrailer';
    part('kingpinTrailer', sprung, v3(FX + 0.6, FY + 0.12, -0.9)).objs.push(trailer);
  }

  // ghosts for context in the lab: engine, transmission, driveshafts, cab floor
  if (!truck) {
    const pm = partMats();
    const eng = shell(new THREE.BoxGeometry(1.15, 0.75, 0.62), pm); eng.position.set(1.65, 1.12, 0);
    const trans = shell(new THREE.BoxGeometry(0.75, 0.42, 0.42), pm); trans.position.set(0.4, 1.18, 0);
    const ds1 = new THREE.Mesh(rodGeo(0.045), MAT.steel); aim(ds1, v3(0.0, 1.12, 0), v3(-3.75, 0.62, 0));
    const ds2 = new THREE.Mesh(rodGeo(0.04), MAT.steel); aim(ds2, v3(-4.2, 0.6, 0), v3(-5.1, 0.6, 0));
    const bump = shell(new THREE.BoxGeometry(0.14, 0.3, 2.4), pm); bump.position.set(3.18, 0.86, 0);
    add('engine', sprung, v3(1.65, 1.55, 0), eng, trans, bump);
    sprung.add(ds1, ds2);
  }

  // ================= alignment guides =================
  const guides = new THREE.Group();
  guides.visible = false;
  const gLine = (col: string) => new THREE.Line(new THREE.BufferGeometry().setFromPoints([v3(0, 0, 0), v3(1, 0, 0)]), new THREE.LineBasicMaterial({ color: col, toneMapped: false }));
  const headL = gLine(SIGNAL.green.base), headR = gLine(SIGNAL.green.base), center = gLine('#808080'), thrust = gLine(SIGNAL.amber.base);
  guides.add(headL, headR, center, thrust);
  root.add(guides);

  // ================= update =================
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  let spinA = 0;
  const built: Built = {
    root, sprung, unsprung, parts, guides, faultMeshes, exaggerate: 1,
    update(v, dt) {
      const ex = built.exaggerate;
      springPsiNow = v.springPsi;
      supplyNow = v.supplyPsi; fedNow = v.suspFed;
      // ---- sprung body: heights at the front and rear axles, each side (inches -> m, drawn x2 so it shows)
      const K = IN * 2;
      const fL = v.frontL * K + v.bumpF, fR = v.frontR * K + v.bumpF, rL = v.rearL * K + v.bumpR, rR = v.rearR * K + v.bumpR;
      const front = (fL + fR) / 2, rear = (rL + rR) / 2;
      const span = XF - (XR[0] + XR[1]) / 2;
      const pitch = Math.atan2(front - rear, span);
      const roll = Math.atan2(((fR - fL) + (rR - rL)) / 2, 0.9);
      sprung.rotation.set(roll, 0, pitch);
      sprung.position.y = rear + (front - rear) * (0 - (XR[0] + XR[1]) / 2) / span;
      // ---- steering
      const kl = THREE.MathUtils.degToRad(v.wheelL), kr = THREE.MathUtils.degToRad(v.wheelR);
      knuckle.l.rotation.y = -kl;
      knuckle.r.rotation.y = -kr;
      // caster tilts the kingpin top rearward; KPI tilts it inward; camber tilts the wheel (drawn exaggerated in the alignment view)
      for (const side of ['l', 'r'] as const) {
        const s = side === 'l' ? 1 : -1;
        const cas = THREE.MathUtils.degToRad((side === 'l' ? v.casterL : v.casterR) * ex);
        kpTilt[side].rotation.set(-s * THREE.MathUtils.degToRad(6), 0, cas, 'ZXY');
        // undo the KPI tilt on the wheel, then add camber (top out = positive)
        const cam = THREE.MathUtils.degToRad((side === 'l' ? v.camberL : v.camberR) * ex);
        wheelG[side].rotation.x = s * (THREE.MathUtils.degToRad(6) + cam);
      }
      // pitman arm swings so its ball follows the steering arm fore and aft
      const sx = steerBall.x * Math.cos(kl) - steerBall.z * Math.sin(kl);
      pitmanPivot.rotation.z = Math.asin(THREE.MathUtils.clamp((sx - steerBall.x) / 0.26, -0.9, 0.9));
      wheelPivot.quaternion.copy(wheelQ);
      wheelPivot.rotateY(-THREE.MathUtils.degToRad(v.steerWheelDeg));
      // ---- leveling valve arm and air
      hcvArmPivot.rotation.z = THREE.MathUtils.degToRad(v.hcvArmDeg);
      // forward-rear axle out of square: the left end walks back
      const sq = v.axleSquareIn * IN * 4 * ex;
      axleG[0].rotation.y = Math.atan2(sq, 1.9);
      // fifth wheel slack (drawn x3)
      trailer.visible = v.trailer;
      trailer.position.x = FX - v.fifthSlackIn * IN * 3 * (0.5 + 0.5 * Math.sin(performance.now() / 300));
      // wheels turn with road speed
      spinA -= (v.mph * 0.447 / TR) * dt;
      for (const t of tires) t.rotation.z = spinA;
      // ---- links
      root.updateMatrixWorld(true);
      for (const d of dyn) aim(d.m, d.a(), d.b());
      aim(dragLink, on(pitmanPivot, pitBall)(), on(knuckle.l, steerBall)());
      dragEnds[0].position.copy(on(pitmanPivot, pitBall)()); dragEnds[1].position.copy(on(knuckle.l, steerBall)());
      tieEnds[0].position.copy(on(knuckle.l, tieBall.l)()); tieEnds[1].position.copy(on(knuckle.r, tieBall.r)());
      for (const sh of shocks) {
        const t = sh.top(), b = sh.bot();
        const d = t.clone().sub(b);
        const len = d.length();
        const mid = b.clone().addScaledVector(d, 0.42);
        aim(sh.body, b, mid);
        aim(sh.rod, mid, t);
        void len;
      }
      for (const a of arms) { aim(a.a, a.pivot(), a.seat()); aim(a.b, a.seat(), a.tail()); a.a.scale.x = a.a.scale.z = 1; }
      for (const bg of bags) {
        const t = bg.top(), b = bg.bot();
        const h = Math.max(0.03, t.y - b.y);
        for (const m of [bg.mesh, bg.glow]) {
          m.position.copy(b);
          m.scale.set(1 + Math.max(0, 0.27 - h) * 1.4, h, 1 + Math.max(0, 0.27 - h) * 1.4);
        }
      }
      // torque rod bushings sit at the rod ends
      root.traverse((o) => { if (o.userData.ta) { o.position.copy((o.userData.ta as () => THREE.Vector3)()); o.rotation.set(Math.PI / 2, 0, 0); } });
      // ---- air: glow and flow
      for (const l of lineMats) l.mat.opacity = Math.min(0.9, 0.08 + (Math.max(0, l.get()) / 130) * 0.8);
      const filling = v.hcv === 'fill' && v.suspFed;
      dotMat.opacity = filling ? 0.95 : 0;
      if (filling) {
        const supIdx = [0, 1], delIdx = lines.map((_, i) => i).filter((i) => lines[i].kind === 'del');
        for (let i = 0; i < NDOT; i++) {
          dotS[i] = (dotS[i] + dt * 0.5) % 1;
          const path = i % 3 === 0 ? lines[supIdx[i % 2]] : lines[delIdx[i % delIdx.length]];
          const p = path.curve.getPointAt(dotS[i], tmpA);
          dotPos[i * 3] = p.x; dotPos[i * 3 + 1] = p.y; dotPos[i * 3 + 2] = p.z;
        }
        dotGeo.attributes.position.needsUpdate = true;
      }
      const venting = v.hcv === 'exhaust' && v.springPsi > 1;
      (exhaust.material as THREE.PointsMaterial).opacity = venting ? 0.7 : 0;
      if (venting) {
        for (let i = 0; i < 30; i++) {
          exT[i] = (exT[i] + dt * 1.2) % 1;
          const t = exT[i];
          tmpB.set(HX + (Math.sin(i * 7.1) * 0.05) * t, HY - 0.05 - t * 0.3, HZ + Math.cos(i * 3.3) * 0.05 * t);
          exPos[i * 3] = tmpB.x; exPos[i * 3 + 1] = tmpB.y; exPos[i * 3 + 2] = tmpB.z;
        }
        exhaust.geometry.attributes.position.needsUpdate = true;
      }
      // ---- crack and other visible damage
      for (const m of faultMeshes.get('mech.frameRail') ?? []) m.visible = v.faults.has('mech.frameRail');
      // ---- alignment guides: each front wheel's heading, the centreline and the rear thrust line
      if (guides.visible) {
        const setL = (ln: THREE.Line, a: THREE.Vector3, dir: THREE.Vector3, len: number, col?: string) => {
          (ln.geometry as THREE.BufferGeometry).setFromPoints([a, a.clone().addScaledVector(dir, len)]);
          if (col) (ln.material as THREE.LineBasicMaterial).color.set(col);
        };
        const y = 0.06;
        const toeOk = (deg: number) => Math.abs(deg) < 0.15;
        const hd = (deg: number) => v3(Math.cos(THREE.MathUtils.degToRad(deg * ex)), 0, Math.sin(THREE.MathUtils.degToRad(deg * ex)));
        setL(headL, v3(XF - 1.2, y, 1.18), hd(v.wheelL), 3.4, toeOk(v.wheelL) ? SIGNAL.green.base : SIGNAL.red.base);
        setL(headR, v3(XF - 1.2, y, -1.18), hd(v.wheelR), 3.4, toeOk(v.wheelR) ? SIGNAL.green.base : SIGNAL.red.base);
        setL(center, v3(-6.2, y, 0), v3(1, 0, 0), 9.8);
        const th = Math.atan2(sq / ex, 1.9) * ex; // thrust line, perpendicular to the forward-rear axle
        setL(thrust, v3(XR[0], y, 0), v3(Math.cos(th), 0, Math.sin(th)), 7.6, Math.abs(v.axleSquareIn) > 0.125 ? SIGNAL.amber.base : '#666666');
      }
    },
  };
  // the first leaf meshes sit on the axle: register the part anchors that depend on the build
  void tmpB;
  built.update(REST, 0);
  return built;
}
