// Turbo housings, built to match the bladed wheels in tier4-upgrades.ts (model coordinates, shaft along x at
// y 0.68, z -0.27). Both are full 360° scrolls with a tongue, the way they are cast:
//  * compressor (cast aluminum): inlet bore with a hose bead, a shroud that follows the blade tips, a vaneless
//    diffuser, then a volute that grows all the way round and leaves tangentially as the discharge to the CAC hose
//    (outlet at x 0.2, y 0.86, z -0.12, pointing +x).
//  * turbine (cast iron): square inlet flange on the manifold riser (x -0.02, y 0.58), a tangential inlet into a
//    volute that shrinks as it wraps the wheel, the nozzle passage where the VGT vanes sit, a shroud over the
//    blade tips and an axial outlet with a V-band flange at x -0.175, where the exhaust elbow bolts on.
import * as THREE from 'three';

type P = [number, number, number];
const AY = 0.68, AZ = -0.27;
const V = (p: P) => new THREE.Vector3(p[0], p[1], p[2]);

/** Sweep a circle of radius r(t) along a path, with parallel-transport frames so it never twists. Open ends. */
function sweep(path: THREE.Vector3[], r: (t: number) => number, seg = 28): THREE.BufferGeometry {
  const n = path.length;
  const pos: number[] = [], idx: number[] = [];
  const T: THREE.Vector3[] = path.map((_, i) => path[Math.min(n - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize());
  let N = new THREE.Vector3(1, 0, 0);
  if (Math.abs(N.dot(T[0])) > 0.9) N.set(0, 1, 0);
  N.sub(T[0].clone().multiplyScalar(N.dot(T[0]))).normalize();
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      // parallel transport the normal from the previous tangent to this one
      const q = new THREE.Quaternion().setFromUnitVectors(T[i - 1], T[i]);
      N.applyQuaternion(q).normalize();
    }
    const B = new THREE.Vector3().crossVectors(T[i], N);
    const rr = r(i / (n - 1));
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const p = path[i].clone().addScaledVector(N, Math.cos(a) * rr).addScaledVector(B, Math.sin(a) * rr);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + seg + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A surface of revolution about the shaft line from (x, r) points. */
function lathe(pts: [number, number][], seg = 56): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), seg);
  g.applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)); // lathe axis y -> x
  g.translate(0, AY, AZ);
  return g;
}

/** A disc closing the small end of a scroll (the tongue side), centered at p, facing along n. */
function cap(p: THREE.Vector3, n: THREE.Vector3, r: number): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(r, 24);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n.clone().normalize())));
  g.translate(p.x, p.y, p.z);
  return g;
}

/** Points round the shaft at x: angle a (0 = straight up, increasing toward +z), centerline radius rc. */
const around = (x: number, a: number, rc: number) => new THREE.Vector3(x, AY + rc * Math.cos(a), AZ + rc * Math.sin(a));

function merge(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (const g of geos) {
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

function nutsOnCircle(x: number, r: number, n: number, size: number, a0 = 0): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (let k = 0; k < n; k++) {
    const p = around(x, a0 + (k / n) * Math.PI * 2, r);
    out.push(new THREE.CylinderGeometry(size, size, size * 1.2, 6).rotateZ(Math.PI / 2).translate(p.x, p.y, p.z));
  }
  return out;
}

// ---------------- compressor ----------------
export function compressorHousing(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // shroud + inlet bore (inside), then the lip, the outer inlet with its hose bead, and the front face of the scroll
  const shroud: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const s = i / 14; // diffuser end (back) -> inducer, following the blade tips with ~0.8 mm clearance
    const q = 1 - s;
    shroud.push([0.102 - 0.033 * Math.sin((q * Math.PI) / 2), 0.0288 + 0.0108 * (1 - Math.cos((q * Math.PI) / 2))]);
  }
  parts.push(lathe([
    [0.068, 0.057], ...shroud, [0.12, 0.0305], [0.15, 0.04], [0.158, 0.0415], // inner
    [0.16, 0.046], [0.158, 0.054], [0.15, 0.0545], [0.146, 0.052], [0.12, 0.05], [0.106, 0.052], [0.096, 0.062], [0.092, 0.078], [0.09, 0.09], // outer
  ]));
  // back face: the seal plate / backplate the housing clamps to, and the rear diffuser wall
  parts.push(lathe([[0.063, 0.039], [0.0625, 0.057], [0.058, 0.06], [0.052, 0.098], [0.046, 0.1], [0.044, 0.05], [0.046, 0.044]]));
  // the volute: grows from the tongue (just past top) all the way round, then the discharge leaves tangentially
  const X = 0.072, A0 = 0.38, A1 = Math.PI * 2;
  const path: THREE.Vector3[] = [];
  const rad: number[] = [];
  const NV = 72;
  for (let i = 0; i <= NV; i++) {
    const t = i / NV, a = A0 + (A1 - A0) * t;
    const rr = 0.007 + 0.021 * t;
    path.push(around(X, a, 0.06 + 0.9 * rr));
    rad.push(rr);
  }
  // discharge: off the top of the scroll toward +z, turning to +x to meet the CAC hose (0.2, 0.86, -0.12)
  const end = path[path.length - 1];
  const dis = new THREE.CatmullRomCurve3([end, V([0.073, end.y + 0.008, AZ + 0.035]), V([0.09, 0.808, -0.185]), V([0.135, 0.848, -0.138]), V([0.18, 0.86, -0.121]), V([0.206, 0.86, -0.12])], false, 'centripetal').getPoints(28);
  dis.shift();
  for (let i = 0; i < dis.length; i++) {
    path.push(dis[i]);
    rad.push(0.028 + 0.004 * Math.min(1, i / 10));
  }
  parts.push(sweep(path, (t) => rad[Math.round(t * (rad.length - 1))]));
  parts.push(cap(path[0], path[0].clone().sub(path[1]), rad[0] + 0.0005));
  // outlet bead and the tongue rib where the scroll meets its own start
  parts.push(new THREE.TorusGeometry(0.0335, 0.0025, 8, 36).rotateY(Math.PI / 2).translate(0.198, 0.86, -0.12));
  const tg = around(X, A0 - 0.06, 0.066);
  parts.push(new THREE.BoxGeometry(0.03, 0.012, 0.01).rotateX(-A0).translate(tg.x, tg.y, tg.z));
  // mounting: bolts through the backplate
  parts.push(...nutsOnCircle(0.05, 0.09, 8, 0.0055, 0.2));
  return merge(parts.map((g) => (g.getAttribute('normal') ? g : (g.computeVertexNormals(), g))));
}

// ---------------- turbine ----------------
export function turbineHousing(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // shroud over the blade tips, then the axial outlet (a gentle diffuser) and its V-band flange
  const shroud: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const s = i / 14; // radial inlet edge -> exducer
    const q = 1 - s;
    shroud.push([-0.108 + 0.039 * Math.sin((q * Math.PI) / 2), 0.0328 + 0.0082 * (1 - Math.cos((q * Math.PI) / 2))]);
  }
  parts.push(lathe([
    [-0.069, 0.056], ...shroud, [-0.14, 0.036], [-0.165, 0.042], [-0.175, 0.043], // inside: nozzle wall, shroud, outlet
    [-0.175, 0.058], [-0.168, 0.058], [-0.165, 0.05], [-0.13, 0.049], [-0.11, 0.056], [-0.1, 0.075], [-0.098, 0.09], // outside
  ]));
  // back wall of the nozzle passage (VGT vanes sit between it and the front wall) and the bearing-housing flange
  parts.push(lathe([[-0.062, 0.037], [-0.0615, 0.056], [-0.055, 0.062], [-0.045, 0.09], [-0.038, 0.092], [-0.034, 0.05], [-0.036, 0.042]]));
  // inlet: square flange on the riser, rising and leaning outboard into the scroll tangentially
  const X = -0.068, A0 = -Math.PI / 2, A1 = (3 * Math.PI) / 2 - 0.42;
  const start = around(X, A0, 0.058 + 0.9 * 0.034);
  const inlet = new THREE.CatmullRomCurve3([V([-0.02, 0.578, AZ]), V([-0.024, 0.6, AZ - 0.012]), V([-0.045, 0.635, AZ - 0.06]), V([X, start.y - 0.03, start.z]), start], false, 'centripetal').getPoints(20);
  const path: THREE.Vector3[] = [...inlet];
  const rad: number[] = inlet.map((_, i) => 0.042 - 0.008 * (i / (inlet.length - 1)));
  const NV = 72;
  for (let i = 1; i <= NV; i++) {
    const t = i / NV, a = A0 + (A1 - A0) * t;
    const rr = 0.034 - 0.025 * t; // the scroll shrinks as gas leaves it through the nozzle all the way round
    path.push(around(X, a, 0.058 + 0.9 * rr));
    rad.push(rr);
  }
  parts.push(sweep(path, (t) => rad[Math.round(t * (rad.length - 1))]));
  const e = path.length - 1;
  parts.push(cap(path[e], path[e].clone().sub(path[e - 1]), rad[e] + 0.0005));
  // inlet flange and its four nuts on the riser studs
  parts.push(new THREE.BoxGeometry(0.112, 0.014, 0.112).translate(-0.02, 0.585, AZ));
  for (const [dx, dz] of [[0.042, 0.042], [-0.042, 0.042], [0.042, -0.042], [-0.042, -0.042]])
    parts.push(new THREE.CylinderGeometry(0.0075, 0.0075, 0.009, 6).translate(-0.02 + dx, 0.596, AZ + dz));
  // V-band lips at the outlet, ready for the elbow's clamp
  parts.push(new THREE.TorusGeometry(0.057, 0.003, 8, 40).rotateY(Math.PI / 2).translate(-0.172, AY, AZ));
  return merge(parts.map((g) => (g.getAttribute('normal') ? g : (g.computeVertexNormals(), g))));
}
