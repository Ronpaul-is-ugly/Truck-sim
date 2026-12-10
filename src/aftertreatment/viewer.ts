// The aftertreatment viewer: 3D model with live exhaust flow, temperatures at each stage, the gas make-up and
// reactions step by step, ACM live data, regen controls and faults. Used by the Aftertreatment page of the
// simulator (driven by the shared truck) and by the stand-alone preview (its own engine duties).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import '../anatomy/anatomy.css';
import './aftertreatment.css';
import { AftertreatmentModel, STATIONS, FAULTS, DUTIES, dutyEngine, type EngineIn, type AtFault, type DutyId, type Gas } from './chem';
import { buildAftertreatment, X, AY, RC } from './model3d';
import { ALL_GLASS } from '../anatomy/kit';
import { PARTS, ORDER, SYS, SPECIES, type Species } from './info';
import { loadTier4Engine } from '../ui/tier4-model';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f0 = (n: number) => Math.round(n).toLocaleString('en-US');
/** Temperature unit: Fahrenheit by default, Celsius on the toggle; remembered in this browser. */
const UNIT_KEY = 'tek.tempUnit';
let unitF = (() => { try { return localStorage.getItem(UNIT_KEY) !== 'C'; } catch { return true; } })();
const deg = () => (unitF ? '°F' : '°C');
/** a temperature (°C in the model) in the chosen unit, as a whole number */
const tU = (c: number) => Math.round(unitF ? c * 1.8 + 32 : c);
/** a temperature difference */
const dU = (c: number) => Math.round(unitF ? c * 1.8 : c);
/** Rewrites "250 °C", "400 to 700 °C" and differences ("100 to 200 °C cooler") in written text. */
function unitText(s: string): string {
  if (!unitF) return s;
  const r5 = (n: number) => (Math.abs(n) >= 100 ? Math.round(n / 5) * 5 : Math.round(n));
  return s.replace(/(-?\d+)(?: to (-?\d+))? °C( cooler| hotter| of rise)?/g, (_m, a: string, b: string | undefined, d: string | undefined) => {
    const cv = (x: string) => (d ? r5(+x * 1.8) : +x === 0 ? 32 : r5(+x * 1.8 + 32));
    return `${cv(a)}${b ? ` to ${cv(b)}` : ''} °F${d ?? ''}`;
  });
}
const ppm = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n >= 10 ? f0(n) : n.toFixed(1));

export interface AtOpts {
  /** The truck's engine (simulator page). Without it the page runs its own engine duties. */
  truck?: () => EngineIn | null;
  embedded?: boolean;
  /** The truck's own aftertreatment (it runs inside the shared engine). With it, "This truck" shows that
   *  model instead of a private copy, and faults go onto the truck's parts. */
  shared?: { model: AftertreatmentModel; setFault(id: AtFault, on: boolean): void; hasFault(id: AtFault): boolean };
}

const SPEEDS = [1, 10, 60, 300];

const MARKUP = (truck: boolean) => `
<div class="anx-main">
  <div class="ax-stage tek-screen" data-r="stage">
    <svg data-r="labels" class="ax-labels" aria-label="Part labels"></svg>
    <div class="at-tags" data-r="tags"></div>
    <div class="at-lamps" data-r="lamps"></div>
    <div class="ax-tools">
      <label class="ax-xr">X-ray <input data-r="xray" type="range" min="0" max="90" value="12" aria-label="Housing opacity"> Solid</label>
      <span class="ax-seg" data-r="unit" role="group" aria-label="Temperature unit"><button data-v="F">°F</button><button data-v="C">°C</button></span>
      <span class="ax-seg" data-r="colorBy" role="group" aria-label="Colour the flow by"><button data-v="chem">Chemistry</button><button data-v="temp">Temperature</button></span>
      <span class="ax-seg" data-r="labelMode" role="group" aria-label="Labels"><button data-v="plate">Plate</button><button data-v="pins">Pins</button><button data-v="off">Off</button></span>
      <span class="ax-seg" data-r="views" role="group" aria-label="Views"><button data-v="all">Whole system</button><button data-v="doc">DOC · DPF</button><button data-v="def">DEF · mixer</button><button data-v="scr">SCR · ASC</button></span>
      <span class="ax-seg" data-r="engMode" role="group" aria-label="Engine"><button data-v="ghost">Engine glass</button><button data-v="solid">Solid</button><button data-v="off">Hide</button></span>
    </div>
    <p class="ax-hint-stage">Drag to turn · scroll or pinch to zoom · click a part · flow is shown in slow motion and pollutants are drawn far more common than they really are</p>
  </div>
  <aside class="ax-side">
    <section class="ax-ctl">
      <div class="ax-ctlHead" data-r="ctlHead"></div>
      <div class="ax-lab">Engine duty</div>
      <span class="ax-seg at-wrap" data-r="duty" role="group" aria-label="Engine duty">${truck ? '<button data-v="truck">This truck</button>' : ''}${Object.entries(DUTIES).map(([k, d]) => `<button data-v="${k}">${esc(d.name)}</button>`).join('')}</span>
      <div class="at-eng" data-r="eng"></div>
      <div class="ax-lab">Time</div>
      <span class="ax-seg" data-r="speed" role="group" aria-label="Time">${SPEEDS.map((s) => `<button data-v="${s}">${s}×</button>`).join('')}</span>
      <div class="ax-row">
        <button data-r="parked">Start parked regen</button>
        <button data-r="soot">Add 2 g/L soot</button>
        <button data-r="def">Fill DEF</button>
        <button data-r="cold">Cold start</button>
      </div>
      <p class="ax-msg" data-r="msg" aria-live="polite"></p>
    </section>
    <section class="ax-sec at-live">
      <h3>ACM live data · what the sensors report</h3>
      <dl class="at-pid" data-r="pid"></dl>
      <div class="at-codes" data-r="codes"></div>
    </section>
    <section class="ax-card" data-r="card"></section>
    <details class="ax-sec" data-r="faultsWrap">
      <summary>Faults to try</summary>
      <div data-r="faults"></div>
    </details>
    <section class="ax-sec">
      <h3>What the dots are</h3>
      <ul class="at-legend" data-r="legend"></ul>
    </section>
    <section class="ax-sec">
      <h3>Key</h3>
      <ol class="ax-key" data-r="key"></ol>
    </section>
    <p class="ax-foot">Temperatures, flows and gas make-up are typical of a 13 to 15 litre EPA 2010+ diesel and are for learning the shape of the behaviour; makers differ. Time runs faster than real so you can watch warm-up and a regen.</p>
  </aside>
</div>
<section class="at-strip" data-r="strip" aria-label="Gas at each step"></section>`;

export function createAftertreatment(root: HTMLElement, opts: AtOpts = {}) {
  root.classList.add('anx', 'atx');
  if (opts.embedded) root.classList.add('anx-embed');
  root.innerHTML = MARKUP(!!opts.truck);
  const q = <T extends HTMLElement = HTMLElement>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------- model ----------------
  // "This truck" shows the engine's own aftertreatment (stepped by the engine); the what-if duties run a
  // private copy so they never disturb the truck
  const local = new AftertreatmentModel();
  let model = local;
  let duty: 'truck' | DutyId = opts.truck ? 'truck' : 'highway';
  const useShared = () => duty === 'truck' && !!opts.shared;
  const pickModel = () => { model = useShared() ? opts.shared!.model : local; syncFaultBoxes(); };
  let speed = 10;
  let ambient = 20;
  // start warm on the highway so there is something to see
  local.Tpipe = 370; local.Tdoc = 368; local.Tdpf = 362; local.Tmix = 355; local.Tscr = 350; local.Tasc = 345; local.nh3Store = 1.2;
  const engineIn = (): EngineIn => {
    if (duty === 'truck') {
      const e = opts.truck?.();
      if (e) return e;
      return dutyEngine('off', ambient);
    }
    return dutyEngine(duty, ambient);
  };
  for (let i = 0; i < 20; i++) local.step(0.5, engineIn());

  // ---------------- renderer ----------------
  const stage = q('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.4;
  controls.maxDistance = 20;
  controls.maxPolarAngle = Math.PI * 0.55;
  controls.autoRotateSpeed = 0.35;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x101010, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 9, -6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd4ff, 0.5); rim.position.set(-6, 4, 7); scene.add(rim);

  const B = buildAftertreatment();
  scene.add(B.root);

  // the same Tier 4 engine as the Engine page, as glass, with the downpipe bolted to its turbo
  let engMode: 'ghost' | 'solid' | 'off' = 'ghost';
  const engMats: THREE.MeshStandardMaterial[] = [];
  loadTier4Engine().then((src) => {
    const g = src.clone(true);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = (m.material as THREE.MeshStandardMaterial).clone();
      mat.userData.base = { o: mat.opacity, t: mat.transparent };
      engMats.push(mat);
      m.material = mat;
      m.userData.part = 'engine';
      m.renderOrder = 1;
    });
    B.engine.add(g);
    B.parts.get('engine')!.objs.push(g);
    pickables.push(...collectPick(g));
    applyEngine();
  }).catch(() => { /* no engine model on this host: the downpipe still shows where it bolts on */ });
  function applyEngine() {
    B.engine.visible = engMode !== 'off';
    for (const mat of engMats) {
      const ghost = engMode === 'ghost';
      mat.transparent = ghost || mat.userData.base.t;
      mat.opacity = ghost ? 0.16 : mat.userData.base.o;
      mat.depthWrite = !ghost;
      mat.needsUpdate = true;
    }
  }

  // ---------------- views ----------------
  let labelMode: 'plate' | 'pins' | 'off' = 'plate';
  const DIR = new THREE.Vector3(0.12, 0.42, -0.9).normalize();
  const VIEWS: Record<string, THREE.Box3> = {
    all: new THREE.Box3(new THREE.Vector3(-4.2, -0.2, -1.4), new THREE.Vector3(0.9, 0.9, -0.1)),
    doc: new THREE.Box3(new THREE.Vector3(-2.15, -0.25, -1.1), new THREE.Vector3(-0.85, 0.45, -0.5)),
    def: new THREE.Box3(new THREE.Vector3(-3.0, -0.35, -1.6), new THREE.Vector3(-1.95, 0.5, -0.6)),
    scr: new THREE.Box3(new THREE.Vector3(-4.25, -0.25, -1.1), new THREE.Vector3(-2.75, 1.1, -0.5)),
  };
  let viewName = 'all';
  function viewPose(name: string) {
    const box = VIEWS[name];
    const sph = box.getBoundingSphere(new THREE.Sphere());
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    const vf = THREE.MathUtils.degToRad(camera.fov);
    const usable = labelMode === 'plate' && w > 720 ? Math.max(0.5, 1 - (2 * Math.min(210, w * 0.2)) / w) : 0.96;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * (w / h) * usable);
    const dist = (sph.radius * (w < h ? 0.9 : name === 'all' ? 0.66 : 0.95)) / Math.sin(Math.min(vf, hf) / 2);
    return { pos: sph.center.clone().addScaledVector(DIR, dist), tgt: sph.center.clone() };
  }

  // ---------------- exhaust flow particles ----------------
  const ROUND = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const SP = Object.keys(SPECIES) as Species[];
  const SPI = Object.fromEntries(SP.map((k, i) => [k, i])) as Record<Species, number>;
  const SPC = SP.map((k) => new THREE.Color(SPECIES[k].col));
  const NST = 1400; // stream particles, always flowing
  const NDS = 360;  // DEF particles, spawned at the doser
  const NP = NST + NDS;
  const pS = new Float32Array(NP), pU = new Float32Array(NP), pV = new Float32Array(NP), pSp = new Uint8Array(NP), pAlive = new Uint8Array(NP);
  const pSpray = new Float32Array(NP); // DEF droplets: time left in the spray cone before joining the flow
  const pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), size = new Float32Array(NP);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const pMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: ROUND }, scale: { value: 400 } },
    vertexShader: `attribute float size; attribute vec3 color; varying vec3 vC; uniform float scale;
      void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); if (t.a < 0.02) discard; gl_FragColor = vec4(vC * t.a, t.a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, pMat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  scene.add(points);

  const L = B.path.len;
  const sDoser = B.path.sAtX(X.doser);
  const sMixer = B.path.sAtX(X.mixer);
  const sDpfFace = B.path.sAtX(X.dpfA);
  const [, s1, s2, s3, s4, s5] = B.stationS;
  const disc = () => { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.9; return [Math.cos(a) * r, Math.sin(a) * r]; };
  function pickSpecies(g: Gas): Species {
    const w: [Species, number][] = [
      ['no', ((g.nox * (1 - g.no2f)) / 450) * 0.22], ['no2', ((g.nox * g.no2f) / 450) * 0.22],
      ['co', (g.co / 300) * 0.1], ['hc', (Math.min(g.hc, 12000) / 250) * 0.06], ['pm', (g.pm / 15) * 0.12],
    ];
    let tot = w.reduce((a, b) => a + b[1], 0);
    const k = tot > 0.8 ? 0.8 / tot : 1;
    tot *= k;
    let r = Math.random();
    for (const [sp, x] of w) { r -= x * k; if (r < 0) return sp; }
    return 'gas';
  }
  for (let i = 0; i < NP; i++) {
    const [u, v] = disc(); pU[i] = u; pV[i] = v;
    if (i < NST) { pS[i] = Math.random() * L; pAlive[i] = 1; pSp[i] = SPI.gas; } else pAlive[i] = 0;
  }
  // give the stream its make-up for where each particle is now
  for (let i = 0; i < NST; i++) {
    const sp = pickSpecies(model.st[0]);
    pSp[i] = SPI[sp];
  }
  function stIndexAt(s: number) { return s < s1 ? 0 : s < s2 ? 1 : s < s3 ? 2 : s < s4 ? 3 : s < s5 ? 4 : 5; }
  /** Apply what happens to particle i as it moves from s0 to s1x. */
  function transform(i: number, s0: number, sx: number): 'trap' | null {
    const sp = SP[pSp[i]];
    const S = model.st, e = model.eff;
    const cross = (b: number) => s0 < b && sx >= b;
    const set = (k: Species) => { pSp[i] = SPI[k]; };
    if (cross(s1)) {
      if (sp === 'co' && Math.random() < e.co) set('co2');
      else if (sp === 'hc' && Math.random() < e.hc) set(Math.random() < 0.5 ? 'co2' : 'h2o');
      else if (sp === 'no' && Math.random() < Math.max(0, (S[1].no2f - S[0].no2f) / Math.max(0.05, 1 - S[0].no2f))) set('no2');
    }
    if (cross(sDpfFace) && sp === 'pm' && Math.random() < e.filt) return 'trap';
    if (cross(s2)) {
      if (sp === 'no2' && S[1].no2f > 0 && Math.random() < 1 - S[2].no2f / S[1].no2f) set('no');
      else if (sp === 'gas' && Math.random() < Math.min(0.4, (model.burnNO2 + model.burnO2) * 4)) set('co2');
    }
    if (cross(s3) && SP[pSp[i]] === 'urea' && Math.random() < 0.8 * (model.Tscr > 200 ? 1 : 0.2)) set('nh3');
    if (cross(s4)) {
      const k = SP[pSp[i]];
      if ((k === 'no' || k === 'no2') && Math.random() < e.scr) set('n2');
      else if (k === 'nh3') {
        const inn = S[3].nh3 + S[3].urea;
        const slip = inn > 0 ? Math.min(1, S[4].nh3 / inn) : 1;
        if (Math.random() > slip) set(Math.random() < 0.5 ? 'n2' : 'h2o');
      }
    }
    if (cross(s5) && SP[pSp[i]] === 'nh3' && Math.random() < e.asc) set(Math.random() < 0.5 ? 'n2' : 'h2o');
    return null;
  }
  // fast-forward a quiet start: classify existing particles by where they are
  for (let i = 0; i < NST; i++) { const s = pS[i]; pS[i] = 0; transform(i, -1, s); pS[i] = s; }

  const tmpC = new THREE.Color();
  const COOL = new THREE.Color('#4ea4ff'), WARM = new THREE.Color('#ffb020'), HOT = new THREE.Color('#ff3b30');
  function tempColor(T: number, out: THREE.Color) {
    const k = THREE.MathUtils.clamp((T - 100) / 500, 0, 1);
    return k < 0.5 ? out.copy(COOL).lerp(WARM, k * 2) : out.copy(WARM).lerp(HOT, (k - 0.5) * 2);
  }
  function tempAtS(s: number) {
    // gas temperature between stations
    const st = model.st;
    const S = B.stationS;
    if (s <= S[0]) return st[0].T;
    for (let k = 1; k < S.length; k++) if (s <= S[k]) { const u = (s - S[k - 1]) / (S[k] - S[k - 1]); return st[k - 1].T + (st[k].T - st[k - 1].T) * u; }
    return st[5].T;
  }
  let colorBy: 'chem' | 'temp' = 'chem';
  let doseAcc = 0;
  const P = B.path;
  function placeAt(i: number, s: number) {
    const x = (s / L) * (P.n - 1);
    const i0 = Math.max(0, Math.min(P.n - 2, Math.floor(x))), u = x - i0;
    const r = P.rad[i0] * (1 - u) + P.rad[i0 + 1] * u;
    const o = i * 3;
    for (let k = 0; k < 3; k++) {
      const c = P.pos[i0 * 3 + k] * (1 - u) + P.pos[(i0 + 1) * 3 + k] * u;
      pos[o + k] = c + (P.nrmA[i0 * 3 + k] * pU[i] + P.nrmB[i0 * 3 + k] * pV[i]) * r;
    }
    return r;
  }
  function stepParticles(dt: number) {
    const e = model.eng;
    const flow = e.running ? Math.max(0.02, e.mdot) : 0;
    // drawn speed: follows volume flow (mass flow × temperature) in slow motion
    const k = flow > 0 ? (0.55 * (flow / 0.25)) : 0;
    // DEF droplets for the dose
    if (model.defMlMin > 0.2 && e.running) {
      doseAcc += dt * Math.min(90, 4 + model.defMlMin * 2.2);
      for (let j = NST; j < NP && doseAcc >= 1; j++) {
        if (pAlive[j]) continue;
        doseAcc -= 1;
        pAlive[j] = 1; pSpray[j] = 0.35 + Math.random() * 0.2; pS[j] = sDoser;
        const [u, v] = disc(); pU[j] = u * 0.3; pV[j] = v * 0.3;
        pSp[j] = SPI.urea;
      }
      doseAcc = Math.min(doseAcc, 3);
    }
    for (let i = 0; i < NP; i++) {
      const o = i * 3;
      if (!pAlive[i]) { size[i] = 0; col[o] = col[o + 1] = col[o + 2] = 0; continue; }
      if (pSpray[i] > 0) {
        // in the spray cone: travel from the nozzle along the doser axis, spreading
        pSpray[i] -= dt * (e.running ? 1 : 0.2);
        const t = 1 - Math.max(0, pSpray[i]) / 0.5;
        const d = 0.012 + t * 0.09;
        pos[o] = B.doserTip.x + B.doserDir.x * d + pU[i] * t * 0.05;
        pos[o + 1] = B.doserTip.y + B.doserDir.y * d;
        pos[o + 2] = B.doserTip.z + B.doserDir.z * d + pV[i] * t * 0.05;
        if (pSpray[i] <= 0) { const [u, v] = disc(); pU[i] = u; pV[i] = v; pS[i] = sDoser + 0.04; }
      } else {
        const s0 = pS[i];
        const T = tempAtS(s0);
        const r = placeAt(i, s0);
        const v = k * ((T + 273) / 650) * Math.pow(0.062 / r, 2) * (0.85 + ((i * 37) % 10) / 33);
        let s = s0 + v * dt;
        if (i >= NST && s0 < sMixer && s >= sMixer && SP[pSp[i]] === 'urea' && Math.random() < model.eff.decomp) pSp[i] = SPI.nh3;
        const res = transform(i, s0, s);
        if (res === 'trap' || s >= L) {
          if (i >= NST) { pAlive[i] = 0; continue; }
          s = res === 'trap' ? 0 : s - L;
          pSp[i] = SPI[pickSpecies(model.st[0])];
          const [u, vv] = disc(); pU[i] = u; pV[i] = vv;
        }
        pS[i] = s;
        placeAt(i, s);
      }
      const sp = SP[pSp[i]];
      const gasDot = sp === 'gas';
      if (colorBy === 'temp') { tempColor(tempAtS(pS[i]), tmpC); const b = gasDot ? 0.35 : 0.9; col[o] = tmpC.r * b; col[o + 1] = tmpC.g * b; col[o + 2] = tmpC.b * b; size[i] = gasDot ? 0.018 : 0.03; }
      else {
        const c = SPC[pSp[i]];
        const b = gasDot ? 0.55 : 1;
        col[o] = c.r * b; col[o + 1] = c.g * b; col[o + 2] = c.b * b;
        size[i] = gasDot ? 0.014 : sp === 'pm' ? 0.04 : sp === 'urea' ? 0.024 : 0.032;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.attributes.size.needsUpdate = true;
  }

  // ---------------- 7th injector spray (cosmetic) ----------------
  const NH = 160;
  const hPos = new Float32Array(NH * 3), hCol = new Float32Array(NH * 3), hLife = new Float32Array(NH), hOff = new Float32Array(NH * 2);
  const hGeo = new THREE.BufferGeometry();
  hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
  hGeo.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
  const hPts = new THREE.Points(hGeo, new THREE.PointsMaterial({ size: 0.02, map: ROUND, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  hPts.frustumCulled = false; hPts.renderOrder = 6; scene.add(hPts);
  let hNext = 0, hAcc = 0;
  const HCC = new THREE.Color(SPECIES.hc.col);
  function stepHc(dt: number) {
    if (model.hcDosePpm > 300 && model.eng.running) {
      hAcc += dt * Math.min(80, model.hcDosePpm / 150);
      while (hAcc >= 1) { hAcc -= 1; const i = hNext; hNext = (hNext + 1) % NH; hLife[i] = 1; hOff[i * 2] = (Math.random() - 0.5); hOff[i * 2 + 1] = (Math.random() - 0.5); }
    }
    for (let i = 0; i < NH; i++) {
      const o = i * 3;
      if (hLife[i] <= 0) { hCol[o] = hCol[o + 1] = hCol[o + 2] = 0; continue; }
      hLife[i] -= dt * 2.5;
      const t = 1 - hLife[i], d = 0.01 + t * 0.1;
      hPos[o] = B.hcTip.x + B.hcDir.x * d + hOff[i * 2] * t * 0.06;
      hPos[o + 1] = B.hcTip.y + B.hcDir.y * d - t * t * 0.06;
      hPos[o + 2] = B.hcTip.z + B.hcDir.z * d + hOff[i * 2 + 1] * t * 0.06;
      const b = Math.max(0, hLife[i]);
      hCol[o] = HCC.r * b; hCol[o + 1] = HCC.g * b; hCol[o + 2] = HCC.b * b;
    }
    hGeo.attributes.position.needsUpdate = true;
    hGeo.attributes.color.needsUpdate = true;
  }

  // ---------------- picking ----------------
  function collectPick(o: THREE.Object3D) { const out: THREE.Object3D[] = []; o.traverse((x) => { if ((x as THREE.Mesh).isMesh && x.userData.part) out.push(x); }); return out; }
  const pickables: THREE.Object3D[] = collectPick(B.root);
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hover: string | null = null;
  let selected: string | null = null;
  let xray = 0.12;
  function setMouse(ev: PointerEvent | MouseEvent) {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
  }
  function pickPart(): string | null {
    const hits = ray.intersectObjects(pickables, false).filter((h) => h.object.visible && (h.object.parent?.visible ?? true));
    // prefer the aftertreatment over the glass engine behind it
    const h = hits.find((x) => x.object.userData.part !== 'engine') ?? hits[0];
    return h ? (h.object.userData.part as string) : null;
  }
  function paint() {
    for (const [id, rec] of B.parts) {
      const on = id === selected || id === hover;
      rec.pm.edge.color.set(on ? '#a8d4ff' : '#b3b3b3');
      rec.pm.edge.opacity = on ? 1 : 0.55;
      rec.pm.glass.opacity = id === selected ? Math.min(xray, 0.1) : xray;
      rec.pm.glass.depthWrite = xray > 0.8 && id !== selected;
      rec.pm.glass.emissive.set(on ? '#0b1b2e' : '#000000');
    }
    renderLabels();
  }
  let downAt = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; controls.autoRotate = false; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 5) return;
    setMouse(e);
    select(pickPart());
  });
  renderer.domElement.addEventListener('dblclick', () => { if (selected) focusPart(selected); });
  let lastMove = 0;
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now(); if (now - lastMove < 40) return; lastMove = now;
    setMouse(e);
    const id = pickPart();
    renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    if (id !== hover) { hover = id; paint(); }
  });

  // camera tween
  let tween: null | { t: number; p0: THREE.Vector3; p1: THREE.Vector3; c0: THREE.Vector3; c1: THREE.Vector3 } = null;
  function flyTo(p: THREE.Vector3, tgt: THREE.Vector3) {
    tween = { t: 0, p0: camera.position.clone(), p1: p, c0: controls.target.clone(), c1: tgt };
    if (reduced) tween.t = 1;
  }
  function goView(name: string) {
    viewName = name;
    const v = viewPose(name);
    flyTo(v.pos, v.tgt);
    press('views', name);
  }
  function focusPart(id: string) {
    const rec = B.parts.get(id); if (!rec) return;
    const box = new THREE.Box3();
    for (const o of rec.objs) box.expandByObject(o);
    if (box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3());
    const sz = box.getSize(new THREE.Vector3()).length();
    const dist = Math.max(0.7, Math.min(4, sz * 2.4));
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.y < 0.25) dir.y = 0.35;
    dir.normalize();
    flyTo(c.clone().addScaledVector(dir, dist), c);
  }

  // ---------------- labels ----------------
  const svgL = q('labels') as unknown as SVGSVGElement;
  const tv = new THREE.Vector3();
  function renderLabels() {
    const W = stage.clientWidth, H = stage.clientHeight;
    svgL.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (labelMode === 'off') { svgL.innerHTML = ''; return; }
    const items: { id: string; n: number; name: string; x: number; y: number; ly: number; side: number }[] = [];
    for (const id of ORDER) {
      const rec = B.parts.get(id); if (!rec) continue;
      if (id === 'engine' && engMode === 'off') continue;
      tv.copy(rec.anchor).project(camera);
      if (tv.z > 1 || tv.z < -1) continue;
      const x = (tv.x * 0.5 + 0.5) * W, y = (-tv.y * 0.5 + 0.5) * H;
      if (x < 4 || x > W - 4 || y < 4 || y > H - 4) continue;
      items.push({ id, n: PARTS[id].n, name: PARTS[id].short ?? PARTS[id].name, x, y, ly: y, side: x < W / 2 ? -1 : 1 });
    }
    let out = '';
    if (labelMode === 'pins' || W < 720) {
      for (const it of items) {
        const on = it.id === selected || it.id === hover;
        out += `<g class="ax-pin${on ? ' on' : ''}" data-id="${it.id}"><circle cx="${it.x.toFixed(1)}" cy="${it.y.toFixed(1)}" r="10"/><text x="${it.x.toFixed(1)}" y="${(it.y + 0.5).toFixed(1)}">${it.n}</text></g>`;
      }
      svgL.innerHTML = out;
      return;
    }
    const gut = Math.min(190, W * 0.18);
    const gap = 18, top = 40, bot = H - 60;
    for (const side of [-1, 1]) {
      const c = items.filter((i) => i.side === side).sort((a, b) => a.y - b.y);
      for (let i = 0; i < c.length; i++) c[i].ly = Math.max(top, i ? Math.max(c[i].y, c[i - 1].ly + gap) : c[i].y);
      for (let i = c.length - 1; i >= 0; i--) c[i].ly = Math.min(c[i].ly, i < c.length - 1 ? c[i + 1].ly - gap : bot);
      for (let i = 0; i < c.length; i++) c[i].ly = Math.max(c[i].ly, i ? c[i - 1].ly + gap : top);
      for (const it of c) {
        const on = it.id === selected || it.id === hover;
        const lx = side < 0 ? gut : W - gut;
        const ex = side < 0 ? lx + 14 : lx - 14;
        const tx = side < 0 ? lx - 4 : lx + 4;
        const label = side < 0 ? `${esc(it.name)}  ${it.n}` : `${it.n}  ${esc(it.name)}`;
        out += `<g class="ax-lab${on ? ' on' : ''}" data-id="${it.id}">
          <polyline points="${tx + side * -2},${it.ly} ${ex},${it.ly} ${it.x.toFixed(1)},${it.y.toFixed(1)}"/>
          <circle cx="${it.x.toFixed(1)}" cy="${it.y.toFixed(1)}" r="2.6"/>
          <rect x="${side < 0 ? 6 : lx}" y="${it.ly - 9}" width="${gut - 6}" height="18"/>
          <text x="${tx}" y="${it.ly}" text-anchor="${side < 0 ? 'end' : 'start'}">${label}</text></g>`;
      }
    }
    svgL.innerHTML = out;
  }
  svgL.addEventListener('click', (e) => {
    const g = (e.target as Element).closest('[data-id]');
    if (g) { select(g.getAttribute('data-id')); controls.autoRotate = false; }
  });
  svgL.addEventListener('pointerover', (e) => {
    const g = (e.target as Element).closest('[data-id]');
    const id = g ? g.getAttribute('data-id') : null;
    if (id !== hover) { hover = id; paint(); }
  });

  // ---------------- temperature tags at each stage ----------------
  const tagsEl = q('tags');
  let lastTags = '';
  function renderTags() {
    const W = stage.clientWidth, H = stage.clientHeight;
    let out = '';
    B.stationAt.forEach((p, k) => {
      // alternate above and below the cans so neighbouring tags do not cover each other
      const below = k % 2 === 1 && k < 5;
      tv.copy(p);
      if (below) tv.y = AY - RC - 0.08;
      tv.project(camera);
      if (tv.z > 1 || tv.z < -1) return;
      const x = (tv.x * 0.5 + 0.5) * W, y = (-tv.y * 0.5 + 0.5) * H;
      if (x < 0 || x > W || y < 0 || y > H) return;
      const T = model.st[k].T;
      tempColor(T, tmpC);
      out += `<div class="at-tag${below ? ' below' : ''}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--c:#${tmpC.getHexString()}"><b>${tU(T)}${deg()}</b><span>${esc(STATIONS[k].short)}</span></div>`;
    });
    if (out !== lastTags) { tagsEl.innerHTML = out; lastTags = out; }
  }

  // ---------------- part card ----------------
  const card = q('card');
  function select(id: string | null) {
    selected = id;
    paint();
    for (const li of root.querySelectorAll<HTMLElement>('[data-r="key"] [data-id]')) li.classList.toggle('on', li.dataset.id === id);
    if (!id) {
      card.innerHTML = `<p class="ax-hint">Click any part on the model, a label, or a number in the key to see what it does, the chemistry inside it, and how to check it.</p>`;
      return;
    }
    const p = PARTS[id];
    const sys = SYS[p.sys];
    card.innerHTML = `
      <div class="ax-cardHead"><span class="ax-num">${p.n}</span><div><h2>${esc(p.name)}</h2><span class="ax-chip c-${sys.col}">${esc(sys.name)}</span></div></div>
      <p class="ax-what">${esc(unitText(p.what))}</p>
      <div class="ax-live" data-r="live"></div>
      ${p.rx ? '<h3>Reactions here · live</h3><ul class="at-rx" data-r="rx"></ul>' : ''}
      <h3>How it works</h3>
      <ol>${p.how.map((h) => `<li>${esc(unitText(h))}</li>`).join('')}</ol>
      <h3>Check it</h3>
      <p>${esc(unitText(p.check))}</p>
      <div class="ax-row"><button data-r="focusBtn">Zoom to part</button></div>`;
    q('focusBtn').onclick = () => { controls.autoRotate = false; focusPart(id); };
    updateLive();
  }
  function liveText(id: string): string {
    const m = model, s = m.sensors, S = m.st;
    const t = (n: number) => `${tU(n)} ${deg()}`;
    switch (id) {
      case 'engine': return m.eng.running ? `${f0(m.eng.rpm)} rpm · load ${f0(m.eng.load * 100)}% · exhaust ${(m.eng.mdot * 3600).toFixed(0)} kg/h · turbo out ${t(S[0].T)}` : 'Engine off';
      case 'hcDoser': return m.hcDosePpm > 50 ? `Dosing fuel: ${ppm(m.hcDosePpm)} ppm C1 into the exhaust${m.faults.has('hcDoser') ? ' (commanded, none arriving)' : ''}` : m.regen !== 'none' ? (m.faults.has('hcDoser') ? 'Commanded on, but no fuel is coming out' : 'Waiting for DOC inlet above 250 °C') : 'Off: only used during a regen';
      case 'noxIn': return `Reads ${f0(s.noxIn)} ppm · actual ${f0(S[0].nox)} ppm`;
      case 'tDocIn': return `Reads ${t(s.tDocIn)}`;
      case 'tDocOut': return `Reads ${t(s.tDocOut)} · exotherm ${dU(S[1].T - S[0].T)} ${deg()}`;
      case 'doc': return `Brick ${t(m.Tdoc)} · CO ${f0(m.eff.co * 100)}% · HC ${f0(m.eff.hc * 100)}% converted · NO2 out ${f0(S[1].no2f * 100)}% of NOx`;
      case 'dpf': return `Brick ${t(m.Tdpf)} · soot ${m.soot.toFixed(1)} g/L · ash ${m.ash.toFixed(2)} g/L · filtering ${(m.eff.filt * 100).toFixed(1)}%${m.regen !== 'none' ? ' · REGEN' : ''}`;
      case 'dpSensor': return `Reads ${s.dp.toFixed(1)} kPa · soot estimate ${s.sootEst.toFixed(1)} g/L (${f0(s.sootPct)}% of the regen trigger)`;
      case 'tDpfOut': return `Reads ${t(s.tDpfOut)}`;
      case 'doser': return m.defMlMin > 0.05 ? `Dosing ${m.defMlMin.toFixed(1)} mL/min (${(m.defMlMin * 0.06).toFixed(2)} L/h)` : m.faults.has('doserStuck') ? 'Commanded, but stuck shut' : `Not dosing: ${m.Tmix < 200 ? 'exhaust below 200 °C' : m.defLevel < 0.5 ? 'tank empty' : 'no NOx to treat'}`;
      case 'mixer': return `Pipe ${t(m.Tmix)} · urea broken down ${f0(m.eff.decomp * 100)}% · deposits ${m.deposit.toFixed(0)} g`;
      case 'defTank': return `Level ${f0(m.defLevel)}%${m.faults.has('defQuality') ? ' · quality LOW (16% urea)' : ' · 32.5% urea'}`;
      case 'tScrIn': return `Reads ${t(s.tScrIn)}`;
      case 'scr': return `Brick ${t(m.Tscr)} · NOx converted ${f0(m.eff.scr * 100)}% · NH3 stored ${m.nh3Store.toFixed(1)} of ${m.capacity(m.Tscr).toFixed(1)} g`;
      case 'asc': return `Brick ${t(m.Tasc)} · NH3 in ${ppm(S[4].nh3)} ppm, out ${ppm(S[5].nh3)} ppm`;
      case 'tScrOut': return `Reads ${t(s.tScrOut)}`;
      case 'noxOut': return `Reads ${f0(s.noxOut)} ppm · actual NOx ${f0(S[5].nox)} + NH3 ${ppm(S[5].nh3)} ppm`;
      case 'acm': return `Regen: ${m.regen === 'none' ? 'off' : m.regen} · SCR efficiency ${f0(Math.max(0, s.scrEff) * 100)}% · ${m.codes.length} code${m.codes.length === 1 ? '' : 's'}`;
      case 'tailpipe': return `${t(S[5].T)} · NOx ${f0(S[5].nox)} ppm · PM ${S[5].pm.toFixed(2)} mg/m³ · NH3 ${ppm(S[5].nh3)} ppm`;
    }
    return '';
  }
  function updateLive() {
    if (!selected) return;
    const el = root.querySelector('[data-r="live"]');
    if (el) el.textContent = unitText(liveText(selected));
    const rx = root.querySelector('[data-r="rx"]');
    const p = PARTS[selected];
    if (rx && p.rx) {
      rx.innerHTML = p.rx.map((id) => model.reactions.find((r) => r.id === id)).filter(Boolean).map((r) =>
        `<li class="${r!.rate > 0.05 ? 'on' : ''}"><span class="at-eq">${esc(r!.eq)}</span><span class="at-rn">${esc(r!.name)}</span><i style="--w:${(r!.rate * 100).toFixed(0)}%"></i></li>`).join('');
    }
  }

  // ---------------- key, legend, faults ----------------
  q('key').innerHTML = ORDER.map((id) => {
    const p = PARTS[id];
    return `<li><button data-id="${id}"><span class="ax-n">${p.n}</span><span class="ax-dot c-${SYS[p.sys].col}"></span>${esc(p.name)}</button></li>`;
  }).join('');
  q('key').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-id]');
    if (b) { select(b.dataset.id!); controls.autoRotate = false; focusPart(b.dataset.id!); }
  });
  const renderLegend = () => { q('legend').innerHTML = SP.map((k) => `<li><i style="--c:${SPECIES[k].col}"></i>${esc(SPECIES[k].name)}</li>`).join('') +
    `<li class="at-lg2"><i class="at-sw"></i>Temperature mode: blue ${tU(100)} ${deg()}, amber ${tU(350)} ${deg()}, red ${tU(600)} ${deg()}</li>`; };
  renderLegend();
  q('faults').innerHTML = FAULTS.map((f) => `<label class="ax-fault"><input type="checkbox" value="${f.id}"><span><b>${esc(f.name)}</b><small>${esc(f.does)}</small></span></label>`).join('');
  q('faults').addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    const id = i.value as AtFault;
    if (useShared()) { opts.shared!.setFault(id, i.checked); return; }
    if (i.checked) model.faults.add(id); else { model.faults.delete(id); if (id === 'docFace' || id === 'hcDoser') model.codesLatched.delete('doc'); }
  });
  /** Tick the boxes for the faults the shown model has (the truck's can be set from other pages too). */
  function syncFaultBoxes() {
    for (const b of q('faults').querySelectorAll<HTMLInputElement>('input')) b.checked = useShared() ? opts.shared!.hasFault(b.value as AtFault) : model.faults.has(b.value as AtFault);
  }
  pickModel();

  // ---------------- controls ----------------
  const press = (r: string, v: string) => { for (const x of q(r).querySelectorAll<HTMLElement>('button')) x.setAttribute('aria-pressed', String(x.dataset.v === v)); };
  const segs = (r: string, cb: (v: string) => void) => {
    q(r).addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]'); if (!b) return;
      press(r, b.dataset.v!);
      cb(b.dataset.v!);
    });
  };
  segs('duty', (v) => { duty = v as typeof duty; pickModel(); });
  segs('speed', (v) => { speed = Number(v); });
  segs('unit', (v) => {
    unitF = v === 'F';
    try { localStorage.setItem(UNIT_KEY, v); } catch { /* private mode */ }
    renderLegend(); lastTags = ''; updateReadouts();
    if (selected) select(selected);
  });
  segs('colorBy', (v) => { colorBy = v as typeof colorBy; });
  segs('labelMode', (v) => { labelMode = v as typeof labelMode; renderLabels(); });
  segs('views', (v) => { controls.autoRotate = false; goView(v); });
  segs('engMode', (v) => { engMode = v as typeof engMode; applyEngine(); });
  const xr = q<HTMLInputElement>('xray');
  xr.addEventListener('input', () => {
    xray = Number(xr.value) / 100;
    for (const g of ALL_GLASS) g.opacity = xray;
    for (const b of B.bricks) b.opacity = 0.45 + xray * 0.6;
    paint();
  });
  const msgEl = q('msg');
  let msg = '';
  const say = (s: string) => { msg = s; msgEl.textContent = s; };
  q('parked').onclick = () => {
    if (model.regen === 'parked') { model.stopRegen('Parked regen stopped by the technician.'); say(model.regenMsg); return; }
    if (duty !== 'truck' && duty !== 'idle') { duty = 'idle'; press('duty', 'idle'); pickModel(); model.eng = dutyEngine('idle', ambient); }
    say(model.requestParked());
  };
  q('soot').onclick = () => { model.setSoot(Math.min(14, model.soot + 2)); say(`Skipped ahead: soot load now ${model.soot.toFixed(1)} g/L (about ${f0(2 / 0.25)} hours of city driving).`); };
  q('def').onclick = () => { model.defLevel = 100; say('DEF tank filled.'); };
  q('cold').onclick = () => {
    ambient = 5;
    model.Tpipe = model.Tdoc = model.Tdpf = model.Tmix = model.Tscr = model.Tasc = ambient;
    if (duty !== 'truck') { duty = 'idle'; press('duty', 'idle'); pickModel(); }
    say(unitText('Cold start at 5 °C: watch how long the SCR takes to reach dosing temperature, and NOx going straight through until it does.'));
  };

  // ---------------- readouts ----------------
  const pidEl = q('pid'), codesEl = q('codes'), lampsEl = q('lamps'), engEl = q('eng'), stripEl = q('strip'), head = q('ctlHead');
  function updateReadouts() {
    const m = model, s = m.sensors, e = m.eng;
    head.textContent = duty === 'truck' ? 'Following the truck: use the key, road speed and load in Vehicle control above' : '';
    engEl.innerHTML = e.running
      ? `<b>${f0(e.rpm)}</b> rpm · load <b>${f0(e.load * 100)}%</b> · ${f0(e.mph)} mph · exhaust <b>${(e.mdot * 3600).toFixed(0)}</b> kg/h${m.regen === 'parked' ? ' · <em>high idle for regen</em>' : ''}`
      : '<b>Engine off</b>';
    const row = (k: string, v: string, warn = false) => `<dt>${k}</dt><dd class="${warn ? 'warn' : ''}">${v}</dd>`;
    pidEl.innerHTML = [
      row('DOC inlet temp', `${tU(s.tDocIn)} ${deg()}`), row('DOC outlet temp', `${tU(s.tDocOut)} ${deg()}`), row('DPF outlet temp', `${tU(s.tDpfOut)} ${deg()}`),
      row('SCR inlet temp', `${tU(s.tScrIn)} ${deg()}`), row('SCR outlet temp', `${tU(s.tScrOut)} ${deg()}`),
      row('DPF delta-P', `${s.dp.toFixed(1)} kPa`), row('Soot load (est.)', `${s.sootEst.toFixed(1)} g/L · ${f0(s.sootPct)}%`, s.sootPct > 100),
      row('Regen', m.regen === 'none' ? 'Not active' : m.regen === 'active' ? 'Active (driving)' : 'Parked', m.regen !== 'none'),
      row('7th injector', m.hcDosePpm > 50 ? `${ppm(m.hcDosePpm)} ppm` : 'Off'),
      row('NOx inlet', `${f0(s.noxIn)} ppm`), row('NOx outlet', `${f0(s.noxOut)} ppm`, s.noxOut > 100),
      row('SCR efficiency', e.running && s.noxIn > 20 ? `${f0(Math.max(0, s.scrEff) * 100)}%` : '—', e.running && s.scrEff < 0.6 && m.Tscr > 250),
      row('DEF dosing', `${m.defMlMin.toFixed(1)} mL/min`), row('DEF level', `${f0(m.defLevel)}%`, m.defLevel < 10),
      row('NH3 stored (model)', `${m.nh3Store.toFixed(1)} g`),
    ].join('');
    const codes = m.codes;
    codesEl.innerHTML = codes.length ? `<div class="ax-lab">Active codes</div>${codes.map((c) => `<div class="at-code"><b>SPN ${c.spn} FMI ${c.fmi}</b>${esc(c.text)}</div>`).join('')}` : '<p class="at-none">No aftertreatment codes.</p>';
    const L2 = m.lamps;
    lampsEl.innerHTML = `<span class="at-lamp ${L2.dpf ? 'amb on' : ''}">DPF</span><span class="at-lamp ${L2.hest ? 'amb on' : ''}">HEST</span><span class="at-lamp ${L2.def ? 'amb on' : ''}">DEF</span><span class="at-lamp ${L2.mil ? 'on' : ''}">MIL</span>${m.regen !== 'none' ? '<span class="at-lamp grn on">REGEN</span>' : ''}`;
    if (m.regenMsg && m.regenMsg !== msg) say(m.regenMsg);
    q('parked').textContent = m.regen === 'parked' ? 'Stop parked regen' : 'Start parked regen';
    renderStrip();
  }
  const ROWS: { k: string; v: (g: Gas) => string; bar?: (g: Gas) => number; c?: string }[] = [
    { k: 'NOx', v: (g) => `${f0(g.nox)} ppm`, bar: (g) => g.nox / 800, c: SPECIES.no.col },
    { k: '· as NO₂', v: (g) => `${f0(g.no2f * 100)}%`, bar: (g) => g.no2f, c: SPECIES.no2.col },
    { k: 'CO', v: (g) => `${ppm(g.co)} ppm`, bar: (g) => g.co / 400, c: SPECIES.co.col },
    { k: 'HC', v: (g) => `${ppm(g.hc)} ppm`, bar: (g) => Math.min(1, g.hc / 300), c: SPECIES.hc.col },
    { k: 'PM', v: (g) => `${g.pm < 1 ? g.pm.toFixed(2) : g.pm.toFixed(1)} mg/m³`, bar: (g) => g.pm / 30, c: SPECIES.pm.col },
    { k: 'NH₃', v: (g) => `${ppm(g.nh3)} ppm`, bar: (g) => g.nh3 / 800, c: SPECIES.nh3.col },
    { k: 'Urea', v: (g) => `${ppm(g.urea)} ppm`, bar: (g) => g.urea / 400, c: SPECIES.urea.col },
    { k: 'N₂ made', v: (g) => `${ppm(g.n2)} ppm`, bar: (g) => g.n2 / 800, c: SPECIES.n2.col },
    { k: 'N₂O', v: (g) => `${g.n2o.toFixed(1)} ppm` },
    { k: 'O₂', v: (g) => `${g.o2.toFixed(1)}%` },
    { k: 'CO₂', v: (g) => `${g.co2.toFixed(2)}%` },
    { k: 'H₂O', v: (g) => `${g.h2o.toFixed(1)}%` },
  ];
  const WHERE: Record<number, string> = { 1: 'doc', 2: 'dpf', 3: 'mix', 4: 'scr', 5: 'asc' };
  function renderStrip() {
    const S = model.st;
    let h = `<h3>The gas at each step · ${model.eng.running ? 'live' : 'engine off'}</h3><div class="at-cols">`;
    S.forEach((g, k) => {
      tempColor(g.T, tmpC);
      const rx = model.reactions.filter((r) => r.where === WHERE[k] && r.rate > 0.05);
      h += `<div class="at-col"><div class="at-colHead"><span>${k + 1}</span>${esc(STATIONS[k].name)}</div>
        <div class="at-T" style="--c:#${tmpC.getHexString()}">${tU(g.T)}<small>${deg()}</small></div>
        <dl>${ROWS.map((r) => `<dt>${r.k}</dt><dd>${r.v(g)}${r.bar ? `<i style="--w:${Math.min(100, Math.max(0, r.bar(g) * 100)).toFixed(0)}%;--c:${r.c}"></i>` : ''}</dd>`).join('')}</dl>
        <div class="at-here">${k === 0 ? '<b>Made in the engine</b>' : rx.length ? rx.map((r) => `<span>${esc(r.eq)}</span>`).join('') : '<em>Nothing reacting here now</em>'}</div></div>`;
    });
    stripEl.innerHTML = h + '</div>';
  }

  // ---------------- loop ----------------
  let visible = true;
  new IntersectionObserver((es) => { visible = es.some((x) => x.isIntersecting); }).observe(stage);
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h;
    camera.fov = w < 600 ? 42 : 30;
    camera.updateProjectionMatrix();
    pMat.uniforms.scale.value = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  }
  let framed = false;
  new ResizeObserver(() => {
    resize();
    if (!framed && stage.clientWidth) { framed = true; const v = viewPose(viewName); camera.position.copy(v.pos); controls.target.copy(v.tgt); }
  }).observe(stage);

  labelMode = innerWidth < 720 ? 'pins' : 'plate';
  press('labelMode', labelMode); press('views', 'all'); press('duty', duty); press('speed', String(speed)); press('colorBy', 'chem'); press('engMode', 'ghost'); press('unit', unitF ? 'F' : 'C');

  let last = performance.now();
  let lastSync = 0;
  let acc = 0;
  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || !stage.offsetParent) return;
    // the chemistry runs at the chosen time rate; the drawn flow stays in real (slow-motion) time
    // (the truck's own aftertreatment is stepped by the truck, at the truck's pace)
    if (!useShared()) {
      let left = dt * speed;
      const e = engineIn();
      while (left > 1e-6) { const d = Math.min(0.5, left); model.step(d, e); left -= d; }
    } else if (now - lastSync > 1000) { lastSync = now; syncFaultBoxes(); }
    B.update(model, dt, now);
    stepParticles(dt);
    stepHc(dt);
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 0.9);
      const k = 1 - Math.pow(1 - tween.t, 3);
      camera.position.lerpVectors(tween.p0, tween.p1, k);
      controls.target.lerpVectors(tween.c0, tween.c1, k);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    renderLabels();
    renderTags();
    acc += dt;
    if (acc > 0.25) { acc = 0; updateReadouts(); updateLive(); }
  }
  select(null);
  paint();
  updateReadouts();
  requestAnimationFrame(frame);
  return { model, select, focusPart, goView, camera, controls, setDuty: (d: typeof duty) => { duty = d; press('duty', d); }, setSpeed: (s: number) => { speed = s; press('speed', String(s)); }, setColor: (c: 'chem' | 'temp') => { colorBy = c; press('colorBy', c); } };
}
