// The anatomical air brake viewer: 3D model, plate labels, part cards and plumbing practice.
// Used by the standalone page (anatomy/air-brakes.html, its own air model) and by the Air brakes page
// of the simulator (the shared truck engine, through EngineAir). Plumbing practice always runs on its
// own air model, so it never touches the truck the rest of the simulator is using.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import './anatomy.css';
import { AirModel, FAULTS, type AirView, type FaultId, type WheelId } from './air-model';
import { AIR_SPEC } from '../engine/physics/airbrakes';
import { buildModel, type LineDef } from './model';
import { ALL_GLASS, CIRC, updateGases } from './kit';
import { PARTS, ORDER, SYS } from './info';
import { Practice, JOBS, CIRC_NAME, type Mode } from './practice';
import { VALVES, VALVE_OF, liveState } from './valves';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (p: number) => `${Math.round(p)} psi`;

export interface AnatomyOpts {
  /** The air the model shows outside practice. Without one it runs its own model with its own controls. */
  source?: AirView & { step(dt: number): void; setFault?(id: FaultId, on: boolean): void };
  /** Extra word for the hint line. */
  embedded?: boolean;
}

const MARKUP = (embedded: boolean) => `
<div class="anx-main">
  <div class="ax-stage tek-screen" data-r="stage">
    <svg data-r="labels" class="ax-labels" aria-label="Part labels"></svg>
    <div class="ax-ptags" data-r="ptags"></div>
    <div class="ax-tip" data-r="tip" hidden></div>
    <div class="ax-banner" data-r="banner" hidden></div>
    <div class="ax-tools">
      <label class="ax-xr">X-ray <input data-r="xray" type="range" min="0" max="90" value="12" aria-label="Housing opacity"> Solid</label>
      <span class="ax-seg" data-r="labelMode" role="group" aria-label="Labels"><button data-v="plate">Plate</button><button data-v="pins">Pins</button><button data-v="off">Off</button></span>
      <span class="ax-seg" data-r="views" role="group" aria-label="Views"><button data-v="all">Whole rig</button><button data-v="tractor">Tractor</button><button data-v="trailer">Trailer</button></span>
      <button data-r="turn" aria-pressed="false">Turntable</button>
    </div>
    <p class="ax-hint-stage">Drag to turn · scroll or pinch to zoom · click a part${embedded ? ' · the pedal, key and knobs above work the air' : ''}</p>
  </div>
  <aside class="ax-side">
    <section class="ax-ctl" data-r="ctl">
      <div class="ax-ctlHead" data-r="ctlHead"></div>
      <div class="ax-gauges">
        <div><span class="ax-lab">Primary</span><b class="ax-big ax-g" data-r="rPri">0</b></div>
        <div><span class="ax-lab">Secondary</span><b class="ax-big ax-r" data-r="rSec">0</b></div>
        <div class="ax-small"><span class="ax-lab">Supply</span><b data-r="rSup">0</b><span class="ax-lab">Trailer</span><b data-r="rTrl">0</b></div>
        <div class="ax-lamps"><span class="ax-lamp" data-r="rLow">LOW AIR</span><span class="ax-lamp" data-r="rPark">PARK</span><span class="ax-lamp amb" data-r="rComp">PUMPING</span></div>
      </div>
      <div data-r="local">
        <div class="ax-lab">Engine</div>
        <span class="ax-seg" data-r="engine" role="group" aria-label="Engine"><button data-v="0">Off</button><button data-v="1">Idle</button><button data-v="2">Fast idle</button></span>
        <div class="ax-lab">Brake pedal <b data-r="pedalV">0%</b></div>
        <div class="ax-pedalRow"><input data-r="pedal" type="range" min="0" max="100" value="0" aria-label="Brake pedal"><button data-r="fan">Fan once</button></div>
        <div class="ax-knobs">
          <button data-r="parkBtn" class="ax-knob k-park" aria-pressed="false"><i></i><span>Park brake<b>Out · applied</b></span></button>
          <button data-r="trailerBtn" class="ax-knob k-trl" aria-pressed="false"><i></i><span>Trailer supply<b>Out · exhausted</b></span></button>
        </div>
        <div class="ax-row"><button data-r="drainBtn" class="ax-drain" aria-pressed="false">Hold to open drain valves</button>
        <span class="ax-seg" data-r="speed" role="group" aria-label="Time"><button data-v="1">1×</button><button data-v="4">4×</button><button data-v="10">10×</button></span></div>
      </div>
      <p class="ax-msg" data-r="msg" aria-live="polite"></p>
    </section>
    <section class="ax-prac" data-r="prac"></section>
    <section class="ax-card" data-r="card"></section>
    <section class="ax-sec ax-valves" data-r="valves"></section>
    <details class="ax-sec" data-r="faultsWrap">
      <summary>Faults to try</summary>
      <div data-r="faults"></div>
    </details>
    <section class="ax-sec">
      <h3>Key</h3>
      <ol class="ax-key" data-r="key"></ol>
    </section>
    <p class="ax-foot">Pushrod travel and small valves are drawn larger than life so they read; the compressor is shown at one-twentieth speed; the wheelbase is shortened.</p>
  </aside>
</div>`;

export function createAirAnatomy(root: HTMLElement, opts: AnatomyOpts = {}) {
  root.classList.add('anx');
  if (opts.embedded) root.classList.add('anx-embed');
  root.innerHTML = MARKUP(!!opts.embedded);
  const q = <T extends HTMLElement = HTMLElement>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------- air sources ----------------
  const local = new AirModel();
  local.supply = 118; local.pri = 116; local.sec = 115; local.loaded = true;
  const sandbox = new AirModel();
  let cur: AirView & { step(dt: number): void } = opts.source ?? local;
  const view = new Proxy({} as AirView, {
    get(_t, k) {
      const v = (cur as unknown as Record<string | symbol, unknown>)[k];
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(cur) : v;
    },
  });
  const ownModel = () => (cur instanceof AirModel ? cur : null);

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
  controls.minDistance = 0.6;
  controls.maxDistance = 28;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.autoRotateSpeed = 0.35;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x101010, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd4ff, 0.5); rim.position.set(-6, 4, -7); scene.add(rim);

  const B = buildModel(view);
  scene.add(B.root);
  const practice = new Practice(B.lines);
  scene.add(practice.group);

  // views: frame a box between the label gutters
  let labelMode: 'plate' | 'pins' | 'off' = 'plate';
  const DIR = new THREE.Vector3(0.32, 0.52, 0.8).normalize();
  const VIEWS: Record<string, THREE.Box3> = {
    all: new THREE.Box3(new THREE.Vector3(-5.6, 0, -1.9), new THREE.Vector3(5.2, 2.2, 1.9)),
    tractor: new THREE.Box3(new THREE.Vector3(-2.0, 0, -1.9), new THREE.Vector3(5.2, 2.4, 1.9)),
    trailer: new THREE.Box3(new THREE.Vector3(-5.6, 0, -1.9), new THREE.Vector3(0.6, 1.8, 1.9)),
  };
  let viewName = 'all';
  function viewPose(name: string) {
    const box = VIEWS[name];
    const sph = box.getBoundingSphere(new THREE.Sphere());
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    const vf = THREE.MathUtils.degToRad(camera.fov);
    const usable = labelMode === 'plate' && w > 720 ? Math.max(0.5, 1 - (2 * Math.min(210, w * 0.2)) / w) : 0.96;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * (w / h) * usable);
    const dist = (sph.radius * (w < h ? 0.92 : 0.78)) / Math.sin(Math.min(vf, hf) / 2);
    return { pos: sph.center.clone().addScaledVector(DIR, dist), tgt: sph.center.clone().setY(0.9) };
  }

  // ---------------- air flow particles ----------------
  const ROUND = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  interface Flow { l: LineDef; n: number; off: number; t: Float32Array; table: Float32Array; jit: Float32Array; col: THREE.Color }
  const flows: Flow[] = [];
  let NP = 0;
  for (const l of B.lines) {
    if (l.flow === 'none') continue;
    const n = Math.max(6, Math.round(l.len * 26 * Math.min(1.4, l.r / 0.014)));
    const table = new Float32Array(129 * 3);
    for (let i = 0; i <= 128; i++) { const p = l.curve.getPointAt(i / 128); table.set([p.x, p.y, p.z], i * 3); }
    const t = new Float32Array(n), jit = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { t[i] = Math.random(); for (let k = 0; k < 3; k++) jit[i * 3 + k] = (Math.random() - 0.5) * l.r * 0.5; }
    flows.push({ l, n, off: NP, t, table, jit, col: new THREE.Color(CIRC[l.circ].lt).lerp(new THREE.Color('#ffffff'), 0.35) });
    NP += n;
  }
  const pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const DARK = new THREE.Color('#1f1f1f');
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.05, map: ROUND, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }));
  points.frustumCulled = false;
  points.renderOrder = 5;
  scene.add(points);

  function stepFlows(dt: number) {
    for (const f of flows) {
      const hidden = practice.isOpen(f.l.id);
      const p = Math.max(0, f.l.p());
      const fl = view.flow[f.l.flow] ?? 0;
      const sp = Math.sign(fl) * Math.min(1.6, Math.sqrt(Math.abs(fl)) / 14);
      const bright = hidden ? 0 : Math.min(1, p / 120) * (f.l.ghost ? 0.5 : 1);
      const moving = Math.abs(sp) > 0.02;
      for (let i = 0; i < f.n; i++) {
        let t = f.t[i];
        if (moving) { t += ((sp * dt) / f.l.len) * (0.8 + ((i * 37) % 10) / 25); t -= Math.floor(t); f.t[i] = t; }
        const x = t * 128, i0 = Math.floor(x), i1 = Math.min(128, i0 + 1), u = x - i0;
        const o = (f.off + i) * 3;
        for (let k = 0; k < 3; k++) pPos[o + k] = f.table[i0 * 3 + k] * (1 - u) + f.table[i1 * 3 + k] * u + f.jit[i * 3 + k];
        const b = bright * (moving ? 1 : 0.45);
        pCol[o] = f.col.r * b; pCol[o + 1] = f.col.g * b; pCol[o + 2] = f.col.b * b;
      }
      if (f.l.core && f.l.base) f.l.core.color.copy(DARK).lerp(f.l.base, 0.12 + Math.min(1, p / 120) * 0.88);
      if (practice.joined?.line === f.l.id && f.l.core) {
        const left = practice.joined.until - performance.now();
        if (left > 0) f.l.core.color.set('#3dff8a'); else practice.joined = null;
      }
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
  }

  // ---------------- exhaust puffs ----------------
  const NV = 900;
  const vPos = new Float32Array(NV * 3), vCol = new Float32Array(NV * 3), vVel = new Float32Array(NV * 3), vLife = new Float32Array(NV);
  const vGeo = new THREE.BufferGeometry();
  vGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
  vGeo.setAttribute('color', new THREE.BufferAttribute(vCol, 3));
  const vPts = new THREE.Points(vGeo, new THREE.PointsMaterial({ size: 0.06, map: ROUND, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  vPts.frustumCulled = false;
  scene.add(vPts);
  let vNext = 0;
  const ventAcc: Record<string, number> = {};
  function stepVents(dt: number) {
    for (const [k, rate] of Object.entries(view.vent)) {
      const v = B.vents[k]; if (!v) continue;
      ventAcc[k] = (ventAcc[k] ?? 0) + Math.min(160, rate / 6) * dt;
      while (ventAcc[k] >= 1) {
        ventAcc[k] -= 1;
        const i = vNext; vNext = (vNext + 1) % NV;
        vPos.set([v.p.x, v.p.y, v.p.z], i * 3);
        const s = 0.5 + Math.random() * 0.6;
        vVel.set([v.d.x * s + (Math.random() - 0.5) * 0.35, v.d.y * s + (Math.random() - 0.5) * 0.35, v.d.z * s + (Math.random() - 0.5) * 0.35], i * 3);
        vLife[i] = 1;
      }
    }
    for (let i = 0; i < NV; i++) {
      if (vLife[i] <= 0) { vCol[i * 3] = vCol[i * 3 + 1] = vCol[i * 3 + 2] = 0; continue; }
      vLife[i] -= dt * 1.4;
      for (let k = 0; k < 3; k++) { vPos[i * 3 + k] += vVel[i * 3 + k] * dt; vVel[i * 3 + k] *= 1 - dt * 2.2; }
      const b = Math.max(0, vLife[i]) * 0.5;
      vCol[i * 3] = b; vCol[i * 3 + 1] = b; vCol[i * 3 + 2] = b;
    }
    vGeo.attributes.position.needsUpdate = true;
    vGeo.attributes.color.needsUpdate = true;
  }

  // ---------------- picking, hover, selection ----------------
  const pickables: THREE.Object3D[] = [];
  B.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.part) pickables.push(o); });
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hover: string | null = null;
  let hoverPort: number | null = null;
  let selected: string | null = null;
  let isolate = false;
  let xray = 0.12;

  function setMouse(ev: PointerEvent | MouseEvent) {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
  }
  /** The port nearest the pointer on screen, within a finger's reach. Screen space, not ray hits, so
   *  ports that sit close together (the foot valve has four) pick the one you aimed at. */
  const pv = new THREE.Vector3();
  function pickPort(touch = false): number | null {
    if (!practice.active) return null;
    const W = stage.clientWidth, H = stage.clientHeight;
    const mx = (mouse.x * 0.5 + 0.5) * W, my = (-mouse.y * 0.5 + 0.5) * H;
    const glow = practice.glowing();
    let best: number | null = null, bd = touch ? 26 : 16;
    for (const p of practice.ports) {
      if (!p.mesh.visible) continue;
      pv.copy(p.pos).project(camera);
      if (pv.z > 1) continue;
      // guided targets and the held port get a little extra reach
      const d = Math.hypot((pv.x * 0.5 + 0.5) * W - mx, (-pv.y * 0.5 + 0.5) * H - my) - (glow.has(p.id) ? 4 : 0);
      if (d < bd) { bd = d; best = p.id; }
    }
    return best;
  }
  function pickPart(): string | null {
    const hit = ray.intersectObjects(pickables, false).find((h) => h.object.visible);
    return hit ? (hit.object.userData.part as string) : null;
  }
  function paint() {
    for (const [id, rec] of B.parts) {
      const on = id === selected || id === hover;
      const dim = isolate && selected && id !== selected;
      rec.pm.edge.color.set(on ? CIRC.sup.lt : '#b3b3b3');
      rec.pm.edge.opacity = on ? 1 : dim ? 0.12 : 0.55;
      rec.pm.glass.opacity = id === selected ? Math.min(xray, 0.1) : dim ? xray * 0.3 : xray;
      rec.pm.glass.depthWrite = xray > 0.8 && !dim && id !== selected;
      rec.pm.glass.emissive.set(on ? '#0b1b2e' : '#000000');
    }
    renderLabels();
  }
  let downAt = { x: 0, y: 0 };
  const tip = q('tip');
  renderer.domElement.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; stopTurntable(); });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 5) return;
    setMouse(e);
    const port = pickPort(e.pointerType !== 'mouse');
    if (port !== null) { portClick(port); return; }
    select(pickPart());
  });
  renderer.domElement.addEventListener('dblclick', () => { if (selected) focusPart(selected); });
  let lastMove = 0;
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now(); if (now - lastMove < 40) return; lastMove = now;
    setMouse(e);
    const port = pickPort();
    if (port !== hoverPort) { hoverPort = port; }
    tip.hidden = true;
    const id = port === null ? pickPart() : null;
    renderer.domElement.style.cursor = port !== null || id ? 'pointer' : 'grab';
    if (id !== hover) { hover = id; paint(); }
  });
  renderer.domElement.addEventListener('pointerleave', () => { tip.hidden = true; band.visible = false; hoverPort = null; });
  renderer.domElement.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { setMouse(e); bandMouse = true; } });

  // the "hose in hand": a dashed line from the selected port to the pointer (or to the port under it)
  const bandGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const band = new THREE.Line(bandGeo, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.05, gapSize: 0.035, depthTest: false, transparent: true, opacity: 0.9, toneMapped: false }));
  band.renderOrder = 21; band.visible = false; band.frustumCulled = false;
  scene.add(band);
  let bandMouse = false;
  function stepBand() {
    const sel = practice.active ? practice.sel : null;
    if (!sel || !bandMouse) { band.visible = false; return; }
    const end = hoverPort !== null && practice.ports[hoverPort] !== sel ? practice.ports[hoverPort].pos : ray.ray.at(camera.position.distanceTo(sel.pos), new THREE.Vector3());
    const pos = bandGeo.attributes.position as THREE.BufferAttribute;
    pos.setXYZ(0, sel.pos.x, sel.pos.y, sel.pos.z); pos.setXYZ(1, end.x, end.y, end.z); pos.needsUpdate = true;
    const ok = hoverPort !== null && practice.targets(sel).some((q) => q.id === hoverPort);
    (band.material as THREE.LineDashedMaterial).color.set(hoverPort === null || hoverPort === sel.id ? '#ffffff' : ok || practice.mode === 'solo' ? '#3dff8a' : '#ff6b5e');
    if (practice.mode === 'solo' && hoverPort !== null) (band.material as THREE.LineDashedMaterial).color.set('#ffd27a');
    band.computeLineDistances();
    band.visible = true;
  }

  // name tags on the ports that matter right now: selected, hovered, and where it can go
  const ptags = q('ptags');
  function renderPortTags() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const items: { kind: string; html: string; c: string; x: number; y: number; ty: number }[] = [];
    const put = (pos: THREE.Vector3, kind: string, html: string, c: string) => {
      tmp.copy(pos).project(camera);
      if (tmp.z > 1 || tmp.z < -1) return;
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
      items.push({ kind, html, c, x, y, ty: y });
    };
    if (practice.active) {
      const show = new Map<number, string>();
      for (const id of practice.glowing()) show.set(id, 'tgt');
      if (practice.sel) show.set(practice.sel.id, 'sel');
      if (hoverPort !== null && !show.has(hoverPort)) show.set(hoverPort, 'hov');
      for (const [id, kind] of show) {
        const p = practice.ports[id];
        if (!p || !p.mesh.visible) continue;
        const c = practice.circsOf(p)[0] as keyof typeof CIRC;
        const lead = kind === 'sel' ? 'From' : kind === 'tgt' ? 'To' : '';
        put(p.pos, kind, `${lead ? `<i>${lead}</i>` : ''}${esc(p.name)}`, CIRC[c]?.lt ?? '#fff');
      }
    } else if (valveId && selected === valveId) {
      // the valve guide: every port of the chosen valve, numbered like the casting
      VALVE_OF[valveId].ports.forEach((vp, i) => {
        const at = portAt(vp.at);
        if (at) put(at.pos, vPortSel === i ? 'sel' : 'vp', `${vp.num ? `<i>${esc(vp.num)}</i>` : ''}${esc(vp.name)}`, at.c);
      });
    }
    // ports at one valve sit close together: stack their tags so none hides another
    items.sort((a, b) => a.y - b.y);
    items.forEach((it, i) => {
      for (let j = 0; j < i; j++) { const o = items[j]; if (Math.abs(o.x - it.x) < 260 && it.ty - o.ty < 24) it.ty = o.ty + 24; }
    });
    let out = '';
    for (const it of items) {
      out += `<div class="ax-ptag k-${it.kind}${it.x > W * 0.55 ? ' flip' : ''}" style="left:${it.x.toFixed(0)}px;top:${it.ty.toFixed(0)}px;--c:${it.c}">${it.html}</div>`;
    }
    if (out !== lastTags) { ptags.innerHTML = out; lastTags = out; }
  }
  let lastTags = '';
  /** Where a valve guide port is on the model, and its circuit color. */
  function portAt(at?: string): { pos: THREE.Vector3; c: string } | null {
    if (!at) return null;
    const [kind, id, end] = at.split(':');
    if (kind === 'vent') { const vv = B.vents[id]; return vv ? { pos: vv.p, c: '#d9d9d9' } : null; }
    const l = B.lines.find((x) => x.id === id);
    return l ? { pos: l.curve.getPointAt(end === '1' ? 1 : 0), c: CIRC[l.circ].lt } : null;
  }

  // ---------------- valves and ports ----------------
  let valveId: string | null = null;
  let vPortSel: number | null = null;
  const valvesEl = q('valves');
  function renderValves() {
    const g = valveId ? VALVE_OF[valveId] : null;
    const name = (id: string) => PARTS[id].short ?? PARTS[id].name;
    valvesEl.innerHTML = `<h3>Valves and ports</h3>
      <p class="ax-sm">Pick a valve to see each port, what its line goes to, and what the parts inside do. Port numbers are the usual casting stamps: 1 supply, 2 delivery, 3 exhaust, 4 control. Makers vary, so read the casting.</p>
      <div class="ax-vchips">${VALVES.map((v) => `<button data-valve="${v.part}" aria-pressed="${v.part === valveId}">${esc(name(v.part))}</button>`).join('')}</div>
      ${g ? `<h4 class="ax-vname"><span>${PARTS[g.part].n}</span>${esc(PARTS[g.part].name)}</h4>
      <div class="ax-lab">Ports${selected === g.part ? ' · tagged on the model' : ''}</div>
      <ul class="ax-vports">${g.ports.map((vp, i) => `<li><button data-vport="${i}" class="${vPortSel === i ? 'on' : ''}" ${vp.at ? '' : 'data-noloc="1"'}><span class="ax-pn">${esc(vp.num ?? '·')}</span><span><b>${esc(vp.name)}</b><small>${esc(vp.to)}</small></span></button></li>`).join('')}</ul>
      <div class="ax-lab">Inside the valve</div>
      <ol class="ax-vstates">${g.states.map((st, i) => `<li data-vstate="${i}"><b>${esc(st.name)}</b><em>Now</em><p>${esc(st.inside)}</p><p class="ax-vpath"><span>Air path</span> ${esc(st.path)}</p></li>`).join('')}</ol>
      <p class="ax-sm ax-vtry">Work the pedal, key and knobs to watch the Now marker move between states.</p>` : ''}`;
    updateValveLive();
  }
  function updateValveLive() {
    if (!valveId) return;
    const n = liveState(VALVE_OF[valveId], view);
    valvesEl.querySelectorAll<HTMLElement>('[data-vstate]').forEach((li) => li.classList.toggle('now', Number(li.dataset.vstate) === n));
  }
  valvesEl.addEventListener('click', (e) => {
    const t = e.target as Element;
    const vb = t.closest<HTMLElement>('[data-valve]');
    if (vb) {
      const id = vb.dataset.valve!;
      stopTurntable();
      valveId = id; vPortSel = null;
      select(id); focusPart(id);
      return;
    }
    const pb = t.closest<HTMLElement>('[data-vport]');
    if (pb && valveId) {
      const i = Number(pb.dataset.vport);
      vPortSel = vPortSel === i ? null : i;
      if (selected !== valveId) select(valveId);
      const at = portAt(VALVE_OF[valveId].ports[i].at);
      if (at && vPortSel !== null) lookAt(at.pos);
      renderValves();
    }
  });

  // camera tween
  let tween: null | { t: number; p0: THREE.Vector3; p1: THREE.Vector3; c0: THREE.Vector3; c1: THREE.Vector3 } = null;
  function flyTo(pos: THREE.Vector3, tgt: THREE.Vector3) {
    tween = { t: 0, p0: camera.position.clone(), p1: pos, c0: controls.target.clone(), c1: tgt };
    if (reduced) tween.t = 1;
  }
  function goView(name: string) {
    viewName = name;
    const v = viewPose(name);
    flyTo(v.pos, v.tgt);
    for (const b of q('views').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.v === name));
  }
  function focusPart(id: string) {
    const rec = B.parts.get(id); if (!rec) return;
    const box = new THREE.Box3().setFromObject(rec.objs[0]);
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const dist = Math.max(1.3, Math.min(5, size * 2.8));
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.y < 0.25) dir.y = 0.35;
    dir.normalize();
    flyTo(c.clone().addScaledVector(dir, dist), c);
  }

  // ---------------- labels: an anatomical plate with leader lines ----------------
  const svgL = q('labels') as unknown as SVGSVGElement;
  const tmp = new THREE.Vector3();
  function renderLabels() {
    const W = stage.clientWidth, H = stage.clientHeight;
    svgL.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (labelMode === 'off') { svgL.innerHTML = ''; return; }
    const items: { id: string; n: number; name: string; x: number; y: number; ly: number; side: number }[] = [];
    for (const id of ORDER) {
      const rec = B.parts.get(id); if (!rec) continue;
      tmp.copy(rec.anchor).project(camera);
      if (tmp.z > 1 || tmp.z < -1) continue;
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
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
    const gut = Math.min(210, W * 0.2);
    const gap = 18, top = 40, bot = H - 60;
    for (const side of [-1, 1]) {
      const col = items.filter((i) => i.side === side).sort((a, b) => a.y - b.y);
      for (let i = 0; i < col.length; i++) col[i].ly = Math.max(top, i ? Math.max(col[i].y, col[i - 1].ly + gap) : col[i].y);
      for (let i = col.length - 1; i >= 0; i--) col[i].ly = Math.min(col[i].ly, i < col.length - 1 ? col[i + 1].ly - gap : bot);
      for (let i = 0; i < col.length; i++) col[i].ly = Math.max(col[i].ly, i ? col[i - 1].ly + gap : top);
      for (const it of col) {
        const on = it.id === selected || it.id === hover;
        const lx = side < 0 ? gut : W - gut;
        const ex = side < 0 ? lx + 14 : lx - 14;
        const tx = side < 0 ? lx - 4 : lx + 4;
        const anchor = side < 0 ? 'end' : 'start';
        const label = side < 0 ? `${esc(it.name)}  ${it.n}` : `${it.n}  ${esc(it.name)}`;
        out += `<g class="ax-lab${on ? ' on' : ''}" data-id="${it.id}">
          <polyline points="${tx + side * -2},${it.ly} ${ex},${it.ly} ${it.x.toFixed(1)},${it.y.toFixed(1)}"/>
          <circle cx="${it.x.toFixed(1)}" cy="${it.y.toFixed(1)}" r="2.6"/>
          <rect x="${side < 0 ? 6 : lx}" y="${it.ly - 9}" width="${gut - 6}" height="18"/>
          <text x="${tx}" y="${it.ly}" text-anchor="${anchor}">${label}</text></g>`;
      }
    }
    svgL.innerHTML = out;
  }
  svgL.addEventListener('click', (e) => {
    const g = (e.target as Element).closest('[data-id]');
    if (g) { select(g.getAttribute('data-id')); stopTurntable(); }
  });
  svgL.addEventListener('pointerover', (e) => {
    const g = (e.target as Element).closest('[data-id]');
    const id = g ? g.getAttribute('data-id') : null;
    if (id !== hover) { hover = id; paint(); }
  });

  // ---------------- part card ----------------
  const card = q('card');
  function select(id: string | null) {
    selected = id;
    paint();
    for (const li of root.querySelectorAll<HTMLElement>('[data-r="key"] [data-id]')) li.classList.toggle('on', li.dataset.id === id);
    if (id && VALVE_OF[id] && id !== valveId) { valveId = id; vPortSel = null; }
    renderValves();
    if (!id) {
      card.innerHTML = `<p class="ax-hint">Click any part on the model, a label, or a number in the key to see what it does and how it works.</p>`;
      return;
    }
    const p = PARTS[id];
    const sys = SYS[p.sys];
    card.innerHTML = `
      <div class="ax-cardHead"><span class="ax-num">${p.n}</span><div><h2>${esc(p.name)}</h2><span class="ax-chip c-${sys.col}">${esc(sys.name)}</span></div></div>
      <p class="ax-what">${esc(p.what)}</p>
      <div class="ax-live" data-r="live"></div>
      <h3>How it works</h3>
      <ol>${p.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>
      <h3>Check it</h3>
      <p>${esc(p.check)}</p>
      <div class="ax-row"><button data-r="focusBtn">Zoom to part</button><button data-r="isoBtn" aria-pressed="${isolate}">${isolate ? 'Show everything' : 'Fade the rest'}</button></div>`;
    q('focusBtn').onclick = () => { stopTurntable(); focusPart(id); };
    q('isoBtn').onclick = () => { isolate = !isolate; select(id); };
    updateLive();
  }
  function liveText(id: string): string {
    const m = view;
    const st = (w: WheelId) => m.stroke(w).toFixed(2) + ' in';
    switch (id) {
      case 'compressor': return m.rpm < 100 ? 'Stopped: engine off' : `${m.loaded ? 'Pumping' : 'Unloaded (turning, not pumping)'} · ${Math.round(m.rpm)} rpm`;
      case 'governor': return `${m.loaded ? 'Cut in' : 'Cut out'} · reads ${fmt(m.supply)} · cut-out ${m.hasFault('govStuck') ? 'never (stuck)' : AIR_SPEC.governorCutOut + ' psi'}`;
      case 'dryer': return m.purgeT > 0 ? 'Purging' : m.hasFault('purgeStuck') ? 'Purge valve leaking' : 'Drying';
      case 'wet': return `Supply ${fmt(m.supply)} · water ${Math.round(m.water * 100)}%`;
      case 'safety': return m.safetyOpen ? 'Blowing off' : `Closed · opens at ${AIR_SPEC.safetyValvePsi} psi`;
      case 'primary': return `Primary ${fmt(m.pri)}`;
      case 'secondary': return `Secondary ${fmt(m.sec)}`;
      case 'check': return `Supply ${fmt(m.supply)} → primary ${fmt(m.pri)} · secondary ${fmt(m.sec)}`;
      case 'drains': return m.drain ? 'Open' : 'Closed';
      case 'foot': return `Pedal ${Math.round(m.pedal * 100)}% · primary out ${fmt(m.ctlR)} · secondary out ${fmt(m.svcF)}`;
      case 'relay': return `Control ${fmt(m.ctlR)} · delivery ${fmt(m.svcR)}`;
      case 'qr': return `Front delivery ${fmt(m.svcF)}`;
      case 'service': return `L ${fmt(m.ch.lf)} · R ${fmt(m.ch.rf)} · stroke L ${st('lf')} · R ${st('rf')} (limit 1.75)`;
      case 'spring': return `Service ${fmt(m.ch.lr)} · hold-off ${fmt(m.ho.lr)} · ${m.springAt('lr') > 0.95 ? 'spring applied' : m.springAt('lr') > 0.05 ? 'spring dragging' : 'spring caged by air'} · stroke ${st('lr')}`;
      case 'slack': return `LF ${st('lf')} · RF ${st('rf')} · LR ${st('lr')} · RR ${st('rr')} · trailer ${st('tl')} / ${st('tr')}`;
      case 'foundation': return m.stroke('lr') > 0.2 || m.stroke('lf') > 0.2 || m.stroke('tl') > 0.2 ? 'Shoes on the drums' : 'Released';
      case 'dc': return `Feeding from ${m.pri >= m.sec ? 'primary' : 'secondary'} · ${fmt(m.dash)}`;
      case 'park': return m.parkIn ? 'In: brakes released' : 'Out: spring brakes applied';
      case 'trailerValve': return m.trailerIn ? `In: trailer supply ${fmt(m.trailerSup)}` : 'Out: trailer line exhausted';
      case 'sbqr': return `Hold-off ${fmt(m.hold)}`;
      case 'tpv': return m.trailerSup > AIR_SPEC.tpvClosePsi ? 'Open' : 'Closed: trailer lines sealed off';
      case 'gladhands': return `Red ${fmt(m.trailerSup)} · blue ${fmt(m.trailerSvc)}`;
      case 'gauge': return `Green ${fmt(m.pri)} · red ${fmt(m.sec)}${m.lowAir ? ' · LOW AIR' : ''}`;
      case 'trailerTank': return `Trailer tank ${fmt(m.tTank)}`;
      case 'tsbv': return `Red line ${fmt(m.trailerSup)} · hold-off ${fmt(m.tHold)} · ${m.springAt('tl') > 0.5 ? 'trailer springs applied' : 'released'}`;
      case 'trelay': return `Blue line signal ${fmt(m.trailerSvc)} · delivery ${fmt(m.tSvc)}`;
      case 'tspring': return `Service ${fmt(m.ch.tl)} · hold-off ${fmt(m.ho.tl)} · stroke ${st('tl')}`;
    }
    return '';
  }
  function updateLive() {
    const el = root.querySelector('[data-r="live"]');
    if (el && selected) el.textContent = liveText(selected);
  }

  // key
  q('key').innerHTML = ORDER.map((id) => {
    const p = PARTS[id];
    return `<li><button data-id="${id}"><span class="ax-n">${p.n}</span><span class="ax-dot c-${SYS[p.sys].col}"></span>${esc(p.name)}</button></li>`;
  }).join('');
  q('key').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-id]');
    if (b) { select(b.dataset.id!); stopTurntable(); focusPart(b.dataset.id!); }
  });

  // faults (own model only)
  q('faults').innerHTML = FAULTS.map((f) => `<label class="ax-fault"><input type="checkbox" value="${f.id}"><span><b>${esc(f.name)}</b><small>${esc(f.tell)}</small></span></label>`).join('');
  q('faults').addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    for (const mdl of [local, sandbox]) { if (i.checked) mdl.faults.add(i.value as FaultId); else mdl.faults.delete(i.value as FaultId); }
    // on the simulator the fault goes on the truck itself, so the gauges, codes and every other page see it
    opts.source?.setFault?.(i.value as FaultId, i.checked);
  });
  if (opts.source) {
    // faults set elsewhere (Whole truck page, an instructor) show here too
    const tick = () => { for (const b of q('faults').querySelectorAll<HTMLInputElement>('input')) b.checked = opts.source!.hasFault(b.value as FaultId); };
    tick();
    setInterval(tick, 1500);
  }

  // local controls
  const segs = (r: string, cb: (v: string) => void) => {
    const el = q(r);
    el.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]'); if (!b) return;
      for (const x of el.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
      cb(b.dataset.v!);
    });
  };
  const press = (r: string, v: string) => { for (const x of q(r).querySelectorAll<HTMLElement>('button')) x.setAttribute('aria-pressed', String(x.dataset.v === v)); };
  segs('engine', (v) => { const mm = ownModel(); if (mm) mm.engine = Number(v) as 0 | 1 | 2; });
  segs('speed', (v) => { for (const mm of [local, sandbox]) mm.speed = Number(v); });
  segs('labelMode', (v) => { labelMode = v as typeof labelMode; renderLabels(); });
  segs('views', (v) => { stopTurntable(); goView(v); });
  const pedal = q<HTMLInputElement>('pedal');
  let fanT = -1;
  pedal.addEventListener('input', () => { const mm = ownModel(); if (mm) mm.pedal = Number(pedal.value) / 100; fanT = -1; });
  q('fan').onclick = () => { fanT = 0; };
  q('parkBtn').onclick = () => { const mm = ownModel(); if (mm) mm.setPark(!mm.parkIn); };
  q('trailerBtn').onclick = () => { const mm = ownModel(); if (mm) mm.setTrailer(!mm.trailerIn); };
  const drain = q('drainBtn');
  const drainOn = (on: boolean) => { const mm = ownModel(); if (mm) mm.drain = on; drain.setAttribute('aria-pressed', String(on)); };
  drain.addEventListener('pointerdown', () => drainOn(true));
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) drain.addEventListener(ev, () => drainOn(false));
  drain.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') drainOn(true); });
  drain.addEventListener('keyup', () => drainOn(false));
  const xr = q<HTMLInputElement>('xray');
  xr.addEventListener('input', () => { xray = Number(xr.value) / 100; for (const g of ALL_GLASS) g.opacity = xray; paint(); });
  const tt = q('turn');
  function stopTurntable() { controls.autoRotate = false; tt.setAttribute('aria-pressed', 'false'); }
  tt.onclick = () => { controls.autoRotate = !controls.autoRotate; tt.setAttribute('aria-pressed', String(controls.autoRotate)); };
  press('engine', '1'); press('speed', '4');

  // ---------------- plumbing practice ----------------
  const prac = q('prac');
  const banner = q('banner');
  let lastResult = '';
  let passAt = 0;
  const fmtT = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const chip = (c: string) => `<span class="ax-cchip" style="--c:${CIRC[c as keyof typeof CIRC]?.lt ?? '#fff'}"></span>`;
  const HOWTO = `<ol class="ax-howto">
      <li><b>Pick a line</b> from the work order, or click a colored port on the model. Port color is the circuit the line belongs to.</li>
      <li><b>Click where it goes.</b> The line follows your pointer like a hose in your hand${''}. In Guided, the right port pulses green.</li>
      <li><b>Test it.</b> Start the engine. Any open fitting blows air until every line is on.</li>
    </ol>`;
  function legend(): string {
    const used = [...new Set(practice.job.lines.map((id) => B.lines.find((l) => l.id === id)?.circ ?? 'sup'))];
    return `<p class="ax-legend">${used.map((c) => `${chip(c)}${esc(CIRC_NAME[c])}`).join(' ')}</p>`;
  }
  function workOrder(): string {
    const solo = practice.mode === 'solo';
    const selLines = practice.sel ? practice.openLinesAt(practice.sel) : [];
    return `<ol class="ax-wo">${practice.job.lines.map((id) => {
      const l = B.lines.find((x) => x.id === id);
      const done = !practice.isOpen(id);
      const on = selLines.includes(id);
      const to = done || !solo ? esc(practice.endName(id, 1)) : '<em>?</em>';
      return `<li class="${done ? 'done' : ''}${on ? ' on' : ''}"><button data-line="${id}" ${done ? 'disabled' : ''}>${chip(l?.circ ?? 'sup')}<span>${esc(practice.endName(id, 0))}<span class="ax-arrow"> to </span>${to}</span>${done ? '<b>✓</b>' : ''}</button></li>`;
    }).join('')}</ol>`;
  }
  function renderPractice() {
    if (!practice.active) {
      prac.innerHTML = `<h3>Plumbing practice</h3>
        <p class="ax-sm">The lines come off the truck and you put them back, port to port. How it works:</p>
        ${HOWTO}
        <div class="ax-lab">Help level</div>
        <span class="ax-seg ax-mode" role="group" aria-label="Help level"><button data-mode="guided" aria-pressed="${practice.mode === 'guided'}">Guided</button><button data-mode="solo" aria-pressed="${practice.mode === 'solo'}">On my own</button></span>
        <p class="ax-sm ax-modeTxt">${practice.mode === 'guided' ? 'The work order names both ends of every line and the right port glows when you pick one up. Best for a first run.' : 'The work order only says where each line starts. You find the other end yourself. Hints still work and are counted.'}</p>
        <div class="ax-jobs">${JOBS.map((j) => `<button data-job="${j.id}"><b>${esc(j.name)}</b><small>${j.lines.length} lines · ${esc(j.what)}</small></button>`).join('')}</div>
        ${lastResult ? `<p class="ax-result">${esc(lastResult)}</p>` : ''}`;
      return;
    }
    const allIn = practice.left === 0;
    prac.innerHTML = `<h3>Plumbing practice · ${esc(practice.job.name)}</h3>
      <div class="ax-pbar"><i style="width:${(100 * practice.done) / practice.total}%"></i></div>
      <p class="ax-pstat"><b>${practice.done} of ${practice.total}</b> lines · ${practice.mistakes} mistake${practice.mistakes === 1 ? '' : 's'} · ${practice.hints} hint${practice.hints === 1 ? '' : 's'} · <span data-r="ptime">${fmtT(Math.round((performance.now() - practice.started) / 1000))}</span> · ${practice.mode === 'guided' ? 'Guided' : 'On my own'}</p>
      <p class="ax-pmsg ${pmsgKind}" data-r="pmsg" aria-live="polite">${pmsg}</p>
      <div class="ax-row">
        <button data-act="hint" ${allIn ? 'disabled' : ''}>${practice.sel ? 'Where does it go?' : 'Hint'}</button>
        <button data-act="test" class="ax-go">${sandbox.engine ? 'Engine running' : 'Start engine and test'}</button>
        <button data-act="exit">${allIn ? 'Finish' : 'Quit'}</button>
      </div>
      ${practice.done === 0 && !practice.sel ? HOWTO : ''}
      ${legend()}
      <div class="ax-lab">Work order${practice.mode === 'solo' ? ' · find the other end' : ''}</div>
      ${workOrder()}`;
    // keep the picked line in view inside the list (scrollIntoView would scroll the whole page)
    const list = prac.querySelector<HTMLElement>('.ax-wo'), on = prac.querySelector<HTMLElement>('.ax-wo li.on');
    if (list) list.scrollTop = woScroll;
    if (list && on && (on.offsetTop < list.scrollTop || on.offsetTop + on.offsetHeight > list.scrollTop + list.clientHeight)) list.scrollTop = on.offsetTop - list.clientHeight / 2;
    list?.addEventListener('scroll', () => { woScroll = list.scrollTop; });
  }
  let pmsg = '';
  let pmsgKind = '';
  let woScroll = 0;
  /** Message line in the panel. Text is HTML-escaped here; kind is ok / bad / '' for color. */
  function say(s: string, kind = '') { pmsg = esc(s); pmsgKind = kind; renderPractice(); }
  function tickPractice() {
    const t = prac.querySelector('[data-r="ptime"]');
    if (t) t.textContent = fmtT(Math.round((performance.now() - practice.started) / 1000));
  }
  prac.addEventListener('click', (e) => {
    const t = e.target as Element;
    const job = t.closest<HTMLElement>('[data-job]');
    if (job) { startPractice(job.dataset.job!); return; }
    const mode = t.closest<HTMLElement>('[data-mode]');
    if (mode) { practice.mode = mode.dataset.mode as Mode; renderPractice(); return; }
    const line = t.closest<HTMLElement>('[data-line]');
    if (line) {
      const p = practice.pick(line.dataset.line!);
      if (p) {
        lookAt(p.pos);
        say(practice.mode === 'guided' ? `Picked up the line at ${p.name}. Now click the green port: ${practice.targets(p).map((q) => q.name).join(' or ')}.` : `Picked up the line at ${p.name}. Find where it goes and click that port.`);
      }
      return;
    }
    const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'hint') {
      const h = practice.hint();
      if (h) {
        lookAt(h.from.pos.clone().lerp(h.to.pos, 0.5));
        say(`${h.from.name} goes to ${h.toName}. It is glowing green now.`);
      }
    } else if (act === 'test') {
      sandbox.engine = 1; press('engine', '1');
      say(practice.left ? 'Engine running. Watch the open fittings blow: every puff is a line still off.' : 'Engine running. Build air to cut-out, then work the pedal and knobs.');
    } else if (act === 'exit') stopPractice();
  });
  /** Turn the camera to look at a point without moving closer. */
  function lookAt(p: THREE.Vector3) {
    const off = camera.position.clone().sub(controls.target);
    flyTo(p.clone().add(off), p.clone());
  }
  function startPractice(id: string) {
    practice.start(id);
    woScroll = 0;
    sandbox.empty();
    sandbox.engine = 0; sandbox.speed = local.speed;
    sandbox.faults = new Set(local.faults);
    sandbox.cut = practice.open;
    cur = sandbox;
    root.classList.add('practicing');
    press('engine', '0');
    labelMode = 'off'; press('labelMode', 'off');
    passAt = 0;
    banner.hidden = true;
    say(`${practice.total} lines are off. Pick the first line in the work order, or click any colored port on the model.`);
    stopTurntable();
    goView(id === 'trailer' ? 'trailer' : id === 'all' ? 'all' : 'tractor');
    select(null);
  }
  function stopPractice() {
    const sec = Math.round((performance.now() - practice.started) / 1000);
    if (practice.left === 0) lastResult = `Last run: ${practice.job.name} (${practice.mode === 'guided' ? 'Guided' : 'On my own'}), ${practice.total} lines in ${fmtT(sec)}, ${practice.mistakes} mistakes, ${practice.hints} hints.`;
    practice.stop();
    sandbox.cut = new Set();
    cur = opts.source ?? local;
    root.classList.remove('practicing');
    labelMode = innerWidth < 720 ? 'pins' : 'plate'; press('labelMode', labelMode);
    banner.hidden = true;
    renderPractice();
  }
  function portClick(id: number) {
    const r = practice.click(id);
    if (r.kind === 'select') {
      const c = practice.circsOf(r.a!).map((x) => CIRC_NAME[x]).join(' / ');
      const n = practice.openLinesAt(r.a!).length;
      say(practice.mode === 'guided'
        ? `Holding the ${c} line from ${r.a!.name}${n > 1 ? ` (${n} lines start here)` : ''}. Click the green port.`
        : `Holding the ${c} line from ${r.a!.name}. Click the port it goes to.`);
    } else if (r.kind === 'deselect') say('Put it down. Pick a port or a line in the work order.');
    else if (r.kind === 'connect') {
      say(practice.left ? `Connected: ${r.a!.name} to ${r.b!.name}. ${practice.left} to go.` : 'All lines are on. Start the engine and test for leaks.', 'ok');
    } else if (r.kind === 'wrong') {
      const goes = practice.goesTo(r.a!);
      const where = practice.mistakes >= 2 && goes.length && practice.mode === 'solo' ? ` It goes to ${goes.join(' or ')}.` : '';
      say(`Not that one. ${practice.whyWrong(r.a!, r.b!)}${where}`, 'bad');
    }
  }
  function checkPass() {
    if (!practice.active || practice.left || passAt) return;
    const leaking = Object.keys(sandbox.vent).some((k) => k.startsWith('cut_'));
    if (sandbox.rpm > 100 && sandbox.supply > 100 && sandbox.pri > 100 && sandbox.sec > 100 && !leaking) {
      passAt = performance.now();
      const sec = Math.round((passAt - practice.started) / 1000);
      banner.hidden = false;
      banner.innerHTML = `<b>System holds air</b><span>${esc(practice.job.name)}: ${practice.total} lines, ${practice.mistakes} mistakes, ${practice.hints} hints, ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}. Try the pedal, the park knob and the trailer knob.</span>`;
    }
  }

  // ---------------- readouts ----------------
  const R = { pri: q('rPri'), sec: q('rSec'), sup: q('rSup'), trl: q('rTrl'), low: q('rLow'), park: q('rPark'), comp: q('rComp'), msg: q('msg'), pv: q('pedalV'), pk: q('parkBtn'), tr: q('trailerBtn'), head: q('ctlHead') };
  let lastMsg = '';
  function updateReadouts() {
    const m = view;
    R.pri.textContent = String(Math.round(m.pri));
    R.sec.textContent = String(Math.round(m.sec));
    R.sup.textContent = `${Math.round(m.supply)} psi`;
    R.trl.textContent = `${Math.round(m.tTank)} psi`;
    R.low.classList.toggle('on', m.lowAir);
    R.park.classList.toggle('on', m.springAt('lr') > 0.5);
    R.comp.classList.toggle('on', m.loaded && m.rpm > 100);
    const own = ownModel();
    root.classList.toggle('own', !!own);
    R.head.textContent = practice.active ? 'Practice truck: its own air, the simulator truck is not touched' : own ? '' : 'Same truck as the gauges and controls above';
    if (own) {
      R.pv.textContent = `${Math.round(own.pedal * 100)}%`;
      if (fanT < 0 && document.activeElement !== pedal) pedal.value = String(Math.round(own.pedal * 100));
      R.pk.setAttribute('aria-pressed', String(own.parkIn));
      R.pk.querySelector('b')!.textContent = own.parkIn ? 'In · released' : 'Out · applied';
      R.tr.setAttribute('aria-pressed', String(own.trailerIn));
      R.tr.querySelector('b')!.textContent = own.trailerIn ? 'In · charged' : 'Out · exhausted';
      if (own.msg !== lastMsg) { R.msg.textContent = own.msg; lastMsg = own.msg; }
    }
    if (practice.active) { checkPass(); tickPractice(); }
  }

  // ---------------- loop ----------------
  let visible = true;
  new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); }).observe(stage);
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h;
    camera.fov = w < 600 ? 42 : 30;
    camera.updateProjectionMatrix();
  }
  let framed = false;
  const ro = new ResizeObserver(() => {
    resize();
    if (!framed && stage.clientWidth) { framed = true; const v = viewPose(viewName); camera.position.copy(v.pos); controls.target.copy(v.tgt); }
  });
  ro.observe(stage);

  labelMode = innerWidth < 720 ? 'pins' : 'plate';
  press('labelMode', labelMode); press('views', 'all');
  if (!reduced && !opts.embedded) { controls.autoRotate = true; tt.setAttribute('aria-pressed', 'true'); }

  let last = performance.now();
  let acc = 0;
  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || !stage.offsetParent) return;
    const own = ownModel();
    if (fanT >= 0 && own) {
      fanT += dt;
      const t = fanT;
      own.pedal = t < 0.5 ? t / 0.5 : t < 0.9 ? 1 : t < 1.3 ? 1 - (t - 0.9) / 0.4 : 0;
      pedal.value = String(Math.round(own.pedal * 100));
      if (t > 1.4) fanT = -1;
    }
    cur.step(dt);
    for (const a of B.anim) a(view, dt);
    updateGases();
    stepFlows(dt);
    stepVents(dt);
    if (practice.active) practice.paint(hoverPort, camera);
    stepBand();
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 0.9);
      const e = 1 - Math.pow(1 - tween.t, 3);
      camera.position.lerpVectors(tween.p0, tween.p1, e);
      controls.target.lerpVectors(tween.c0, tween.c1, e);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    renderer.render(scene, camera);
    renderLabels();
    renderPortTags();
    acc += dt;
    if (acc > 0.12) { acc = 0; updateReadouts(); updateLive(); updateValveLive(); }
  }
  select(null);
  renderPractice();
  paint();
  requestAnimationFrame(frame);
  return { local, sandbox, practice, select, focusPart, flyTo, goView, startPractice, stopPractice, camera, controls, portClick };
}
