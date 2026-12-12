// The whole truck in 3D: one model that every test on the Whole truck page runs on.
// It is the shared chassis (h3EnvChassis in app.ts) with the Tier 4 engine in its mounts, the electrical hardware
// (src/ui/truck-elec3d.ts: batteries, cables, ground strap, PDC, ECM and ABS feeds, CAN backbone, 9-pin), the air
// plumbing of the Air brakes page (ab3Build) and the driveline / air brake model of the Powertrain page
// (truck_driveline.glb). Same SimEngine as everything else, so it moves with the truck: the driveline turns, the
// air lines light with pressure, a broken belt is gone, a corroded strap turns green.
//
// One viewer is shared by the page's tabs. Its box moves into the `.wt3Slot` of the tab that is showing and the
// tab sets what is drawn on it:
//   diag / faults  every fault on the truck glows on its part (a job's own fault stays hidden until it's submitted)
//   meter          the multimeter's test points at the real terminals, the leads, the amp clamp and the meter itself
//   compress       valve cover off, injectors out, the gauge adapter in the cylinder being tested
//   scan           the data-link adapter on the 9-pin under the dash
import './truck3d.css';
import THREE from './three-global';
import { attachTruckModel, loadTruckModel, setGlow, setSeeInside, type TruckRig, type WheelKey } from './truck-model';
import { ab3Build, animateAirPlumbing, type AirParts } from './airbrakes';
import { stepDriveline } from './drivetrain';
import { shop } from './truck-diag';
import { ENGINE_SPOTS, type ElecInfo } from './truck-elec3d';
import { TRUCK_POINTS, type TruckPoint, type TruckClamp, type TruckMeterMode, type Fault } from '../engine';
import { SIGNAL } from '../design/palette';
import { targetOf, CIRCUIT_NAME, type Tgt } from './truck3d-targets';

export type Wt3Mode = 'diag' | 'faults' | 'meter' | 'compress' | 'scan';
type V3 = [number, number, number];
interface Viewer {
  init(): boolean; build(): void; show(): void; fly(p: THREE.Vector3, t: THREE.Vector3, now?: boolean): void; setCover(on: boolean): void;
  inited?: boolean; renderer?: THREE.WebGLRenderer; camera?: THREE.PerspectiveCamera; controls?: { target: THREE.Vector3 }; labels?: HTMLElement;
  labs: { el: HTMLElement; pos: THREE.Vector3; hide?: () => boolean }[];
}
const eng = () => window.simEngine;
const vv = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const TAB_MODE: Record<string, Wt3Mode> = { truck: 'diag', faults: 'faults', meter: 'meter', compress: 'compress', scan: 'scan' };
const CAMS: Record<Wt3Mode, [V3, V3]> = {
  diag: [[4.6, 3.6, 6.4], [-1.3, 0.9, 0]],
  faults: [[4.6, 3.6, 6.4], [-1.3, 0.9, 0]],
  meter: [[2.55, 2.25, 2.95], [1.15, 1.02, 0.55]],
  compress: [[2.25, 2.75, 1.55], [1.42, 1.72, 0.08]],
  scan: [[-0.38, 1.88, 1.28], [0.6, 1.62, 0.72]],
};
const RED = 0xff3b30, AMBER = 0xffb020;

export interface MeterView {
  mode: TruckMeterMode; red: TruckPoint | null; black: TruckPoint | null; clamp: TruckClamp | null;
  isolated: boolean; cranking: boolean; text: string;
}
export interface CompView { setup: boolean; cyl: number; dry: (number | null)[]; wet: (number | null)[]; needle: number; low: boolean[] }

const W = {
  mode: 'diag' as Wt3Mode,
  V: null as Viewer | null,
  g: null as THREE.Group | null,
  elec: null as ElecInfo | null,
  rig: null as TruckRig | null,
  air: null as AirParts | null,
  overlay: null as THREE.Group | null,
  spots: new Map<string, THREE.Mesh[]>(),
  base: new Map<THREE.Mesh, THREE.Material>(),
  glowMat: new Map<string, THREE.Material>(),
  glowOn: new Map<string, number>(),
  wheels: {} as Partial<Record<WheelKey, THREE.Vector3>>,
  injectors: null as THREE.Object3D | null,
  engine: null as THREE.Object3D | null,
  belt: null as THREE.Object3D | null,
  meter: null as MeterView | null,
  comp: null as CompView | null,
  showFaults: true,
  seeInside: false,
  labels: true,
  faultSig: '',
  overlaySig: '',
  drive: { ang: {}, wh: {} } as { ang: Record<string, number>; wh: Partial<Record<WheelKey, number>> },
  last: 0,
  tick: 0,
  lcd: null as null | { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; text: string },
  gauge: null as null | { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; psi: number },
  faultLabs: [] as { el: HTMLElement; pos: THREE.Vector3 }[],
  sel: null as string | null,
  labSig: '',
};
const pickers: ((id: string) => boolean | void)[] = [];

// ---------------- the box, its toolbar and info strip ----------------
const box = document.createElement('div');
box.className = 'v3box wt3box';
box.id = 'wt3d';
box.innerHTML = `
<div class="wt3Bar">
  <button data-a="home">Reset view</button>
  <button data-a="inside">See inside</button>
  <button data-a="labels" class="on">Labels</button>
  <button data-a="faults" class="on">Faults on model</button>
</div>
<div class="wt3Mode" id="wt3Mode"></div>
<div class="wt3Info" id="wt3Info"></div>
<div class="wt3Hint">Drag to turn · right-drag or Shift+drag to pan · scroll to zoom · click a part</div>`;

// ---------------- part names (for the info strip and the fault labels) ----------------
const NAME: Record<string, string> = {
  'eng:alternator': 'Alternator', 'eng:starter': 'Starter motor', 'eng:ecm': 'Engine ECM', 'eng:belt': 'Accessory belt', 'eng:waterPump': 'Water pump',
  'eng:airComp': 'Air compressor', 'eng:turbo': 'VGT turbocharger', 'eng:injectors': 'Injectors', 'eng:pistons': 'Pistons and rings', 'eng:headGasket': 'Head gasket',
  'eng:valves': 'Valves', 'eng:rockers': 'Rockers and lash', 'eng:camshaft': 'Camshaft', 'eng:mainBearings': 'Main bearings', 'eng:oilPump': 'Oil pump',
  'eng:oilPan': 'Oil pan', 'eng:intakeManifold': 'Intake manifold', 'eng:egr': 'EGR cooler and valve', 'eng:block': 'Cylinder block', 'eng:head': 'Cylinder head',
  'eng:valveCover': 'Valve cover', 'eng:harness': 'Engine harness', 'eng:fuel': 'Fuel system', 'eng:fuelFilter': 'Fuel filter', 'eng:oilModule': 'Oil module',
  'eng:flywheelHousing': 'Flywheel housing', 'eng:frontCover': 'Front cover', 'eng:damper': 'Vibration damper', 'eng:acComp': 'A/C compressor',
  'el:batteryBox': 'Battery box', 'el:batt1': 'Battery 1', 'el:batt2': 'Battery 2', 'el:batt3': 'Battery 3', 'el:batt4': 'Battery 4',
  'el:batCable': 'Battery main + cable', 'el:negCable': 'Battery main ground cable', 'el:starterCable': 'Starter cable', 'el:altCable': 'Alternator output cable',
  'el:strap': 'Engine ground strap', 'el:junction': 'B+ junction stud', 'el:pdc': 'Power distribution box', 'el:ecmFuse': 'ECM fuse', 'el:absFuse': 'ABS fuse',
  'el:ecmPlug': 'ECM power connector', 'el:absEcu': 'ABS ECU', 'el:absPlug': 'ABS ECU connector', 'el:canBus': 'CAN backbone (J1939)',
  'el:canTermRear': 'CAN terminator (rear, past the ABS ECU)', 'el:canStubTcm': 'CAN stub to the TCM', 'el:canStubAbs': 'CAN stub to the ABS ECU', 'el:canStubEcm': 'CAN branch to the ECM', 'el:dash': 'Lower dash', 'el:canTermEng': 'CAN terminator (engine)', 'el:ninePin': '9-pin diagnostic connector',
  compressor: 'Air compressor', governor: 'Governor', dryer: 'Air dryer', supply: 'Supply (wet) tank', primary: 'Primary tank', secondary: 'Secondary tank',
  foot: 'Foot valve', park: 'Park control valve', relay: 'Relay valve', qr: 'Quick release valve', frontCh: 'Front service chamber', springCh: 'Spring brake chamber',
  slack: 'Slack adjuster', absValve: 'ABS modulator valve', hoses: 'Brake hoses', scam: 'S-cam brake', wheelend: 'Wheel end', steer: 'Steer axle',
  clutch: 'Clutch', mainbox: 'Transmission (TCM on top)', range: 'Range cylinder', input: 'Input shaft', output: 'Output shaft', driveshaft: 'Driveshaft',
  ujoint: 'U-joint', carrier: 'Carrier bearing', iad: 'Inter-axle differential', ringpinion: 'Forward-rear ring and pinion', diff: 'Rear-rear differential',
  axleshaft: 'Axle shaft',
  'ch:steeringGear': 'Steering gear', 'ch:pitman': 'Pitman arm', 'ch:dragLink': 'Drag link', 'ch:steerArm': 'Steering arm', 'ch:tieRod': 'Tie rod (cross tube)',
  'ch:knuckle': 'Knuckles and kingpins', 'ch:psPump': 'Power steering pump', 'ch:column': 'Steering column', 'ch:steerWheel': 'Steering wheel',
  'ch:leafSpring': 'Front leaf springs', 'ch:shock': 'Shock absorbers', 'ch:trailingArm': 'Trailing arms', 'ch:uBolt': 'U-bolts', 'ch:torqueRod': 'Torque rods',
  'ch:airSpring': 'Air springs', 'ch:hcv': 'Leveling valve', 'ch:ppv': 'Suspension pressure protection valve', 'ch:airLines': 'Suspension air lines',
  'ch:crossmember': 'Crossmember', 'ch:frameCrack': 'Left frame rail', 'ch:fifthWheel': 'Fifth wheel',
};
const SYS_OF = (id: string) => (id.startsWith('eng:') ? 'Engine' : id.startsWith('el:') ? 'Electrical' : id.startsWith('ch:') ? 'Suspension & steering' : ['clutch', 'mainbox', 'range', 'input', 'output', 'driveshaft', 'ujoint', 'carrier', 'iad', 'ringpinion', 'diff', 'axleshaft'].includes(id) ? 'Powertrain' : 'Brakes');
const BRAKE_WHEEL: Record<'lf' | 'rf' | 'lr' | 'rr', WheelKey> = { lf: 'sL', rf: 'sR', lr: 'fL', rr: 'fR' };

// ---------------- building ----------------
function extra(g: THREE.Group, V: Viewer): Record<string, never> {
  W.g = g;
  W.elec = (g.userData.elec as ElecInfo) ?? null;
  W.spots.clear();
  W.base.clear();
  W.glowOn.clear();
  W.faultSig = '';
  W.overlaySig = '';
  W.labSig = '';
  W.rig = null;
  W.air = ab3Build(g);
  W.injectors = null;
  W.belt = null;
  W.engine = g.getObjectByName('tier4Engine') ?? null;
  // engine parts and sensors become pickable by their component id
  g.traverse((o) => {
    const u = o.userData;
    if (u.comp && !u.spot) u.spot = 'eng:' + u.comp;
    if (u.t4sensor) {
      let p: THREE.Object3D | null = o;
      while (p && !p.userData.sensor) p = p.parent;
      (p ?? o).userData.spot = 'sn:' + u.t4sensor;
    }
    if (u.comp === 'injectors') W.injectors = o;
    if (u.comp === 'belt') W.belt = o;
  });
  // the engine harness is drawn by the multimeter's harness levels; here the truck's own hardware is enough
  g.traverse((o) => { if (o.userData.t4harness) o.visible = false; });
  hideInternals(g);
  indexSpots(g);
  W.overlay = new THREE.Group();
  W.overlay.name = 'wt3Overlay';
  g.add(W.overlay);
  loadTruckModel().then((src) => {
    if (W.g !== g || (W.rig && W.rig.root.parent === g)) return;
    W.rig = attachTruckModel(g, src, V.renderer);
    g.traverse((o) => { if (o.userData.crude) o.visible = false; });
    W.rig.root.traverse((o) => { if (o.userData.wheel && !W.wheels[o.userData.wheel as WheelKey]) W.wheels[o.userData.wheel as WheelKey] = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); });
    W.faultSig = '';
  }).catch(() => undefined);
  addPointLabels(V);
  applyMode(false);
  return {};
}
// Engine parts that sit fully inside a case on the whole truck (pistons in the block, crank in the pan, an
// alternator's rotor in its housing...; the cam stays, its rear gear shows). They can't be seen from outside, but they cost a quarter of the engine's
// triangles and a few hundred draw calls, so this viewer leaves them out. Rockers and valve springs are only under
// the valve cover: they come back whenever the cover is off (compression test, See inside). The Engine lab's own
// viewers (teardown, X-ray) are separate copies and keep everything.
const ENCLOSED = new Set(['pistons', 'crankshaft', 'liners', 'oilPump', 'mainCaps', 'mainBearings', 'flywheel']);
const UNDER_COVER = new Set(['rockers', 'valves']);
const ENCLOSED_SUB = new Set(['tBearings', 'tShaft', 'tNozzle', 'aStator', 'aRotor', 'aRectifier', 'aRegulator', 'stArmature', 'stBrushes', 'stGears',
  'stPlunger', 'stLever', 'acPistons', 'acSwash', 'acValve', 'acpCrank', 'acpPiston', 'acpValves', 'wpImpeller', 'wpSeal', 'wpShaft']);
function hideInternals(g: THREE.Group): void {
  const eng = g.getObjectByName('tier4Engine');
  if (!eng) return;
  eng.traverse((o) => {
    const u = o.userData;
    if ((u.comp && ENCLOSED.has(u.comp)) || (u.sub && ENCLOSED_SUB.has(u.sub))) o.visible = false;
    else if (u.comp && UNDER_COVER.has(u.comp) && !u.sensor) u.inside = true;
  });
}
function indexSpots(g: THREE.Group): void {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    let p: THREE.Object3D | null = m;
    while (p && !p.userData.spot) p = p.parent;
    if (!p) return;
    const id = p.userData.spot as string;
    if (!W.spots.has(id)) W.spots.set(id, []);
    W.spots.get(id)!.push(m);
  });
}
function centerOf(ids: string[]): THREE.Vector3 | null {
  const b = new THREE.Box3();
  let any = false;
  for (const id of ids) {
    if (W.rig?.picks.has(id)) for (const m of W.rig.picks.get(id)!) { b.expandByObject(m); any = true; }
    for (const m of W.spots.get(id) ?? []) { if (m.visible) { b.expandByObject(m); any = true; } }
    if (any) break;
  }
  return any ? b.getCenter(new THREE.Vector3()) : null;
}

// ---------------- labels for the meter points and the cylinders ----------------
const PT_SHORT: Record<TruckPoint, string> = {
  bp: 'BANK +', bn: 'BANK −', b1: 'BATT 1 +', b2: 'BATT 2 +', b3: 'BATT 3 +', b4: 'BATT 4 +', sb: 'STARTER B+', sg: 'STARTER HOUSING',
  ab: 'ALT B+', ag: 'ALT CASE', fr: 'FRAME GND', ep: 'ECM PWR', eg: 'ECM GND', xp: 'ABS PWR', xg: 'ABS GND', nA: '9-PIN A', nB: '9-PIN B', nC: '9-PIN C', nD: '9-PIN D',
};
const CL_SHORT: Record<TruckClamp, string> = { batCable: 'CLAMP · BATTERY CABLE', starterCable: 'CLAMP · STARTER CABLE', altCable: 'CLAMP · ALT CABLE', strap: 'CLAMP · GROUND STRAP' };
// tag offsets (m) so tags on terminals a few cm apart don't sit on top of each other
const LAB_UP: Partial<Record<TruckPoint, number>> = { bp: 0.13, bn: 0.13, b1: 0.03, b2: 0.03, b3: 0.07, b4: 0.07, nA: 0.17, nB: 0.12, nC: 0.07, nD: 0.02, ep: 0.05, eg: -0.01, xp: 0.06, xg: 0.02 };
function addPointLabels(V: Viewer): void {
  const E = W.elec;
  if (!E || !V.labels) return;
  for (const p of TRUCK_POINTS) {
    const d = document.createElement('div');
    d.className = 'h3lab wt3Pt';
    d.dataset.pt = p.id;
    d.textContent = PT_SHORT[p.id];
    d.title = p.name;
    d.addEventListener('click', (ev) => { ev.stopPropagation(); firePick('pt:' + p.id); });
    V.labels.appendChild(d);
    V.labs.push({ el: d, pos: E.points[p.id].clone().add(E.normals[p.id].clone().multiplyScalar(0.03)).add(new THREE.Vector3(0, LAB_UP[p.id] ?? 0, 0)), hide: () => W.mode !== 'meter' || !W.labels || W.meter?.mode === 'amps' });
  }
  for (const id of Object.keys(E.clamps) as TruckClamp[]) {
    const d = document.createElement('div');
    d.className = 'h3lab wt3Pt wt3Cl';
    d.dataset.cl = id;
    d.textContent = CL_SHORT[id];
    d.addEventListener('click', (ev) => { ev.stopPropagation(); firePick('el:' + id); });
    V.labels.appendChild(d);
    V.labs.push({ el: d, pos: E.clamps[id].at.clone().add(new THREE.Vector3(0, id === 'strap' ? -0.06 : id === 'batCable' ? 0.03 : 0.05, 0)), hide: () => W.mode !== 'meter' || W.meter?.mode !== 'amps' || !W.labels });
  }
  ENGINE_SPOTS.cylinders.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'h3lab wt3Cyl';
    d.dataset.cyl = String(i + 1);
    d.textContent = `CYL ${i + 1}`;
    d.addEventListener('click', (ev) => { ev.stopPropagation(); firePick('cyl:' + (i + 1)); });
    V.labels!.appendChild(d);
    V.labs.push({ el: d, pos: vv(c).add(new THREE.Vector3(0, 0.1, 0.1)), hide: () => W.mode !== 'compress' });
  });
  W.faultLabs = [];
}
function firePick(id: string): void {
  for (const f of pickers) if (f(id)) return;
  info(id);
}

// ---------------- info strip ----------------
function info(id: string | null): void {
  W.sel = id;
  const el = document.getElementById('wt3Info')!;
  if (!id || id.startsWith('pt:') || id.startsWith('cyl:')) {
    el.innerHTML = '';
    return;
  }
  const name = id.startsWith('sn:') ? CIRCUIT_NAME[id.slice(3)] : NAME[id] ?? id.replace(/^\w+:/, '');
  const f = shownFaults().filter((x) => x.t.ids.includes(id));
  el.innerHTML = `<b>${name}</b> <span class="muted">· ${id.startsWith('sn:') ? 'Engine sensor' : SYS_OF(id)}</span>${f.length ? ` <span class="wt3Bad">${f.map((x) => x.t.name + ' · ' + x.f.kind).join(', ')}</span>` : ''}`;
}

// ---------------- faults on the model ----------------
function shownFaults(): { f: Fault; t: Tgt }[] {
  const e = eng();
  if (!e || !W.showFaults) return [];
  const hidden = new Set(shop.hiddenFaultIds());
  const out: { f: Fault; t: Tgt }[] = [];
  for (const f of e.faults.list()) {
    if (!f.present || hidden.has(f.id)) continue;
    const t = targetOf(f.part);
    if (t) out.push({ f, t });
  }
  return out;
}
function hiMat(m: THREE.Material, color: number): THREE.Material {
  const key = `${m.uuid}:${color}`;
  let c = W.glowMat.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!c) {
    c = (m as THREE.MeshStandardMaterial).clone();
    c.emissive = new THREE.Color(color);
    c.emissiveIntensity = 0.7;
    W.glowMat.set(key, c);
  }
  return c;
}
function glowSpot(id: string, color: number | null): void {
  if (W.rig?.picks.has(id)) {
    setGlow(W.rig, { [id]: color });
    return;
  }
  for (const m of W.spots.get(id) ?? []) {
    if (!W.base.has(m)) W.base.set(m, m.material as THREE.Material);
    const b = W.base.get(m)!;
    m.material = color === null || !(b as THREE.MeshStandardMaterial).isMeshStandardMaterial ? b : hiMat(b, color);
  }
}
function renderFaults(): void {
  const e = eng();
  if (!e || !W.g || !W.V?.labels) return;
  const F = e.faults;
  // physical evidence, always there to find: a broken belt is gone, a corroded strap is green, a bad battery is swollen
  if (W.belt) W.belt.visible = !F.has('mech.beltDrive', 'damaged');
  if (W.elec) {
    const bad = !!F.has('mech.groundStrap');
    W.elec.strapMat.color.set(bad ? 0x5f8f6a : 0xffffff);
    W.elec.strapMat.roughness = bad ? 0.95 : 0.45;
    W.elec.parts.batt4.scale.set(1, 1, F.has('mech.batteries', 'damaged') ? 1.06 : 1);
  }
  const list = W.mode === 'diag' || W.mode === 'faults' ? shownFaults() : [];
  const sig = list.map((x) => x.f.id + x.f.part).join('|') + (W.rig ? 'R' : '') + W.mode;
  if (sig === W.faultSig) return;
  W.faultSig = sig;
  for (const id of W.glowOn.keys()) glowSpot(id, null);
  W.glowOn.clear();
  W.faultLabs.forEach((L) => L.el.remove());
  W.V.labs = W.V.labs.filter((L) => !W.faultLabs.some((x) => x.el === L.el));
  W.faultLabs = [];
  const placed: THREE.Vector3[] = [];
  for (const { f, t } of list) {
    const color = f.kind === 'drift' || f.kind === 'addedOhms' ? AMBER : RED;
    for (const id of t.ids) {
      glowSpot(id, color);
      W.glowOn.set(id, color);
    }
    let pos: THREE.Vector3 | null = null;
    if (t.cyl) pos = vv(ENGINE_SPOTS.cylinders[t.cyl - 1]).add(new THREE.Vector3(0, 0.12, 0.16));
    else if (t.wheel && W.wheels[BRAKE_WHEEL[t.wheel]]) pos = W.wheels[BRAKE_WHEEL[t.wheel]]!.clone().add(new THREE.Vector3(0, 0.62, 0));
    else pos = centerOf(t.ids);
    if (!pos) continue;
    // stack tags that would land on top of each other
    const near = placed.filter((q) => q.distanceTo(pos!) < 0.45).length;
    placed.push(pos.clone());
    pos.y += near * 0.14;
    const d = document.createElement('div');
    d.className = 'h3lab wt3Fault';
    d.textContent = `${t.name} · ${f.kind}${t.wheel ? ' · ' + t.wheel.toUpperCase() : ''}`;
    d.addEventListener('click', () => { W.V?.fly(pos!.clone().add(new THREE.Vector3(1.4, 1.1, 1.8)), pos!.clone()); info(t.ids[0]); });
    W.V.labels.appendChild(d);
    const L = { el: d, pos: pos.clone().add(new THREE.Vector3(0, 0.08, 0)), hide: () => !(W.mode === 'diag' || W.mode === 'faults') };
    W.V.labs.push(L);
    W.faultLabs.push(L);
  }
  (W.V as Viewer & { labsDirty?: boolean }).labsDirty = true;
  const n = list.length;
  const hiddenN = shop.hiddenFaultIds().length;
  const legend = document.getElementById('wt3Mode');
  if (legend && (W.mode === 'diag' || W.mode === 'faults')) {
    legend.innerHTML = !W.showFaults ? 'Faults hidden on the model'
      : n ? `<i class="wt3Dot r"></i>${n} fault${n > 1 ? 's' : ''} on the truck${hiddenN ? ' · the job\'s fault stays hidden' : ''}`
      : hiddenN ? 'Job open: its fault is hidden. Find it with the tools.' : '<i class="wt3Dot g"></i>No faults set on the truck';
  }
}

// ---------------- tools drawn on the truck ----------------
const tmat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.5, ...o });
function probe(col: number, at: THREE.Vector3, n: THREE.Vector3): { g: THREE.Group; tail: THREE.Vector3 } {
  const g = new THREE.Group();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0008, 0.03, 8), tmat(0xd0d4da, { metalness: 0.9, roughness: 0.25 }));
  tip.position.set(0, 0.015, 0);
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16), tmat(col));
  guard.position.set(0, 0.032, 0);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0055, 0.1, 16), tmat(col, { roughness: 0.4 }));
  handle.position.set(0, 0.085, 0);
  g.add(tip, guard, handle);
  g.quaternion.copy(q);
  g.position.copy(at);
  return { g, tail: at.clone().add(n.clone().multiplyScalar(0.14)) };
}
function leadTube(a: THREE.Vector3, b: THREE.Vector3, col: number): THREE.Mesh {
  const midp = a.clone().lerp(b, 0.5);
  midp.y = Math.min(a.y, b.y) - 0.12;
  const c = new THREE.CatmullRomCurve3([a, a.clone().add(new THREE.Vector3(0, 0.08, 0.08)), midp, b]);
  return new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.0035, 6, false), tmat(col, { roughness: 0.7 }));
}
function lcdCanvas(text: string): void {
  if (!W.lcd) return;
  const c = W.lcd.cv.getContext('2d')!;
  c.fillStyle = '#0b120c';
  c.fillRect(0, 0, 256, 112);
  c.fillStyle = SIGNAL.green.lt;
  c.font = '600 46px "IBM Plex Mono", monospace';
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText(text, 240, 60);
  W.lcd.tex.needsUpdate = true;
  W.lcd.text = text;
}
function meterBody(at: THREE.Vector3): { g: THREE.Group; jackR: THREE.Vector3; jackB: THREE.Vector3 } {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.19), tmat(0x1c1d20));
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.2), tmat(0x8a5c0a, { roughness: 0.8 }));
  boot.position.y = -0.004;
  g.add(boot, body);
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 112;
  const tex = new THREE.CanvasTexture(cv);
  W.lcd = { cv, tex, text: '' };
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.035), new THREE.MeshBasicMaterial({ map: tex }));
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.set(0, 0.0115, -0.05);
  g.add(lcd);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 24), tmat(0x2a2b2f));
  dial.position.set(0, 0.014, 0.02);
  g.add(dial);
  const jr = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 10), tmat(0xc0281e));
  jr.position.set(-0.025, 0.013, 0.075);
  const jb = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 10), tmat(0x111111));
  jb.position.set(0.025, 0.013, 0.075);
  g.add(jr, jb);
  g.position.copy(at);
  g.rotation.y = 0.52; // face the meter's camera
  g.scale.setScalar(1.7); // drawn larger than life so the display reads from the default view
  g.updateMatrixWorld(true);
  return { g, jackR: jr.getWorldPosition(new THREE.Vector3()), jackB: jb.getWorldPosition(new THREE.Vector3()) };
}
function clampModel(at: THREE.Vector3, dir: THREE.Vector3): { g: THREE.Group; tail: THREE.Vector3 } {
  const g = new THREE.Group();
  const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 10, 28, Math.PI * 1.75), tmat(0xffb020, { roughness: 0.45 }));
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02), tmat(0x1c1d20));
  arm.position.set(0, -0.09, 0);
  g.add(jaw, arm);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
  g.position.copy(at);
  g.updateMatrixWorld(true);
  return { g, tail: arm.localToWorld(new THREE.Vector3(0, -0.06, 0)) };
}
function gaugeCanvas(psi: number): void {
  if (!W.gauge) return;
  const c = W.gauge.cv.getContext('2d')!;
  const r = 120;
  c.fillStyle = '#0d0d0f';
  c.beginPath(); c.arc(128, 128, 126, 0, Math.PI * 2); c.fill();
  const a0 = (-225 * Math.PI) / 180, a1 = (45 * Math.PI) / 180;
  const ang = (p: number) => a0 + (a1 - a0) * Math.min(1, Math.max(0, p / 600));
  c.lineWidth = 10;
  c.strokeStyle = SIGNAL.red.dk; c.beginPath(); c.arc(128, 128, r - 14, ang(0), ang(300)); c.stroke();
  c.strokeStyle = SIGNAL.green.dk; c.beginPath(); c.arc(128, 128, r - 14, ang(300), ang(460)); c.stroke();
  c.strokeStyle = '#cccccc'; c.lineWidth = 3;
  for (let p = 0; p <= 600; p += 100) {
    const a = ang(p);
    c.beginPath(); c.moveTo(128 + Math.cos(a) * (r - 4), 128 + Math.sin(a) * (r - 4)); c.lineTo(128 + Math.cos(a) * (r - 24), 128 + Math.sin(a) * (r - 24)); c.stroke();
  }
  c.fillStyle = '#e6e6e6';
  c.font = '600 22px "IBM Plex Mono", monospace';
  c.textAlign = 'center';
  c.fillText(`${Math.round(psi)} PSI`, 128, 190);
  const a = ang(psi);
  c.strokeStyle = SIGNAL.red.base; c.lineWidth = 5;
  c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * (r - 20), 128 + Math.sin(a) * (r - 20)); c.stroke();
  W.gauge.tex.needsUpdate = true;
  W.gauge.psi = psi;
}
function rebuildOverlay(): void {
  const O = W.overlay, E = W.elec;
  if (!O || !E) return;
  const M = W.meter, C = W.comp;
  const sig = W.mode === 'meter' && M ? `m|${M.mode}|${M.red}|${M.black}|${M.clamp}|${M.isolated}`
    : W.mode === 'compress' && C ? `c|${C.setup}|${C.cyl}` : W.mode;
  if (sig === W.overlaySig) return;
  W.overlaySig = sig;
  while (O.children.length) O.remove(O.children[0]);
  W.lcd = null;
  W.gauge = null;
  // battery box: lid off, links and main cables lifted when disconnected
  E.lid.visible = W.mode !== 'meter';
  const iso = W.mode === 'meter' && !!M?.isolated;
  E.links.forEach((o) => (o.visible = !iso));
  for (const o of E.lugs) {
    if (o.userData.y0 === undefined) o.userData.y0 = o.position.y;
    o.position.y = o.userData.y0 + (iso ? 0.06 : 0);
  }
  if (W.injectors) W.injectors.visible = !(W.mode === 'compress' && C?.setup);
  if (W.mode === 'meter' && M) {
    const mb = meterBody(new THREE.Vector3(2.12, 1.08, 0.98)); // sitting on top of the left steer tire
    O.add(mb.g);
    lcdCanvas(M.text);
    // point markers
    for (const p of TRUCK_POINTS) {
      const on = M.red === p.id ? 0xff3b30 : M.black === p.id ? 0xe6e6e6 : null;
      const s = new THREE.Mesh(new THREE.SphereGeometry(on ? 0.008 : 0.006, 12, 8), new THREE.MeshBasicMaterial({ color: on ?? SIGNAL.amber.base }));
      s.position.copy(E.points[p.id]);
      s.visible = M.mode !== 'amps';
      O.add(s);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.copy(E.points[p.id]);
      hit.userData.spot = 'pt:' + p.id;
      hit.visible = M.mode !== 'amps';
      O.add(hit);
    }
    if (M.mode === 'amps') {
      if (M.clamp) {
        const c = E.clamps[M.clamp];
        const cm = clampModel(c.at, c.dir);
        O.add(cm.g, leadTube(cm.tail, mb.jackB, 0x2a2a2a));
      }
    } else {
      const lead = (id: TruckPoint | null, col: number, jack: THREE.Vector3, wire: number) => {
        if (!id) return;
        const pr = probe(col, E.points[id], E.normals[id]);
        O.add(pr.g, leadTube(pr.tail, jack, wire));
      };
      lead(M.red, 0xc0281e, mb.jackR, 0xc0281e);
      lead(M.black, 0x161616, mb.jackB, 0x2a2a2a);
    }
  }
  if (W.mode === 'compress' && C) {
    ENGINE_SPOTS.cylinders.forEach((c, i) => {
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.copy(vv(c));
      hit.userData.spot = 'cyl:' + (i + 1);
      O.add(hit);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 8, 28), new THREE.MeshBasicMaterial({ color: C.cyl === i + 1 ? SIGNAL.blue.base : C.low[i] ? SIGNAL.red.base : 0x666666 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.copy(vv(c)).add(new THREE.Vector3(0, 0.005, 0));
      O.add(ring);
    });
    if (C.setup) {
      const at = vv(ENGINE_SPOTS.cylinders[C.cyl - 1]);
      const ad = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 16), tmat(0xc9ced6, { metalness: 0.9, roughness: 0.25 }));
      ad.position.copy(at).add(new THREE.Vector3(0, 0.02, 0));
      O.add(ad);
      const gp = new THREE.Vector3(at.x + 0.05, 1.98, 0.78);
      const hose = new THREE.CatmullRomCurve3([at.clone().add(new THREE.Vector3(0, 0.1, 0)), at.clone().add(new THREE.Vector3(0, 0.28, 0.1)), gp.clone().add(new THREE.Vector3(0, -0.1, -0.08))]);
      O.add(new THREE.Mesh(new THREE.TubeGeometry(hose, 40, 0.006, 8, false), tmat(0x18191c, { roughness: 0.8 })));
      const gg = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 32), tmat(0xc9ced6, { metalness: 0.85, roughness: 0.3 }));
      rim.rotation.x = Math.PI / 2;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 256;
      const tex = new THREE.CanvasTexture(cv);
      W.gauge = { cv, tex, psi: -1 };
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.066, 40), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.0155;
      gg.add(rim, face);
      gg.position.copy(gp);
      gg.rotation.y = 0.5;
      O.add(gg);
      gaugeCanvas(C.needle);
    }
  }
  if (W.mode === 'scan') {
    const n9 = E.parts.ninePin.position;
    const dla = new THREE.Group();
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.06), tmat(0x26282c));
    bd.position.set(-0.08, 0, 0);
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 20), tmat(0x18191c));
    nose.rotation.z = Math.PI / 2;
    nose.position.set(-0.035, 0, 0);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: SIGNAL.green.base }));
    led.position.set(-0.08, 0.027, 0.015);
    led.userData.led = true;
    dla.add(bd, nose, led);
    dla.position.copy(n9);
    O.add(dla);
    const cab = new THREE.CatmullRomCurve3([n9.clone().add(new THREE.Vector3(-0.13, 0, 0)), n9.clone().add(new THREE.Vector3(-0.3, -0.25, -0.05)), new THREE.Vector3(0.1, 1.38, 0.5), new THREE.Vector3(-0.15, 1.42, 0.3)]);
    O.add(new THREE.Mesh(new THREE.TubeGeometry(cab, 50, 0.004, 6, false), tmat(0x18191c)));
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.28), tmat(0x111214));
    tab.position.set(-0.25, 1.43, 0.25); // the tablet on the seat
    O.add(tab);
  }
  indexSpots(O as unknown as THREE.Group);
}

// ---------------- frame loop ----------------
function frame(): void {
  const e = eng();
  if (!e || !W.g) return;
  const now = performance.now();
  const dt = Math.min(0.1, (now - (W.last || now)) / 1000);
  W.last = now;
  if (W.rig) stepDriveline(W.drive as never, W.rig, dt, 0.08);
  if (W.air) animateAirPlumbing(W.air);
  if (W.mode === 'meter' && W.meter && W.lcd && W.lcd.text !== W.meter.text) lcdCanvas(W.meter.text);
  if (W.mode === 'compress' && W.comp && W.gauge && Math.abs(W.gauge.psi - W.comp.needle) > 0.5) gaugeCanvas(W.comp.needle);
  if (W.mode === 'scan' && W.overlay) {
    const on = e.state.key !== 'off';
    W.overlay.traverse((o) => {
      if (!o.userData.led) return;
      const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial;
      m.color.set(on ? (Math.floor(now / 180) % 3 ? SIGNAL.green.base : SIGNAL.green.dk) : 0x333333);
    });
  }
  // a cranking engine rocks on its mounts
  if (W.engine) W.engine.rotation.x = W.mode === 'meter' && W.meter?.cranking ? Math.sin(now / 35) * 0.004 : 0;
  if (++W.tick % 20 === 0) renderFaults();
  // label states change only with the meter / compression setup, so restyle them only then
  const M = W.meter, C = W.comp;
  const sig = `${M?.red}|${M?.black}|${M?.clamp}|${C?.cyl}|${C?.dry.join()}|${C?.wet.join()}|${C?.low.join()}`;
  if (sig !== W.labSig) {
    W.labSig = sig;
    box.querySelectorAll<HTMLElement>('.wt3Pt').forEach((d) => {
      d.classList.toggle('r', M?.red === d.dataset.pt);
      d.classList.toggle('b', M?.black === d.dataset.pt);
      d.classList.toggle('on', !!d.dataset.cl && M?.clamp === d.dataset.cl);
    });
    box.querySelectorAll<HTMLElement>('.wt3Cyl').forEach((d) => {
      const i = +d.dataset.cyl! - 1;
      const v = C?.dry[i];
      d.textContent = `CYL ${i + 1}${v != null ? ' · ' + v : ''}${C?.wet[i] != null ? ' / wet ' + C.wet[i] : ''}`;
      d.classList.toggle('on', C?.cyl === i + 1);
      d.classList.toggle('low', !!C?.low[i]);
    });
  }
}

// ---------------- modes ----------------
const MODE_TEXT: Record<Wt3Mode, string> = {
  diag: '', faults: '',
  meter: 'Click a test point on the truck for the red lead, then one for the black lead. On amps, click a cable.',
  compress: 'Valve cover off. Click a cylinder to put the gauge in it.',
  scan: 'Data-link adapter on the 9-pin under the dash',
};
function applyMode(fly: boolean): void {
  const V = W.V;
  if (!V || !V.inited) return;
  V.setCover(W.mode !== 'compress');
  W.overlaySig = '';
  W.faultSig = '';
  rebuildOverlay();
  renderFaults();
  const legend = document.getElementById('wt3Mode');
  if (legend && MODE_TEXT[W.mode]) legend.textContent = MODE_TEXT[W.mode];
  if (fly) home();
}
function home(): void {
  const c = CAMS[W.mode];
  W.V?.fly(vv(c[0]), vv(c[1]));
}

// ---------------- public API ----------------
export const wt3 = {
  /** A tab's pick handler: return true when it used the click. Ids: pt:<point>, el:<part>, cyl:<n>, eng:<comp>, or a driveline / air part id. */
  onPick(f: (id: string) => boolean | void): void {
    pickers.push(f);
  },
  setMeter(m: MeterView): void {
    W.meter = m;
    if (W.mode === 'meter') rebuildOverlay();
  },
  setCompression(c: CompView): void {
    W.comp = c;
    if (W.mode === 'compress') rebuildOverlay();
  },
  /** Fly to a test point or a part. */
  focus(p: THREE.Vector3, dist = 0.9): void {
    const V = W.V;
    if (!V?.camera || !V.controls) return;
    const dir = V.camera.position.clone().sub(V.controls.target).normalize();
    V.fly(p.clone().add(dir.multiplyScalar(dist)), p.clone());
  },
  pointPos(id: TruckPoint): THREE.Vector3 | null {
    return W.elec?.points[id].clone() ?? null;
  },
  refreshFaults(): void {
    W.faultSig = '';
    renderFaults();
  },
};
Object.assign(window, { __wt3: W });

const V = (window as unknown as { v3Viewer: (b: HTMLElement, o: unknown) => Viewer }).v3Viewer(box, {
  env: 'truck',
  envLabels: false,
  spots: [],
  cams: { truck: CAMS.diag },
  extra: (g: THREE.Group, VV: Viewer) => extra(g, VV),
  onFrame: frame,
  onPick: (id: string) => firePick(id),
});
W.V = V;

box.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('.wt3Bar button') as HTMLElement | null;
  if (!b) return;
  switch (b.dataset.a) {
    case 'home': home(); break;
    case 'inside':
      W.seeInside = !W.seeInside;
      b.classList.toggle('on', W.seeInside);
      if (W.rig) setSeeInside(W.rig, W.seeInside);
      V.setCover(!W.seeInside && W.mode !== 'compress');
      break;
    case 'labels': W.labels = !W.labels; b.classList.toggle('on', W.labels); box.classList.toggle('nolabels', !W.labels); break;
    case 'faults': W.showFaults = !W.showFaults; b.classList.toggle('on', W.showFaults); wt3.refreshFaults(); break;
  }
});

function place(tab: string): void {
  const mode = TAB_MODE[tab];
  if (!mode) return;
  const slot = document.querySelector(`#sec-${tab} .wt3Slot`);
  if (!slot) return;
  if (box.parentElement !== slot) slot.appendChild(box);
  const changed = mode !== W.mode;
  W.mode = mode;
  box.dataset.mode = mode;
  requestAnimationFrame(() => {
    const first = !V.inited;
    V.show();
    if (V.inited) applyMode(changed || first);
  });
}
window.addEventListener('tek:tab', (ev) => place((ev as CustomEvent).detail as string));
shop.onJobChange(() => wt3.refreshFaults());
setTimeout(() => place(document.body.dataset.tab ?? ''), 0);
