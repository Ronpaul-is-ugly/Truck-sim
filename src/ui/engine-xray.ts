// X-ray view of the teardown engine: the block, head and outside parts turn to glass so the moving parts stay solid,
// and every cylinder shows what is happening in it: the fresh air charge, the air heating as it is squeezed, the
// injector's pilot and main sprays from its 8 nozzle holes, the flame and the burned gas leaving. Fuel per cylinder
// and compression sealing come from the shared truck (cycleForCylinder), so a dead injector or a leaking cylinder
// shows up here exactly as the sim has it.
import * as THREE from 'three';
import { ENGINE_SPEC, cylinderAngle, strokeAt, airTempC, type Stroke } from '../engine';

// geometry, model coordinates (meters): tools/engine-model/parts_core.py and parts_top.py
const CX = (i: number) => 0.4 - i * 0.16; // cylinder 1 at the front (+x)
const R = ENGINE_SPEC.strokeMm / 2000;
const L = 0.256;
const CH = 0.075; // wrist pin to crown
const HEAD_FACE = 0.418;
const BORE = 0.0645;
const NOZZLE_Y = 0.411; // spray holes, just proud of the fire deck
const HOLES = 8;
const SPRAY_DEG = 74; // each plume from the injector axis (148° included spray angle)
const PLUME_LEN = 0.05;

/** Parts that stay solid in X-ray: the moving parts and the fuel system you want to watch. */
export const XRAY_SOLID = new Set(['pistons', 'crankshaft', 'injectors', 'valves', 'fuel']);
export const XRAY_OPACITY = 0.12;

/** Turn a part's meshes to glass (or back). Remembers each material's own settings. */
export function ghostPart(g: THREE.Object3D, on: boolean, opacity = XRAY_OPACITY) {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (on && m.userData.xrShadow === undefined) {
      m.userData.xrShadow = m.castShadow;
      m.castShadow = false;
      m.renderOrder = 1;
    } else if (!on && m.userData.xrShadow !== undefined) {
      m.castShadow = m.userData.xrShadow as boolean;
      m.renderOrder = 0;
      delete m.userData.xrShadow;
    }
    const mat = m.material as THREE.MeshStandardMaterial;
    const u = mat.userData;
    if (on && !u.xr) {
      u.xr = { t: mat.transparent, o: mat.opacity, d: mat.depthWrite };
      mat.transparent = true;
      mat.opacity = opacity;
      mat.depthWrite = false;
      mat.needsUpdate = true;
    } else if (!on && u.xr) {
      mat.transparent = u.xr.t;
      mat.opacity = u.xr.o;
      mat.depthWrite = u.xr.d;
      delete u.xr;
      mat.needsUpdate = true;
    }
  });
}

export interface CylIn {
  /** Fuel burned this cycle relative to full load, 0–1; 0 = no injection (engine off, cranking or a dead injector). */
  fuel: number;
  sealing: number;
}
export type Phase = 'intake' | 'compression' | 'pilot' | 'inject' | 'burn' | 'power' | 'exhaust';
export interface CylOut {
  n: number;
  theta: number;
  stroke: Stroke;
  phase: Phase;
  /** Gas temperature in the cylinder, °C (teaching estimate). */
  tempC: number;
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Injection and burn timing for a cylinder angle θ (TDC firing = 360°). */
export function injectionAt(th: number, fuel: number) {
  const soi = 360 - ENGINE_SPEC.injectionBtdc; // main injection start
  const eoi = soi + 3 + 20 * fuel; // longer pulse for more fuel
  const pilot = fuel > 0 && th >= soi - 14 && th < soi - 11 ? (th - (soi - 14)) / 3 : -1;
  const main = fuel > 0 && th >= soi && th < eoi + 3 ? (th - soi) / (eoi - soi) : -1; // >1: needle closed, spray tailing off
  // heat release: short ignition delay, a fast premixed spike, then a diffusion flame while fuel keeps coming, then burn-out
  const ign = soi + 3;
  let burn = 0;
  if (fuel > 0 && th >= ign) {
    const t = th - ign;
    const spike = t < 6 ? smooth(t / 6) : 1;
    const tail = th < eoi + 6 ? 1 : Math.exp(-(th - eoi - 6) / 28);
    burn = spike * tail * (0.45 + 0.55 * fuel);
    if (th > 500) burn *= clamp(1 - (th - 500) / 30, 0, 1);
  }
  return { soi, eoi, pilot, main, burn };
}

// cold charge is saturated blue and anything hot is red-orange, so the temperature reads at a glance
const COL = {
  air: new THREE.Color(0x0a5cff).convertSRGBToLinear(),
  hot: new THREE.Color(0xff3000).convertSRGBToLinear(),
  flame: new THREE.Color(0xff5a14),
  core: new THREE.Color(0xffa040),
  exhaust: new THREE.Color(0xff5a00).convertSRGBToLinear(),
  fuel: new THREE.Color(0xfff2c8),
};

interface Cyl {
  gas: THREE.Mesh;
  gasMat: THREE.MeshBasicMaterial;
  fire: THREE.Mesh;
  fireMat: THREE.MeshBasicMaterial;
  plumes: THREE.Mesh[];
  plumeMat: THREE.MeshBasicMaterial;
  blobs: THREE.Mesh[];
  blobMat: THREE.MeshBasicMaterial;
}

export class CombustionFx {
  readonly group = new THREE.Group();
  private cyls: Cyl[] = [];
  private light = new THREE.PointLight(0xff7a2a, 0, 0.9, 2);
  private c = new THREE.Color();

  constructor() {
    this.group.name = 'combustionFx';
    this.group.visible = false;
    const column = new THREE.CylinderGeometry(BORE, BORE, 1, 40, 1, false).translate(0, 0.5, 0);
    const cone = new THREE.ConeGeometry(1, 1, 12, 1, true).translate(0, -0.5, 0); // apex at the origin, opening along -y
    const ball = new THREE.SphereGeometry(1, 16, 10);
    const down = new THREE.Vector3(0, -1, 0);
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      g.position.x = CX(i);
      const gasMat = new THREE.MeshBasicMaterial({ color: COL.air, toneMapped: false, transparent: true, opacity: 0.2, depthWrite: false });
      const gas = new THREE.Mesh(column, gasMat);
      gas.renderOrder = 2;
      const fireMat = new THREE.MeshBasicMaterial({ color: COL.flame, toneMapped: false, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
      const fire = new THREE.Mesh(column, fireMat);
      fire.renderOrder = 4;
      fire.scale.set(0.92, 1, 0.92);
      const plumeMat = new THREE.MeshBasicMaterial({ color: COL.fuel, toneMapped: false, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const blobMat = new THREE.MeshBasicMaterial({ color: COL.core, toneMapped: false, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
      const plumes: THREE.Mesh[] = [];
      const blobs: THREE.Mesh[] = [];
      const a = (SPRAY_DEG * Math.PI) / 180;
      for (let k = 0; k < HOLES; k++) {
        const t = (k / HOLES) * Math.PI * 2 + Math.PI / HOLES;
        const dir = new THREE.Vector3(Math.cos(t) * Math.sin(a), -Math.cos(a), Math.sin(t) * Math.sin(a));
        const p = new THREE.Mesh(cone, plumeMat);
        p.position.set(0, NOZZLE_Y, 0);
        p.quaternion.setFromUnitVectors(down, dir);
        p.renderOrder = 5;
        p.userData.dir = dir;
        plumes.push(p);
        const b = new THREE.Mesh(ball, blobMat);
        b.renderOrder = 5;
        b.userData.dir = dir;
        b.userData.seed = Math.random() * 10;
        blobs.push(b);
      }
      g.add(gas, fire, ...plumes, ...blobs);
      this.group.add(g);
      this.cyls.push({ gas, gasMat, fire, fireMat, plumes, plumeMat, blobs, blobMat });
    }
    this.group.add(this.light);
  }

  /** Pose every cylinder's gas, spray and flame for crank angle phi (cylinder 1's angle, 0–720). */
  update(phi: number, cyl: CylIn[], intakeC: number, now: number): CylOut[] {
    const out: CylOut[] = [];
    let best = 0;
    const lp = new THREE.Vector3();
    for (let i = 0; i < 6; i++) {
      const n = i + 1;
      const C = this.cyls[i];
      const { fuel, sealing } = cyl[i];
      const th = cylinderAngle(phi, n);
      const a = ((th % 360) * Math.PI) / 180;
      const zp = R * Math.sin(a);
      const crown = R * Math.cos(a) + Math.sqrt(L * L - zp * zp) + CH;
      const h = Math.max(0.002, HEAD_FACE - crown);
      C.gas.position.y = C.fire.position.y = crown;
      C.gas.scale.y = C.fire.scale.y = h;
      const st = strokeAt(th);
      const inj = injectionAt(th, fuel);
      // ---- the gas charge ----
      let tempC = intakeC;
      let op = 0.28;
      if (th < 215 || th >= 700) {
        this.c.copy(COL.air);
      } else if (th < 360 && inj.burn === 0) {
        tempC = airTempC(th, intakeC, sealing);
        const k = clamp((tempC - intakeC) / 600, 0, 1);
        this.c.copy(COL.air).lerp(COL.hot, k);
        op = 0.28 + 0.3 * k;
      } else if (th < 500) {
        // burning, then expanding: the gas cools as the piston goes down
        const hot = fuel > 0 ? clamp(1 - (th - 360) / 170, 0, 1) : 0;
        tempC = fuel > 0 ? 500 + 1300 * inj.burn + 300 * hot : airTempC(720 - th, intakeC, sealing);
        this.c.copy(COL.exhaust).lerp(COL.flame, Math.pow(hot, 0.6));
        if (fuel === 0) this.c.copy(COL.air).lerp(COL.hot, clamp((tempC - intakeC) / 600, 0, 1));
        op = fuel > 0 ? 0.36 + 0.2 * hot : 0.28;
      } else {
        // exhaust: blow-down, then the piston pushes the burned gas out
        const k = clamp((th - 500) / 200, 0, 1);
        tempC = fuel > 0 ? 650 - 300 * k : intakeC;
        this.c.copy(fuel > 0 ? COL.exhaust : COL.air).lerp(COL.air, smooth(k) * 0.6);
        op = fuel > 0 ? 0.36 - 0.1 * k : 0.28;
      }
      C.gasMat.color.copy(this.c);
      C.gasMat.opacity = op;
      // ---- the flame fills the chamber and follows the piston down ----
      const flick = 0.85 + 0.15 * Math.sin(now / 37 + i * 1.7) * Math.sin(now / 53 + i);
      C.fireMat.opacity = clamp(inj.burn * 0.65 * flick, 0, 1);
      C.fireMat.color.copy(COL.flame).lerp(COL.core, clamp(inj.burn - 0.4, 0, 1));
      C.fire.visible = inj.burn > 0.01;
      // ---- the sprays: thin pilot, then the main shot, tips reaching for the bowl rim ----
      let len = 0, sOp = 0, w = 0.0035;
      if (inj.pilot >= 0) {
        len = PLUME_LEN * 0.45 * Math.sqrt(clamp(inj.pilot * 2, 0, 1));
        sOp = 0.55;
        w = 0.0022;
      } else if (inj.main >= 0) {
        const t = inj.main;
        len = PLUME_LEN * Math.sqrt(clamp(t * 3, 0, 1));
        sOp = t <= 1 ? 0.75 : clamp(1 - (t - 1) * 3, 0, 0.75);
        w = 0.0035 + 0.0015 * fuel;
      }
      C.plumeMat.opacity = sOp;
      for (const p of C.plumes) {
        p.visible = len > 0.0005 && sOp > 0.01;
        p.scale.set(w, len, w);
      }
      // ---- ignition kernels where each spray meets the hot air, growing into the flame ----
      const bOp = inj.burn > 0 && th < 400 ? clamp(inj.burn * (1 - (th - 355) / 50), 0, 1) : 0;
      C.blobMat.opacity = bOp * 0.6;
      for (const b of C.blobs) {
        b.visible = bOp > 0.01;
        if (!b.visible) continue;
        const d = b.userData.dir as THREE.Vector3;
        const reach = Math.min(PLUME_LEN * 0.8, PLUME_LEN * 0.5 + (th - 355) * 0.002);
        b.position.set(d.x * reach, NOZZLE_Y + d.y * reach - 0.004, d.z * reach);
        const s = 0.006 + 0.012 * inj.burn * (0.8 + 0.2 * Math.sin(now / 41 + (b.userData.seed as number)));
        b.scale.set(s, s * 0.7, s);
      }
      if (inj.burn > best) {
        best = inj.burn;
        lp.set(CX(i), crown + h / 2, 0);
      }
      const phase: Phase = inj.pilot >= 0 ? 'pilot' : inj.main >= 0 && inj.main <= 1 ? 'inject' : inj.burn > 0.35 ? 'burn' : st;
      out.push({ n, theta: th, stroke: st, phase, tempC });
    }
    this.light.intensity = best * 2.2;
    this.light.position.copy(lp);
    return out;
  }
}
