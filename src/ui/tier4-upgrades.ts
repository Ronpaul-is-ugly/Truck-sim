// Runtime upgrades to the Tier 4 engine GLB, applied once when it loads (every view that clones it gets them):
//  * the turbo's compressor and turbine wheels, rebuilt as real blade surfaces (the baked ones were flat boxes), on
//    nodes marked `turboSpin` so the teardown can spin them;
//  * the compressor and turbine housings (src/ui/turbo-housings.ts): full scrolls built to fit those wheels;
//  * the injector nozzles, pulled up so their tips stand about 5 mm proud of the fire deck. The model source
//    (tools/engine-model/parts_top.py) has the same fix; this keeps the shipped GLB right until it is rebuilt.
import * as THREE from 'three';
import { compressorHousing, turbineHousing } from './turbo-housings';

const AXIS_Y = 0.68, AXIS_Z = -0.27; // turbo shaft centerline (model coordinates), along x

interface WheelSpec {
  /** x of the axial end (inducer for the compressor, exducer for the turbine) and of the radial end. */
  xAxial: number;
  xRadial: number;
  hubAxial: number; // hub radius at the axial end
  tipAxial: number; // blade tip radius at the axial end
  rRadial: number; // blade tip radius at the radial end
  hubRadial: number; // hub radius at the radial end (the back disc carries it out)
  blades: number;
  splitters: boolean;
  /** Blade wrap at the axial end (rad, more at the tip) and backsweep at the radial end. */
  twist: number;
  backsweep: number;
  backDisc: number; // back disc radius
  thick: number;
}

/** One blade as a thin closed surface: s runs axial end -> radial end, t runs hub -> tip. */
function blade(sp: WheelSpec, theta0: number, s0: number, out: number[], idx: number[]) {
  const NS = 22, NT = 7;
  const dirX = Math.sign(sp.xRadial - sp.xAxial);
  const pt = (s: number, t: number, side: number): [number, number, number] => {
    const q = Math.sin((s * Math.PI) / 2); // shroud: axial, then turning radial
    const xh = sp.xAxial + (sp.xRadial - sp.xAxial) * s;
    const rh = sp.hubAxial + (sp.hubRadial - sp.hubAxial) * s * s;
    const xs = sp.xAxial + (sp.xRadial - sp.xAxial - dirX * 0.003) * q;
    const rs = sp.tipAxial + (sp.rRadial - sp.tipAxial) * (1 - Math.cos((s * Math.PI) / 2));
    const x = xh + (xs - xh) * t;
    const r = rh + (rs - rh) * t;
    const th = theta0 - Math.pow(1 - s, 1.6) * sp.twist * (0.55 + 0.45 * t) + s * s * sp.backsweep + (side * sp.thick) / Math.max(r, 0.004);
    return [x, AXIS_Y + r * Math.cos(th), AXIS_Z + r * Math.sin(th)];
  };
  const base = out.length / 3;
  for (const side of [-0.5, 0.5])
    for (let i = 0; i <= NS; i++)
      for (let j = 0; j <= NT; j++) out.push(...pt(s0 + ((1 - s0) * i) / NS, j / NT, side));
  const row = NT + 1, face = (NS + 1) * row;
  for (let i = 0; i < NS; i++)
    for (let j = 0; j < NT; j++) {
      const a = base + i * row + j, b = a + row;
      idx.push(a, b, a + 1, b, b + 1, a + 1); // pressure side
      idx.push(face + a, face + a + 1, face + b, face + b, face + a + 1, face + b + 1); // suction side
    }
  for (let i = 0; i < NS; i++) {
    // tip edge, so the blade has thickness where you see it
    const a = base + i * row + NT, b = a + row;
    idx.push(a, face + a, b, b, face + a, face + b);
  }
}

function wheelGeometry(sp: WheelSpec): THREE.BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  for (let k = 0; k < sp.blades; k++) {
    const a = (k / sp.blades) * Math.PI * 2;
    blade(sp, a, 0, pos, idx);
    if (sp.splitters) blade(sp, a + Math.PI / sp.blades, 0.38, pos, idx);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Hub: a lathe along the shaft from the axial end (with its nose) to the back disc. */
function hubGeometry(sp: WheelSpec, nose: number): THREE.BufferGeometry {
  const d = Math.sign(sp.xRadial - sp.xAxial);
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0.0005, sp.xAxial - d * nose));
  pts.push(new THREE.Vector2(sp.hubAxial * 0.7, sp.xAxial - d * nose * 0.4));
  for (let i = 0; i <= 12; i++) {
    const s = i / 12;
    pts.push(new THREE.Vector2(sp.hubAxial + (sp.hubRadial - sp.hubAxial) * s * s, sp.xAxial + (sp.xRadial - sp.xAxial) * s));
  }
  pts.push(new THREE.Vector2(sp.backDisc, sp.xRadial));
  pts.push(new THREE.Vector2(sp.backDisc, sp.xRadial + d * 0.0025));
  pts.push(new THREE.Vector2(sp.hubAxial * 1.2, sp.xRadial + d * 0.006));
  pts.push(new THREE.Vector2(0.0005, sp.xRadial + d * 0.006));
  const g = new THREE.LatheGeometry(pts, 48);
  // lathe is around y: lay it along x and onto the shaft line
  g.applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.PI / 2));
  g.translate(0, AXIS_Y, AXIS_Z);
  return g;
}

function merge(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (const g0 of geos) {
    const g = g0;
    const base = pos.length / 3;
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) idx.push(base + i);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setIndex(idx);
  return out;
}

// Compressor: forged aluminum, 6 full + 6 splitter blades, inducer facing the inlet (+x), backswept exducer.
const COMP: WheelSpec = { xAxial: 0.102, xRadial: 0.066, hubAxial: 0.009, tipAxial: 0.028, rRadial: 0.038, hubRadial: 0.03, blades: 6, splitters: true, twist: 1.05, backsweep: 0.45, backDisc: 0.0385, thick: 0.0011 };
// Turbine: cast Inconel, 11 radial-inflow blades, exhaust in at the rim, out axially toward the outlet (-x).
const TURB: WheelSpec = { xAxial: -0.108, xRadial: -0.066, hubAxial: 0.011, tipAxial: 0.032, rRadial: 0.04, hubRadial: 0.032, blades: 11, splitters: false, twist: 0.85, backsweep: 0, backDisc: 0.036, thick: 0.0016 };

function compressorWheel(): THREE.BufferGeometry {
  const nut = new THREE.CylinderGeometry(0.0075, 0.0075, 0.009, 6).rotateZ(Math.PI / 2).translate(COMP.xAxial + 0.004, AXIS_Y, AXIS_Z);
  return merge([wheelGeometry(COMP), hubGeometry(COMP, 0.004), nut.toNonIndexed()]);
}
function shaftAndTurbine(): THREE.BufferGeometry {
  const shaft = new THREE.CylinderGeometry(0.006, 0.006, 0.17, 16).rotateZ(Math.PI / 2).translate(0, AXIS_Y, AXIS_Z);
  const seal = new THREE.CylinderGeometry(0.0085, 0.0085, 0.008, 20).rotateZ(Math.PI / 2).translate(-0.062, AXIS_Y, AXIS_Z);
  return merge([wheelGeometry(TURB), hubGeometry(TURB, 0.003), shaft, seal]);
}

/** Put new model-space geometry on a mesh node, with its origin moved onto the shaft line so it spins true. */
function replaceOnAxis(mesh: THREE.Mesh, geo: THREE.BufferGeometry, mat: THREE.Material) {
  mesh.updateWorldMatrix(true, false);
  const wp = mesh.getWorldPosition(new THREE.Vector3());
  const target = new THREE.Vector3(wp.x, AXIS_Y, AXIS_Z);
  if (mesh.parent) {
    mesh.parent.updateWorldMatrix(true, false);
    mesh.position.copy(mesh.parent.worldToLocal(target.clone()));
  }
  mesh.quaternion.identity();
  mesh.scale.set(1, 1, 1);
  mesh.updateWorldMatrix(true, false);
  geo.applyMatrix4(mesh.matrixWorld.clone().invert());
  mesh.geometry.dispose();
  mesh.geometry = geo;
  mesh.material = mat;
  mesh.userData.turboSpin = true;
  mesh.userData.axis = 'x';
}

/** Pull the long nozzle up: everything below the injector body (model y < 0.425) is squeezed into 0.410–0.425. */
function fixInjectorNozzle(mesh: THREE.Mesh) {
  const g = mesh.geometry;
  const src = g.getAttribute('position');
  const m = mesh.matrixWorld, inv = m.clone().invert();
  const arr = new Float32Array(src.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < src.count; i++) {
    v.fromBufferAttribute(src as THREE.BufferAttribute, i).applyMatrix4(m);
    if (v.y < 0.425) v.y = 0.425 - (0.425 - v.y) * (0.015 / 0.058);
    v.applyMatrix4(inv);
    arr[i * 3] = v.x;
    arr[i * 3 + 1] = v.y;
    arr[i * 3 + 2] = v.z;
  }
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
}

export function upgradeTier4(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const alu = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xc9ccd0).convertSRGBToLinear(), metalness: 0.9, roughness: 0.28, side: THREE.DoubleSide });
  const inconel = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x6e665e).convertSRGBToLinear(), metalness: 0.85, roughness: 0.42, side: THREE.DoubleSide });
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const flagged = (o: THREE.Object3D | null, key: string) => {
    while (o) {
      if (o.userData[key] !== undefined) return true;
      o = o.parent;
    }
    return false;
  };
  const subOf = (o: THREE.Object3D | null) => {
    while (o && o.userData.sub === undefined) o = o.parent;
    return o ? (o.userData.sub as string) : undefined;
  };
  // housings: the baked castings stopped short of a full scroll; the biggest mesh of each sub-part is the casting
  const aluCast = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x9c9fa2).convertSRGBToLinear(), metalness: 0.5, roughness: 0.7, side: THREE.DoubleSide });
  const ironCast = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x5a4136).convertSRGBToLinear(), metalness: 0.45, roughness: 0.82, side: THREE.DoubleSide });
  for (const [sub, geo, mat] of [['tCompHsg', compressorHousing, aluCast], ['tTurbHsg', turbineHousing, ironCast]] as const) {
    const own = meshes.filter((m) => subOf(m) === sub && !flagged(m, 'sensor'));
    const vol = (m: THREE.Mesh) => new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).toArray().reduce((a, b) => a * b, 1);
    const main = own.sort((a, b) => vol(b) - vol(a))[0];
    if (!main) continue;
    main.updateWorldMatrix(true, false);
    const g = geo();
    g.applyMatrix4(main.matrixWorld.clone().invert());
    main.geometry.dispose();
    main.geometry = g;
    main.material = mat;
  }
  let comp = false, turb = false;
  for (const m of meshes) {
    const sub = subOf(m);
    if (sub === 'tCompWheel' && !comp) {
      // the wheel and its nut were joined into one mesh: the whole sub-part becomes the new wheel
      replaceOnAxis(m, compressorWheel(), alu);
      comp = true;
    } else if (sub === 'tCompWheel') m.visible = false;
    else if (sub === 'tShaft' && !turb) {
      replaceOnAxis(m, shaftAndTurbine(), inconel);
      turb = true;
    } else if (sub === 'tShaft') m.visible = false;
    else if (sub === 'injBody' || sub === 'injNozzle') {
      const bb = new THREE.Box3().setFromObject(m);
      if (bb.min.y < 0.4) fixInjectorNozzle(m);
    }
  }
}
