// The EGR page viewer: the Tier 4 engine as glass with its EGR loop solid, exhaust and intake gas moving through the
// real pipes, live temperature and pressure at each station, a cutaway of the fitted valve, and faults.
// "This truck" shows the EgrModel stepped by the shared engine; the other duties run a private copy.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import '../anatomy/anatomy.css';
import '../aftertreatment/aftertreatment.css';
import './egr.css';
import { EgrModel, EGR_DUTIES, EGR_FAULTS, EGR_STATIONS, EGR_VALVES, egrDutyIn, type EgrDuty, type EgrFault, type EgrStationId, type EgrValveType } from '../engine';
import { loadTier4Engine } from '../ui/tier4-model';
import { createValveView } from './valve-view';

export interface EgrOpts {
  truck: {
    model(): EgrModel;
    /** One line on what the truck is doing. */
    status(): string;
    setValve(v: EgrValveType): void;
    hasFault(id: EgrFault): boolean;
    setFault(id: EgrFault, on: boolean): void;
  };
}

const UNIT_KEY = 'tek.tempUnit'; // shared with the aftertreatment page
const f0 = (n: number) => Math.round(n).toLocaleString('en-US');

const VALVE_TEXT: Record<EgrValveType, { sub: string; body: string }> = {
  poppet: { sub: 'Two heads on one stem, geared electric motor', body: 'Exhaust enters between two heads on one stem. It pushes one head up and the other down, so the pushes nearly cancel. A motor drives the stem through gears: strong enough to break light carbon loose, and it needs little current to hold still. Two openings pass more gas at the same lift.' },
  solenoid: { sub: 'One pintle, pulled open by a coil', body: 'The ECM switches the coil on and off quickly (pulse-width modulation). More on-time means more current and more lift against the spring. Exhaust pressure pushes the pintle shut, so the coil works harder under load. It is quick and simple but has little force to spare, and a hot coil has less.' },
};

type P3 = [number, number, number];
// pipe routes in engine-model coordinates (tools/engine-model/parts_top.py, src/ui/engine-induction.ts)
const R = {
  exhF: [[0.44, 0.49, -0.255], [0.2, 0.49, -0.255], [0.0, 0.5, -0.258], [-0.02, 0.6, -0.27], [-0.07, 0.68, -0.27], [-0.175, 0.68, -0.27], [-0.28, 0.63, -0.31], [-0.31, 0.5, -0.35], [-0.32, 0.3, -0.37]] as P3[],
  exhR: [[-0.44, 0.49, -0.255], [-0.2, 0.49, -0.255], [-0.04, 0.5, -0.258], [-0.02, 0.6, -0.27], [-0.07, 0.68, -0.27], [-0.175, 0.68, -0.27], [-0.28, 0.63, -0.31], [-0.31, 0.5, -0.35], [-0.32, 0.3, -0.37]] as P3[],
  egr: [[0.42, 0.5, -0.255], [0.4, 0.53, -0.255], [0.3, 0.55, -0.24], [0.21, 0.578, -0.222], [0.25, 0.59, -0.22], [0.38, 0.585, -0.22], [0.5, 0.585, -0.22], [0.555, 0.6, -0.2], [0.565, 0.64, -0.19], [0.63, 0.68, -0.08], [0.63, 0.7, 0.12], [0.57, 0.59, 0.27], [0.5, 0.55, 0.27]] as P3[],
  hot: [[0.19, 0.86, -0.12], [0.3, 0.865, -0.12], [0.45, 0.9, -0.14], [0.78, 0.92, -0.3], [0.98, 0.88, -0.44], [1.08, 0.7, -0.44]] as P3[],
  cac: [[1.08, 0.7, -0.44], [1.08, 0.4, -0.4], [1.08, 0.38, 0], [1.08, 0.4, 0.4], [1.08, 0.7, 0.44]] as P3[],
  cold: [[1.08, 0.7, 0.44], [1.04, 0.86, 0.44], [0.86, 0.87, 0.3], [0.72, 0.8, 0.27], [0.56, 0.8, 0.27], [0.48, 0.74, 0.27], [0.48, 0.58, 0.27]] as P3[],
  plenum: [[0.48, 0.57, 0.27], [0.4, 0.535, 0.27], [0, 0.535, 0.27], [-0.46, 0.535, 0.27]] as P3[],
};
type Route = keyof typeof R;
const RADIUS: Record<Route, number> = { exhF: 0.026, exhR: 0.026, egr: 0.017, hot: 0.034, cac: 0.05, cold: 0.036, plenum: 0.034 };
const COUNT: Record<Route, number> = { exhF: 150, exhR: 150, egr: 240, hot: 170, cac: 170, cold: 150, plenum: 220 };
const TAG_AT: Record<EgrStationId, P3> = {
  exh: [-0.3, 0.45, -0.3], coolIn: [0.2, 0.64, -0.24], coolOut: [0.5, 0.52, -0.24], valveOut: [0.63, 0.73, -0.02],
  int: [-0.1, 0.6, 0.27], cacOut: [1.0, 0.9, 0.42], compOut: [0.45, 0.95, -0.14], turbOut: [-0.32, 0.42, -0.38],
};
const TAG_BELOW: Partial<Record<EgrStationId, boolean>> = { exh: true, coolOut: true, turbOut: true };

const MARKUP = `
<div class="anx-main">
  <div class="ax-stage tek-screen" data-r="stage">
    <div class="at-tags" data-r="tags"></div>
    <div class="ax-tools">
      <span class="ax-seg" data-r="unit" role="group" aria-label="Units"><button data-v="F">°F · psi</button><button data-v="C">°C · kPa</button></span>
      <span class="ax-seg" data-r="colorBy" role="group" aria-label="Colour the gas by"><button data-v="temp">Temperature</button><button data-v="gas">Exhaust or air</button></span>
      <span class="ax-seg" data-r="views" role="group" aria-label="Views"><button data-v="all">Whole loop</button><button data-v="egr">Cooler · valve</button><button data-v="mix">Intake mixer</button></span>
      <span class="ax-seg" data-r="eng" role="group" aria-label="Engine"><button data-v="ghost">Engine glass</button><button data-v="solid">Solid</button></span>
    </div>
    <p class="ax-hint-stage">Drag to turn · scroll or pinch to zoom · gas is shown in slow motion</p>
  </div>
  <aside class="ax-side">
    <section>
      <div class="ax-lab" style="margin-top:0">EGR valve fitted</div>
      <div class="eg-choice" data-r="valve" role="group" aria-label="EGR valve fitted">${(Object.keys(EGR_VALVES) as EgrValveType[]).map((k) => `<button data-v="${k}">${EGR_VALVES[k].name}<small>${VALVE_TEXT[k].sub}</small></button>`).join('')}</div>
      <div class="ax-lab">Engine duty</div>
      <span class="ax-seg at-wrap" data-r="duty" role="group" aria-label="Engine duty"><button data-v="truck">This truck</button>${Object.entries(EGR_DUTIES).map(([k, d]) => `<button data-v="${k}">${d.name}</button>`).join('')}</span>
      <div class="at-eng" data-r="status"></div>
      <div class="ax-lab">Valve command</div>
      <div class="eg-cmd"><button data-r="auto">ECM</button><input data-r="cmd" type="range" min="0" max="100" value="0" aria-label="Valve command, percent open"><output data-r="cmdOut"></output></div>
      <p class="ax-msg" data-r="msg" aria-live="polite"></p>
    </section>
    <section class="ax-sec">
      <h3>EGR live data</h3>
      <dl class="at-pid" data-r="pid"></dl>
      <div data-r="codes"></div>
    </section>
    <details class="ax-sec" open><summary>Faults to try</summary><div data-r="faults">${EGR_FAULTS.map((f) => `<label class="ax-fault"><input type="checkbox" value="${f.id}"><span><b>${f.name}</b><small>${f.does}</small></span></label>`).join('')}</div></details>
    <p class="ax-foot">Values are typical of a 13 to 15 litre diesel and show how the system behaves. They are not specifications: use the maker's service information on a real truck.</p>
  </aside>
</div>
<section class="at-strip" aria-label="Temperature and pressure at each point"><h3>Temperature and pressure at each point · gauge pressure</h3><div class="at-cols" data-r="cols"></div></section>
<div class="eg-lower">
  <section><h3 data-r="vName"></h3><svg class="eg-valve tek-screen" data-r="vSvg" role="img" aria-label="Cutaway of the EGR valve"></svg></section>
  <section><h3>How this valve works</h3><p data-r="vText"></p>
    <h3>Position · last 4 seconds</h3><svg class="eg-trace tek-screen" data-r="trace" viewBox="0 0 400 100" preserveAspectRatio="none" role="img" aria-label="Valve command and position"><path class="cmd" data-r="tCmd"/><path class="pos" data-r="tPos"/></svg>
    <div class="eg-tkey"><span>- - command <b>— actual</b></span><span data-r="posText"></span></div>
    <h3 style="margin:0">Force on the stem</h3><div class="eg-force" data-r="force"><i></i><b></b></div><div class="eg-tkey"><span data-r="need"></span><span data-r="avail"></span></div>
    <dl class="at-pid" data-r="act"></dl></section>
</div>`;

export function createEgr(root: HTMLElement, opts: EgrOpts) {
  root.classList.add('anx', 'atx', 'egx', 'anx-embed', 'own');
  root.innerHTML = MARKUP;
  const q = <T extends Element = HTMLElement>(r: string) => root.querySelector(`[data-r="${r}"]`) as unknown as T;

  // ---------------- units ----------------
  let us = (() => { try { return localStorage.getItem(UNIT_KEY) !== 'C'; } catch { return true; } })();
  const T = (c: number) => `${f0(us ? c * 1.8 + 32 : c)}`, uT = () => (us ? '°F' : '°C');
  const P = (k: number) => (us ? (k / 6.895).toFixed(1) : f0(k)), uP = () => (us ? 'psi' : 'kPa');
  const M = (k: number) => (us ? `${((k * 2.2046) / 60).toFixed(1)} lb/min` : `${f0(k)} kg/h`);

  // ---------------- model ----------------
  const local = new EgrModel(20, opts.truck.model().s.valve);
  let duty: 'truck' | EgrDuty = 'truck';
  let manual: number | null = null;
  const onTruck = () => duty === 'truck';
  const model = () => (onTruck() ? opts.truck.model() : local);
  const localIn = () => { const e = egrDutyIn(onTruck() ? 'cruise' : (duty as EgrDuty)); if (manual !== null && e.running) e.cmdPct = manual; return e; };
  for (let i = 0; i < 1200; i++) local.step(0.1, localIn());
  local.clearCodes();

  // ---------------- scene ----------------
  const stage = q('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 0.4; controls.maxDistance = 8;
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x101010, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 7, -5); scene.add(key);

  // the parts gas passes through turn to clearer glass than the EGR loop; the rest of the engine is a faint ghost
  const GAS_PARTS = /^(turbo|exhaustManifold|exhaustOutlet|intakeManifold)\b/, LOOP = /^egr\b/;
  const mats: { m: THREE.MeshStandardMaterial; o: number; t: boolean; ghost: number }[] = [];
  let engMode: 'ghost' | 'solid' = 'ghost';
  function applyEngine() {
    for (const x of mats) {
      const g = engMode === 'ghost';
      x.m.transparent = g || x.t; x.m.opacity = g ? x.ghost : x.o; x.m.depthWrite = !g; x.m.needsUpdate = true;
    }
  }
  loadTier4Engine().then((src) => {
    const g = src.clone(true);
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      let name = '';
      for (let n: THREE.Object3D | null = o; n && !name; n = n.parent) if (/^(egr|turbo|exhaustManifold|exhaustOutlet|intakeManifold)/.test(n.name)) name = n.name.replace(/^(egr|turbo|exhaustManifold|exhaustOutlet|intakeManifold).*/, '$1');
      const m = (mesh.material as THREE.MeshStandardMaterial).clone();
      mats.push({ m, o: m.opacity, t: m.transparent, ghost: LOOP.test(name) ? 0.34 : GAS_PARTS.test(name) ? 0.12 : 0.022 });
      mesh.material = m;
      mesh.renderOrder = 1;
    });
    scene.add(g);
    applyEngine();
  }).catch(() => { q('msg').textContent = 'The 3D engine model did not load. The gas path and readings still work.'; });

  const curves = Object.fromEntries((Object.keys(R) as Route[]).map((k) => [k, new THREE.CatmullRomCurve3(R[k].map((p) => new THREE.Vector3(...p)), false, 'centripetal')])) as Record<Route, THREE.CatmullRomCurve3>;
  const glass = new THREE.MeshStandardMaterial({ color: 0xaab4be, transparent: true, opacity: 0.09, metalness: 0.2, roughness: 0.2, depthWrite: false });
  for (const k of ['hot', 'cold'] as Route[]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(curves[k], 60, RADIUS[k] + 0.008, 18), glass));
  { const cac = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.98), new THREE.MeshStandardMaterial({ color: 0xaab4be, transparent: true, opacity: 0.05, depthWrite: false })); cac.position.set(1.08, 0.42, 0); scene.add(cac); }

  // ---------------- gas ----------------
  const routes = Object.keys(R) as Route[];
  const N = routes.reduce((a, k) => a + COUNT[k], 0);
  const SEG = 120;
  const table = Object.fromEntries(routes.map((k) => {
    const fr = curves[k].computeFrenetFrames(SEG, false);
    return [k, { p: curves[k].getSpacedPoints(SEG), n: fr.normals, b: fr.binormals, len: curves[k].getLength() }];
  }));
  const parts: { r: Route; u: number; a: number; b: number; rnd: number; exh: boolean }[] = [];
  for (const r of routes) for (let i = 0; i < COUNT[r]; i++) {
    const an = Math.random() * 6.283, rad = Math.sqrt(Math.random());
    parts.push({ r, u: Math.random(), a: Math.cos(an) * rad, b: Math.sin(an) * rad, rnd: (i + 0.5) / COUNT[r], exh: false });
  }
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const c = dot.getContext('2d')!, g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
  const cloud = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.026, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  cloud.frustumCulled = false; cloud.renderOrder = 6; scene.add(cloud);

  // cold air is blue, exhaust runs yellow to red; the change-over sits between charge air and cooled EGR
  const STOPS: [number, THREE.Color][] = ([[30, '#1f74ff'], [105, '#4fc4ff'], [135, '#ffd84a'], [260, '#ff8a1f'], [430, '#ff3b1f'], [620, '#ff1f3d']] as [number, string][]).map(([t, c]) => [t, new THREE.Color(c)]);
  const COOL = STOPS[0][1], WARM = STOPS[4][1], tmp = new THREE.Color();
  function tempColor(t: number, out: THREE.Color) {
    if (t <= STOPS[0][0]) return out.copy(STOPS[0][1]);
    for (let k = 1; k < STOPS.length; k++) if (t < STOPS[k][0]) return out.copy(STOPS[k - 1][1]).lerp(STOPS[k][1], (t - STOPS[k - 1][0]) / (STOPS[k][0] - STOPS[k - 1][0]));
    return out.copy(STOPS[STOPS.length - 1][1]);
  }
  const mix = (a: number, b: number, u: number) => a + (b - a) * THREE.MathUtils.clamp(u, 0, 1);
  function tempAt(r: Route, u: number): number {
    const s = model().s.st;
    switch (r) {
      case 'exhF': case 'exhR': return mix(s.exh.T, s.turbOut.T, (u - 0.5) * 6);
      case 'egr': return u < 0.27 ? s.coolIn.T : u < 0.52 ? mix(s.coolIn.T, s.coolOut.T, (u - 0.27) / 0.2) : s.valveOut.T;
      case 'hot': return s.compOut.T;
      case 'cac': return mix(s.compOut.T, s.cacOut.T, (u - 0.1) / 0.7);
      case 'cold': return s.cacOut.T;
      default: return s.int.T;
    }
  }
  let colorBy: 'temp' | 'gas' = 'temp';
  function stepGas(dt: number) {
    const s = model().s;
    const air = s.airKgH / 1000;
    parts.forEach((p, i) => {
      const o = i * 3, t = table[p.r];
      const egr = p.r === 'egr';
      const flow = egr ? s.flowKgH / 250 : air;
      const v = flow > 0.01 ? (egr ? 0.1 + 0.4 * flow : 0.12 + 0.5 * flow) : 0;
      p.u += (v * dt) / t.len;
      if (p.u >= 1) { p.u -= 1; p.exh = p.r === 'plenum' && Math.random() * 100 < s.ratePct; }
      // fewer dots when less gas flows, none when it stops
      const show = v > 0 && (!egr || p.rnd < 0.15 + 0.85 * Math.min(1, flow));
      if (!show) { col[o] = col[o + 1] = col[o + 2] = 0; return; }
      const j = Math.min(SEG, Math.floor(p.u * SEG)), j2 = Math.min(SEG, j + 1), f = p.u * SEG - j, r = RADIUS[p.r] * 0.85;
      const A = t.p[j], B = t.p[j2], n = t.n[j], b = t.b[j];
      pos[o] = A.x + (B.x - A.x) * f + (n.x * p.a + b.x * p.b) * r;
      pos[o + 1] = A.y + (B.y - A.y) * f + (n.y * p.a + b.y * p.b) * r;
      pos[o + 2] = A.z + (B.z - A.z) * f + (n.z * p.a + b.z * p.b) * r;
      if (colorBy === 'temp') tempColor(tempAt(p.r, p.u), tmp);
      else tmp.copy(egr || p.r === 'exhF' || p.r === 'exhR' || p.exh ? WARM : COOL);
      tmp.convertSRGBToLinear();
      const k = 0.85;
      col[o] = tmp.r * k; col[o + 1] = tmp.g * k; col[o + 2] = tmp.b * k;
    });
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  }

  // ---------------- views ----------------
  const VIEWS: Record<string, { c: P3; d: P3; r: number }> = {
    all: { c: [0.34, 0.56, 0], d: [0.75, 0.55, -1], r: 0.74 },
    egr: { c: [0.4, 0.6, -0.18], d: [0.45, 0.4, -1], r: 0.34 },
    mix: { c: [0.5, 0.66, 0.15], d: [0.9, 0.6, 0.8], r: 0.4 },
  };
  let view = 'all';
  let tween: null | { t: number; p0: THREE.Vector3; p1: THREE.Vector3; c0: THREE.Vector3; c1: THREE.Vector3 } = null;
  function pose(name: string) {
    const v = VIEWS[name], half = THREE.MathUtils.degToRad(camera.fov / 2);
    const h = Math.min(half, Math.atan(Math.tan(half) * camera.aspect));
    const c = new THREE.Vector3(...v.c);
    return { p: c.clone().addScaledVector(new THREE.Vector3(...v.d).normalize(), v.r / Math.sin(h)), c };
  }
  function go(name: string) { view = name; press('views', name); const { p, c } = pose(name); tween = { t: 0, p0: camera.position.clone(), p1: p, c0: controls.target.clone(), c1: c }; }

  // ---------------- tags ----------------
  const tv = new THREE.Vector3();
  function renderTags() {
    const W = stage.clientWidth, H = stage.clientHeight, s = model().s, small = W < 620;
    const w = small ? 84 : 150, h = small ? 42 : 52;
    const list = EGR_STATIONS.map((x) => {
      tv.set(...TAG_AT[x.id]).project(camera);
      const X = (tv.x * 0.5 + 0.5) * W, Y = (-tv.y * 0.5 + 0.5) * H;
      return { x, X, Y, tx: X, ty: Y + (TAG_BELOW[x.id] ? 1 : -1) * (h / 2 + 26), on: Math.abs(tv.z) <= 1 && X > 0 && X < W && Y > 0 && Y < H };
    }).filter((t) => t.on);
    // push overlapping tags apart, along whichever direction separates them soonest
    for (let n = 0; n < 60; n++) {
      let moved = false;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j], dx = b.tx - a.tx, dy = b.ty - a.ty;
        const ox = w + 8 - Math.abs(dx), oy = h + 8 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (oy < ox) { const m = (oy / 2 + 0.5) * (dy < 0 ? -1 : 1); a.ty -= m; b.ty += m; } else { const m = (ox / 2 + 0.5) * (dx < 0 ? -1 : 1); a.tx -= m; b.tx += m; }
      }
      for (const t of list) { t.tx = THREE.MathUtils.clamp(t.tx, w / 2 + 6, W - w / 2 - 6); t.ty = THREE.MathUtils.clamp(t.ty, h / 2 + 34, H - h / 2 - (small ? 50 : 66)); }
      if (!moved) break;
    }
    const hex = list.map((t) => `#${tempColor(s.st[t.x.id].T, tmp).getHexString()}`);
    q('tags').innerHTML = `<svg class="eg-leads" width="${W}" height="${H}">${list.map((t, i) => `<path d="M${t.X.toFixed(0)} ${t.Y.toFixed(0)}L${t.tx.toFixed(0)} ${t.ty.toFixed(0)}"/><circle cx="${t.X.toFixed(0)}" cy="${t.Y.toFixed(0)}" r="4" fill="${hex[i]}"/>`).join('')}</svg>` +
      list.map((t, i) => `<div class="at-tag eg-tag" style="left:${t.tx.toFixed(0)}px;top:${t.ty.toFixed(0)}px;width:${w}px;--c:${hex[i]}"><b>${T(s.st[t.x.id].T)}${uT()}</b><em>${P(s.st[t.x.id].P)} ${uP()}</em>${small ? '' : `<span>${t.x.name}</span>`}</div>`).join('');
  }

  // ---------------- valve and readouts ----------------
  const valveView = createValveView(q<SVGSVGElement>('vSvg'));
  const trace: { t: number; c: number; p: number }[] = [];
  let clock = 0;
  function renderTrace(dt: number) {
    const s = model().s;
    clock += dt;
    trace.push({ t: clock, c: s.cmdPct, p: s.posPct });
    while (trace.length && trace[0].t < clock - 4) trace.shift();
    const d = (k: 'c' | 'p') => trace.map((x, i) => `${i ? 'L' : 'M'}${(400 - (clock - x.t) * 100).toFixed(1)} ${(96 - x[k] * 0.92).toFixed(1)}`).join('');
    q('tCmd').setAttribute('d', d('c')); q('tPos').setAttribute('d', d('p'));
  }
  function readouts() {
    const m = model(), s = m.s, tr = onTruck();
    q('status').textContent = tr ? opts.truck.status() : duty === 'off' ? 'Engine off' : `${EGR_DUTIES[duty as EgrDuty].rpm} rpm · load ${f0(EGR_DUTIES[duty as EgrDuty].load * 100)}% · private copy, the truck is not affected`;
    const cmd = q<HTMLInputElement>('cmd');
    cmd.disabled = tr || duty === 'off';
    if (manual === null) cmd.value = String(Math.round(s.cmdPct));
    q('auto').setAttribute('aria-pressed', String(manual === null));
    q('cmdOut').textContent = `${f0(s.cmdPct)}% open`;
    q('msg').textContent = tr ? 'The ECM sets the valve on the truck. Pick another duty to move it by hand.' : '';
    for (const b of q('valve').querySelectorAll<HTMLElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.v === s.valve));
    const row = (k: string, v: string, warn = false) => `<dt>${k}</dt><dd class="${warn ? 'warn' : ''}">${v}</dd>`;
    q('pid').innerHTML = [
      row('EGR rate', `${s.ratePct.toFixed(1)}%`), row('EGR flow', M(s.flowKgH)), row('EGR flow the ECM sees', M(s.flowReadKgH), Math.abs(s.flowReadKgH - s.flowKgH) > 0.2 * s.flowKgH + 2),
      row('Fresh air', M(s.airKgH)), row('Exhaust above intake', `${P(s.drivingKpa)} ${uP()}`), row('Pressure drop, cooler', `${P(s.coolerDropKpa)} ${uP()}`),
      row('Delta-P sensor', us ? `${(s.dpReadKpa / 6.895).toFixed(2)} psi` : `${s.dpReadKpa.toFixed(1)} kPa`), row('Heat into coolant', us ? `${f0(s.coolerKw * 56.87)} BTU/min` : `${s.coolerKw.toFixed(1)} kW`),
      row('Coolant after EGR cooler', `${T(s.coolantOutC)} ${uT()}`), row('Engine-out NOx', `${f0(s.noxK * 100)}% of normal`, s.noxK > 1.3), row('Soot', `${f0(s.pmK * 100)}% of normal`, s.pmK > 1.3),
    ].join('');
    const c = m.codes;
    q('codes').innerHTML = c.length ? `<div class="ax-lab">EGR checks failing</div>${c.map((x) => `<div class="at-code"><b>SPN ${x.spn} FMI ${x.fmi}</b>${x.text}</div>`).join('')}` : '<p class="at-none">All EGR checks pass.</p>';
    q('vName').textContent = EGR_VALVES[s.valve].name;
    q('vText').textContent = VALVE_TEXT[s.valve].body;
    q('posText').textContent = `${f0(s.posPct)}% open, command ${f0(s.cmdPct)}%`;
    const top = Math.max(s.needN, s.availN, 1) * 1.1, short = s.needN > s.availN + 0.5;
    q('force').classList.toggle('short', short);
    q('force').querySelector('i')!.style.setProperty('--w', `${(s.needN / top) * 100}%`);
    q('force').querySelector('b')!.style.setProperty('--w', `${(s.availN / top) * 100}%`);
    const N1 = (n: number) => (us ? `${(n * 0.2248).toFixed(1)} lbf` : `${f0(n)} N`);
    q('need').textContent = `Needed ${N1(s.needN)}${short ? ': too much for this actuator' : ''}`; q('avail').textContent = `Available ${N1(s.availN)}`;
    q('act').innerHTML = s.valve === 'solenoid'
      ? row('Coil current', `${s.amps.toFixed(2)} A`) + row('PWM duty', `${f0(s.dutyPct)}%`, s.dutyPct > 90) + row('Coil temperature', `${T(s.coilC)} ${uT()}`) + row('Coil resistance', `${s.coilOhm.toFixed(1)} Ω`)
      : row('Motor current', `${s.amps.toFixed(2)} A`, s.amps > 2) + row('Motor temperature', `${T(s.coilC)} ${uT()}`);
    const maxP = Math.max(60, ...EGR_STATIONS.map((x) => s.st[x.id].P));
    q('cols').innerHTML = EGR_STATIONS.map((x, i) => {
      const g = s.st[x.id];
      return `<div class="at-col"><div class="at-colHead"><span>${i + 1}</span>${x.name}</div><div class="at-T" style="--c:#${tempColor(g.T, tmp).getHexString()}">${T(g.T)}<small>${uT()}</small></div><div class="eg-P">${P(g.P)} ${uP()}</div><div class="eg-bar"><i style="--w:${((100 * g.P) / maxP).toFixed(0)}%"></i></div><div class="eg-side">${x.side === 'egr' ? 'EGR loop' : x.side === 'exhaust' ? 'Exhaust side' : 'Intake side'}</div></div>`;
    }).join('');
    for (const b of q('faults').querySelectorAll<HTMLInputElement>('input')) b.checked = tr ? opts.truck.hasFault(b.value as EgrFault) : local.faults.has(b.value as EgrFault);
  }

  // ---------------- controls ----------------
  function press(r: string, v: string) { for (const b of q(r).querySelectorAll<HTMLElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.v === v)); }
  const seg = (r: string, cb: (v: string) => void) => q(r).addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-v]');
    if (b) { press(r, b.dataset.v!); cb(b.dataset.v!); readouts(); }
  });
  seg('valve', (v) => { local.setValve(v as EgrValveType); opts.truck.setValve(v as EgrValveType); trace.length = 0; });
  seg('duty', (v) => { duty = v as typeof duty; manual = null; trace.length = 0; });
  seg('unit', (v) => { us = v === 'F'; try { localStorage.setItem(UNIT_KEY, v); } catch { /* private mode */ } });
  seg('colorBy', (v) => { colorBy = v as typeof colorBy; });
  seg('views', go);
  seg('eng', (v) => { engMode = v as typeof engMode; applyEngine(); });
  q('cmd').addEventListener('input', () => { manual = Number(q<HTMLInputElement>('cmd').value); });
  q('auto').addEventListener('click', () => { manual = null; });
  q('faults').addEventListener('change', (e) => {
    const b = e.target as HTMLInputElement, id = b.value as EgrFault;
    if (onTruck()) opts.truck.setFault(id, b.checked);
    else if (b.checked) {
      if (id === 'stuckOpen') local.faults.delete('stuckClosed');
      if (id === 'stuckClosed') local.faults.delete('stuckOpen');
      local.faults.set(id, EGR_FAULTS.find((f) => f.id === id)!.value ?? 1);
    } else local.faults.delete(id);
    readouts();
  });

  // ---------------- loop ----------------
  let framed = false;
  new ResizeObserver(() => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!framed) { framed = true; const { p, c } = pose(view); camera.position.copy(p); controls.target.copy(c); }
  }).observe(stage);
  renderer.domElement.addEventListener('pointerdown', () => { tween = null; });
  let last = performance.now(), acc = 1;
  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!root.offsetParent) return;
    if (!onTruck()) local.step(dt, localIn());
    const s = model().s;
    valveView.update(s, dt, `#${tempColor(s.st.valveOut.T, tmp).getHexString()}`);
    renderTrace(dt);
    stepGas(dt);
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 0.8);
      const k = 1 - (1 - tween.t) ** 3;
      camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.c0, tween.c1, k);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    acc += dt;
    if (acc > 0.2) { acc = 0; readouts(); }
    renderTags();
  }
  press('duty', 'truck'); press('unit', us ? 'F' : 'C'); press('colorBy', 'temp'); press('views', 'all'); press('eng', 'ghost');
  readouts();
  requestAnimationFrame(frame);
}
