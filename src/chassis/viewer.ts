// The suspension, steering and undercarriage lab viewer: the 3D chassis driven by the shared truck
// (window.simEngine): steer it, load it, drive it, hit a bump, dump the air springs, run the hands-on checks and
// put faults on it. The model is src/chassis/model3d.ts; the physics is src/engine/physics/chassis.ts.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import '../anatomy/anatomy.css';
import './chassis.css';
import { buildChassis, REST, type ChassisView } from './model3d';
import { ALL_GLASS, updateGases } from '../anatomy/kit';
import { PARTS, ORDER, SYS } from './info';
import { CHASSIS_SPEC, CHASSIS_CHECKS, CHASSIS_FAULTS, type SimEngine, type ChassisCheck } from '../engine';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const S = CHASSIS_SPEC;
const frac = (n: number) => {
  const s = n < 0 ? '−' : '';
  const x = Math.round(Math.abs(n) * 32);
  if (!x) return '0';
  let a = x, b = 32;
  while (a % 2 === 0 && b > 1) { a /= 2; b /= 2; }
  const w = Math.floor(a / b), r = a % b;
  return `${s}${w ? w + (r ? ' ' : '') : ''}${r ? `${r}/${b}` : ''}`;
};

export interface ChOpts { engine: () => SimEngine | null; embedded?: boolean }

const MARKUP = `
<div class="anx-main">
  <div class="ax-stage tek-screen" data-r="stage">
    <svg data-r="labels" class="ax-labels" aria-label="Part labels"></svg>
    <div class="ch-hud" data-r="hud"></div>
    <div class="ax-tools">
      <label class="ax-xr">X-ray <input data-r="xray" type="range" min="0" max="90" value="14" aria-label="Glass opacity"> Solid</label>
      <span class="ax-seg" data-r="labelMode" role="group" aria-label="Labels"><button data-v="plate">Plate</button><button data-v="pins">Pins</button><button data-v="off">Off</button></span>
      <span class="ax-seg" data-r="views" role="group" aria-label="Views"><button data-v="all">Whole chassis</button><button data-v="steer">Steering</button><button data-v="front">Front axle</button><button data-v="rear">Air ride</button><button data-v="fifth">Fifth wheel</button><button data-v="align">Alignment</button></span>
      <label class="ax-xr"><input data-r="exag" type="checkbox"> Exaggerate angles ×8</label>
    </div>
    <p class="ax-hint-stage">Drag to turn · scroll or pinch to zoom · click a part · ride height changes are drawn twice as large</p>
  </div>
  <aside class="ax-side">
    <section class="ax-ctl">
      <div class="ax-ctlHead">Same truck as every page: key, road speed and load are in Vehicle control above. Loaded means a trailer is on the fifth wheel.</div>
      <div class="ax-lab">Steering wheel <b data-r="swv">0°</b></div>
      <input data-r="steer" type="range" min="-700" max="700" step="5" value="0" aria-label="Steering wheel angle, left to right" style="width:100%">
      <div class="ax-row">
        <button data-r="left">Full left</button><button data-r="center">Centre</button><button data-r="right">Full right</button>
      </div>
      <div class="ax-row">
        <button data-r="bump">Hit a bump</button>
        <button data-r="dump" aria-pressed="false">Dump air springs</button>
      </div>
      <p class="ax-msg" data-r="msg" aria-live="polite"></p>
    </section>
    <section class="ax-sec">
      <h3>What the truck is doing</h3>
      <dl class="ch-pid" data-r="pid"></dl>
    </section>
    <section class="ax-card" data-r="card"></section>
    <section class="ax-sec">
      <h3>Hands-on checks</h3>
      <p class="ch-note">Each check reads the real truck: its parts, the faults on it and how it is being driven right now. Some only show something with the engine running or the truck moving.</p>
      <div class="ch-checks" data-r="checks"></div>
      <div class="ch-log" data-r="log"></div>
    </section>
    <details class="ax-sec" data-r="faultBox" open>
      <summary>Faults to try</summary>
      <p class="ch-note">Set one, then find it with the checks without looking at the glow. They are on the one truck, so the Whole truck page sees them too. For a scored mystery, start a job on the Whole truck page.</p>
      <div data-r="faults"></div>
    </details>
    <section class="ax-sec">
      <h3>Key</h3>
      <ol class="ax-key" data-r="key"></ol>
    </section>
    <p class="ax-foot">Specs are typical of a Class 8 tractor with a beam steer axle and trailing-arm air ride; always use the maker's numbers. Ride height, angles and slack are drawn larger than real so you can see them.</p>
  </aside>
</div>`;

export function createChassisLab(root: HTMLElement, opts: ChOpts) {
  root.classList.add('anx', 'chx');
  if (opts.embedded) root.classList.add('anx-embed');
  root.innerHTML = MARKUP;
  const q = <T extends HTMLElement = HTMLElement>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eng = opts.engine;

  // ---------------- renderer ----------------
  const stage = q('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 150);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.4;
  controls.maxDistance = 30;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x101010, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 9, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd4ff, 0.5); rim.position.set(-6, 4, -7); scene.add(rim);
  const grid = new THREE.GridHelper(16, 32, 0x1a1a22, 0x111116);
  grid.position.set(-1.5, 0, 0);
  scene.add(grid);

  const B = buildChassis();
  scene.add(B.root);

  // ---------------- views ----------------
  let labelMode: 'plate' | 'pins' | 'off' = 'plate';
  const VIEWS: Record<string, { box: THREE.Box3; dir: THREE.Vector3 }> = {
    all: { box: new THREE.Box3(new THREE.Vector3(-6, 0, -1.4), new THREE.Vector3(3.2, 2.1, 1.4)), dir: new THREE.Vector3(0.35, 0.5, 0.8) },
    steer: { box: new THREE.Box3(new THREE.Vector3(1.6, 0.3, -1.1), new THREE.Vector3(3.0, 1.3, 1.2)), dir: new THREE.Vector3(0.55, 0.62, 0.55) },
    front: { box: new THREE.Box3(new THREE.Vector3(1.4, 0.0, -1.3), new THREE.Vector3(3.0, 1.1, 1.3)), dir: new THREE.Vector3(1, 0.25, 0.25) },
    rear: { box: new THREE.Box3(new THREE.Vector3(-5.9, 0.2, -0.2), new THREE.Vector3(-3.2, 1.2, 1.4)), dir: new THREE.Vector3(0.25, 0.35, 1) },
    fifth: { box: new THREE.Box3(new THREE.Vector3(-5.2, 0.9, -0.7), new THREE.Vector3(-3.9, 1.5, 0.8)), dir: new THREE.Vector3(0.5, 0.75, 0.6) },
    align: { box: new THREE.Box3(new THREE.Vector3(-5.8, 0, -1.6), new THREE.Vector3(3.4, 0.4, 1.6)), dir: new THREE.Vector3(0.001, 1, 0.0005) },
  };
  let viewName = 'all';
  function viewPose(name: string) {
    const V = VIEWS[name];
    const sph = V.box.getBoundingSphere(new THREE.Sphere());
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    const vf = THREE.MathUtils.degToRad(camera.fov);
    const usable = labelMode === 'plate' && w > 720 ? Math.max(0.5, 1 - (2 * Math.min(210, w * 0.2)) / w) : 0.96;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * (w / h) * usable);
    const dist = (sph.radius * (name === 'all' ? 0.78 : name === 'align' ? 0.86 : 0.95)) / Math.sin(Math.min(vf, hf) / 2);
    return { pos: sph.center.clone().addScaledVector(V.dir.clone().normalize(), dist), tgt: sph.center.clone() };
  }
  let tween: null | { t: number; p0: THREE.Vector3; p1: THREE.Vector3; c0: THREE.Vector3; c1: THREE.Vector3 } = null;
  function flyTo(p: THREE.Vector3, tgt: THREE.Vector3) {
    tween = { t: 0, p0: camera.position.clone(), p1: p, c0: controls.target.clone(), c1: tgt };
    if (reduced) tween.t = 1;
  }
  let exagUser = false;
  function goView(name: string) {
    viewName = name;
    const v = viewPose(name);
    flyTo(v.pos, v.tgt);
    press('views', name);
    B.guides.visible = name === 'align';
    applyExag();
  }
  function applyExag() {
    B.exaggerate = exagUser || viewName === 'align' ? 8 : 1;
    q<HTMLInputElement>('exag').checked = B.exaggerate > 1;
  }
  function focusPart(id: string) {
    const rec = B.parts.get(id); if (!rec) return;
    const box = new THREE.Box3();
    for (const o of rec.objs) box.expandByObject(o);
    if (box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3());
    const sz = box.getSize(new THREE.Vector3()).length();
    const dist = Math.max(0.9, Math.min(6, sz * 1.6));
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.y < 0.25) dir.y = 0.35;
    dir.normalize();
    flyTo(c.clone().addScaledVector(dir, dist), c);
  }

  // ---------------- picking and highlighting ----------------
  const pickables: THREE.Object3D[] = [];
  B.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.part && !o.userData.noPick) pickables.push(o); });
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hover: string | null = null;
  let selected: string | null = null;
  let xray = 0.14;
  function setMouse(ev: PointerEvent | MouseEvent) {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
  }
  function visibleUp(o: THREE.Object3D | null): boolean { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; }
  function pickPart(): string | null {
    const hits = ray.intersectObjects(pickables, false).filter((h) => visibleUp(h.object));
    const solid = hits.find((h) => !['frame', 'engine'].includes(h.object.userData.part));
    const h = solid ?? hits[0];
    return h ? (h.object.userData.part as string) : null;
  }
  const lit = new Set<string>(); // fault parts glowing
  function paint() {
    for (const [id, rec] of B.parts) {
      const on = id === selected || id === hover;
      rec.pm.edge.color.set(on ? '#a8d4ff' : '#b3b3b3');
      rec.pm.edge.opacity = on ? 1 : 0.55;
      rec.pm.glass.opacity = id === selected ? Math.min(xray, 0.1) : xray;
      rec.pm.glass.emissive.set(on ? '#0b1b2e' : '#000000');
      for (const m of rec.mats) m.emissive.set(on ? '#12345a' : '#000000');
    }
    // faults set from this lab glow red on their part
    for (const [fault, ms] of B.faultMeshes) {
      const bad = lit.has(fault);
      for (const m of ms) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (!mat.emissive) continue;
        if (bad) { if (!m.userData.ownMat) { m.material = mat.clone(); m.userData.ownMat = true; } (m.material as THREE.MeshStandardMaterial).emissive.set('#7a120c'); }
        else if (m.userData.ownMat) (m.material as THREE.MeshStandardMaterial).emissive.set(hoverOf(m) ? '#12345a' : '#000000');
      }
    }
    renderLabels();
  }
  const hoverOf = (m: THREE.Object3D) => m.userData.part === selected || m.userData.part === hover;
  let downAt = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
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

  // ---------------- labels ----------------
  const svgL = q('labels') as unknown as SVGSVGElement;
  const tv = new THREE.Vector3();
  const SHOWN_IN: Record<string, string[] | undefined> = { frameCrack: [] };
  function renderLabels() {
    const W = stage.clientWidth, H = stage.clientHeight;
    svgL.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (labelMode === 'off') { svgL.innerHTML = ''; return; }
    const items: { id: string; n: number; name: string; x: number; y: number; ly: number; side: number }[] = [];
    for (const id of ORDER) {
      const rec = B.parts.get(id); if (!rec) continue;
      if (SHOWN_IN[id] && !lit.has('mech.frameRail')) continue;
      if (id === 'kingpinTrailer' && !(eng()?.state.driver.load !== 'bobtail')) continue;
      tv.copy(rec.anchor);
      B.root.localToWorld(tv);
      if (rec.group.parent === B.sprung) B.sprung.localToWorld(tv.copy(rec.anchor));
      tv.project(camera);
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
    if (g) select(g.getAttribute('data-id'));
  });
  svgL.addEventListener('pointerover', (e) => {
    const g = (e.target as Element).closest('[data-id]');
    const id = g ? g.getAttribute('data-id') : null;
    if (id !== hover) { hover = id; paint(); }
  });

  // ---------------- part card ----------------
  const card = q('card');
  function select(id: string | null) {
    selected = id && PARTS[id] ? id : null;
    paint();
    for (const li of root.querySelectorAll<HTMLElement>('[data-r="key"] [data-id]')) li.classList.toggle('on', li.dataset.id === selected);
    if (!selected) {
      card.innerHTML = `<p class="ax-hint">Click any part on the model, a label, or a number in the key to see what it does, how it works, and how to check it.</p>`;
      return;
    }
    const p = PARTS[selected];
    const sys = SYS[p.sys];
    card.innerHTML = `
      <div class="ax-cardHead"><span class="ax-num">${p.n}</span><div><h2>${esc(p.name)}</h2><span class="ax-chip c-${sys.col}">${esc(sys.name)}</span></div></div>
      <p class="ax-what">${esc(p.what)}</p>
      <div class="ax-live" data-r="live"></div>
      <h3>How it works</h3>
      <ol>${p.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>
      <h3>Check it</h3>
      <p>${esc(p.check)}</p>
      <div class="ax-row"><button data-r="focusBtn">Zoom to part</button></div>`;
    q('focusBtn').onclick = () => focusPart(selected!);
    updateLive();
  }
  function liveText(id: string): string {
    const e = eng(); if (!e) return '';
    const s = e.state, c = s.chassis;
    switch (id) {
      case 'steerWheel': case 'column': return `Wheel at ${Math.round(c.steerWheelDeg)}° · lash ${c.lashIn.toFixed(2)} in (limit ${S.maxLashIn}) · effort ${c.effortLb} lb`;
      case 'steeringGear': return s.running ? `Working pressure ${c.psPsi.toLocaleString('en-US')} psi · pump relief ${c.psReliefPsi.toLocaleString('en-US')} psi` : 'Engine off: no assist, it steers manually';
      case 'pitman': case 'dragLink': case 'steerArm': return `Road wheels L ${c.wheelDeg.l.toFixed(1)}° · R ${c.wheelDeg.r.toFixed(1)}°`;
      case 'tieRod': return `Total toe ${frac(c.toeIn)} in ${c.toeIn >= 0 ? 'in' : 'out'} · in a turn the inside wheel turns ${Math.abs(Math.abs(c.wheelDeg.l) - Math.abs(c.wheelDeg.r)).toFixed(1)}° more`;
      case 'knuckle': return `Caster L ${c.caster.l.toFixed(1)}° R ${c.caster.r.toFixed(1)}° · camber L ${c.camber.l.toFixed(2)}° R ${c.camber.r.toFixed(2)}° · kingpin play L ${c.kingpinPlayIn.l.toFixed(3)} R ${c.kingpinPlayIn.r.toFixed(3)} in`;
      case 'psPump': return s.running ? `${c.psGpm.toFixed(1)} gpm · relief ${c.psReliefPsi.toLocaleString('en-US')} psi · fluid ${c.psFluidPct}%` : 'Engine off: the pump isn\'t turning';
      case 'leafSpring': case 'axleF': return `Front frame height L ${c.frontHeightIn.l.toFixed(2)} in · R ${c.frontHeightIn.r.toFixed(2)} in`;
      case 'shock': return `Damping left: LF ${Math.round(c.damping.lf * 100)}% · RF ${Math.round(c.damping.rf * 100)}% · LR ${Math.round(c.damping.lr * 100)}% · RR ${Math.round(c.damping.rr * 100)}%`;
      case 'airSpring': return `Left ${c.springPsi.l.toFixed(0)} psi · right ${c.springPsi.r.toFixed(0)} psi${c.springsFlat ? ' · FLAT on the bumpers' : ''}`;
      case 'hcv': return `${{ fill: 'FILLING', hold: 'Holding', exhaust: 'EXHAUSTING' }[c.hcv]} · ride height ${c.rideHeightIn.toFixed(2)} in (spec ${S.rideHeightIn}) · arm ${c.hcvArmDeg.toFixed(0)}°`;
      case 'ppv': return c.suspFed ? `Open: supply ${Math.round(s.air.supplyPsi)} psi passes to the leveling valve` : `Closed: supply ${Math.round(s.air.supplyPsi)} psi`;
      case 'airLines': case 'supplyTank': return `Supply tank ${Math.round(s.air.supplyPsi)} psi · suspension using ${c.airUseScfm.toFixed(2)} scfm`;
      case 'trailingArm': case 'uBolt': case 'torqueRod': case 'axleR': return `Forward-rear axle out of square ${frac(c.axleSquareIn)} in · thrust angle ${c.thrustDeg.toFixed(2)}°`;
      case 'fifthWheel': case 'kingpinTrailer': return s.driver.load === 'bobtail' ? 'Bobtail: no trailer coupled' : `Slack at the kingpin ${frac(c.fifthSlackIn)} in (out of service over ${frac(S.fifthSlackMaxIn)})`;
      case 'wheelF': case 'wheelR': return `${Math.round(s.speedMph)} mph`;
    }
    return '';
  }
  function updateLive() {
    if (!selected) return;
    const el = root.querySelector('[data-r="live"]');
    if (el) { const t = liveText(selected); el.textContent = t; (el as HTMLElement).hidden = !t; }
  }

  // ---------------- key ----------------
  q('key').innerHTML = ORDER.filter((id) => id !== 'frameCrack').map((id) => {
    const p = PARTS[id];
    return `<li><button data-id="${id}"><span class="ax-n">${p.n}</span><span class="ax-dot c-${SYS[p.sys].col}"></span>${esc(p.name)}</button></li>`;
  }).join('');
  q('key').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-id]');
    if (b) { select(b.dataset.id!); focusPart(b.dataset.id!); }
  });

  // ---------------- controls ----------------
  const press = (r: string, v: string) => { for (const x of q(r).querySelectorAll<HTMLElement>('button')) x.setAttribute('aria-pressed', String(x.dataset.v === v)); };
  const segs = (r: string, cb: (v: string) => void) => {
    q(r).addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button[data-v]'); if (!b) return;
      press(r, b.dataset.v!);
      cb(b.dataset.v!);
    });
  };
  segs('labelMode', (v) => { labelMode = v as typeof labelMode; renderLabels(); });
  segs('views', (v) => goView(v));
  q<HTMLInputElement>('exag').addEventListener('change', (e) => { exagUser = (e.target as HTMLInputElement).checked; applyExag(); });
  const xr = q<HTMLInputElement>('xray');
  xr.addEventListener('input', () => {
    xray = Number(xr.value) / 100;
    for (const g of ALL_GLASS) g.opacity = xray;
    paint();
  });
  const msgEl = q('msg');
  const say = (s: string) => { msgEl.textContent = s; };
  const steer = q<HTMLInputElement>('steer');
  const setSteer = (deg: number) => {
    const e = eng(); if (!e) return;
    e.dispatch({ type: 'setSteer', deg });
    steer.value = String(-Math.round(e.state.chassis.steerWheelDeg));
  };
  steer.addEventListener('input', () => setSteer(-Number(steer.value)));
  q('left').onclick = () => setSteer(700);
  q('right').onclick = () => setSteer(-700);
  q('center').onclick = () => setSteer(0);
  // bump: the body oscillates on its springs; the shocks decide how fast it dies out
  const bump = { t: -1 };
  q('bump').onclick = () => {
    bump.t = 0;
    const c = eng()?.state.chassis;
    if (c && Math.min(c.damping.lf, c.damping.rf, c.damping.lr, c.damping.rr) < 0.5) say('Watch the corner with the worn shock: it keeps bouncing.');
    else say('Good shocks: the body settles in about one bounce.');
  };
  const dumpB = q('dump');
  dumpB.onclick = () => {
    const e = eng(); if (!e) return;
    const on = !e.state.chassis.dumped;
    const r = e.dispatch({ type: 'setDump', on });
    dumpB.setAttribute('aria-pressed', String(on));
    dumpB.textContent = on ? 'Refill air springs' : 'Dump air springs';
    say(r.text ?? (on ? 'Dump valve open: the leveling valve exhausts both sides and the frame comes down onto the bumpers (drivers do this to couple or uncouple a trailer).' : 'Dump valve closed: the leveling valve fills back to ride height (it needs supply air above the PPV\'s opening pressure).'));
  };

  // ---------------- checks ----------------
  const logEl = q('log');
  const log: { label: string; text: string }[] = [];
  q('checks').innerHTML = CHASSIS_CHECKS.map((c) => `<button data-c="${c.id}" title="${esc(c.needs ?? '')}">${esc(c.label)} <span>${c.minutes} min</span></button>`).join('');
  q('checks').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-c]'); if (!b) return;
    const en = eng(); if (!en) return;
    const c = CHASSIS_CHECKS.find((x) => x.id === b.dataset.c)!;
    const r = en.dispatch({ type: 'chassisCheck', check: c.id as ChassisCheck });
    log.unshift({ label: c.label, text: r.text ?? '' });
    log.length = Math.min(log.length, 12);
    logEl.innerHTML = log.map((l, i) => `<div class="${i === 0 ? 'new' : ''}"><b>${esc(l.label)}</b><p>${l.text}</p></div>`).join('');
  });

  // ---------------- faults ----------------
  const applied = new Map<string, string[]>();
  q('faults').innerHTML = CHASSIS_FAULTS.map((f) => `<label class="ax-fault"><input type="checkbox" value="${f.id}"><span><b>${esc(f.label)}</b><small>${esc(f.complaint)}</small></span></label>`).join('');
  q('faults').addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    const en = eng(); if (!en) return;
    const f = CHASSIS_FAULTS.find((x) => x.id === i.value)!;
    if (i.checked) applied.set(f.id, f.faults.map((spec) => en.dispatch({ type: 'injectFault', fault: spec }).faultId!));
    else { for (const id of applied.get(f.id) ?? []) en.dispatch({ type: 'removeFault', id }); applied.delete(f.id); }
  });
  function syncFaults() {
    const en = eng(); if (!en) return;
    // a reset of the truck takes them off
    const ids = new Set(en.faults.list().map((f) => f.id));
    for (const [k, v] of applied) if (!v.every((id) => ids.has(id))) { applied.delete(k); const cb = root.querySelector<HTMLInputElement>(`[data-r="faults"] input[value="${k}"]`); if (cb) cb.checked = false; }
    const parts = new Set<string>();
    for (const [k] of applied) for (const spec of CHASSIS_FAULTS.find((x) => x.id === k)!.faults) parts.add(spec.part);
    const sig = [...parts].sort().join('|');
    if (sig !== [...lit].sort().join('|')) { lit.clear(); parts.forEach((p) => lit.add(p)); paint(); }
  }

  // ---------------- readouts ----------------
  const pidEl = q('pid'), hud = q('hud'), swv = q('swv');
  function updateReadouts() {
    const e = eng(); if (!e) return;
    const s = e.state, c = s.chassis;
    const row = (k: string, v: string, warn = false) => `<dt>${k}</dt><dd class="${warn ? 'warn' : ''}">${v}</dd>`;
    const moving = s.speedMph > 20;
    const pullTxt = !moving ? 'drive to feel' : Math.abs(c.pullDeg) < 2 ? 'straight' : `pulls ${c.pullDeg > 0 ? 'right' : 'left'} (hold ${Math.round(Math.abs(c.pullDeg))}°)`;
    pidEl.innerHTML = [
      row('Road wheels L · R', `${c.wheelDeg.l.toFixed(1)}° · ${c.wheelDeg.r.toFixed(1)}°`),
      row('Steering lash', `${c.lashIn.toFixed(2)} in`, c.lashIn > S.maxLashIn),
      row('Steering effort', `${c.effortLb} lb`, c.effortLb > 15),
      row('P/S pump', s.running ? `${c.psGpm.toFixed(1)} gpm · ${c.psPsi.toLocaleString('en-US')} psi` : 'not turning', s.running && c.psGpm < S.psFlowGpm * 0.8),
      row('On the road', pullTxt, moving && Math.abs(c.pullDeg) > 4),
      row('Wander · shimmy', moving ? `${Math.round(c.wander * 100)}% · ${Math.round(c.shimmy * 100)}%` : '—', moving && (c.wander > 0.3 || c.shimmy > 0.25)),
      row('Toe (total)', `${frac(c.toeIn)} in ${c.toeIn >= 0 ? 'toe-in' : 'toe-out'}`, Math.abs(c.toeIn - S.toeInIn) > S.toeTolIn),
      row('Camber L · R', `${c.camber.l.toFixed(2)}° · ${c.camber.r.toFixed(2)}°`, Math.abs(c.camber.l - S.camberDeg) > S.camberTolDeg || Math.abs(c.camber.r - S.camberDeg) > S.camberTolDeg),
      row('Caster L · R', `${c.caster.l.toFixed(2)}° · ${c.caster.r.toFixed(2)}°`, Math.abs(c.caster.l - c.caster.r) > S.casterSplitMaxDeg),
      row('Thrust angle', `${c.thrustDeg.toFixed(2)}°`, Math.abs(c.thrustDeg) > S.thrustMaxDeg),
      row('Ride height (rear)', `${c.rideHeightIn.toFixed(2)} in`, Math.abs(c.rideErrIn) > S.rideTolIn * 2),
      row('Air springs L · R', `${c.springPsi.l.toFixed(0)} · ${c.springPsi.r.toFixed(0)} psi`, c.springsFlat),
      row('Leveling valve', { fill: 'filling', hold: 'holding', exhaust: 'exhausting' }[c.hcv], c.hcv !== 'hold'),
      row('Supply tank · PPV', `${Math.round(s.air.supplyPsi)} psi · ${c.suspFed ? 'open' : 'SHUT'}`, !c.suspFed),
      row('Front height L · R', `${c.frontHeightIn.l.toFixed(2)} · ${c.frontHeightIn.r.toFixed(2)} in`, Math.abs(c.frontHeightIn.l - c.frontHeightIn.r) > 0.4),
      row('Fifth wheel slack', s.driver.load === 'bobtail' ? 'no trailer' : `${frac(c.fifthSlackIn)} in`, s.driver.load !== 'bobtail' && c.fifthSlackIn > S.fifthSlackMaxIn),
    ].join('');
    swv.textContent = `${Math.round(c.steerWheelDeg)}°${c.steerWheelDeg > 2 ? ' left' : c.steerWheelDeg < -2 ? ' right' : ''}`;
    if (document.activeElement !== steer) steer.value = String(-Math.round(c.steerWheelDeg));
    hud.innerHTML = `<span class="ch-tag ${c.hcv}">Leveling valve · ${c.hcv}</span><span class="ch-tag">${s.driver.load === 'bobtail' ? 'Bobtail' : 'Loaded · trailer on'}</span><span class="ch-tag">${Math.round(s.speedMph)} mph</span>${c.dumped ? '<span class="ch-tag exhaust">Air springs dumped</span>' : ''}`;
    dumpB.setAttribute('aria-pressed', String(c.dumped));
    dumpB.textContent = c.dumped ? 'Refill air springs' : 'Dump air springs';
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
  }
  let framed = false;
  new ResizeObserver(() => {
    resize();
    if (!framed && stage.clientWidth) { framed = true; const v = viewPose(viewName); camera.position.copy(v.pos); controls.target.copy(v.tgt); }
  }).observe(stage);

  labelMode = innerWidth < 720 ? 'pins' : 'plate';
  press('labelMode', labelMode); press('views', 'all');
  const view: ChassisView = { ...REST, faults: new Set() };
  let last = performance.now();
  let acc = 0;
  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || !stage.offsetParent) return;
    const e = eng();
    if (e) {
      const s = e.state, c = s.chassis;
      let bF = 0, bR = 0;
      if (bump.t >= 0) {
        bump.t += dt;
        const w = 2 * Math.PI * 1.5;
        const zf = 0.06 + 0.3 * (c.damping.lf + c.damping.rf) / 2 - 0.06;
        const zr = 0.06 + 0.3 * (c.damping.lr + c.damping.rr) / 2 - 0.06;
        const tr = bump.t - 0.35; // the rear axle hits it a moment later
        bF = 0.05 * Math.exp(-Math.max(0.05, zf) * w * bump.t) * Math.sin(w * bump.t);
        bR = tr > 0 ? 0.05 * Math.exp(-Math.max(0.05, zr) * w * tr) * Math.sin(w * tr) : 0;
        if (bump.t > 6) bump.t = -1;
      }
      Object.assign(view, {
        wheelL: c.wheelDeg.l, wheelR: c.wheelDeg.r, steerWheelDeg: c.steerWheelDeg,
        camberL: c.camber.l, camberR: c.camber.r, casterL: c.caster.l, casterR: c.caster.r,
        frontL: c.frontHeightIn.l - S.frontHeightIn, frontR: c.frontHeightIn.r - S.frontHeightIn,
        rearL: c.rideErrIn, rearR: c.rideErrIn,
        hcv: c.hcv, hcvArmDeg: c.hcvArmDeg, springPsi: (c.springPsi.l + c.springPsi.r) / 2, supplyPsi: s.air.supplyPsi, suspFed: c.suspFed,
        axleSquareIn: c.axleSquareIn, fifthSlackIn: c.fifthSlackIn, trailer: s.driver.load !== 'bobtail', mph: s.speedMph, bumpF: bF, bumpR: bR,
        faults: lit,
      });
      // a leaking side sits a touch lower than the other
      if (c.springPsi.l < c.springPsi.r - 3) view.rearL = c.rideErrIn - 0.3;
      if (c.springPsi.r < c.springPsi.l - 3) view.rearR = c.rideErrIn - 0.3;
      B.update(view, dt);
      updateGases();
    }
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
    acc += dt;
    if (acc > 0.25) { acc = 0; syncFaults(); updateReadouts(); updateLive(); }
  }
  select(null);
  paint();
  updateReadouts();
  requestAnimationFrame(frame);
  return { select, focusPart, goView, camera, controls, setSteer, bump: () => q('bump').click() };
}
