// The anatomical air brake model: every part as a see-through housing with its working internals,
// laid out on a ghost tractor chassis and mounted on a display base. Coordinates are metres:
// x runs rear (-) to front (+), y up, z left (-) to right (+).
import * as THREE from 'three';
import { K } from '../design/palette';
import type { AirView, WheelId } from './air-model';
import {
  MAT, CIRC, partMats, shell, solid, gas, springGeo, gear, lathe, tankProfile, pipePath, canvasTex, v3,
  type Circ, type PartMats,
} from './kit';

export interface PartRec { objs: THREE.Object3D[]; pm: PartMats; anchor: THREE.Vector3 }
export interface LineDef { id: string; circ: Circ; r: number; curve: THREE.CurvePath<THREE.Vector3>; len: number; p: () => number; flow: string; ghost?: boolean; meshes: THREE.Object3D[]; pts: THREE.Vector3[]; core?: THREE.MeshBasicMaterial; base?: THREE.Color }
export interface Built {
  root: THREE.Group;
  parts: Map<string, PartRec>;
  anim: ((m: AirView, dt: number) => void)[];
  lines: LineDef[];
  vents: Record<string, { p: THREE.Vector3; d: THREE.Vector3 }>;
  center: THREE.Vector3;
}

export const XF = 4.2;   // front axle
export const XR = -1.4;  // rear (drive) axle (wheelbase shortened so the parts read larger)
export const XT = -5.0;  // trailer axle
const YA = 0.5;          // axle centre height
const ZW = 1.25;         // chamber / slack adjuster offset
const ZD = 1.6;          // drum offset
const IN = 0.0254 * 1.6; // pushrod travel drawn 1.6x real size so it reads

export function buildModel(m: AirView): Built {
  const root = new THREE.Group();
  const parts = new Map<string, PartRec>();
  const anim: Built['anim'] = [];
  const vents: Built['vents'] = {};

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

  // ---------------- display base + ghost chassis ----------------
  {
    const shape = new THREE.Shape();
    const [x0, x1, z0, z1, r] = [-5.95, 5.75, -2.3, 2.3, 0.35];
    shape.moveTo(x0 + r, z0); shape.lineTo(x1 - r, z0); shape.quadraticCurveTo(x1, z0, x1, z0 + r);
    shape.lineTo(x1, z1 - r); shape.quadraticCurveTo(x1, z1, x1 - r, z1); shape.lineTo(x0 + r, z1);
    shape.quadraticCurveTo(x0, z1, x0, z1 - r); shape.lineTo(x0, z0 + r); shape.quadraticCurveTo(x0, z0, x0 + r, z0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    geo.rotateX(Math.PI / 2);
    const dots = canvasTex(256, 256, (c) => {
      c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = 'rgba(255,255,255,0.10)';
      for (let y = 8; y < 256; y += 16) for (let x = 8; x < 256; x += 16) { c.beginPath(); c.arc(x, y, 1.3, 0, Math.PI * 2); c.fill(); }
    });
    dots.tex.wrapS = dots.tex.wrapT = THREE.RepeatWrapping;
    dots.tex.repeat.set(1.2, 1.2);
    const top = new THREE.MeshStandardMaterial({ map: dots.tex, roughness: 0.85, metalness: 0.1 });
    const side = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.6, metalness: 0.2 });
    const base = new THREE.Mesh(geo, [top, side]);
    base.position.y = 0;
    base.userData.noPick = true;
    root.add(base);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 40), new THREE.LineBasicMaterial({ color: K[6] }));
    edge.userData.noPick = true;
    root.add(edge);
    // engraved plate on the front edge
    const plate = canvasTex(1024, 96, (c) => {
      c.fillStyle = '#111'; c.fillRect(0, 0, 1024, 96);
      c.strokeStyle = '#3a3a3a'; c.lineWidth = 2; c.strokeRect(3, 3, 1018, 90);
      c.fillStyle = '#cccccc'; c.font = '600 34px "IBM Plex Mono", monospace'; c.textBaseline = 'middle';
      c.fillText('AIR BRAKE SYSTEM', 28, 36);
      c.fillStyle = '#808080'; c.font = '400 22px "IBM Plex Mono", monospace';
      c.fillText('Tractor · dual circuit · anatomical model', 28, 70);
      c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(990, 48, 9, 0, Math.PI * 2); c.fill();
    });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.3), new THREE.MeshStandardMaterial({ map: plate.tex, roughness: 0.5, metalness: 0.3 }));
    pm.position.set(0.0, -0.11, 2.325);
    pm.userData.noPick = true;
    root.add(pm);
  }
  const ghostFill = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.025, depthWrite: false });
  const ghostEdge = new THREE.LineBasicMaterial({ color: K[7], transparent: true, opacity: 0.5 });
  const ghost = (geo: THREE.BufferGeometry, pos: THREE.Vector3, rot?: THREE.Euler, angle = 30) => {
    const mm = new THREE.Mesh(geo, ghostFill);
    mm.position.copy(pos); if (rot) mm.rotation.copy(rot);
    mm.userData.noPick = true;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, angle), ghostEdge);
    e.userData.noPick = true;
    mm.add(e);
    root.add(mm);
    return mm;
  };
  for (const z of [-0.45, 0.45]) ghost(new THREE.BoxGeometry(7.5, 0.26, 0.07), v3(1.65, 1.02, z));
  for (const x of [-1.95, -0.75, 0.25, 2.3, 5.2]) ghost(new THREE.BoxGeometry(0.1, 0.18, 0.84), v3(x, 1.02, 0));
  ghost(new THREE.BoxGeometry(0.12, 0.12, 2.9), v3(XF, YA, 0));
  ghost(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 12), v3(XR, YA, 0), new THREE.Euler(Math.PI / 2, 0, 0));
  ghost(new THREE.SphereGeometry(0.22, 16, 12), v3(XR, YA, 0));
  ghost(new THREE.BoxGeometry(1.15, 0.95, 0.62), v3(4.2, 1.42, 0.02));                // engine block
  ghost(new THREE.BoxGeometry(1.25, 0.02, 1.9), v3(2.55, 1.87, 0));                   // cab floor
  ghost(new THREE.BoxGeometry(0.02, 0.75, 1.9), v3(3.28, 2.25, 0));                   // firewall / dash
  // trailer: frame, upper coupler and kingpin over the tractor's fifth wheel, one axle
  for (const z of [-0.5, 0.5]) ghost(new THREE.BoxGeometry(6.3, 0.22, 0.06), v3(-2.85, 1.6, z));
  for (const x of [-5.7, -4.6, -3.2, -2.0, -0.2]) ghost(new THREE.BoxGeometry(0.08, 0.14, 1.0), v3(x, 1.6, 0));
  ghost(new THREE.BoxGeometry(1.2, 0.03, 1.1), v3(-1.2, 1.47, 0));                    // upper coupler plate
  ghost(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), v3(-1.4, 1.4, 0));          // kingpin
  ghost(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), v3(-1.4, 1.32, 0));         // fifth wheel
  ghost(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 12), v3(XT, YA, 0), new THREE.Euler(Math.PI / 2, 0, 0));
  ghost(new THREE.BoxGeometry(0.1, 0.9, 0.08), v3(XT, 1.05, -0.5)); ghost(new THREE.BoxGeometry(0.1, 0.9, 0.08), v3(XT, 1.05, 0.5)); // suspension hangers
  for (const x of [XF, XR, XT]) for (const s of [-1, 1]) {
    const tire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.TorusGeometry(0.4, 0.1, 6, 36), 50), ghostEdge);
    tire.position.set(x, YA, s * (ZD + 0.12)); tire.userData.noPick = true; root.add(tire);
  }

  // ---------------- 1 compressor ----------------
  const COMP = v3(3.45, 1.0, -0.42);
  {
    const rec = part('compressor', v3(COMP.x, COMP.y + 0.38, COMP.z));
    const g = new THREE.Group(); g.position.copy(COMP);
    g.add(shell(new THREE.BoxGeometry(0.3, 0.22, 0.26), rec.pm));
    const cyl = shell(new THREE.CylinderGeometry(0.085, 0.085, 0.19, 28, 1, true), rec.pm); cyl.position.y = 0.205; g.add(cyl);
    const head = shell(new THREE.BoxGeometry(0.22, 0.07, 0.22), rec.pm); head.position.y = 0.335; g.add(head);
    const fins = new THREE.Group();
    for (let i = 0; i < 4; i++) { const f = shell(new THREE.CylinderGeometry(0.11, 0.11, 0.008, 28), rec.pm); f.position.y = 0.14 + i * 0.04; fins.add(f); }
    g.add(fins);
    // crank, rod, piston
    const crank = new THREE.Group(); g.add(crank);
    const web = solid(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 24), MAT.steel); web.rotation.x = Math.PI / 2; crank.add(web);
    const shaft = solid(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 12), MAT.metal); shaft.rotation.x = Math.PI / 2; g.add(shaft);
    const pin = solid(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 12), MAT.metal); pin.rotation.x = Math.PI / 2; g.add(pin);
    const rod = solid(new THREE.BoxGeometry(0.022, 1, 0.018), MAT.steel); g.add(rod);
    const piston = new THREE.Group(); g.add(piston);
    piston.add(solid(new THREE.CylinderGeometry(0.079, 0.079, 0.07, 28), MAT.metal));
    for (const y of [0.018, 0.03]) { const r = solid(new THREE.TorusGeometry(0.079, 0.004, 6, 28), MAT.dark); r.rotation.x = Math.PI / 2; r.position.y = y; piston.add(r); }
    const cylGas = gas(new THREE.CylinderGeometry(0.08, 0.08, 1, 20), 'sup', () => (m.loaded && m.rpm > 100 ? m.supply * 1.1 : m.supply * 0.25), 1.4);
    g.add(cylGas);
    // head valves + unloader
    const reedIn = solid(new THREE.BoxGeometry(0.06, 0.004, 0.05), MAT.spring); reedIn.position.set(0.05, 0.302, 0); g.add(reedIn);
    const reedOut = solid(new THREE.BoxGeometry(0.06, 0.004, 0.05), MAT.spring); reedOut.position.set(-0.05, 0.318, 0); g.add(reedOut);
    const unl = solid(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 10), MAT.brass); unl.position.set(0.05, 0.35, 0); g.add(unl);
    // drive gear on the engine side
    const gr = gear(0.11, 0.03, 26, MAT.steel); gr.rotation.y = Math.PI / 2; gr.position.set(0.17, 0, 0);
    g.add(gr);
    const intake = solid(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 10), MAT.cast); intake.position.set(0.07, 0.42, 0); g.add(intake);
    place('compressor', g);
    const L = 0.16, R = 0.045;
    anim.push((mm) => {
      const a = mm.crank;
      crank.rotation.z = -a; gr.rotation.x = a;
      const px = R * Math.sin(a), py = R * Math.cos(a);
      pin.position.set(px, py, 0.02);
      const pyTop = py + Math.sqrt(L * L - px * px);
      piston.position.y = pyTop;
      rod.position.set(px / 2, (py + pyTop) / 2, 0.02);
      rod.scale.y = L; rod.rotation.z = Math.atan2(px, pyTop - py);
      const gasH = 0.30 - (pyTop + 0.035);
      cylGas.scale.y = Math.max(0.005, gasH); cylGas.position.y = pyTop + 0.035 + gasH / 2;
      const down = Math.cos(a) < 0;
      reedIn.rotation.z = !mm.loaded ? 0.5 : (down && mm.rpm > 50 ? 0.4 : 0);
      reedOut.rotation.z = mm.loaded && !down && mm.rpm > 50 ? -0.4 : 0;
      unl.position.y = mm.loaded ? 0.35 : 0.32;
    });
  }

  // ---------------- 2 governor ----------------
  const GOV = v3(3.45, 1.30, -0.24);
  {
    const rec = part('governor', v3(GOV.x, GOV.y + 0.09, GOV.z));
    const g = new THREE.Group(); g.position.copy(GOV);
    g.add(shell(new THREE.CylinderGeometry(0.04, 0.045, 0.14, 20), rec.pm));
    const cap = shell(new THREE.CylinderGeometry(0.028, 0.04, 0.03, 20), rec.pm); cap.position.y = 0.085; g.add(cap);
    const pist = solid(new THREE.CylinderGeometry(0.034, 0.034, 0.015, 18), MAT.metal); g.add(pist);
    const spr = solid(springGeo(0.022, 1, 5, 0.003), MAT.spring); g.add(spr);
    const below = gas(new THREE.CylinderGeometry(0.034, 0.034, 1, 16), 'sup', () => m.supply); g.add(below);
    const sig = gas(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 8), 'sup', () => (m.loaded ? 0 : m.supply), 2); sig.position.set(0, 0.11, 0); g.add(sig);
    place('governor', g);
    let y = -0.03;
    anim.push((mm, dt) => {
      const t = mm.loaded ? -0.03 : 0.01;
      y += (t - y) * Math.min(1, dt * 10);
      pist.position.y = y;
      spr.position.y = y + 0.008; spr.scale.y = 0.068 - y;
      below.scale.y = y + 0.07; below.position.y = (-0.07 + y) / 2;
    });
  }

  // ---------------- 3 air dryer ----------------
  const DRY = v3(2.7, 0.85, -0.95);
  {
    const rec = part('dryer', v3(DRY.x, DRY.y + 0.34, DRY.z));
    const g = new THREE.Group(); g.position.copy(DRY);
    g.add(shell(lathe([[0, -0.26], [0.17, -0.26], [0.17, 0.2], [0.15, 0.27], [0.08, 0.31], [0, 0.31]], 36), rec.pm));
    const base = solid(new THREE.BoxGeometry(0.3, 0.06, 0.3), MAT.cast); base.position.y = -0.29; g.add(base);
    const cart = shell(new THREE.CylinderGeometry(0.115, 0.115, 0.34, 24, 1, true), rec.pm); cart.position.y = 0.02; g.add(cart);
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 6, 4), MAT.bead, 340);
    const mx = new THREE.Matrix4();
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 340; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.1, yy = -0.14 + rnd() * 0.32;
      mx.makeTranslation(Math.cos(a) * r, yy, Math.sin(a) * r); beads.setMatrixAt(i, mx);
    }
    beads.userData.noPick = false;
    g.add(beads);
    const sump = gas(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 24), 'sup', () => m.supply * 0.8); sump.position.y = -0.2; g.add(sump);
    const inner = gas(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 24), 'sup', () => m.supply * 0.5); inner.position.y = 0.02; g.add(inner);
    const purge = solid(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), MAT.brass); purge.position.y = -0.27; g.add(purge);
    const pspr = solid(springGeo(0.02, 0.04, 4, 0.0025), MAT.spring); pspr.position.y = -0.34; g.add(pspr);
    place('dryer', g);
    vents.purge = { p: v3(DRY.x, DRY.y - 0.34, DRY.z), d: v3(0, -1, 0) };
    anim.push((mm) => { purge.position.y = mm.purgeT > 0 || (mm.hasFault('purgeStuck') && mm.loaded && mm.rpm > 100) ? -0.305 : -0.27; });
  }

  // ---------------- tanks 4, 6, 7 ----------------
  const TY = 0.5, TR = 0.2;
  const tank = (id: string, x: number, circ: Circ, get: () => number, water = false, TY = 0.5, TR = 0.2, TL = 1.2) => {
    const rec = part(id, v3(x, TY + TR + 0.02, -0.25));
    const g = new THREE.Group(); g.position.set(x, TY, 0);
    const prof = tankProfile(TR, TL, 0.07);
    const sh = shell(lathe(prof, 40), rec.pm, 20); sh.rotation.x = Math.PI / 2; g.add(sh);
    const gg = gas(lathe(tankProfile(TR * 0.93, TL, 0.06), 32), circ, get, 0.8); gg.rotation.x = Math.PI / 2; g.add(gg);
    for (const z of [-TL * 0.32, TL * 0.32]) { const st = solid(new THREE.TorusGeometry(TR + 0.008, 0.01, 6, 40), MAT.dark); st.position.z = z; g.add(st); }
    place(id, g);
    // drain valve
    const dr = part('drains', v3(1.15, 0.5 - 0.2 - 0.06, 0));
    const dg = new THREE.Group(); dg.position.set(x, TY - TR, 0);
    const body = shell(new THREE.CylinderGeometry(0.02, 0.025, 0.05, 12), dr.pm); body.position.y = -0.02; dg.add(body);
    const ring = solid(new THREE.TorusGeometry(0.025, 0.004, 6, 16), MAT.metal); ring.position.y = -0.07; dg.add(ring);
    const stem = solid(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 8), MAT.brass); stem.position.y = -0.045; dg.add(stem);
    place('drains', dg);
    anim.push((mm) => { ring.position.y = mm.drain ? -0.09 : -0.07; stem.position.y = mm.drain ? -0.06 : -0.045; });
    vents['drain_' + (({ wet: 'supply', primary: 'pri', secondary: 'sec' } as Record<string, string | undefined>)[id] ?? id)] = { p: v3(x, TY - TR - 0.08, 0), d: v3(0, -1, 0) };
    if (water) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, TL * 0.95), MAT.water);
      w.userData.noPick = true;
      w.position.set(0, -TR * 0.9, 0); g.add(w);
      anim.push((mm) => { const h = 0.004 + mm.water * 0.05; w.scale.y = h; w.position.y = -TR * 0.92 + h / 2; w.scale.x = 0.25 + mm.water * 0.6; });
    }
  };
  tank('wet', 1.75, 'sup', () => m.supply, true);
  tank('primary', 1.15, 'pri', () => m.pri);
  tank('secondary', 0.55, 'sec', () => m.sec);
  tank('trailerTank', -3.65, 'trl', () => m.tTank, false, 1.0, 0.19, 1.0);

  // ---------------- 5 safety valve ----------------
  {
    const P = v3(1.75, TY + TR, -0.5);
    const rec = part('safety', v3(P.x, P.y + 0.12, P.z));
    const g = new THREE.Group(); g.position.copy(P);
    const b = shell(new THREE.CylinderGeometry(0.025, 0.03, 0.08, 14), rec.pm); b.position.y = 0.04; g.add(b);
    const ball = solid(new THREE.SphereGeometry(0.014, 12, 8), MAT.metal); ball.position.y = 0.02; g.add(ball);
    const sp = solid(springGeo(0.014, 0.045, 5, 0.002), MAT.spring); sp.position.y = 0.035; g.add(sp);
    const cap = solid(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 6), MAT.brass); cap.position.y = 0.09; g.add(cap);
    place('safety', g);
    vents.safety = { p: v3(P.x, P.y + 0.1, P.z), d: v3(0, 1, 0) };
    anim.push((mm) => { ball.position.y = mm.safetyOpen ? 0.035 : 0.02; sp.scale.y = mm.safetyOpen ? 0.7 : 1; sp.position.y = mm.safetyOpen ? 0.05 : 0.035; });
  }

  // ---------------- 8 one-way check valves ----------------
  for (const [x, z, key] of [[1.15, -0.3, 'wetPri'], [0.55, 0.3, 'wetSec']] as const) {
    const P = v3(x, TY + TR + 0.045, z);
    const rec = part('check', v3(1.15, TY + TR + 0.12, -0.3));
    const g = new THREE.Group(); g.position.copy(P);
    g.add(shell(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 16), rec.pm));
    const ball = solid(new THREE.SphereGeometry(0.02, 14, 10), MAT.metal); g.add(ball);
    const seat = solid(new THREE.TorusGeometry(0.02, 0.004, 6, 16), MAT.brass); seat.rotation.x = Math.PI / 2; seat.position.y = 0.012; g.add(seat);
    place('check', g);
    // flow goes down into the tank, the ball drops off its seat
    anim.push((mm) => { const f = mm.flow[key] ?? 0; ball.position.y = f > 3 ? -0.015 : 0.03; });
  }

  // ---------------- 10 foot valve ----------------
  const FV = v3(3.0, 1.72, 0.45);
  {
    const rec = part('foot', v3(FV.x, FV.y + 0.32, FV.z));
    const g = new THREE.Group(); g.position.copy(FV);
    g.add(shell(new THREE.CylinderGeometry(0.085, 0.085, 0.26, 28), rec.pm));
    const mount = solid(new THREE.BoxGeometry(0.26, 0.015, 0.24), MAT.cast); mount.position.y = 0.145; g.add(mount);
    const boot = solid(new THREE.CylinderGeometry(0.03, 0.045, 0.04, 16), MAT.rubber); boot.position.y = 0.17; g.add(boot);
    const pivot = new THREE.Group(); pivot.position.set(0.09, 0.2, 0); g.add(pivot);
    const tread = solid(new THREE.BoxGeometry(0.28, 0.018, 0.1), MAT.dark); tread.position.set(-0.14, 0, 0); pivot.add(tread);
    const pad = solid(new THREE.BoxGeometry(0.2, 0.01, 0.09), MAT.rubber); pad.position.set(-0.15, 0.014, 0); pivot.add(pad);
    const roller = solid(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10), MAT.metal); roller.rotation.x = Math.PI / 2; roller.position.set(-0.09, -0.016, 0); pivot.add(roller);
    const plunger = solid(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 12), MAT.metal); g.add(plunger);
    const grad = solid(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 18), MAT.rubber); g.add(grad);
    const p1 = solid(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 28), MAT.metal); g.add(p1);
    const p2 = solid(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 28), MAT.metal); g.add(p2);
    const s1 = solid(springGeo(0.05, 0.05, 4, 0.003), MAT.spring); g.add(s1);
    const v1 = solid(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 16), MAT.rubber); g.add(v1);
    const v2 = solid(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 16), MAT.rubber); g.add(v2);
    const gp = gas(new THREE.CylinderGeometry(0.078, 0.078, 0.035, 24), 'pri', () => m.ctlR, 1.5); g.add(gp);
    const gs = gas(new THREE.CylinderGeometry(0.078, 0.078, 0.035, 24), 'sec', () => m.svcF, 1.5); g.add(gs);
    const ex = solid(new THREE.CylinderGeometry(0.035, 0.03, 0.03, 16), MAT.rubber); ex.position.y = -0.145; g.add(ex);
    place('foot', g);
    vents.foot = { p: v3(FV.x, FV.y - 0.17, FV.z), d: v3(0, -1, 0) };
    anim.push((mm) => {
      const t = Math.min(1, mm.pedal);
      pivot.rotation.z = 0.32 - t * 0.3;
      const push = t * 0.025;
      plunger.position.y = 0.11 - push;
      grad.position.y = 0.05 - push * 0.8;
      p1.position.y = 0.017 - push * 0.5; v1.position.y = p1.position.y - 0.022;
      gp.position.y = p1.position.y - 0.035;
      p2.position.y = -0.065 - push * 0.35; v2.position.y = p2.position.y - 0.022;
      gs.position.y = p2.position.y - 0.035;
      s1.position.y = p2.position.y + 0.012; s1.scale.y = (p1.position.y - 0.012 - s1.position.y) / 0.05;
    });
  }

  // ---------------- 11 relay valve (+ 26 trailer relay valve) ----------------
  const relayValve = (id: string, RV: THREE.Vector3, circ: Circ, ctlGet: () => number, delGet: () => number, vent: string) => {
    const rec = part(id, v3(RV.x, RV.y + 0.14, RV.z));
    const g = new THREE.Group(); g.position.copy(RV);
    g.add(shell(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 32), rec.pm));
    const cover = shell(lathe([[0.1, 0], [0.09, 0.03], [0.04, 0.05], [0, 0.05]], 32), rec.pm); cover.position.y = 0.06; g.add(cover);
    for (const a of [0, 1, 2, 3]) { const pt = solid(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 10), MAT.brass); pt.rotation.z = Math.PI / 2; pt.rotation.y = a * Math.PI / 2 + Math.PI / 4; pt.position.set(Math.cos(a * Math.PI / 2 + Math.PI / 4) * 0.11, -0.03, -Math.sin(a * Math.PI / 2 + Math.PI / 4) * 0.11); g.add(pt); }
    const pist = solid(new THREE.CylinderGeometry(0.094, 0.094, 0.022, 32), MAT.metal); g.add(pist);
    const stem = solid(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 12), MAT.metal); g.add(stem);
    const valve = solid(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20), MAT.rubber); g.add(valve);
    const ctl = gas(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24), circ, ctlGet, 1.2); ctl.position.y = 0.06; g.add(ctl);
    const del = gas(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24), circ, delGet, 1.4); del.position.y = -0.02; g.add(del);
    const ex = solid(new THREE.CylinderGeometry(0.04, 0.035, 0.03, 16), MAT.rubber); ex.position.y = -0.075; g.add(ex);
    place(id, g);
    vents[vent] = { p: v3(RV.x, RV.y - 0.1, RV.z), d: v3(0, -1, 0) };
    anim.push(() => {
      const c = ctlGet(), d = delGet();
      const t = Math.min(1, c / 100);
      pist.position.y = 0.035 - t * 0.018 + (c - d > 2 ? -0.004 : 0);
      stem.position.y = pist.position.y - 0.03;
      valve.position.y = c - d > 2 ? -0.05 : -0.04;
    });
  };
  relayValve('relay', v3(XR + 0.25, 1.0, 0), 'pri', () => m.ctlR, () => m.svcR, 'relay');
  relayValve('trelay', v3(-4.15, 1.3, 0.22), 'trl', () => m.trailerSvc, () => m.tSvc, 'trelay');

  // ---------------- 12 quick release + 20 spring brake QR ----------------
  const qrv = (id: string, P: THREE.Vector3, circ: Circ, get: () => number, vent: string) => {
    const rec = part(id, v3(P.x, P.y + 0.1, P.z));
    const g = new THREE.Group(); g.position.copy(P);
    g.add(shell(new THREE.CylinderGeometry(0.06, 0.065, 0.05, 24), rec.pm));
    const top = shell(new THREE.CylinderGeometry(0.02, 0.05, 0.025, 20), rec.pm); top.position.y = 0.037; g.add(top);
    for (const s of [-1, 1]) { const pt = solid(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 10), MAT.brass); pt.rotation.x = Math.PI / 2; pt.position.z = s * 0.075; g.add(pt); }
    const dia = solid(new THREE.CylinderGeometry(0.052, 0.052, 0.006, 24), MAT.rubber); g.add(dia);
    const gg = gas(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20), circ, get, 1.4); gg.position.y = -0.01; g.add(gg);
    const ex = solid(new THREE.CylinderGeometry(0.022, 0.02, 0.02, 12), MAT.rubber); ex.position.y = -0.035; g.add(ex);
    place(id, g);
    vents[vent] = { p: v3(P.x, P.y - 0.05, P.z), d: v3(0, -1, 0) };
    let last = 0;
    anim.push(() => { const p = get(); dia.position.y = p < last - 0.05 ? 0.012 : 0.0; last = p; });
  };
  qrv('qr', v3(XF, 0.95, 0), 'sec', () => m.svcF, 'qr');
  qrv('sbqr', v3(XR + 0.6, 1.12, 0), 'park', () => m.hold, 'sbqr');
  qrv('tsbv', v3(-4.15, 1.3, -0.22), 'park', () => m.tHold, 'tsbv');

  // ---------------- 13/14 chambers, 15 slack adjusters, 16 foundation brakes ----------------
  const wheelEnd = (x: number, side: -1 | 1, w: WheelId, spring: boolean) => {
    const C = v3(x + 0.12, 0.62, side * ZW);          // camshaft centre at the slack adjuster
    const trailer = w[0] === 't';
    const chamberId = trailer ? 'tspring' : spring ? 'spring' : 'service';
    const chX = C.x + 0.26;
    const rec = part(chamberId, v3(chX + (spring ? 0.12 : 0.02), 0.95, -ZW));
    const circ: Circ = trailer ? 'trl' : spring ? 'pri' : 'sec';
    const svcGet = () => m.ch[w];
    // chamber built along +y, then turned so +y points forward (+x)
    const ch = new THREE.Group(); ch.position.set(chX, 0.8, side * ZW); ch.rotation.z = -Math.PI / 2;
    const npDome = shell(lathe([[0.1, 0], [0.098, -0.03], [0.085, -0.06], [0.03, -0.08], [0.02, -0.08]], 32), rec.pm); ch.add(npDome);
    const pDome = shell(lathe([[0.1, 0], [0.095, 0.03], [0.07, 0.055], [0.0, 0.06]], 32), rec.pm); ch.add(pDome);
    const clamp = solid(new THREE.TorusGeometry(0.104, 0.008, 6, 40), MAT.dark); clamp.rotation.x = Math.PI / 2; ch.add(clamp);
    const dia = solid(new THREE.CylinderGeometry(0.097, 0.097, 0.006, 32), MAT.rubber); ch.add(dia);
    const plate = solid(new THREE.CylinderGeometry(0.07, 0.07, 0.008, 24), MAT.metal); ch.add(plate);
    const rod = solid(new THREE.CylinderGeometry(0.011, 0.011, 1, 10), MAT.metal); ch.add(rod);
    const ret = solid(springGeo(0.045, 1, 5, 0.0035), MAT.spring); ch.add(ret);
    const svcGas = gas(new THREE.CylinderGeometry(0.09, 0.09, 1, 28), circ, svcGet, 1.3); ch.add(svcGas);
    const mountB = solid(new THREE.BoxGeometry(0.03, 0.02, 0.16), MAT.cast); mountB.position.set(0.0, -0.075, 0); ch.add(mountB);
    let powerSpring: THREE.Mesh | null = null, sPiston: THREE.Mesh | null = null, holdGas: THREE.Mesh | null = null, cage: THREE.Mesh | null = null, adapter: THREE.Mesh | null = null;
    if (spring) {
      const hs = shell(new THREE.CylinderGeometry(0.108, 0.108, 0.24, 32, 1, true), rec.pm); hs.position.y = 0.18; ch.add(hs);
      const back = shell(lathe([[0.108, 0], [0.1, 0.03], [0.04, 0.045], [0, 0.045]], 32), rec.pm); back.position.y = 0.3; ch.add(back);
      const mid = solid(new THREE.CylinderGeometry(0.108, 0.108, 0.01, 32), MAT.cast); mid.position.y = 0.062; ch.add(mid);
      const clamp2 = solid(new THREE.TorusGeometry(0.112, 0.008, 6, 40), MAT.dark); clamp2.rotation.x = Math.PI / 2; clamp2.position.y = 0.062; ch.add(clamp2);
      powerSpring = solid(springGeo(0.075, 1, 6, 0.009), MAT.spring); ch.add(powerSpring);
      sPiston = solid(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 32), MAT.metal); ch.add(sPiston);
      adapter = solid(new THREE.CylinderGeometry(0.014, 0.014, 1, 10), MAT.metal); ch.add(adapter);
      holdGas = gas(new THREE.CylinderGeometry(0.1, 0.1, 1, 28), 'park', () => m.ho[w], 1.4); ch.add(holdGas);
      cage = solid(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), MAT.brass); cage.position.y = 0.37; ch.add(cage); void cage;
      const nut = solid(new THREE.CylinderGeometry(0.02, 0.02, 0.015, 6), MAT.brass); nut.position.y = 0.43; ch.add(nut);
    }
    place(chamberId, ch);

    // slack adjuster
    const sRec = part('slack', v3(XR + 0.12, 0.92, -ZW - 0.06));
    const sl = new THREE.Group(); sl.position.copy(C);
    const arm = new THREE.Group(); sl.add(arm);
    const armBody = solid(new THREE.BoxGeometry(0.03, 0.2, 0.025), MAT.cast); armBody.position.y = 0.1; arm.add(armBody);
    const hous = shell(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 28), sRec.pm); hous.rotation.x = Math.PI / 2; arm.add(hous);
    const wheel = gear(0.04, 0.035, 18, MAT.brass); arm.add(wheel);
    const worm = solid(springGeo(0.012, 0.06, 5, 0.004), MAT.steel); worm.rotation.z = Math.PI / 2; worm.position.set(0.03, 0.048, 0); arm.add(worm);
    const clevis = solid(new THREE.BoxGeometry(0.03, 0.03, 0.035), MAT.metal); clevis.position.y = 0.18; arm.add(clevis);
    place('slack', sl);

    // camshaft, S-cam, shoes, drum
    const fRec = part('foundation', v3(XR, YA + 0.32, -ZD));
    const D = v3(x, YA, side * ZD);
    const fg = new THREE.Group();
    const camLen = ZD - ZW + 0.02;
    const shaft = solid(new THREE.CylinderGeometry(0.016, 0.016, camLen, 10), MAT.steel); shaft.rotation.x = Math.PI / 2;
    shaft.position.set(C.x, C.y, side * (ZW + camLen / 2)); fg.add(shaft);
    const camG = new THREE.Group(); camG.position.set(C.x, C.y, side * (ZD - 0.02)); fg.add(camG);
    const sShape = new THREE.Shape();
    sShape.moveTo(-0.045, -0.012); sShape.bezierCurveTo(-0.02, -0.035, 0.0, 0.0, 0.03, -0.012);
    sShape.lineTo(0.045, 0.012); sShape.bezierCurveTo(0.02, 0.035, 0.0, 0.0, -0.03, 0.012); sShape.closePath();
    const cam = solid(new THREE.ExtrudeGeometry(sShape, { depth: 0.04, bevelEnabled: false }), MAT.metal); cam.position.z = -0.02; camG.add(cam);
    const drum = shell(new THREE.CylinderGeometry(0.27, 0.27, 0.17, 48, 1, true), fRec.pm, 50); drum.rotation.x = Math.PI / 2; drum.position.copy(D); fg.add(drum);
    const lip = shell(new THREE.TorusGeometry(0.27, 0.012, 6, 48), fRec.pm, 50); lip.position.set(D.x, D.y, D.z + side * 0.085); fg.add(lip);
    const hub = solid(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 24), MAT.cast); hub.rotation.x = Math.PI / 2; hub.position.set(D.x, D.y, D.z + side * 0.13); fg.add(hub);
    const shoes = new THREE.Group(); shoes.position.copy(D); fg.add(shoes);
    const shoeTilt = Math.atan2(C.y - D.y, C.x - D.x); // cam direction
    const mkShoe = (sgn: 1 | -1) => {
      const sh = new THREE.Group();
      const lin = solid(new THREE.TorusGeometry(0.245, 0.016, 6, 30, 2.5), MAT.lining);
      const web = solid(new THREE.TorusGeometry(0.222, 0.008, 4, 30, 2.5), MAT.steel);
      sh.add(lin, web);
      sh.rotation.z = shoeTilt + (sgn > 0 ? 0.12 : -0.12 - 2.5);
      shoes.add(sh);
      return sh;
    };
    const shA = mkShoe(1), shB = mkShoe(-1);
    const rs = solid(springGeo(0.01, 0.16, 8, 0.002), MAT.spring); rs.rotation.z = shoeTilt; rs.position.set(Math.cos(shoeTilt) * 0.12 + Math.sin(shoeTilt) * 0.08, Math.sin(shoeTilt) * 0.12 - Math.cos(shoeTilt) * 0.08, 0);
    shoes.add(rs);
    place('foundation', fg);

    // animation: pushrod stroke -> slack arm rotation -> cam -> shoes
    let strokeSm = 0;
    anim.push((mm, dt) => {
      const st = mm.stroke(w);
      strokeSm += (st - strokeSm) * Math.min(1, dt * 12);
      const d = strokeSm * IN; // metres of travel, drawn larger than life
      dia.position.y = -d; plate.position.y = -0.008 - d;
      rod.scale.y = 0.26; rod.position.y = -d - 0.13;
      ret.position.y = -0.075; ret.scale.y = Math.max(0.005, 0.067 - d);
      svcGas.scale.y = 0.05 + d; svcGas.position.y = (0.05 - d) / 2;
      const ang = Math.asin(Math.min(0.9, d / 0.18));
      arm.rotation.z = ang; camG.rotation.z = ang;
      const brake = Math.min(1, st / 1.0);
      shA.scale.setScalar(1 + brake * 0.035); shB.scale.setScalar(1 + brake * 0.035);
      if (spring && powerSpring && sPiston && holdGas && adapter) {
        const sp1 = mm.springAt(w);
        const py = 0.11 - sp1 * 0.035;
        sPiston.position.y = py;
        powerSpring.position.y = py + 0.006; powerSpring.scale.y = 0.294 - py;
        const a0 = sp1 > 0.02 ? -d : 0.062;
        adapter.position.y = (a0 + py) / 2; adapter.scale.y = Math.max(0.001, py - a0);
        holdGas.scale.y = Math.max(0.002, py - 0.067); holdGas.position.y = (0.067 + py) / 2;
      }
    });
    if (spring) vents.springLeak ??= { p: v3(chX + 0.2, 0.92, side * ZW), d: v3(0, 1, 0) };
  };
  wheelEnd(XF, -1, 'lf', false);
  wheelEnd(XF, 1, 'rf', false);
  wheelEnd(XR, -1, 'lr', true);
  wheelEnd(XR, 1, 'rr', true);
  wheelEnd(XT, -1, 'tl', true);
  wheelEnd(XT, 1, 'tr', true);

  // ---------------- 17 two-way check valve ----------------
  const DC = v3(2.2, 1.3, 0.2);
  {
    const rec = part('dc', v3(DC.x, DC.y + 0.08, DC.z));
    const g = new THREE.Group(); g.position.copy(DC);
    const b = shell(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 16), rec.pm); b.rotation.z = Math.PI / 2; g.add(b);
    const tee = shell(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10), rec.pm); tee.position.y = 0.03; g.add(tee);
    const sh = solid(new THREE.SphereGeometry(0.024, 14, 10), MAT.metal); g.add(sh);
    place('dc', g);
    anim.push((mm) => { sh.position.x = mm.pri >= mm.sec ? 0.045 : -0.045; });
  }

  // ---------------- 18/19 dash valves, 23 gauge ----------------
  {
    const panel = solid(new THREE.BoxGeometry(0.025, 0.42, 0.62), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7, metalness: 0.2 }));
    panel.position.set(3.19, 2.2, 0.18);
    panel.userData.noPick = true;
    root.add(panel);
    const gRec = part('gauge', v3(3.15, 2.42, 0.2));
    const gg = canvasTex(256, 256, () => {});
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.085, 48), new THREE.MeshBasicMaterial({ map: gg.tex }));
    face.position.set(3.175, 2.3, 0.2); face.rotation.y = -Math.PI / 2;
    const bez = solid(new THREE.TorusGeometry(0.088, 0.008, 8, 48), MAT.metal); bez.position.copy(face.position); bez.rotation.y = -Math.PI / 2;
    const lamp = canvasTex(256, 64, () => {});
    const lamps = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshBasicMaterial({ map: lamp.tex }));
    lamps.position.set(3.175, 2.17, 0.2); lamps.rotation.y = -Math.PI / 2;
    const gGroup = new THREE.Group(); gGroup.add(face, bez, lamps);
    place('gauge', gGroup);
    let acc = 1;
    let shown = { p: -1, s: -1, low: false, park: false };
    anim.push((mm, dt) => {
      acc += dt;
      if (acc < 0.08) return;
      acc = 0;
      const next = { p: Math.round(mm.pri), s: Math.round(mm.sec), low: mm.lowAir, park: mm.springAt('lr') > 0.5 };
      if (next.p === shown.p && next.s === shown.s && next.low === shown.low && next.park === shown.park) return;
      shown = next;
      gg.redraw((c) => drawGauge(c, mm.pri, mm.sec));
      lamp.redraw((c) => {
        c.fillStyle = '#0a0a0a'; c.fillRect(0, 0, 256, 64);
        const l = (x: number, on: boolean, t: string) => {
          c.fillStyle = on ? '#ff3b30' : '#2a0d0b'; c.fillRect(x, 10, 116, 44);
          c.fillStyle = on ? '#fff' : '#5a2a26'; c.font = '600 22px "IBM Plex Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(t, x + 58, 33);
        };
        l(6, next.low, 'LOW AIR'); l(134, next.park, 'PARK');
      });
    });
    const knob = (id: string, z: number, mat: THREE.Material, sides: number, getIn: () => boolean, circ: Circ, vent?: string) => {
      const rec = part(id, v3(3.1, 2.12, z));
      const g = new THREE.Group(); g.position.set(3.19, 2.06, z);
      const k = solid(new THREE.CylinderGeometry(0.04, 0.04, 0.035, sides), mat);
      k.rotation.z = Math.PI / 2; if (sides === 4) k.rotation.x = Math.PI / 4; else k.rotation.x = Math.PI / 8;
      const stem = solid(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), MAT.metal); stem.rotation.z = Math.PI / 2;
      const kg = new THREE.Group(); kg.add(k, stem); stem.position.x = 0.04; g.add(kg);
      const body = shell(new THREE.CylinderGeometry(0.03, 0.03, 0.15, 18), rec.pm); body.rotation.z = Math.PI / 2; body.position.x = 0.09; g.add(body);
      const spool = solid(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 14), MAT.metal); spool.rotation.z = Math.PI / 2; g.add(spool);
      const gz = gas(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 14), circ, () => (getIn() ? m.dash : 0), 1.5); gz.rotation.z = Math.PI / 2; gz.position.x = 0.13; g.add(gz);
      place(id, g);
      if (vent) vents[vent] = { p: v3(3.27, 2.0, z), d: v3(0, -1, 0) };
      let px = -0.05;
      anim.push((_mm, dt) => {
        const t = getIn() ? -0.035 : -0.085;
        px += (t - px) * Math.min(1, dt * 14);
        kg.position.x = px; spool.position.x = px + 0.13;
      });
    };
    knob('park', 0.05, MAT.yellow, 4, () => m.parkIn, 'park');
    knob('trailerValve', 0.32, MAT.red, 8, () => m.trailerIn, 'trl', 'trailerSup');
  }

  // ---------------- 21 tractor protection valve, 22 gladhands ----------------
  const TPV = v3(1.3, 1.5, 0);
  {
    const rec = part('tpv', v3(TPV.x, TPV.y + 0.12, TPV.z));
    const g = new THREE.Group(); g.position.copy(TPV);
    g.add(shell(new THREE.BoxGeometry(0.14, 0.13, 0.17), rec.pm));
    const spool = solid(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 14), MAT.metal); spool.rotation.x = Math.PI / 2; g.add(spool);
    const sp = solid(springGeo(0.02, 0.05, 5, 0.0025), MAT.spring); sp.rotation.x = Math.PI / 2; g.add(sp);
    const gz = gas(new THREE.BoxGeometry(0.12, 0.03, 0.15), 'trl', () => m.trailerSup, 1.2); gz.position.y = 0.035; g.add(gz);
    const gz2 = gas(new THREE.BoxGeometry(0.12, 0.03, 0.15), 'trl', () => m.trailerSvc, 1.2); gz2.position.y = -0.035; g.add(gz2);
    const brk = solid(new THREE.BoxGeometry(0.02, 0.24, 0.6), MAT.cast); brk.position.set(-0.32, 0.02, 0); brk.userData.noPick = true; g.add(brk);
    place('tpv', g);
    anim.push((mm) => { const open = mm.trailerSup > 45; spool.position.z = open ? 0.03 : -0.02; sp.position.z = open ? 0.0 : -0.0; sp.scale.y = open ? 0.6 : 1; });

    const ghRec = part('gladhands', v3(0.95, 1.66, 0));
    for (const [y, z, mat] of [[1.54, -0.2, MAT.red], [1.46, 0.2, MAT.blue]] as const) {
      const gh = new THREE.Group(); gh.position.set(0.97, y, z);
      const disc = solid(new THREE.CylinderGeometry(0.035, 0.035, 0.018, 24), mat); disc.rotation.z = Math.PI / 2; gh.add(disc);
      const tongue = solid(new THREE.BoxGeometry(0.012, 0.03, 0.08), mat); tongue.position.set(-0.012, 0.0, z < 0 ? 0.05 : -0.05); gh.add(tongue);
      const seal = solid(new THREE.TorusGeometry(0.02, 0.006, 6, 18), MAT.rubber); seal.rotation.y = Math.PI / 2; seal.position.x = -0.011; gh.add(seal);
      const nip = solid(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), MAT.brass); nip.rotation.z = Math.PI / 2; nip.position.x = 0.03; gh.add(nip);
      // mated trailer-side hand
      const mate = solid(new THREE.CylinderGeometry(0.035, 0.035, 0.018, 24), mat); mate.rotation.z = Math.PI / 2; mate.position.x = -0.03; gh.add(mate);
      void ghRec;
      place('gladhands', gh);
    }
    // trailer-side gladhands on the trailer nose
    for (const [y, z, mat] of [[1.62, -0.3, MAT.red], [1.52, 0.3, MAT.blue]] as const) {
      const gh = new THREE.Group(); gh.position.set(-0.2, y, z);
      const disc = solid(new THREE.CylinderGeometry(0.035, 0.035, 0.018, 24), mat); disc.rotation.z = Math.PI / 2; gh.add(disc);
      const mate = solid(new THREE.CylinderGeometry(0.035, 0.035, 0.018, 24), mat); mate.rotation.z = Math.PI / 2; mate.position.x = 0.022; gh.add(mate);
      const seal = solid(new THREE.TorusGeometry(0.02, 0.006, 6, 18), MAT.rubber); seal.rotation.y = Math.PI / 2; seal.position.x = 0.011; gh.add(seal);
      const nip = solid(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), MAT.brass); nip.rotation.z = Math.PI / 2; nip.position.x = -0.03; gh.add(nip);
      const plate = solid(new THREE.BoxGeometry(0.01, 0.1, 0.1), MAT.cast); plate.position.x = -0.06; gh.add(plate);
      place('gladhands', gh);
    }
  }

  // ---------------- lines ----------------
  const P = (a: number[][]) => a.map(([x, y, z]) => v3(x, y, z));
  const lines: LineDef[] = [];
  const LD = (id: string, circ: Circ, r: number, pts: number[][], p: () => number, flow = id, ghostLine = false) => {
    const pp = P(pts);
    const curve = pipePath(pp, Math.max(0.035, r * 3));
    lines.push({ id, circ, r, curve, len: curve.getLength(), p, flow, ghost: ghostLine, meshes: [], pts: pp });
  };
  const RC = 0.88; // rear chamber service port height
  LD('disch', 'sup', 0.02, [[3.34, 1.335, -0.42], [3.2, 1.335, -0.42], [3.2, 1.335, -0.95], [3.2, 0.72, -0.95], [2.87, 0.72, -0.95]], () => m.supply * (m.loaded && m.rpm > 100 ? 1.05 : 1));
  LD('dryerOut', 'sup', 0.02, [[2.7, 1.16, -0.95], [2.7, 1.26, -0.95], [1.75, 1.26, -0.95], [1.75, 0.5, -0.95], [1.75, 0.5, -0.67]], () => m.supply);
  LD('wetPri', 'sup', 0.016, [[1.75, 0.7, -0.3], [1.75, 0.84, -0.3], [1.15, 0.84, -0.3], [1.15, 0.79, -0.3]], () => m.supply);
  LD('wetSec', 'sup', 0.016, [[1.75, 0.7, 0.3], [1.75, 0.9, 0.3], [0.55, 0.9, 0.3], [0.55, 0.79, 0.3]], () => m.supply);
  LD('govSig', 'sup', 0.008, [[1.75, 0.7, 0], [1.75, 1.08, 0], [3.45, 1.08, 0], [3.45, 1.08, -0.24], [3.45, 1.23, -0.24]], () => m.supply);
  LD('unloader', 'sup', 0.007, [[3.45, 1.37, -0.24], [3.45, 1.44, -0.24], [3.45, 1.44, -0.42], [3.45, 1.37, -0.42]], () => (m.loaded ? 0 : m.supply));
  LD('priFoot', 'pri', 0.016, [[1.15, 0.5, 0.67], [1.15, 0.5, 0.85], [1.15, 1.36, 0.85], [2.75, 1.36, 0.85], [2.75, 1.78, 0.85], [2.75, 1.78, 0.45], [2.915, 1.78, 0.45]], () => m.pri);
  LD('secFoot', 'sec', 0.016, [[0.55, 0.5, 0.67], [0.55, 0.5, 0.95], [0.55, 1.42, 0.95], [2.65, 1.42, 0.95], [2.65, 1.66, 0.95], [2.65, 1.66, 0.45], [2.915, 1.66, 0.45]], () => m.sec);
  LD('priRelay', 'pri', 0.02, [[1.15, 0.7, 0.45], [1.15, 0.78, 0.45], [XR + 0.5, 0.78, 0.45], [XR + 0.5, 1.0, 0.45], [XR + 0.5, 1.0, 0], [XR + 0.35, 1.0, 0]], () => m.pri);
  LD('footRelay', 'pri', 0.01, [[3.0, 1.78, 0.535], [3.0, 1.78, 0.62], [2.45, 1.78, 0.62], [2.45, 1.18, 0.62], [XR + 0.25, 1.18, 0.62], [XR + 0.25, 1.18, 0], [XR + 0.25, 1.11, 0]], () => m.ctlR);
  for (const s of [-1, 1]) LD(s < 0 ? 'relayL' : 'relayR', 'pri', 0.015, [[XR + 0.25, 0.97, s * 0.1], [XR + 0.25, 0.97, s * ZW], [XR + 0.41, 0.97, s * ZW], [XR + 0.41, RC, s * ZW]], s < 0 ? () => m.ch.lr : () => m.ch.rr);
  LD('footQR', 'sec', 0.014, [[3.0, 1.66, 0.535], [3.0, 1.66, 0.72], [3.0, 1.12, 0.72], [XF, 1.12, 0.72], [XF, 1.12, 0], [XF, 1.0, 0]], () => m.svcF);
  for (const s of [-1, 1]) LD(s < 0 ? 'qrL' : 'qrR', 'sec', 0.014, [[XF, 0.95, s * 0.09], [XF, 0.95, s * ZW], [XF + 0.41, 0.95, s * ZW], [XF + 0.41, RC, s * ZW]], s < 0 ? () => m.ch.lf : () => m.ch.rf);
  LD('priDC', 'pri', 0.009, [[1.15, 0.7, 0.12], [1.15, 1.3, 0.12], [2.0, 1.3, 0.12], [2.0, 1.3, 0.2], [2.13, 1.3, 0.2]], () => m.pri);
  LD('secDC', 'sec', 0.009, [[0.55, 0.7, -0.1], [0.55, 1.2, -0.1], [2.4, 1.2, -0.1], [2.4, 1.3, -0.1], [2.4, 1.3, 0.2], [2.27, 1.3, 0.2]], () => m.sec);
  LD('dcDash', 'park', 0.011, [[2.2, 1.355, 0.2], [2.2, 1.52, 0.2], [3.42, 1.52, 0.2], [3.42, 2.06, 0.2]], () => m.dash);
  LD('dashP', 'park', 0.009, [[3.42, 2.06, 0.2], [3.42, 2.06, 0.05], [3.355, 2.06, 0.05]], () => m.dash);
  LD('dashT', 'park', 0.009, [[3.42, 2.06, 0.2], [3.42, 2.06, 0.32], [3.355, 2.06, 0.32]], () => m.dash);
  LD('park', 'park', 0.013, [[3.27, 2.03, 0.05], [3.27, 1.46, 0.05], [3.27, 1.46, -0.7], [XR + 0.6, 1.46, -0.7], [XR + 0.6, 1.46, 0], [XR + 0.6, 1.16, 0]], () => m.hold);
  for (const s of [-1, 1]) LD(s < 0 ? 'sbL' : 'sbR', 'park', 0.012, [[XR + 0.6, 1.12, s * 0.09], [XR + 0.6, 1.12, s * ZW], [XR + 0.49, 1.12, s * ZW], [XR + 0.49, 0.915, s * ZW]], s < 0 ? () => m.ho.lr : () => m.ho.rr);
  LD('tSup', 'trl', 0.013, [[3.27, 2.03, 0.32], [3.27, 1.62, 0.32], [1.5, 1.62, 0.32], [1.5, 1.62, -0.04], [1.5, 1.54, -0.04], [1.37, 1.54, -0.04]], () => m.trailerSup);
  LD('tSvc', 'trl', 0.011, [[3.085, 1.72, 0.45], [3.15, 1.72, 0.45], [3.15, 1.72, 1.05], [1.58, 1.72, 1.05], [1.58, 1.46, 1.05], [1.58, 1.46, 0.04], [1.37, 1.46, 0.04]], () => m.trailerSvc);
  LD('ghSup', 'trl', 0.013, [[1.23, 1.54, -0.04], [1.1, 1.54, -0.04], [1.1, 1.54, -0.2], [1.0, 1.54, -0.2]], () => m.trailerSup);
  LD('ghSvc', 'trl', 0.011, [[1.23, 1.46, 0.04], [1.1, 1.46, 0.04], [1.1, 1.46, 0.2], [1.0, 1.46, 0.2]], () => m.trailerSvc);
  LD('hoseSup', 'trl', 0.018, [[0.92, 1.54, -0.2], [0.7, 1.54, -0.2], [0.7, 1.4, -0.2], [0.15, 1.4, -0.3], [0.15, 1.62, -0.3], [-0.17, 1.62, -0.3]], () => m.trailerSup);
  LD('hoseSvc', 'trl', 0.018, [[0.92, 1.46, 0.2], [0.76, 1.46, 0.2], [0.76, 1.36, 0.2], [0.2, 1.36, 0.3], [0.2, 1.52, 0.3], [-0.17, 1.52, 0.3]], () => m.trailerSvc);
  // trailer
  const TC = XT + 0.41, TH = XT + 0.47;
  LD('tSupT', 'trl', 0.014, [[-0.25, 1.62, -0.3], [-0.45, 1.62, -0.3], [-0.45, 1.42, -0.3], [-4.15, 1.42, -0.3], [-4.15, 1.42, -0.22], [-4.15, 1.37, -0.22]], () => m.trailerSup);
  LD('tTank', 'trl', 0.014, [[-4.15, 1.3, -0.295], [-4.15, 1.3, -0.45], [-3.65, 1.3, -0.45], [-3.65, 1.19, -0.45]], () => m.tTank);
  LD('tRelaySup', 'trl', 0.016, [[-3.65, 1.19, 0.4], [-3.65, 1.3, 0.4], [-3.95, 1.3, 0.4], [-3.95, 1.3, 0.22], [-4.05, 1.3, 0.22]], () => m.tTank);
  LD('tSvcT', 'trl', 0.011, [[-0.25, 1.52, 0.3], [-0.45, 1.52, 0.3], [-0.45, 1.47, 0.3], [-4.15, 1.47, 0.3], [-4.15, 1.47, 0.22], [-4.15, 1.41, 0.22]], () => m.trailerSvc);
  LD('tRelayL', 'trl', 0.014, [[-4.25, 1.27, 0.22], [-4.4, 1.27, 0.22], [-4.4, 1.12, 0.22], [-4.4, 1.12, -ZW], [TC, 1.12, -ZW], [TC, RC, -ZW]], () => m.ch.tl);
  LD('tRelayR', 'trl', 0.014, [[-4.15, 1.24, 0.32], [-4.15, 1.08, 0.32], [-4.15, 1.08, ZW], [TC, 1.08, ZW], [TC, RC, ZW]], () => m.ch.tr);
  LD('tHoldL', 'park', 0.012, [[-4.22, 1.3, -0.22], [TH, 1.3, -0.22], [TH, 1.3, -ZW], [TH, 0.915, -ZW]], () => m.ho.tl);
  LD('tHoldR', 'park', 0.012, [[-4.15, 1.26, -0.15], [-4.15, 1.2, -0.15], [TH, 1.2, -0.15], [TH, 1.2, ZW], [TH, 0.915, ZW]], () => m.ho.tr);
  LD('gaugeP', 'pri', 0.006, [[1.15, 0.7, -0.5], [1.15, 1.95, -0.5], [3.36, 1.95, -0.5], [3.36, 2.29, -0.5], [3.36, 2.29, 0.17], [3.2, 2.29, 0.17]], () => m.pri, 'none');
  LD('gaugeS', 'sec', 0.006, [[0.55, 0.7, -0.5], [0.55, 2.0, -0.5], [3.4, 2.0, -0.5], [3.4, 2.33, -0.5], [3.4, 2.33, 0.23], [3.2, 2.33, 0.23]], () => m.sec, 'none');

  const glassLine = new THREE.MeshStandardMaterial({ color: 0xc0ccd6, transparent: true, opacity: 0.07, roughness: 0.1, depthWrite: false });
  for (const l of lines) {
    const seg = Math.max(16, Math.round(l.len * 60));
    const outer = new THREE.Mesh(new THREE.TubeGeometry(l.curve, seg, l.r, 10, false), glassLine);
    outer.userData.noPick = true; outer.renderOrder = 3;
    const col = new THREE.Color(CIRC[l.circ].base);
    l.core = new THREE.MeshBasicMaterial({ color: col.clone(), toneMapped: false, transparent: true, opacity: l.ghost ? 0.35 : 0.6, depthWrite: false });
    l.base = col;
    const core = new THREE.Mesh(new THREE.TubeGeometry(l.curve, seg, l.r * 0.5, 8, false), l.core);
    core.userData.noPick = true;
    root.add(outer, core);
    l.meshes.push(outer, core);
    // fittings at the ends
    for (const t of [0, 1]) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(l.r * 1.45, l.r * 1.45, l.r * 2.2, 8), MAT.brass);
      const pt = l.curve.getPointAt(t), tg = l.curve.getTangentAt(t);
      f.position.copy(pt); f.quaternion.setFromUnitVectors(v3(0, 1, 0), tg.normalize());
      f.userData.noPick = true;
      if (!l.ghost) { root.add(f); l.meshes.push(f); }
    }
    // an open fitting blows at the line's upstream end
    vents['cut_' + l.id] = { p: l.curve.getPointAt(0), d: l.curve.getTangentAt(0).clone().normalize() };
  }

  // vents not tied to a valve
  vents.priLeak = { p: v3(1.15, TY - 0.15, 0.35), d: v3(0.2, -1, 0.4) };
  vents.drain_supply ??= { p: v3(1.75, 0.22, 0), d: v3(0, -1, 0) };

  return { root, parts, anim, lines, vents, center: v3(1.65, 0.95, 0) };
}

export function drawGauge(c: CanvasRenderingContext2D, pri: number, sec: number) {
  const W = 256, cx = 128, cy = 128;
  c.clearRect(0, 0, W, W);
  c.fillStyle = '#060606'; c.beginPath(); c.arc(cx, cy, 126, 0, Math.PI * 2); c.fill();
  const ang = (p: number) => ((-225 + (Math.max(0, Math.min(150, p)) / 150) * 270) * Math.PI) / 180;
  c.strokeStyle = '#999'; c.fillStyle = '#ccc';
  c.font = '500 20px "IBM Plex Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let p = 0; p <= 150; p += 10) {
    const a = ang(p), major = p % 30 === 0;
    c.lineWidth = major ? 4 : 2;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * (major ? 92 : 100), cy + Math.sin(a) * (major ? 92 : 100)); c.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112); c.stroke();
    if (major) c.fillText(String(p), cx + Math.cos(a) * 72, cy + Math.sin(a) * 72);
  }
  c.strokeStyle = '#ff3b30'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, 116, ang(0), ang(60)); c.stroke();
  c.fillStyle = '#808080'; c.font = '500 16px "IBM Plex Mono", monospace'; c.fillText('PSI', cx, cy + 46);
  const needle = (p: number, col: string) => {
    const a = ang(p);
    c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - Math.cos(a) * 14, cy - Math.sin(a) * 14); c.lineTo(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100); c.stroke();
  };
  needle(sec, '#ff3b30');
  needle(pri, '#3fd47f');
  c.fillStyle = '#ddd'; c.beginPath(); c.arc(cx, cy, 9, 0, Math.PI * 2); c.fill();
}
