// Anatomical air brake model: standalone preview page (anatomy/air-brakes.html).
// Not linked from the simulator or the website yet.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import '../design/tek.css';
import './anatomy.css';
import { AirModel, FAULTS, type FaultId } from './air-model';
import { AIR_SPEC } from '../engine/physics/airbrakes';
import { buildModel, type LineDef } from './model';
import { ALL_GLASS, CIRC, updateGases } from './kit';
import { PARTS, ORDER, SYS } from './info';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const m = new AirModel();
// open mid-use: engine idling, tanks charged, park brake set
m.supply = 118; m.pri = 116; m.sec = 115; m.loaded = true;

// ---------------- renderer ----------------
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
const HOME = { pos: new THREE.Vector3(5.2, 7.2, 11.8), tgt: new THREE.Vector3(0.95, 0.9, 0) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.tgt);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 0.6;
controls.maxDistance = 22;
controls.maxPolarAngle = Math.PI * 0.52;
controls.autoRotateSpeed = 0.35;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x101010, 0.3));
const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 9, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xbcd4ff, 0.5); rim.position.set(-6, 4, -7); scene.add(rim);
const fill = new THREE.PointLight(0xffffff, 0.2, 30); fill.position.set(1, 3, 0); scene.add(fill);

const B = buildModel(m);
scene.add(B.root);
// frame the whole base inside the space between the label gutters
const DIR = new THREE.Vector3(0.32, 0.52, 0.8).normalize();
const SPHERE = new THREE.Box3().setFromObject(B.root).getBoundingSphere(new THREE.Sphere());
function fitHome() {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
  const vf = THREE.MathUtils.degToRad(camera.fov);
  const usable = labelMode === 'plate' && w > 720 ? Math.max(0.5, 1 - (2 * Math.min(210, w * 0.2)) / w) : 0.96;
  const hf = 2 * Math.atan(Math.tan(vf / 2) * (w / h) * usable);
  const r = SPHERE.radius * 0.56;
  const dist = r / Math.sin(Math.min(vf, hf) / 2);
  HOME.tgt.copy(B.center);
  HOME.pos.copy(B.center).addScaledVector(DIR, dist);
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
const pMat = new THREE.PointsMaterial({ size: 0.05, map: ROUND, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false });
const points = new THREE.Points(pGeo, pMat);
points.frustumCulled = false;
points.renderOrder = 5;
scene.add(points);

function stepFlows(dt: number) {
  for (const f of flows) {
    const p = Math.max(0, f.l.p());
    const fl = m.flow[f.l.flow] ?? 0;
    const sp = Math.sign(fl) * Math.min(1.6, Math.sqrt(Math.abs(fl)) / 14);
    const bright = Math.min(1, p / 120) * (f.l.ghost ? 0.5 : 1);
    const moving = Math.abs(sp) > 0.02;
    for (let i = 0; i < f.n; i++) {
      let t = f.t[i];
      if (moving) { t += (sp * dt) / f.l.len * (0.8 + ((i * 37) % 10) / 25); t -= Math.floor(t); f.t[i] = t; }
      const x = t * 128, i0 = Math.floor(x), i1 = Math.min(128, i0 + 1), u = x - i0;
      const o = (f.off + i) * 3;
      for (let k = 0; k < 3; k++) pPos[o + k] = f.table[i0 * 3 + k] * (1 - u) + f.table[i1 * 3 + k] * u + f.jit[i * 3 + k];
      const b = bright * (moving ? 1 : 0.45);
      pCol[o] = f.col.r * b; pCol[o + 1] = f.col.g * b; pCol[o + 2] = f.col.b * b;
    }
    if (f.l.core && f.l.base) f.l.core.color.copy(DARK).lerp(f.l.base, 0.12 + Math.min(1, p / 120) * 0.88);
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}

// ---------------- exhaust puffs ----------------
const NV = 700;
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
  for (const [k, rate] of Object.entries(m.vent)) {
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
let selected: string | null = null;
let isolate = false;
let xray = 0.12;

function pickAt(ev: PointerEvent): string | null {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(pickables, false)[0];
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
    for (const o of rec.objs) o.traverse((c) => {
      const mm = c as THREE.Mesh;
      if (!mm.isMesh || mm.material === rec.pm.glass) return;
      c.visible = !dim || c.userData.noPick === true ? true : true;
    });
  }
  renderLabels();
}
let downAt = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; stopTurntable(); });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 5) return;
  const id = pickAt(e);
  select(id);
});
renderer.domElement.addEventListener('dblclick', () => { if (selected) focusPart(selected); });
let lastMove = 0;
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const now = performance.now(); if (now - lastMove < 40) return; lastMove = now;
  const id = pickAt(e);
  if (id !== hover) { hover = id; renderer.domElement.style.cursor = id ? 'pointer' : 'grab'; paint(); }
});

// camera tween
let tween: null | { t: number; p0: THREE.Vector3; p1: THREE.Vector3; c0: THREE.Vector3; c1: THREE.Vector3 } = null;
function flyTo(pos: THREE.Vector3, tgt: THREE.Vector3) {
  tween = { t: 0, p0: camera.position.clone(), p1: pos, c0: controls.target.clone(), c1: tgt };
  if (reduced) tween.t = 1;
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
const svgL = $('labels') as unknown as SVGSVGElement;
let labelMode: 'plate' | 'pins' | 'off' = innerWidth < 720 ? 'pins' : 'plate';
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
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    items.push({ id, n: PARTS[id].n, name: PARTS[id].short ?? PARTS[id].name, x, y, ly: y, side: x < W / 2 ? -1 : 1 });
  }
  let out = '';
  if (labelMode === 'pins') {
    for (const it of items) {
      const on = it.id === selected || it.id === hover;
      out += `<g class="pin${on ? ' on' : ''}" data-id="${it.id}"><circle cx="${it.x.toFixed(1)}" cy="${it.y.toFixed(1)}" r="10"/><text x="${it.x.toFixed(1)}" y="${(it.y + 0.5).toFixed(1)}">${it.n}</text></g>`;
    }
    svgL.innerHTML = out;
    return;
  }
  const gut = Math.min(210, W * 0.2);
  const gap = 19, top = 54, bot = H - 64;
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
      out += `<g class="lab${on ? ' on' : ''}" data-id="${it.id}">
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

// ---------------- side panel ----------------
const card = $('card');
function select(id: string | null) {
  selected = id;
  paint();
  for (const li of document.querySelectorAll<HTMLElement>('#key [data-id]')) li.classList.toggle('on', li.dataset.id === id);
  if (!id) {
    card.innerHTML = `<p class="hint">Click any part on the model, a label, or a number in the key to see what it does and how it works.</p>`;
    return;
  }
  const p = PARTS[id];
  const sys = SYS[p.sys];
  card.innerHTML = `
    <div class="cardHead"><span class="num">${p.n}</span><div><h2>${esc(p.name)}</h2><span class="chip c-${sys.col}">${esc(sys.name)}</span></div></div>
    <p class="what">${esc(p.what)}</p>
    <div class="live" id="live"></div>
    <h3>How it works</h3>
    <ol>${p.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>
    <h3>Check it</h3>
    <p>${esc(p.check)}</p>
    <div class="row"><button id="focusBtn">Zoom to part</button><button id="isoBtn" aria-pressed="${isolate}">${isolate ? 'Show everything' : 'Fade the rest'}</button></div>`;
  $('focusBtn').onclick = () => { stopTurntable(); focusPart(id); };
  $('isoBtn').onclick = () => { isolate = !isolate; select(id); };
  updateLive();
}
const fmt = (p: number) => `${Math.round(p)} psi`;
function liveText(id: string): string {
  const st = (w: 'lf' | 'rf' | 'lr' | 'rr') => m.stroke(w).toFixed(2) + ' in';
  switch (id) {
    case 'compressor': return m.rpm < 100 ? 'Stopped: engine off' : `${m.loaded ? 'Pumping' : 'Unloaded (turning, not pumping)'} · ${Math.round(m.rpm)} rpm`;
    case 'governor': return `${m.loaded ? 'Cut in' : 'Cut out'} · reads ${fmt(m.supply)} · cut-out ${m.faults.has('govStuck') ? 'never (stuck)' : AIR_SPEC.governorCutOut + ' psi'}`;
    case 'dryer': return m.purgeT > 0 ? 'Purging' : m.faults.has('purgeStuck') ? 'Purge valve leaking' : 'Drying';
    case 'wet': return `Supply ${fmt(m.supply)} · water ${Math.round(m.water * 100)}%`;
    case 'safety': return m.safetyOpen ? 'Blowing off' : `Closed · opens at ${AIR_SPEC.safetyValvePsi} psi`;
    case 'primary': return `Primary ${fmt(m.pri)}`;
    case 'secondary': return `Secondary ${fmt(m.sec)}`;
    case 'check': return `Supply ${fmt(m.supply)} → primary ${fmt(m.pri)} · secondary ${fmt(m.sec)}`;
    case 'drains': return m.drain ? 'Open' : 'Closed';
    case 'foot': return `Pedal ${Math.round(m.pedal * 100)}% · primary out ${fmt(m.ctlR)} · secondary out ${fmt(m.svcF)}`;
    case 'relay': return `Control ${fmt(m.ctlR)} · delivery ${fmt(m.svcR)}`;
    case 'qr': return `Front delivery ${fmt(m.svcF)}`;
    case 'service': return `${fmt(m.svcF)} · stroke L ${st('lf')} · R ${st('rf')} (limit 1.75)`;
    case 'spring': return `Service ${fmt(m.svcR)} · hold-off ${fmt(m.hold)} · ${m.spring > 0.95 ? 'spring applied' : m.spring > 0.05 ? 'spring dragging' : 'spring caged by air'} · stroke ${st('lr')}`;
    case 'slack': return `Strokes LF ${st('lf')} · RF ${st('rf')} · LR ${st('lr')} · RR ${st('rr')}`;
    case 'foundation': return m.stroke('lr') > 0.2 || m.stroke('lf') > 0.2 ? 'Shoes on the drums' : 'Released';
    case 'dc': return `Feeding from ${m.pri >= m.sec ? 'primary' : 'secondary'} · ${fmt(m.dash)}`;
    case 'park': return m.parkIn ? 'In: brakes released' : 'Out: spring brakes applied';
    case 'trailerValve': return m.trailerIn ? `In: trailer supply ${fmt(m.trailerSup)}` : 'Out: trailer line exhausted';
    case 'sbqr': return `Hold-off ${fmt(m.hold)}`;
    case 'tpv': return m.trailerSup > AIR_SPEC.tpvClosePsi ? 'Open' : 'Closed: trailer lines sealed off';
    case 'gladhands': return `Red ${fmt(m.trailerSup)} · blue ${fmt(m.trailerSvc)}`;
    case 'gauge': return `Green ${fmt(m.pri)} · red ${fmt(m.sec)}${m.lowAir ? ' · LOW AIR' : ''}`;
  }
  return '';
}
function updateLive() {
  const el = document.getElementById('live');
  if (el && selected) el.textContent = liveText(selected);
}

// key
$('key').innerHTML = ORDER.map((id) => {
  const p = PARTS[id];
  return `<li><button data-id="${id}"><span class="n">${p.n}</span><span class="dot c-${SYS[p.sys].col}"></span>${esc(p.name)}</button></li>`;
}).join('');
$('key').addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-id]');
  if (b) { select(b.dataset.id!); stopTurntable(); focusPart(b.dataset.id!); }
});

// faults
$('faults').innerHTML = FAULTS.map((f) => `<label class="fault"><input type="checkbox" value="${f.id}"><span><b>${esc(f.name)}</b><small>${esc(f.tell)}</small></span></label>`).join('');
$('faults').addEventListener('change', (e) => {
  const i = e.target as HTMLInputElement;
  if (i.checked) m.faults.add(i.value as FaultId); else m.faults.delete(i.value as FaultId);
});

// controls
const segs = (id: string, cb: (v: string) => void) => {
  const el = $(id);
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]'); if (!b) return;
    for (const x of el.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
    cb(b.dataset.v!);
  });
};
segs('engine', (v) => { m.engine = Number(v) as 0 | 1 | 2; });
segs('speed', (v) => { m.speed = Number(v); });
segs('labelMode', (v) => { labelMode = v as typeof labelMode; renderLabels(); });
for (const b of document.querySelectorAll<HTMLButtonElement>('#labelMode button')) b.setAttribute('aria-pressed', String(b.dataset.v === labelMode));
const pedal = $<HTMLInputElement>('pedal');
let fanT = -1;
pedal.addEventListener('input', () => { m.pedal = Number(pedal.value) / 100; fanT = -1; });
$('fan').onclick = () => { fanT = 0; };
$('parkBtn').onclick = () => { m.setPark(!m.parkIn); };
$('trailerBtn').onclick = () => { m.setTrailer(!m.trailerIn); };
const drain = $('drainBtn');
const drainOn = (on: boolean) => { m.drain = on; drain.setAttribute('aria-pressed', String(on)); };
drain.addEventListener('pointerdown', () => drainOn(true));
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) drain.addEventListener(ev, () => drainOn(false));
drain.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') drainOn(true); });
drain.addEventListener('keyup', () => drainOn(false));
const xr = $<HTMLInputElement>('xray');
xr.addEventListener('input', () => { xray = Number(xr.value) / 100; for (const g of ALL_GLASS) g.opacity = xray; paint(); });
$('home').onclick = () => { fitHome(); flyTo(HOME.pos.clone(), HOME.tgt.clone()); select(null); isolate = false; };
const tt = $('turn');
function stopTurntable() { controls.autoRotate = false; tt.setAttribute('aria-pressed', 'false'); }
tt.onclick = () => { controls.autoRotate = !controls.autoRotate; tt.setAttribute('aria-pressed', String(controls.autoRotate)); };
if (!reduced) { controls.autoRotate = true; tt.setAttribute('aria-pressed', 'true'); }

// readouts
const R = { pri: $('rPri'), sec: $('rSec'), sup: $('rSup'), gov: $('rGov'), low: $('rLow'), park: $('rPark'), msg: $('msg'), pv: $('pedalV'), pk: $('parkBtn'), tr: $('trailerBtn') };
let lastMsg = '';
function updateReadouts() {
  R.pri.textContent = String(Math.round(m.pri));
  R.sec.textContent = String(Math.round(m.sec));
  R.sup.textContent = `${Math.round(m.supply)} psi`;
  R.gov.textContent = m.rpm < 100 ? 'Engine off' : m.loaded ? 'Pumping' : 'Cut out';
  R.low.classList.toggle('on', m.lowAir);
  R.park.classList.toggle('on', m.spring > 0.5);
  R.pv.textContent = `${Math.round(m.pedal * 100)}%`;
  R.pk.setAttribute('aria-pressed', String(m.parkIn));
  R.pk.querySelector('b')!.textContent = m.parkIn ? 'In · released' : 'Out · applied';
  R.tr.setAttribute('aria-pressed', String(m.trailerIn));
  R.tr.querySelector('b')!.textContent = m.trailerIn ? 'In · charged' : 'Out · exhausted';
  if (m.msg !== lastMsg) { R.msg.textContent = m.msg; lastMsg = m.msg; }
}

// ---------------- loop ----------------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  camera.fov = w < 600 ? 42 : 30;
  camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(resize);
ro.observe(stage);
resize();
fitHome();
camera.position.copy(HOME.pos);
controls.target.copy(HOME.tgt);

let last = performance.now();
let acc = 0;
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (fanT >= 0) {
    fanT += dt;
    const t = fanT;
    m.pedal = t < 0.5 ? t / 0.5 : t < 0.9 ? 1 : t < 1.3 ? 1 - (t - 0.9) / 0.4 : 0;
    pedal.value = String(Math.round(m.pedal * 100));
    if (t > 1.4) fanT = -1;
  }
  m.step(dt);
  for (const a of B.anim) a(m, dt);
  updateGases();
  stepFlows(dt);
  stepVents(dt);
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
  acc += dt;
  if (acc > 0.12) { acc = 0; updateReadouts(); updateLive(); }
  requestAnimationFrame(frame);
}
select(null);
paint();
requestAnimationFrame(frame);
(window as unknown as { __air: AirModel }).__air = m;
(window as unknown as { __cam: unknown }).__cam = { camera, controls, flyTo, focusPart, select };
