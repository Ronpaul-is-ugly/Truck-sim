// The truck's electrical hardware on the shared 3D chassis (h3EnvChassis in app.ts), in the same frame as the
// chassis, the Tier 4 engine and the driveline / air brake model (+x forward, +y up, +z the driver's left side):
// four batteries in the left battery box with their links, the main + cable to a B+ junction stud, the starter and
// alternator cables off that stud, the main ground to the frame and the engine ground strap, the power
// distribution box with the ECM and ABS fuses, the ECM feed, the ABS ECU on the left rail, the CAN backbone with
// its two terminators and the 9-pin diagnostic connector.
//
// Every multimeter test point of src/engine/physics/truckmeter.ts sits at the real spot on this hardware, and each
// amp-clamp cable is a real cable, so the Whole truck suite (src/ui/truck3d.ts) probes the truck itself. The
// engine parts these attach to (starter, alternator, ECM) come from tools/engine-model; their positions in the truck
// are fixed by the engine's mounting (engine group at ENG_IN_TRUCK + ENGINE_FRAME_OFFSET).
import THREE from './three-global';
import type { TruckPoint, TruckClamp } from '../engine';

type V3 = [number, number, number];
const v = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);

export interface ElecInfo {
  /** Where each multimeter point is (chassis frame). */
  points: Record<TruckPoint, THREE.Vector3>;
  /** Direction a probe comes in from at each point (unit, pointing away from the surface). */
  normals: Record<TruckPoint, THREE.Vector3>;
  /** Each clampable cable: its meshes, where the clamp goes and the cable direction there. */
  clamps: Record<TruckClamp, { meshes: THREE.Mesh[]; at: THREE.Vector3; dir: THREE.Vector3 }>;
  /** Named hardware, for fault glow and picking. */
  parts: Record<string, THREE.Object3D>;
  /** Battery box lid (hidden while working on the batteries). */
  lid: THREE.Object3D;
  /** Battery links and the main cable lugs: lifted off the posts when the batteries are disconnected. */
  links: THREE.Object3D[];
  lugs: THREE.Object3D[];
  /** The ground strap's braid material (turns green and dull when corroded). */
  strapMat: THREE.MeshStandardMaterial;
}

// Engine hardware positions in the truck (from the Tier 4 model's bounding boxes, engine in its truck mounts).
export const ENGINE_SPOTS = {
  starterB: [1.0, 1.205, 0.405] as V3,
  starterHousing: [0.9, 1.02, 0.43] as V3,
  altB: [1.94, 1.56, 0.33] as V3,
  altCase: [1.955, 1.43, 0.31] as V3,
  ecm: [1.746, 1.405, 0.275] as V3,
  /** injector bores, cylinder 1 (front) to 6, top of the head */
  cylinders: [1.814, 1.654, 1.494, 1.334, 1.174, 1.014].map((x) => [x, 1.77, 0.078] as V3),
};

const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.35, roughness: 0.6, ...o });

function labelTex(lines: string[], w: number, h: number, bg: string, fg: string, accent?: string): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = Math.round((512 * h) / w);
  const c = cv.getContext('2d')!;
  c.fillStyle = bg;
  c.fillRect(0, 0, cv.width, cv.height);
  if (accent) {
    c.fillStyle = accent;
    c.fillRect(0, 0, 16, cv.height);
  }
  c.fillStyle = fg;
  c.textBaseline = 'top';
  lines.forEach((t, i) => {
    c.font = `${i === 0 ? 700 : 500} ${i === 0 ? 54 : 32}px "IBM Plex Mono", monospace`;
    c.fillText(t, 34, 26 + (i === 0 ? 0 : 40 + i * 42));
  });
  return new THREE.CanvasTexture(cv);
}

function braidTex(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#7d756c';
  c.fillRect(0, 0, 64, 64);
  c.strokeStyle = '#b8afa3';
  c.lineWidth = 2;
  for (let i = -64; i < 128; i += 8) {
    c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.stroke();
    c.beginPath(); c.moveTo(i + 64, 0); c.lineTo(i, 64); c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 6);
  return t;
}

/**
 * Build the electrical hardware into the chassis group g. Replaces the chassis' old solid battery box.
 * The result is also stored on g.userData.elec.
 */
export function buildTruckElectrical(g: THREE.Group): ElecInfo {
  const root = new THREE.Group();
  root.name = 'truckElectrical';
  g.add(root);
  const M = {
    box: mat(0xb9bec6, { metalness: 0.75, roughness: 0.32 }),
    tread: mat(0x9aa0a8, { metalness: 0.8, roughness: 0.4 }),
    case: mat(0x1a1b1e, { roughness: 0.55, metalness: 0.05 }),
    lead: mat(0x9a9ca0, { metalness: 0.8, roughness: 0.35 }),
    red: mat(0xc0281e, { roughness: 0.55, metalness: 0.05 }),
    blk: mat(0x121214, { roughness: 0.7, metalness: 0.05 }),
    cu: mat(0xc98a4b, { metalness: 0.85, roughness: 0.3 }),
    stl: mat(0xc9ced6, { metalness: 0.9, roughness: 0.25 }),
    pdc: mat(0x202226, { roughness: 0.6 }),
    can: mat(0xd8b02a, { roughness: 0.5 }),
    canL: mat(0x2f9a52, { roughness: 0.5 }),
    wireR: mat(0xd2382c, { roughness: 0.5 }),
    wireB: mat(0x1e1f22, { roughness: 0.6 }),
  };
  const parts: Record<string, THREE.Object3D> = {};
  const tag = (o: THREE.Object3D, id: string) => {
    o.userData.spot = 'el:' + id;
    o.userData.elec = id;
    parts[id] = o;
    return o;
  };
  const box = (parent: THREE.Object3D, s: V3, p: V3, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(s[0], s[1], s[2]), m);
    o.position.set(p[0], p[1], p[2]);
    parent.add(o);
    return o;
  };
  const cyl = (parent: THREE.Object3D, r: number, len: number, p: V3, axis: 'x' | 'y' | 'z', m: THREE.Material, seg = 16, r2?: number) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, len, seg), m);
    o.position.set(p[0], p[1], p[2]);
    if (axis === 'x') o.rotation.z = Math.PI / 2;
    if (axis === 'z') o.rotation.x = Math.PI / 2;
    parent.add(o);
    return o;
  };
  const cable = (parent: THREE.Object3D, pts: V3[], r: number, m: THREE.Material, seg?: number) => {
    const c = new THREE.CatmullRomCurve3(pts.map(v), false, 'centripetal');
    const o = new THREE.Mesh(new THREE.TubeGeometry(c, seg ?? Math.max(24, pts.length * 14), r, 10, false), m);
    parent.add(o);
    return Object.assign(o, { curve: c });
  };
  const lug = (parent: THREE.Object3D, p: V3, m: THREE.Material) => {
    const L = new THREE.Group();
    L.position.set(p[0], p[1], p[2]);
    cyl(L, 0.018, 0.012, [0, 0, 0], 'y', M.cu, 18);
    cyl(L, 0.008, 0.03, [0, 0.012, 0], 'y', M.stl, 6); // nut and stud
    cyl(L, 0.013, 0.03, [0, 0.0, 0], 'y', m, 14, 0.02); // boot
    parent.add(L);
    return L;
  };

  // ---------------- battery box (left side, outboard of the rail, under the cab step) ----------------
  const bx = new THREE.Group();
  tag(bx, 'batteryBox');
  root.add(bx);
  const X0 = 0.05, X1 = 0.75, Y0 = 0.36, Z0 = 0.52, Z1 = 1.12;
  box(bx, [X1 - X0, 0.012, Z1 - Z0], [(X0 + X1) / 2, Y0, (Z0 + Z1) / 2], M.box);
  box(bx, [X1 - X0, 0.3, 0.008], [(X0 + X1) / 2, Y0 + 0.15, Z1], M.box);
  box(bx, [X1 - X0, 0.3, 0.008], [(X0 + X1) / 2, Y0 + 0.15, Z0], M.box);
  box(bx, [0.008, 0.3, Z1 - Z0], [X0, Y0 + 0.15, (Z0 + Z1) / 2], M.box);
  box(bx, [0.008, 0.3, Z1 - Z0], [X1, Y0 + 0.15, (Z0 + Z1) / 2], M.box);
  [0.2, 0.6].forEach((x) => box(bx, [0.06, 0.16, 0.08], [x, 0.9, 0.485], M.box)); // brackets to the rail
  const lid = new THREE.Group();
  box(lid, [X1 - X0 + 0.02, 0.018, Z1 - Z0 + 0.02], [(X0 + X1) / 2, 0.855, (Z0 + Z1) / 2], M.tread);
  box(lid, [X1 - X0 + 0.02, 0.2, 0.012], [(X0 + X1) / 2, 0.76, Z1 + 0.012], M.tread);
  lid.userData.batLid = true;
  bx.add(lid);

  // four Group 31 batteries, two by two, posts toward the rail
  const BW = 0.173, BL = 0.33, BH = 0.24;
  const BAT: Record<number, V3> = { 1: [0.575, 0, 0.93], 2: [0.225, 0, 0.93], 3: [0.575, 0, 0.71], 4: [0.225, 0, 0.71] };
  const posts: Record<string, THREE.Vector3> = {};
  for (let i = 1; i <= 4; i++) {
    const [x, , z] = BAT[i];
    const b = new THREE.Group();
    b.position.set(x, Y0 + 0.006 + BH / 2, z);
    const body = box(b, [BL, BH - 0.02, BW], [0, -0.01, 0], M.case);
    body.userData.batCase = i;
    box(b, [BL - 0.006, 0.02, BW - 0.006], [0, BH / 2 - 0.01, 0], M.case);
    for (let k = -2; k <= 2; k++) box(b, [0.004, BH - 0.06, BW + 0.004], [k * 0.06, -0.01, 0], M.case); // ribs
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshStandardMaterial({ map: labelTex(['12V  GROUP 31', `925 CCA · 185 RC`, `BATTERY ${i}`], 220, 110, '#141416', '#d8d8d8', '#ff3b30'), roughness: 0.6 }));
    face.position.set(0, 0.0, BW / 2 + 0.0025);
    if (z < 0.8) {
      face.rotation.y = Math.PI;
      face.position.z = -BW / 2 - 0.0025;
    }
    b.add(face);
    // + post toward the front of the truck, − to the rear, on the rail side of the top
    const pz = -BW / 2 + 0.045;
    const pp = cyl(b, 0.011, 0.03, [0.11, BH / 2 + 0.012, pz], 'y', M.lead, 14, 0.009);
    const pn = cyl(b, 0.010, 0.03, [-0.11, BH / 2 + 0.012, pz], 'y', M.lead, 14, 0.008);
    cyl(b, 0.016, 0.006, [0.11, BH / 2 + 0.003, pz], 'y', M.red, 16);
    cyl(b, 0.016, 0.006, [-0.11, BH / 2 + 0.003, pz], 'y', M.blk, 16);
    pp.userData.post = `b${i}`;
    pn.userData.post = `b${i}n`;
    root.add(tag(b, `batt${i}`));
    posts[`p${i}`] = new THREE.Vector3(x + 0.11, Y0 + 0.006 + BH + 0.027, z + pz);
    posts[`n${i}`] = new THREE.Vector3(x - 0.11, Y0 + 0.006 + BH + 0.027, z + pz);
  }
  const P = (k: string) => posts[k].toArray() as V3;
  const up = (p: V3, d: number): V3 => [p[0], p[1] + d, p[2]];
  // parallel links: + to +, − to −
  const links: THREE.Object3D[] = [];
  const linkG = new THREE.Group();
  root.add(linkG);
  links.push(linkG);
  const link = (a: string, b: string, m: THREE.Material) => {
    const A = P(a), B = P(b);
    lug(linkG, up(A, 0.004), m);
    lug(linkG, up(B, 0.004), m);
    cable(linkG, [up(A, 0.02), [(A[0] + B[0]) / 2, A[1] + 0.07, (A[2] + B[2]) / 2], up(B, 0.02)], 0.0075, m);
  };
  link('p1', 'p2', M.red); link('p2', 'p4', M.red); link('p3', 'p4', M.red);
  link('n1', 'n2', M.blk); link('n2', 'n4', M.blk); link('n3', 'n1', M.blk);

  // ---------------- main cables ----------------
  // B+ junction stud on top of the left rail, next to the PDC: battery + cable in, starter and alternator cables out
  const J: V3 = [0.86, 1.13, 0.43];
  const jg = new THREE.Group();
  cyl(jg, 0.03, 0.025, [0, 0, 0], 'y', M.blk, 18);
  cyl(jg, 0.008, 0.05, [0, 0.025, 0], 'y', M.stl, 8);
  cyl(jg, 0.022, 0.012, [0, 0.022, 0], 'y', M.cu, 14);
  jg.position.set(J[0], J[1], J[2]);
  root.add(tag(jg, 'junction'));
  box(root, [0.08, 0.012, 0.08], [J[0], 1.09, J[2]], M.box); // bracket on the flange

  const lugs: THREE.Object3D[] = [];
  const bpLug = up(P('p3'), 0.004);
  const bnLug = up(P('n3'), 0.004);
  lugs.push(lug(root, bpLug, M.red), lug(root, bnLug, M.blk));
  const batCable = cable(root, [up(bpLug, 0.02), [0.69, 0.72, 0.62], [0.74, 0.9, 0.55], [0.8, 1.16, 0.5], [0.85, 1.16, 0.44]], 0.009, M.red);
  tag(batCable, 'batCable');
  const fr: V3 = [0.16, 0.92, 0.458];
  cyl(root, 0.02, 0.02, [fr[0], fr[1], fr[2] - 0.004], 'z', M.cu, 14); // ground stud through the rail web
  cyl(root, 0.007, 0.05, fr, 'z', M.stl, 8);
  const negCable = cable(root, [up(bnLug, 0.02), [0.4, 0.74, 0.66], [0.25, 0.88, 0.56], [0.18, 0.93, 0.5], [fr[0], fr[1], fr[2] + 0.012]], 0.009, M.blk);
  tag(negCable, 'negCable');
  const SB = ENGINE_SPOTS.starterB;
  const starterCable = cable(root, [[J[0] + 0.01, 1.15, J[2]], [0.92, 1.2, 0.43], [0.97, 1.24, 0.42], [SB[0], SB[1] + 0.02, SB[2]]], 0.009, M.red);
  tag(starterCable, 'starterCable');
  cyl(root, 0.012, 0.03, SB, 'y', M.cu, 12); // starter B+ stud
  const AB = ENGINE_SPOTS.altB;
  const altCable = cable(root, [[AB[0] - 0.012, AB[1], AB[2]], [1.85, 1.55, 0.39], [1.6, 1.38, 0.44], [1.25, 1.27, 0.45], [0.95, 1.2, 0.44], [J[0], 1.165, J[2]]], 0.007, M.red, 80);
  tag(altCable, 'altCable');
  cyl(root, 0.011, 0.02, AB, 'x', M.cu, 12); // alternator B+ terminal

  // engine ground strap: frame rail inner face to the flywheel housing, next to the starter
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: braidTex(), metalness: 0.7, roughness: 0.45 });
  const SH = ENGINE_SPOTS.starterHousing;
  const strapPts: V3[] = [[0.84, 0.9, 0.437], [0.84, 0.94, 0.41], [0.84, 0.99, 0.39], [0.835, 1.0, 0.37]];
  const strap = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts.map(v)), 24, 0.011, 6, false), strapMat);
  strap.scale.set(1, 1, 1);
  root.add(tag(strap, 'strap'));
  lug(root, [0.84, 0.9, 0.432], M.cu).rotation.x = Math.PI / 2;
  cyl(root, 0.016, 0.012, [0.835, 1.0, 0.365], 'z', M.cu, 12);

  // ---------------- PDC, ECM feed, ABS ECU, CAN backbone, 9-pin ----------------
  const pdc = new THREE.Group();
  box(pdc, [0.2, 0.12, 0.09], [0, 0, 0], M.pdc);
  box(pdc, [0.205, 0.02, 0.095], [0, 0.07, 0], M.blk);
  const fuseMat = (c: number) => mat(c, { roughness: 0.4, transparent: true, opacity: 0.85 });
  const ecmFuse = box(pdc, [0.012, 0.03, 0.03], [-0.04, 0.012, 0.05], fuseMat(0x2f7ae5));
  const absFuse = box(pdc, [0.012, 0.03, 0.03], [0.0, 0.012, 0.05], fuseMat(0xf2c12e));
  box(pdc, [0.012, 0.03, 0.03], [0.04, 0.012, 0.05], fuseMat(0xd23a2a));
  const pdcFace = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.04), new THREE.MeshStandardMaterial({ map: labelTex(['PDC', 'ECM 30A  ABS 15A  CAB 40A'], 180, 40, '#202226', '#cfcfcf'), roughness: 0.7 }));
  pdcFace.position.set(0, -0.03, 0.0455);
  pdc.add(pdcFace);
  pdc.position.set(0.98, 1.0, 0.52);
  root.add(tag(pdc, 'pdc'));
  tag(ecmFuse, 'ecmFuse');
  tag(absFuse, 'absFuse');
  cable(root, [[J[0] + 0.02, 1.15, J[2] + 0.02], [0.92, 1.12, 0.5], [0.98, 1.075, 0.52]], 0.006, M.red);
  // ECM: battery feed (fused) and ground to the block
  const EC = ENGINE_SPOTS.ecm;
  const ecmPlug = new THREE.Group();
  box(ecmPlug, [0.07, 0.11, 0.02], [0, 0, 0], M.blk);
  for (let i = 0; i < 4; i++) box(ecmPlug, [0.06, 0.004, 0.022], [0, -0.04 + i * 0.027, 0], M.pdc);
  ecmPlug.position.set(EC[0] - 0.04, EC[1], EC[2] + 0.012);
  root.add(tag(ecmPlug, 'ecmPlug'));
  cable(root, [[0.96, 1.0, 0.52], [1.1, 1.08, 0.5], [1.4, 1.22, 0.46], [1.62, 1.34, 0.36], [EC[0] - 0.04, EC[1] + 0.03, EC[2] + 0.03]], 0.004, M.wireR, 60);
  cable(root, [[EC[0] - 0.04, EC[1] - 0.03, EC[2] + 0.03], [1.68, 1.27, 0.33], [1.62, 1.22, 0.3]], 0.004, M.wireB);
  // ABS ECU on the inside of the left rail behind the cab (where the multimeter's harness levels put it), J1 on top
  const h3mm = (window as unknown as { h3ModuleModel?: (n: string, e: boolean) => THREE.Group }).h3ModuleModel;
  const absEcu = h3mm ? h3mm('ABS ECU', false) : (() => { const q = new THREE.Group(); box(q, [0.3, 0.2, 0.07], [0, 0, 0], M.blk); return q; })();
  absEcu.position.set(-1.25, 0.88, 0.49);
  absEcu.userData.elecModule = 'ABS ECU';
  root.add(tag(absEcu, 'absEcu'));
  const J1: V3 = [-1.25, 0.995, 0.53];
  const absPlug = new THREE.Group();
  box(absPlug, [0.09, 0.035, 0.05], [0, 0, 0], M.blk);
  box(absPlug, [0.08, 0.006, 0.045], [0, 0.02, 0], M.pdc);
  absPlug.position.set(J1[0], J1[1], J1[2]);
  root.add(tag(absPlug, 'absPlug'));
  cable(root, [[1.0, 1.0, 0.52], [0.9, 1.1, 0.475], [0.3, 1.1, 0.47], [-0.6, 1.1, 0.47], [-1.15, 1.08, 0.5], [J1[0] + 0.025, J1[1] + 0.02, J1[2]]], 0.004, M.wireR, 90);
  cable(root, [[J1[0] - 0.025, J1[1] + 0.02, J1[2]], [-1.3, 1.06, 0.5], [-1.32, 0.97, 0.455]], 0.004, M.wireB); // ground to the rail
  // CAN backbone: twisted yellow/green pair from the 9-pin in the cab down to the left rail, back to the TCM stub and
  // the ABS ECU (terminator at the rear end) and forward to the ECM (terminator at the engine end)
  const N9: V3 = [0.6, 1.63, 0.72];
  // lower dash on the driver's side, left of the engine tunnel: the 9-pin hangs under its edge
  const dash = new THREE.Group();
  box(dash, [0.12, 0.3, 0.52], [0.7, 1.82, 0.69], M.pdc).rotation.z = -0.25;
  box(dash, [0.04, 0.05, 0.52], [0.63, 1.68, 0.69], M.blk);
  root.add(tag(dash, 'dash'));
  const canMain: V3[] = [[N9[0] + 0.03, N9[1] - 0.02, N9[2] - 0.02], [0.64, 1.5, 0.7], [0.64, 1.32, 0.56], [0.66, 1.2, 0.5], [0.62, 1.115, 0.47], [-0.15, 1.115, 0.47], [-0.8, 1.115, 0.47], [-1.3, 1.1, 0.47]];
  const canTcm: V3[] = [[-0.15, 1.115, 0.47], [-0.16, 1.08, 0.5], [-0.15, 1.02, 0.52]];
  const canAbs: V3[] = [[-1.2, 1.112, 0.47], [-1.23, 1.07, 0.51], [J1[0], J1[1] + 0.02, J1[2] - 0.02]];
  const canEng: V3[] = [[0.62, 1.115, 0.47], [1.1, 1.22, 0.44], [1.5, 1.32, 0.42], [1.62, 1.45, 0.33]];
  ([[canMain, 'canBus'], [canTcm, 'canStubTcm'], [canAbs, 'canStubAbs'], [canEng, 'canStubEcm']] as [V3[], string][]).forEach(([pts, id]) => {
    const pair = new THREE.Group();
    cable(pair, pts.map((p) => [p[0], p[1] + 0.004, p[2]] as V3), 0.0035, M.can, 70);
    cable(pair, pts.map((p) => [p[0], p[1] - 0.004, p[2]] as V3), 0.0035, M.canL, 70);
    root.add(tag(pair, id));
  });
  const term = (p: V3, id: string) => {
    const t = new THREE.Group();
    box(t, [0.05, 0.03, 0.03], [0, 0, 0], M.blk);
    box(t, [0.012, 0.032, 0.032], [0.025, 0, 0], M.can);
    t.position.set(p[0], p[1], p[2]);
    root.add(tag(t, id));
    return t;
  };
  term([-1.33, 1.1, 0.47], 'canTermRear');
  term([1.64, 1.46, 0.32], 'canTermEng');
  // 9-pin diagnostic connector under the dash, left of the steering column, face toward the driver (-x)
  const nine = new THREE.Group();
  cyl(nine, 0.024, 0.05, [0, 0, 0], 'x', M.blk, 24);
  cyl(nine, 0.027, 0.008, [0.02, 0, 0], 'x', M.pdc, 24);
  const face9 = cyl(nine, 0.02, 0.002, [-0.026, 0, 0], 'x', mat(0x2a2a2e), 24);
  face9.userData.face = true;
  const PIN9: Record<string, [number, number]> = { A: [0.009, 0.006], B: [0.009, -0.006], C: [-0.004, 0.011], D: [-0.004, -0.011], E: [0, 0], F: [-0.012, 0.004], G: [-0.012, -0.004], H: [0.004, 0.013], J: [0.004, -0.013] };
  for (const k in PIN9) cyl(nine, 0.0018, 0.004, [-0.028, PIN9[k][0], PIN9[k][1]], 'x', M.cu, 8);
  box(nine, [0.06, 0.05, 0.008], [0.03, 0, 0.0], M.pdc); // bracket
  nine.position.set(N9[0], N9[1], N9[2]);
  root.add(tag(nine, 'ninePin'));
  const nine9 = (k: string): V3 => [N9[0] - 0.03, N9[1] + PIN9[k][0], N9[2] + PIN9[k][1]];

  // ---------------- test points ----------------
  const a = (p: V3) => v(p);
  const points: Record<TruckPoint, THREE.Vector3> = {
    bp: a([bpLug[0] + 0.02, bpLug[1] + 0.012, bpLug[2] + 0.012]),
    bn: a([bnLug[0] - 0.02, bnLug[1] + 0.012, bnLug[2] + 0.012]),
    b1: posts.p1.clone(), b2: posts.p2.clone(), b3: posts.p3.clone().add(new THREE.Vector3(-0.012, 0, 0.012)), b4: posts.p4.clone(),
    sb: a([SB[0], SB[1] + 0.035, SB[2]]),
    sg: a(SH),
    ab: a([AB[0] - 0.02, AB[1], AB[2]]),
    ag: a(ENGINE_SPOTS.altCase),
    fr: a([fr[0], fr[1], fr[2] + 0.03]),
    ep: a([EC[0] - 0.04, EC[1] + 0.03, EC[2] + 0.024]),
    eg: a([EC[0] - 0.04, EC[1] - 0.03, EC[2] + 0.024]),
    xp: a([J1[0] + 0.025, J1[1] + 0.03, J1[2] + 0.012]),
    xg: a([J1[0] - 0.025, J1[1] + 0.03, J1[2] + 0.012]),
    nA: a(nine9('A')), nB: a(nine9('B')), nC: a(nine9('C')), nD: a(nine9('D')),
  };
  const N = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
  const normals = {} as Record<TruckPoint, THREE.Vector3>;
  for (const k of Object.keys(points) as TruckPoint[]) {
    normals[k] = /^b[pn1-4]$/.test(k) ? N(0, 1, 0.25) : /^n/.test(k) ? N(-1, 0.25, 0) : k === 'fr' ? N(0, 0.3, 1) : /^x/.test(k) ? N(0, 1, 0.4) : N(0.1, 0.35, 1);
  }
  const mid = (o: THREE.Mesh & { curve: THREE.Curve<THREE.Vector3> }, t: number) => ({ meshes: [o as THREE.Mesh], at: o.curve.getPointAt(t), dir: o.curve.getTangentAt(t) });
  const sc = strap.geometry as THREE.TubeGeometry;
  const clamps: ElecInfo['clamps'] = {
    batCable: mid(batCable, 0.62),
    starterCable: mid(starterCable, 0.55),
    altCable: mid(altCable, 0.4),
    strap: { meshes: [strap], at: sc.parameters.path.getPointAt(0.45), dir: sc.parameters.path.getTangentAt(0.45) },
  };
  for (const id of Object.keys(clamps) as TruckClamp[]) clamps[id].meshes.forEach((m) => (m.userData.clamp = id));

  const info: ElecInfo = { points, normals, clamps, parts, lid, links, lugs, strapMat };
  g.userData.elec = info;
  return info;
}
