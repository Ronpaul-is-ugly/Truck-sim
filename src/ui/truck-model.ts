// Driveline and air brake hardware for the shared 3D truck (tools/truck-model, Blender): automated 10-speed
// transmission with clutch housing, two-piece driveshaft with carrier bearing, U-joints, tandem drive axles with
// the power divider, wheel ends (hubs, drums, dual wheels and tires), steer wheel ends, S-cam brakes, slack
// adjusters, spring brake and service chambers, relay / quick release / ABS valves and hoses.
// The GLB is authored in the same coordinates as h3EnvChassis (app.ts), so it is added to the truck as is and the
// chassis' simple driveline, axles and wheels are hidden. Moving parts are nodes with glTF extras:
//   spin: speed key (eng, in, cs, ms, out, ring, ds, ia, axle gear keys, wheel) turned about local `axis`
//   td / sub: the teardown unit a mesh comes off with, and its piece on the inspection bench
//   wheel: the wheel end it belongs to (fL fR rL rR sL sR), slack / push: brake slack adjuster and pushrod
//   pick: the part id for clicks, inside: internals for the see-inside view, shell: cases that go clear.
import THREE from './three-global';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const MODEL = 'models/truck_driveline.glb';
export const SLACK_L = 0.15; // slack adjuster length (m), cam to clevis
export type SpinKey = 'eng' | 'in' | 'cs' | 'ms' | 'out' | 'ring' | 'ds' | 'ia' | 'ringF' | 'ringR' | 'pinF' | 'pinR' | 'sideFL' | 'sideFR' | 'sideRL' | 'sideRR'
  | 'spF' | 'spR' | 'iadIn' | 'spI' | 'drive' | 'thru';
export type WheelKey = 'fL' | 'fR' | 'rL' | 'rR' | 'sL' | 'sR';
/** air brake wheel (lf rf lr rr) that each wheel end's chamber belongs to */
export const BRAKE_OF: Record<WheelKey, 'lf' | 'rf' | 'lr' | 'rr'> = { sL: 'lf', sR: 'rf', fL: 'lr', fR: 'rr', rL: 'lr', rR: 'rr' };

let model: Promise<THREE.Group> | null = null;

function fetchModel(): Promise<ArrayBuffer> {
  const get = (u: string) => fetch(new URL(u, document.baseURI)).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r;
  });
  // hosts that won't serve .glb (the Claude artifact preview) get the same bytes as base64 text
  return get(MODEL).then((r) => r.arrayBuffer()).catch(() => get(MODEL + '.b64.txt').then((r) => r.text()).then((t) => Uint8Array.from(atob(t.trim()), (c) => c.charCodeAt(0)).buffer));
}

/** Load (once) and return the model scene. Every viewer adds its own clone. */
export function loadTruckModel(): Promise<THREE.Group> {
  if (!model) {
    model = fetchModel().then((buf) => new Promise<THREE.Group>((res, rej) => {
      const gl = new GLTFLoader();
      gl.setMeshoptDecoder(MeshoptDecoder);
      gl.parse(buf, '', (g) => {
        g.scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
          if (!(o as THREE.Mesh).isMesh || !m || m.userData.fixed) return;
          // the shared viewers render with linear output (like the rest of the truck), so keep color maps linear
          if (m.map) m.map.encoding = THREE.LinearEncoding;
          m.userData.fixed = true;
          m.needsUpdate = true;
        });
        res(g.scene);
      }, rej);
    }));
    model.catch((e) => {
      console.warn('Truck driveline model failed to load', e);
      model = null;
    });
  }
  return model;
}

export interface TruckRig {
  root: THREE.Group;
  spins: { o: THREE.Object3D; key: string; axis: THREE.Vector3; q0: THREE.Quaternion; wheel?: WheelKey; sign: number }[];
  slacks: { o: THREE.Object3D; q0: THREE.Quaternion; wheel: WheelKey }[];
  pushes: { o: THREE.Object3D; x0: number; wheel: WheelKey }[];
  picks: Map<string, THREE.Mesh[]>;
  inside: THREE.Object3D[];
  shells: THREE.Mesh[];
  base: Map<THREE.Mesh, THREE.Material>;
  shellMat: Map<THREE.Material, THREE.Material>;
  hiMat: Map<string, THREE.Material>;
  shake: THREE.Object3D[];
  shakeP0: THREE.Vector3[];
  seeInside: boolean;
  sel: string | null;
  glow: Map<string, number>;
}

// Shafts that run fore and aft. Their angles are about the forward axis (+x), so a node whose spin axis was
// authored pointing rearward turns the other way. The axle-width keys (ring, sides) and the spiders are as authored.
const FORE_AFT = new Set(['eng', 'in', 'cs', 'ms', 'out', 'ring', 'ds', 'ia', 'pinF', 'pinR', 'iadIn', 'drive', 'thru']);
const AX: Record<string, THREE.Vector3> = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };

/** Hide the chassis' simple driveline / rear axles / wheels and add a clone of the model. */
export function attachTruckModel(g: THREE.Group, src: THREE.Group, renderer?: THREE.WebGLRenderer): TruckRig {
  g.traverse((o) => {
    if (o.userData.stockDrive) o.visible = false;
  });
  const root = src.clone(true) as THREE.Group;
  root.name = 'truckDriveline';
  let env: THREE.Texture | null = null;
  if (renderer) {
    const pm = new THREE.PMREMGenerator(renderer);
    env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }
  const rig: TruckRig = { root, spins: [], slacks: [], pushes: [], picks: new Map(), inside: [], shells: [], base: new Map(), shellMat: new Map(), hiMat: new Map(), shake: [], shakeP0: [], seeInside: false, sel: null, glow: new Map() };
  const mats = new Map<THREE.Material, THREE.Material>();
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const m3 = new THREE.Matrix3();
  root.traverse((o) => {
    const u = o.userData;
    if (u.spin) {
      let w: THREE.Object3D | null = o;
      while (w && !w.userData.wheel) w = w.parent;
      const axis = AX[u.axis || 'x'];
      // spin axis in the model's frame (+x forward): fore-aft shafts authored pointing rearward turn the other way
      const wa = axis.clone().applyMatrix3(m3.setFromMatrix4(new THREE.Matrix4().multiplyMatrices(rootInv, o.matrixWorld))).normalize();
      const sign = FORE_AFT.has(u.spin) && wa.x < -0.5 ? -1 : 1;
      rig.spins.push({ o, key: u.spin, axis, q0: o.quaternion.clone(), wheel: w?.userData.wheel, sign });
      if (u.spin === 'ds' || u.spin === 'ia') {
        rig.shake.push(o);
        rig.shakeP0.push(o.position.clone());
      }
    }
    if (u.slack || u.push) {
      let w: THREE.Object3D | null = o;
      while (w && !w.userData.wheel) w = w.parent;
      const wheel = (w?.userData.wheel || 'fL') as WheelKey;
      if (u.slack) rig.slacks.push({ o, q0: o.quaternion.clone(), wheel });
      else rig.pushes.push({ o, x0: o.position.x, wheel });
    }
    if (u.inside) {
      rig.inside.push(o);
      o.visible = false;
    }
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    // each viewer gets its own materials (highlight / clear cases change them)
    const sm = m.material as THREE.MeshStandardMaterial;
    if (!mats.has(sm)) {
      const c = sm.clone();
      if (env) {
        c.envMap = env;
        c.envMapIntensity = 0.55;
      }
      mats.set(sm, c);
    }
    m.material = mats.get(sm)!;
    rig.base.set(m, m.material);
    // gltfpack may put a mesh under its named node, so flags are looked up on the ancestors too
    let p: THREE.Object3D | null = m;
    let shell = false;
    while (p && p !== root && !p.userData.pick) {
      shell = shell || !!p.userData.shell;
      p = p.parent;
    }
    shell = shell || !!p?.userData.shell;
    const id = (p?.userData.pick as string) || 'truck';
    m.userData.spot = id;
    if (!rig.picks.has(id)) rig.picks.set(id, []);
    rig.picks.get(id)!.push(m);
    if (shell) rig.shells.push(m);
  });
  g.add(root);
  return rig;
}

function clearMat(rig: TruckRig, m: THREE.Material): THREE.Material {
  let c = rig.shellMat.get(m);
  if (!c) {
    const x = (m as THREE.MeshStandardMaterial).clone();
    x.transparent = true;
    x.opacity = 0.16;
    x.depthWrite = false;
    rig.shellMat.set(m, x);
    c = x;
  }
  return c;
}

function hiMat(rig: TruckRig, m: THREE.Material, color: number, k: number): THREE.Material {
  const key = `${m.uuid}:${color}`;
  let c = rig.hiMat.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!c) {
    c = (m as THREE.MeshStandardMaterial).clone();
    c.emissive = new THREE.Color(color);
    rig.hiMat.set(key, c);
  }
  c.emissiveIntensity = k;
  return c;
}

/** Re-apply materials: clear cases in the see-inside view, glow for the selected part and any live warnings. */
export function paintRig(rig: TruckRig) {
  for (const [m, b] of rig.base) {
    let mat = rig.seeInside && rig.shells.includes(m) ? clearMat(rig, b) : b;
    const id = m.userData.spot as string;
    const warn = rig.glow.get(id);
    if (warn !== undefined) mat = hiMat(rig, mat, warn, 0.55);
    else if (rig.sel && id === rig.sel) mat = hiMat(rig, mat, 0x3b8fd9, 0.45);
    m.material = mat;
  }
  for (const o of rig.inside) o.visible = rig.seeInside;
}

export function setSeeInside(rig: TruckRig, on: boolean) {
  rig.seeInside = on;
  paintRig(rig);
}
export function selectPart(rig: TruckRig, id: string | null) {
  rig.sel = id;
  paintRig(rig);
}
/** Warning glow per part id (e.g. clutch slipping, axle oil hot). Returns true if it changed. */
export function setGlow(rig: TruckRig, glow: Record<string, number | null>): boolean {
  let changed = false;
  for (const id in glow) {
    const v = glow[id];
    if (v === null) {
      if (rig.glow.delete(id)) changed = true;
    } else if (rig.glow.get(id) !== v) {
      rig.glow.set(id, v);
      changed = true;
    }
  }
  if (changed) paintRig(rig);
  return changed;
}

const qa = new THREE.Quaternion();
/** Turn the moving nodes. angles: radians per speed key; wheels: radians per wheel end; strokes: pushrod travel in meters. */
export function poseRig(rig: TruckRig, angles: Partial<Record<SpinKey, number>>, wheels: Partial<Record<WheelKey, number>>, strokes: Partial<Record<WheelKey, number>>, shake = 0) {
  for (const s of rig.spins) {
    const a = s.key === 'wheel' ? wheels[s.wheel as WheelKey] ?? 0 : angles[s.key as SpinKey] ?? 0;
    s.o.quaternion.copy(s.q0).multiply(qa.setFromAxisAngle(s.axis, a * s.sign));
  }
  for (const s of rig.slacks) {
    const st = strokes[s.wheel] ?? 0;
    s.o.quaternion.copy(s.q0).multiply(qa.setFromAxisAngle(AX.z, Math.asin(Math.min(0.9, st / SLACK_L))));
  }
  for (const p of rig.pushes) p.o.position.x = p.x0 - (strokes[p.wheel] ?? 0);
  const t = performance.now() / 1000;
  rig.shake.forEach((o, i) => {
    const p0 = rig.shakeP0[i];
    o.position.set(p0.x, p0.y + Math.sin(t * 47 + i) * shake, p0.z + Math.cos(t * 53 + i * 2) * shake);
  });
}

export { AXLE_TEETH, axleGearAngles } from './axle-gears';
