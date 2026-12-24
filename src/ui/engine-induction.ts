// Air induction system around the teardown engine: air cleaner, intake pipe to the turbo's compressor, the hot
// boost pipe to the charge air cooler (CAC) in front of the engine, the cooled pipe back to the intake throttle, and
// the intake manifold. In X-ray the pipes turn to glass and the air shows as moving particles: cool outside air,
// heated by the compressor, cooled again across the CAC core, then into each cylinder while its intake valve is open.
// Model coordinates (meters): the turbo is at (-0.02, 0.68, -0.27), compressor inlet facing +x, its outlet at
// (0.27, 0.86, -0.12); the intake manifold inlet hose ends at (0.64, 0.80, 0.27) (tools/engine-model/parts_top.py).
import * as THREE from 'three';
import { cylinderAngle, valveLift } from '../engine';
import { ghostPart } from './engine-xray';

type P = [number, number, number];
type Need = 'turbo' | 'intakeManifold' | 'exhaustManifold' | 'exhaustOutlet';
const v = (p: P) => new THREE.Vector3(p[0], p[1], p[2]);
const CX = (i: number) => 0.4 - i * 0.16;
const lin = (c: number) => new THREE.Color(c).convertSRGBToLinear();

const FILTER: P = [0.45, 1.07, -0.48]; // air cleaner canister center
const CAC_X = 1.08;
const CAC_Y0 = 0.08, CAC_Y1 = 0.68, CAC_Z = 0.42;

// pipe routes
const R_INLET: P[] = [[0.45, 0.9, -0.48], [0.45, 0.8, -0.45], [0.38, 0.7, -0.33], [0.3, 0.685, -0.28], [0.22, 0.68, -0.27], [0.15, 0.68, -0.27]]; // over the inlet bell
// the hose slips over the compressor housing's outlet (it ends at x 0.2, radius 0.032)
const R_HOT: P[] = [[0.19, 0.86, -0.12], [0.3, 0.865, -0.12], [0.45, 0.9, -0.14], [0.78, 0.92, -0.3], [0.98, 0.88, -0.47], [CAC_X, 0.74, -CAC_Z - 0.05]];
const R_COLD: P[] = [[CAC_X, 0.74, CAC_Z + 0.05], [1.04, 0.86, 0.46], [0.86, 0.87, 0.3], [0.72, 0.8, 0.27], [0.63, 0.8, 0.27]];

// Hot vs cold is pushed to the extremes on purpose: every cold stream is saturated blue, every hot one red-orange,
// with no pale or grey tones that additive glow would wash out to white.
// (lin(): the hex is the colour you see on screen; without it the sRGB output lifts the small channels and blue turns cyan)
const COOL = lin(0x1a8cff), HOT = lin(0xff2a00), CHARGE = lin(0x0a3cff);
const GAS = lin(0xff1800), SPENT = lin(0xff5a00);
const TX = -0.02, TY = 0.68, TZ = -0.27; // turbo shaft line
/** Points on a spiral around the turbo shaft at x, from angle a0 to a1 (rad), radius r0 to r1. */
function spiral(x: number, a0: number, a1: number, r0: number, r1: number, n = 10): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t;
    out.push([x, TY + r * Math.cos(a), TZ + r * Math.sin(a)]);
  }
  return out;
}

interface Flow {
  curve: THREE.Curve<THREE.Vector3>;
  len: number;
  n: number;
  u: Float32Array;
  color: (u: number, out: THREE.Color) => void;
  /** Which installed parts this stretch of air needs. */
  needs: Need[];
  cyl?: number;
  valve?: 'intake' | 'exhaust';
  pts: THREE.Points;
  /** A glowing stream down the middle of the pipe, its streaks scrolling the way the air goes. */
  stream: THREE.Mesh;
  tex: THREE.Texture;
}
const TAIL = 4; // points per particle: a bright head and a fading tail
const TAIL_GAP = 0.018; // m between tail points
const STREAK = 0.09; // m from one streak to the next on the stream

function streakTexture(): THREE.Texture {
  // sawtooth along the flow: dim at the back of each streak, brightest at its leading edge, so the direction shows
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 4;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0.12)');
  gr.addColorStop(0.75, 'rgba(255,255,255,0.75)');
  gr.addColorStop(0.92, 'rgba(255,255,255,1)');
  gr.addColorStop(1, 'rgba(255,255,255,0.12)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 4);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

function dotTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.45, 'rgba(255,255,255,.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}
function finTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = '#9a9ea3';
  g.fillRect(0, 0, 256, 16);
  for (let x = 0; x < 256; x += 4) {
    g.fillStyle = x % 8 ? '#6d7176' : '#c4c8cc';
    g.fillRect(x, 0, 2, 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 30);
  return t;
}

function poly(pts: P[]): THREE.CurvePath<THREE.Vector3> {
  const cp = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < pts.length; i++) cp.add(new THREE.LineCurve3(v(pts[i - 1]), v(pts[i])));
  return cp;
}
const smoothCurve = (pts: P[]) => new THREE.CatmullRomCurve3(pts.map(v), false, 'centripetal');

export class Induction {
  readonly group = new THREE.Group();
  /** Pipes and parts, by which engine part they bolt to. */
  private byNeed = { turbo: new THREE.Group(), intakeManifold: new THREE.Group(), always: new THREE.Group() };
  private flows: Flow[] = [];
  private c = new THREE.Color();

  constructor() {
    this.group.name = 'airInduction';
    Object.values(this.byNeed).forEach((g) => this.group.add(g));
    const hose = new THREE.MeshStandardMaterial({ color: lin(0x1c1d20), roughness: 0.55, metalness: 0 });
    const alu = new THREE.MeshStandardMaterial({ color: lin(0x9a9ea2), roughness: 0.4, metalness: 0.8 });
    const cast = new THREE.MeshStandardMaterial({ color: lin(0x6f7378), roughness: 0.65, metalness: 0.6 });
    const plastic = new THREE.MeshStandardMaterial({ color: lin(0x232427), roughness: 0.7 });
    const media = new THREE.MeshStandardMaterial({ color: lin(0xd8c79a), roughness: 0.9 });
    const fins = new THREE.MeshStandardMaterial({ map: finTexture(), roughness: 0.5, metalness: 0.7 });
    const steel = new THREE.MeshStandardMaterial({ color: lin(0x3a3c40), roughness: 0.5, metalness: 0.6 });
    const add = (parent: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: P = [0, 0, 0], rot?: P) => {
      const m = new THREE.Mesh(geo, mat.clone());
      m.position.set(p[0], p[1], p[2]);
      if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const tube = (parent: THREE.Group, route: P[], r: number, mat: THREE.Material) => add(parent, new THREE.TubeGeometry(smoothCurve(route), 48, r, 20, false), mat);
    const clampAt = (parent: THREE.Group, route: P[], t: number, r: number) => {
      const cv = smoothCurve(route);
      const m = add(parent, new THREE.TorusGeometry(r + 0.003, 0.004, 6, 28), steel, cv.getPointAt(t).toArray() as P);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), cv.getTangentAt(t));
    };

    // ---- air cleaner: canister, pleated element, rain cap, outlet ----
    const T = this.byNeed.turbo;
    add(T, new THREE.CylinderGeometry(0.12, 0.12, 0.34, 40, 1, false), plastic, FILTER);
    add(T, new THREE.CylinderGeometry(0.124, 0.124, 0.02, 40), steel, [FILTER[0], FILTER[1] + 0.1, FILTER[2]]);
    add(T, new THREE.CylinderGeometry(0.095, 0.095, 0.28, 48, 1, true), media, FILTER);
    add(T, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 24), plastic, [FILTER[0], FILTER[1] + 0.22, FILTER[2]]);
    add(T, new THREE.ConeGeometry(0.08, 0.05, 24), plastic, [FILTER[0], FILTER[1] + 0.3, FILTER[2]]);
    add(T, new THREE.CylinderGeometry(0.06, 0.07, 0.04, 24), plastic, [FILTER[0], FILTER[1] - 0.19, FILTER[2]]);
    // filter-to-turbo pipe and the boost pipe to the CAC
    tube(T, R_INLET, 0.058, hose);
    clampAt(T, R_INLET, 0.03, 0.058);
    clampAt(T, R_INLET, 0.975, 0.058);
    tube(T, R_HOT.slice(0, 3).concat([[0.5, 0.9, -0.15]]), 0.037, hose);
    tube(T, [[0.48, 0.9, -0.145], ...R_HOT.slice(3)], 0.035, alu);
    clampAt(T, R_HOT, 0.012, 0.037);

    // ---- charge air cooler: cross-flow aluminum core with cast end tanks, on its own stand ----
    const C = this.byNeed.always;
    const coreH = CAC_Y1 - CAC_Y0;
    add(C, new THREE.BoxGeometry(0.07, coreH, CAC_Z * 2), fins, [CAC_X, (CAC_Y0 + CAC_Y1) / 2, 0]);
    for (const s of [-1, 1]) {
      add(C, new THREE.BoxGeometry(0.1, coreH + 0.08, 0.08), cast, [CAC_X, (CAC_Y0 + CAC_Y1) / 2, s * (CAC_Z + 0.04)]);
      add(C, new THREE.CylinderGeometry(0.045, 0.045, 0.06, 24), cast, [CAC_X, CAC_Y1 + 0.06, s * (CAC_Z + 0.05)]);
      add(C, new THREE.BoxGeometry(0.04, 0.68, 0.04), steel, [CAC_X, CAC_Y0 - 0.38, s * (CAC_Z + 0.04)]);
      add(C, new THREE.BoxGeometry(0.3, 0.02, 0.08), steel, [CAC_X, -0.61, s * (CAC_Z + 0.04)]);
    }
    // cooled pipe back to the intake throttle
    const M = this.byNeed.intakeManifold;
    tube(M, R_COLD, 0.04, alu);
    clampAt(M, R_COLD, 0.04, 0.04);
    clampAt(M, R_COLD, 0.95, 0.04);
    add(M, new THREE.CylinderGeometry(0.056, 0.042, 0.05, 24), hose, [0.62, 0.8, 0.27], [0, 0, Math.PI / 2]);

    // ---- the air itself ----
    const dot = dotTexture();
    const streak = streakTexture();
    const flow = (curve: THREE.Curve<THREE.Vector3>, perM0: number, size0: number, color: Flow['color'], needs: Flow['needs'], cyl?: number, valve?: Flow['valve']) => {
      const perM = perM0 * 1.3, size = size0 * 2.1; // big, bright and close together: easy to follow
      const len = curve.getLength();
      const n = Math.max(6, Math.round(len * perM));
      const u = new Float32Array(n);
      for (let i = 0; i < n; i++) u[i] = (i + Math.random() * 0.6) / n;
      const geo = new THREE.BufferGeometry();
      const start = new Float32Array(n * TAIL * 3), q = new THREE.Vector3();
      for (let i = 0; i < n * TAIL; i++) curve.getPointAt(u[Math.floor(i / TAIL)], q).toArray(start, i * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(start, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * TAIL * 3), 3));
      const mat = new THREE.PointsMaterial({ size, map: dot, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.renderOrder = 6;
      this.group.add(pts);
      // the stream: a thin glowing core along the same path, colored along its length like the particles
      const segs = Math.max(16, Math.round(len * 50));
      const sgeo = new THREE.TubeGeometry(curve, segs, size0 * 0.55, 8, false);
      const cols = new Float32Array(sgeo.getAttribute('position').count * 3);
      for (let i = 0; i <= segs; i++) {
        color(i / segs, this.c);
        for (let j = 0; j <= 8; j++) this.c.toArray(cols, (i * 9 + j) * 3);
      }
      sgeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      const tex = streak.clone();
      tex.needsUpdate = true;
      tex.repeat.set(len / STREAK, 1);
      const smat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const stream = new THREE.Mesh(sgeo, smat);
      stream.renderOrder = 6;
      stream.frustumCulled = false;
      this.group.add(stream);
      this.flows.push({ curve, len, n, u, color, needs, cyl, valve, pts, stream, tex });
    };
    const solid = (c: THREE.Color) => (_u: number, o: THREE.Color) => o.copy(c);
    const ramp = (a: THREE.Color, b: THREE.Color, from = 0, to = 1) => (u: number, o: THREE.Color) => o.copy(a).lerp(b, Math.min(1, Math.max(0, (u - from) / (to - from))));
    // outside air drawn in under the rain cap, through the element, out the bottom
    for (const dz of [-0.05, 0.05]) {
      flow(poly([[FILTER[0] + dz, FILTER[1] + 0.3, FILTER[2] + 0.03], [FILTER[0] + dz * 1.8, FILTER[1] + 0.12, FILTER[2] - 0.06], [FILTER[0] + dz * 0.3, FILTER[1] - 0.05, FILTER[2]], [FILTER[0], FILTER[1] - 0.17, FILTER[2]]]), 90, 0.016, solid(COOL), ['turbo']);
    }
    flow(smoothCurve(R_INLET), 70, 0.018, solid(COOL), ['turbo']);
    // through the compressor wheel and volute: squeezing the air heats it
    // into the inducer along the shaft, flung out by the blades into the volute, which spirals to the outlet
    flow(smoothCurve([[0.18, TY, TZ], [0.12, TY + 0.012, TZ], [0.095, TY + 0.03, TZ + 0.01], ...spiral(0.08, 0.6, 2 * Math.PI - 0.2, 0.05, 0.1, 14), [0.12, 0.84, -0.2], [0.18, 0.86, -0.125], [0.19, 0.86, -0.12]]), 90, 0.018, ramp(COOL, HOT, 0.1, 0.6), ['turbo']);
    flow(smoothCurve(R_HOT), 70, 0.02, solid(HOT), ['turbo']);
    // across the CAC core in several passes: outside air through the fins takes the heat away
    for (let k = 0; k < 6; k++) {
      const y = CAC_Y0 + 0.05 + (k / 5) * (coreH - 0.1);
      flow(poly([[CAC_X, 0.74, -CAC_Z - 0.04], [CAC_X, y, -CAC_Z - 0.03], [CAC_X, y, CAC_Z + 0.03], [CAC_X, 0.74, CAC_Z + 0.04]]), 60, 0.014, ramp(HOT, CHARGE, 0.2, 0.8), ['turbo']);
    }
    flow(smoothCurve(R_COLD), 70, 0.02, solid(CHARGE), ['intakeManifold']);
    // throttle, then along the plenum
    flow(smoothCurve([[0.63, 0.8, 0.27], [0.53, 0.8, 0.27], [0.48, 0.74, 0.27], [0.48, 0.62, 0.27], [0.42, 0.55, 0.25], [0.2, 0.54, 0.25], [-0.46, 0.54, 0.25]]), 60, 0.018, solid(CHARGE), ['intakeManifold']);
    // each port, only while that cylinder's intake valve is open
    for (let i = 0; i < 6; i++) {
      const x = CX(i);
      flow(smoothCurve([[x, 0.545, 0.25], [x, 0.5, 0.18], [x + 0.02, 0.47, 0.08], [x + 0.02, 0.43, 0.03], [x, 0.37, 0]]), 160, 0.016, solid(CHARGE), ['intakeManifold'], i + 1, 'intake');
    }
    // ---- exhaust: out of each cylinder while its exhaust valve is open, along the manifold to the turbo ----
    for (let i = 0; i < 6; i++) {
      const x = CX(i), toward = x > TX ? -1 : 1;
      flow(smoothCurve([[x, 0.38, 0], [x - 0.02, 0.43, -0.03], [x - 0.02, 0.47, -0.09], [x, 0.49, -0.18], [x + toward * 0.01, 0.49, -0.245], [x + toward * 0.06, 0.49, -0.255], [TX - toward * 0.04, 0.49, -0.262]]), 110, 0.02, solid(GAS), ['exhaustManifold'], i + 1, 'exhaust');
    }
    // up the riser into the turbine volute, around and in through the VGT vanes to the wheel, out along the shaft
    flow(smoothCurve([[TX, 0.49, TZ], [TX, 0.56, TZ], [TX - 0.03, 0.61, TZ + 0.01], ...spiral(-0.085, Math.PI + 0.3, 3 * Math.PI - 0.2, 0.075, 0.042, 16), [-0.1, TY + 0.012, TZ], [-0.13, TY, TZ], [-0.175, TY, TZ]]), 90, 0.02, ramp(GAS, SPENT, 0.55, 0.85), ['exhaustManifold', 'turbo']);
    // the outlet elbow and flex pipe, down to the aftertreatment
    flow(smoothCurve([[-0.175, TY, TZ], [-0.24, TY, TZ], [-0.28, 0.63, -0.31], [-0.31, 0.5, -0.35], [-0.32, 0.36, -0.37], [-0.32, 0.12, -0.37]]), 70, 0.02, solid(SPENT), ['turbo', 'exhaustOutlet']);
    this.setVisible({ turbo: true, intakeManifold: true, exhaustManifold: true, exhaustOutlet: true }, false);
  }

  /** Show the pipes for the parts that are installed; air only flows with both ends in place. */
  setVisible(on: Record<Need, boolean>, air: boolean) {
    this.byNeed.turbo.visible = on.turbo;
    this.byNeed.intakeManifold.visible = on.intakeManifold;
    for (const f of this.flows) f.pts.visible = f.stream.visible = air && f.needs.every((k) => on[k]);
  }

  ghost(on: boolean) {
    for (const g of Object.values(this.byNeed)) ghostPart(g, on, 0.2); // a little more solid than the engine glass, light enough to see the air through
  }

  /** Move the air. speed in m/s (already slowed for the slow-motion view); phi is cylinder 1's crank angle. */
  update(dt: number, speed: number, phi: number, fuel: number[] = []) {
    for (const f of this.flows) {
      if (!f.pts.visible) continue;
      let k = 1;
      if (f.cyl) {
        k = valveLift(cylinderAngle(phi, f.cyl), f.valve ?? 'intake');
        (f.pts.material as THREE.PointsMaterial).opacity = Math.min(1, k * 1.6);
        (f.stream.material as THREE.MeshBasicMaterial).opacity = Math.min(0.5, k);
        if (k < 0.02) continue;
      }
      f.tex.offset.x -= (speed * dt * (f.cyl ? 0.6 + k : 1)) / STREAK;
      const du = (speed * dt * (f.cyl ? 0.6 + k : 1)) / f.len;
      const pos = f.pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      const col = f.pts.geometry.getAttribute('color') as THREE.BufferAttribute;
      const p = new THREE.Vector3();
      for (let i = 0; i < f.n; i++) {
        let u = f.u[i] + du;
        if (u >= 1) u -= Math.floor(u);
        f.u[i] = u;
        if (f.valve === 'exhaust' && f.cyl && !(fuel[f.cyl - 1] > 0)) this.c.copy(COOL); // no fuel burned: it pumps air
        else f.color(u, this.c);
        for (let j = 0; j < TAIL; j++) {
          const uj = Math.max(0, u - (j * TAIL_GAP) / f.len);
          const q = f.curve.getPointAt(uj, p); // CurvePath ignores the target and returns a new vector
          const b = 0.65 * (1 - j / TAIL); // the tail fades out behind the head; kept low so overlapping dots keep their hue instead of washing to white
          pos.setXYZ(i * TAIL + j, q.x, q.y, q.z);
          col.setXYZ(i * TAIL + j, this.c.r * b, this.c.g * b, this.c.b * b);
        }
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
    }
  }
}
