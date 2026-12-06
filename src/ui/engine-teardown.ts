// Engine teardown bench. A modern Tier 4 / EPA heavy-duty inline six (130 mm bore, 162 mm stroke, 256 mm rods, firing
// order 1-5-3-6-2-4) built and textured in Blender (tools/engine-model), loaded as one GLB whose nodes are the teardown
// parts. It comes apart in a realistic order, every part lays out on the floor, and each one opens up into its
// sub-parts on the inspection bench. The crank turns the real kinematics: pistons and rods from the crank throw, cam at
// half speed, rockers and valves from the valve timing.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ENGINE_SPEC, cylinderAngle, valveLift, cycleForCylinder, type SimEngine } from '../engine';
import { TEARDOWN, type TeardownPart } from './teardown-data';
import { detailHTML, detailFor } from './engine-detail';
import { loadTier4Engine, HARNESS } from './tier4-model';
import { CombustionFx, ghostPart, XRAY_SOLID, type CylOut, type Phase } from './engine-xray';
import { STROKE_COL } from './engine-cycle';

type V = [number, number, number];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------------- dimensions (meters) ----------------
const R = ENGINE_SPEC.strokeMm / 2000; // crank throw 0.081
const L = 0.256; // rod center to center
const FLOOR = -0.62;
const VLIFT = 0.014; // 14 mm valve lift

interface Comp {
  part: TeardownPart;
  order: number;
  g: THREE.Group; // moved as a whole when removed
  mats: Map<string, THREE.MeshStandardMaterial>;
  removed: boolean;
  bench: THREE.Vector3; // offset that puts it on the floor
  rideWith?: string;
  inst: THREE.Object3D[];
}

/** Move the GLB's part nodes (C_<id>) into the components and turn their glTF extras into the userData the bench uses. */
function adoptModel(root: THREE.Object3D, comps: Comp[]) {
  const nodes = new Map<string, THREE.Object3D>();
  root.traverse((o) => {
    if (typeof o.userData.comp === 'string') nodes.set(o.userData.comp, o);
  });
  for (const c of comps) {
    const n = nodes.get(c.part.id);
    if (!n) {
      console.warn('teardown: no model node for', c.part.id);
      continue;
    }
    for (const ch of [...n.children]) c.g.add(ch);
    c.g.traverse((o) => {
      const u = o.userData;
      if (Array.isArray(u.ex)) u.ex = new THREE.Vector3(u.ex[0], u.ex[1], u.ex[2]);
      u.p0 = o.position.clone();
      if (u.rockerCyl) u.rocker = { cyl: u.rockerCyl, valve: u.rockerValve };
      if (u.bridgeCyl) u.bridge = { cyl: u.bridgeCyl, valve: u.bridgeValve };
      if (typeof u.inst === 'number' || u.spin || u.rocker || u.cp) c.inst.push(o);
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = m.receiveShadow = true;
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.envMapIntensity = 0.85;
        mat.side = THREE.DoubleSide;
        c.mats.set(mat.uuid, mat);
      }
    });
  }
}

// Inspection bench: the order each part comes apart in, piece by piece. Sub-parts not listed stay put (the base piece).
const BENCH_ORDER: Record<string, string[]> = {
  turbo: ['tCompHsg', 'tCompWheel', 'tTurbHsg', 'tNozzle', 'tShaft', 'tBearings'],
  exhaustManifold: ['emGasket', 'emFront'],
  intakeManifold: ['imInlet', 'imThrottle'],
  exhaustOutlet: ['xoSensors', 'xoDoser', 'xoFlex'],
  fuelFilter: ['ffPrimary', 'ffSecondary'],
  valveCover: ['vcCap', 'vcGasket'],
  fuel: ['fLines', 'fPump'],
  injectors: ['injWasher', 'injNozzle'],
  rockers: ['rBridges', 'rArms', 'rRollers'],
  camshaft: ['cGear'],
  head: ['hBolts'],
  valves: ['vRetainers', 'vSprings', 'vIntake', 'vExhaust'],
  headGasket: ['hgRings'],
  damper: ['dPulley'],
  waterPump: ['wpStat', 'wpPulley', 'wpImpeller', 'wpSeal', 'wpShaft'],
  frontCover: ['fcSeal'],
  oilModule: ['omFilters'],
  flywheel: ['fwRing'],
  flywheelHousing: ['fhGears'],
  oilPan: ['opPlug'],
  oilPump: ['pPickup', 'pCover', 'pGears', 'pRelief'],
  belt: ['bBelt', 'bTensioner', 'bIdler'],
  alternator: ['aPulley', 'aCover', 'aRegulator', 'aRectifier', 'aFront', 'aRotor', 'aRear', 'aBracket'],
  acComp: ['acPlate', 'acClutch', 'acCoil', 'acRear', 'acValve', 'acFront', 'acSwash', 'acPistons'],
  harness: ['hInj', 'hBranch'],
  egr: ['eValve', 'ePipes'],
  starter: ['stSolenoid', 'stPlunger', 'stEndCap', 'stBrushes', 'stFrame', 'stArmature', 'stLever', 'stDrive', 'stGears'],
  airComp: ['acpHead', 'acpValves', 'acpCover', 'acpPiston', 'acpGear', 'acpCrank'],
  pistons: ['pBolts', 'pCap', 'pShells', 'pClips', 'pPin', 'pRod', 'pRing1', 'pRing2', 'pRing3'],
  mainCaps: ['mcBolts'],
  crankshaft: ['ckGear'],
  mainBearings: ['mbThrust'],
  liners: ['lSeals'],
  block: [],
};

// ---------------- mount ----------------
export function mountTeardown(root: HTMLElement) {
  root.innerHTML = `
  <h2>Engine teardown · take it apart</h2>
  <div class="v3wrap tdWrap">
    <div>
      <div class="v3box" id="td3d"><div class="tdTip" id="tdTip"></div><div class="tdCyls" id="tdCyls" hidden></div><div class="tdInspect" id="tdInspect" hidden>
        <b id="tdInsName"></b><span class="tdStepTxt" id="tdStepTxt"></span>
        <span class="tdBenchBtns"><button id="tdBPrev">◂ Put back</button><button id="tdBNext" class="dark">Take off next ▸</button><button id="tdBAll">All apart</button><button id="tdBNone">Reassemble</button></span>
        <button id="tdBack">Back to the engine</button></div></div>
      <div class="bar tdBar">
        <button id="tdNext" class="dark">Remove next part</button><button id="tdPrev">Install last part</button>
        <button id="tdStrip">Strip to the block</button><button id="tdBuild">Rebuild it</button>
        <button id="tdTurn">Turn the crank</button><button id="tdView">Look at the bench</button>
        <button id="tdXray" aria-pressed="false">See through · X-ray</button>
      </div>
      <div class="tdXray" id="tdXrayBar" hidden>
        <div class="bar">
          <button id="tdRun" class="dark">Start the engine</button>
          <span class="lab" style="margin:0">Slow motion</span>
          <span class="seg" id="tdSlow"><button data-s="10">1/10</button><button data-s="50">1/50</button><button data-s="250" class="on">1/250</button><button data-s="1000">1/1000</button></span>
          <button id="tdPause">Pause</button><button id="tdFire">Next firing ▸</button>
        </div>
        <p class="tdXrMsg" id="tdXrMsg"></p>
        <div class="tdKey"><span style="--kc:#4ea4ff">Fresh air</span><span style="--kc:#ffb020">Hot compressed air</span><span style="--kc:#fff2c8">Fuel spray</span><span style="--kc:#ff5a14">Flame</span><span style="--kc:#a89880">Burned gas</span></div>
      </div>
      <p class="note" style="margin:6px 0 0">Inline six, 130 mm bore, 162 mm stroke, firing order 1-5-3-6-2-4. Click a part to select it; drag to orbit, scroll to zoom. Parts come off in a real shop order: a part can only come off once everything covering it is off, and goes back on in reverse.</p>
    </div>
    <div>
      <div class="tdProg"><span id="tdCount"></span><i><b id="tdBarFill"></b></i></div>
      <ol class="tdSteps" id="tdSteps"></ol>
      <div class="egCard" id="tdCard"></div>
    </div>
  </div>`;
  const $ = (id: string) => root.querySelector('#' + id) as HTMLElement;
  const box3d = $('td3d');

  // ----- components: empty groups now, filled when the model arrives -----
  const world = new THREE.Group();
  const comps: Comp[] = [];
  const byId = new Map<string, Comp>();
  let ready = false;
  TEARDOWN.forEach((part, order) => {
    const c: Comp = { part, order, g: new THREE.Group(), mats: new Map(), removed: false, bench: new THREE.Vector3(), inst: [] };
    if (part.id === 'valves') c.rideWith = 'head';
    c.g.userData.comp = part.id;
    world.add(c.g);
    comps.push(c);
    byId.set(part.id, c);
  });
  // bench spots: rows on the floor on both sides of the engine, packed by size, in removal order
  function layoutBench() {
    world.updateMatrixWorld(true);
    const rows = [{ z: 0.95, x: -1.2 }, { z: -0.95, x: -1.2 }, { z: 1.6, x: -1.2 }, { z: -1.6, x: -1.2 }, { z: 2.25, x: -1.2 }, { z: -2.25, x: -1.2 }];
    for (const c of comps) {
      if (c.part.id === 'block') continue;
      const bb = new THREE.Box3().setFromObject(c.g);
      if (bb.isEmpty()) continue;
      const size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
      const host = c.rideWith ? byId.get(c.rideWith)! : null;
      const row = rows.reduce((a, b) => (b.x < a.x ? b : a));
      const tx = row.x + size.x / 2, tz = row.z;
      row.x += size.x + 0.12;
      c.bench.set(tx - ctr.x, FLOOR - bb.min.y + 0.005, tz - ctr.z);
      if (host) c.bench.y += 0.25; // valves sit on a rack above the floor
    }
  }
  const loadMsg = document.createElement('div');
  loadMsg.className = 'tdLoading';
  loadMsg.textContent = 'Loading the engine model…';
  box3d.appendChild(loadMsg);
  loadTier4Engine()
    .then((src) => {
      // own copy: the multimeter and truck views clone the same scene
      const m = src.clone(true);
      m.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) mesh.material = (mesh.material as THREE.Material).clone();
      });
      adoptModel(m, comps);
      layoutBench();
      ready = true;
      if (X.on) applyGhost();
      loadMsg.remove();
      pose(S.phi);
      renderSteps();
      renderCard();
    })
    .catch((e) => {
      console.warn('Engine model failed to load', e);
      loadMsg.textContent = 'The engine model could not be loaded. Check your connection and reload the page.';
    });

  // ----- renderer -----
  let renderer: THREE.WebGLRenderer | null = null;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050507);
  scene.add(new THREE.HemisphereLight(0xdde6ff, 0x202026, 0.35));
  for (const [c, i, p] of [[0xffffff, 1.6, [3, 6, 4]], [0x88aaff, 0.3, [-4, 2, -3]], [0xfff2e0, 0.4, [4, 1, -4]]] as [number, number, V][]) {
    const d = new THREE.DirectionalLight(c, i);
    d.position.set(p[0], p[1], p[2]);
    if (p[1] === 6) {
      d.castShadow = true;
      d.shadow.mapSize.set(2048, 2048);
      const sc = d.shadow.camera as THREE.OrthographicCamera;
      sc.left = sc.bottom = -3;
      sc.right = sc.top = 3;
      sc.near = 1;
      sc.far = 15;
      d.shadow.bias = -0.0008;
      d.shadow.normalBias = 0.01;
    }
    scene.add(d);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR - 0.001;
  floor.receiveShadow = true;
  scene.add(floor);
  scene.add(world);
  const grid = new THREE.GridHelper(6, 30, 0x1d1d25, 0x121217);
  grid.position.y = FLOOR;
  scene.add(grid);
  let stand: THREE.Group | null = null;
  // engine stand: pedestal at the rear bolted to the block, so the engine stays up while everything comes off
  {
    const st = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x9e3a2a).convertSRGBToLinear(), metalness: 0.3, roughness: 0.6 });
    const box = (s: V, p: V) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(s[0], s[1], s[2]), red);
      m.position.set(p[0], p[1], p[2]);
      m.castShadow = m.receiveShadow = true;
      st.add(m);
    };
    box([0.5, 0.03, 0.6], [-1.0, FLOOR + 0.015, 0]);
    box([0.08, 0.6, 0.08], [-1.0, FLOOR + 0.3, 0]);
    box([0.32, 0.06, 0.06], [-0.86, 0.0, 0]);
    for (const s of [1, -1]) box([0.06, 0.06, 0.32], [-0.74, 0.0, s * 0.12]);
    for (const s of [1, -1]) box([0.06, 0.04, 0.04], [-0.71, 0.0, s * 0.27]);
    scene.add(st);
    stand = st;
  }
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
  let controls: OrbitControls | null = null;
  const labels = document.createElement('div');
  labels.className = 'h3labels';
  box3d.appendChild(labels);

  // ----- state -----
  const S = {
    sel: null as string | null,
    phi: 0,
    turning: false,
    inspect: null as string | null,
    explode: 1,
    bench: { order: [] as string[], step: 0, k: new Map<string, number>() },
    subSel: null as string | null,
    conn: null as null | { cid: string; comp: string; id: string; name: string },
    queue: [] as { c: Comp; to: boolean }[],
    anim: null as null | { c: Comp; t0: number; from: THREE.Vector3; to: THREE.Vector3; lift: number },
    tween: null as null | { t0: number; fp: THREE.Vector3; tp: THREE.Vector3; ft: THREE.Vector3; tt: THREE.Vector3 },
    subLabs: [] as { el: HTMLElement; obj: THREE.Object3D }[],
  };
  // ----- X-ray: glass block and head, the cylinders firing inside, timed by the live truck -----
  const X = { on: false, slow: 250, paused: false, hudT: 0 };
  const fx = new CombustionFx();
  scene.add(fx.group); // not in world, so picking never hits the gas or the flames
  const sim = () => (window as unknown as { simEngine?: SimEngine }).simEngine;
  const CORE = ['crankshaft', 'pistons', 'liners', 'head', 'injectors'];
  function applyGhost() {
    for (const c of comps) if (!XRAY_SOLID.has(c.part.id)) ghostPart(c.g, X.on);
    if (stand) ghostPart(stand, X.on);
  }
  const ghosted = (o: THREE.Object3D | null) => {
    if (!X.on) return false;
    while (o && !o.userData.comp) o = o.parent;
    return !!o && !XRAY_SOLID.has(o.userData.comp as string);
  };
  const canRemove = (c: Comp) => !c.removed && c.part.id !== 'block' && c.part.needs.every((n) => byId.get(n)!.removed);
  const blockersOff = (c: Comp) => c.part.needs.filter((n) => !byId.get(n)!.removed).map((n) => byId.get(n)!.part.name);
  // install X only when everything X sits on is back in place (valves ride the head, so they go back into it on the bench first)
  const installBlockers = (c: Comp) => comps.filter((d) => d.part.needs.includes(c.part.id) && d.rideWith !== c.part.id && d.removed).map((d) => d.part.name);
  const restPos = (c: Comp): THREE.Vector3 => {
    if (c.removed) return c.bench.clone();
    if (c.rideWith) {
      const h = byId.get(c.rideWith)!;
      if (h.removed) return h.bench.clone();
    }
    return new THREE.Vector3();
  };

  // ----- drive: everything that turns is rigged to the crank through what it is actually connected by -----
  // Crank-timed parts (crankshaft, damper, flywheel, pistons, cam, rockers, valves, the rear gear train) are posed from
  // the crank angle itself, so they are always in time, even after coming off and going back on (the gear train lines
  // the timing marks back up). Belt-driven parts only turn while the belt is on and keep their own angle.
  // A part only moves while it is installed and the chain that drives it is complete: take the belt off and the
  // accessories stop; take the rear gear housing off and the cam stops (and the valves with it).
  const live = (id: string) => {
    const c = byId.get(id);
    return !!c && !c.removed && !(c.rideWith && byId.get(c.rideWith)!.removed);
  };
  let camPhi = 0; // crank-degree equivalent of the cam's angle (the cam turns at half crank speed)
  let lastPhi = 0;
  const AXES: Record<string, THREE.Vector3> = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
  const qTmp = new THREE.Quaternion();
  function turnTo(o: THREE.Object3D, rad: number) {
    const u = o.userData;
    if (!u.q0) u.q0 = o.quaternion.clone();
    o.quaternion.copy(u.q0 as THREE.Quaternion).multiply(qTmp.setFromAxisAngle(AXES[(u.axis as string) || 'x'], rad));
    u.ang = rad;
  }
  const crankOn = () => live('crankshaft');
  /** Is this spinning group's drive chain complete right now? */
  function driven(c: Comp, kind: string): boolean {
    if (!crankOn() || !live(c.part.id)) return false;
    const id = c.part.id;
    if (kind === 'crank') return true;
    if (kind === 'cam') return live('flywheelHousing');
    if (kind === 'belt') return live('belt') && live('damper');
    if (kind === 'gear') return id === 'oilPump' || live('flywheelHousing');
    return false;
  }
  function pose(phi: number) {
    const dphi = phi - lastPhi;
    lastPhi = phi;
    if (crankOn() && live('camshaft') && live('flywheelHousing')) camPhi = phi;
    const camIn = live('camshaft');
    for (const c of comps) {
      const insp = S.inspect === c.part.id;
      for (const o of c.inst) {
        const kind = o.userData.spin as string | undefined;
        if (!kind) continue;
        const ratio = (o.userData.ratio as number) ?? 1;
        if (insp) turnTo(o, 0);
        else if (!driven(c, kind)) continue;
        else if (kind === 'crank') turnTo(o, (phi * Math.PI) / 180);
        else if (kind === 'cam') turnTo(o, (camPhi * Math.PI) / 360);
        else if (kind === 'gear') turnTo(o, (phi * ratio * Math.PI) / 180);
        else if (kind === 'belt') turnTo(o, ((o.userData.ang as number) || 0) + (dphi * ratio * Math.PI) / 180);
      }
      // air compressor: its piston and rod follow its own crankshaft, which turns with the drive gear
      const cps = c.inst.filter((o) => o.userData.cp);
      if (cps.length) {
        const a = (c.inst.find((o) => o.userData.spin)?.userData.ang as number) || 0;
        for (const o of cps) {
          const r = o.userData.cpR as number, l = o.userData.cpL as number;
          if (o.userData.y0 === undefined) o.userData.y0 = o.position.y - r - l;
          const z = r * Math.sin(a);
          o.position.y = (o.userData.y0 as number) + r * Math.cos(a) + Math.sqrt(l * l - z * z);
          if (o.userData.cp === 'rod') o.rotation.x = -Math.asin(z / l);
        }
      }
      if (c.part.id === 'pistons' && (insp || (live('pistons') && crankOn()))) {
        const p = insp ? 0 : phi;
        for (const cg of c.inst) {
          cg.children.forEach((ch) => {
            const n = (ch.userData.piston ?? ch.userData.rod) as number | undefined;
            if (!n) return;
            const a = (cylinderAngle(p, n) * Math.PI) / 180;
            const yp = R * Math.cos(a), zp = R * Math.sin(a);
            const yw = yp + Math.sqrt(L * L - zp * zp);
            ch.position.y = yw;
            if (ch.userData.rod) ch.rotation.x = -Math.asin(zp / L); // swing the big end toward the pin
          });
        }
      }
      // rockers follow the cam lobes while the cam is in; with it out the valve springs close every valve
      const rockersMove = live('rockers') && camIn;
      if (c.part.id === 'rockers') {
        for (const o of c.inst) {
          const r = o.userData.rocker;
          if (!r) continue;
          const lift = !insp && rockersMove ? valveLift(cylinderAngle(camPhi, r.cyl), r.valve) : 0;
          o.rotation.x = (r.valve === 'intake' ? 1 : -1) * lift * 0.3;
        }
        c.g.children.forEach((o) => {
          const b = o.userData.bridge;
          if (b) o.position.y = (o.userData.p0 as THREE.Vector3).y - (!insp && rockersMove ? valveLift(cylinderAngle(camPhi, b.cyl), b.valve) * VLIFT : 0);
        });
      }
      if (c.part.id === 'valves') {
        const open = !insp && live('valves') && rockersMove;
        for (const cg of c.inst) {
          const n = (cg.userData.inst as number) + 1;
          cg.children.forEach((vg) => {
            if (!vg.userData.valve) return;
            vg.position.y = open ? -valveLift(cylinderAngle(camPhi, n), vg.userData.valve) * VLIFT : 0;
          });
        }
      }
    }
  }

  // ----- highlight -----
  function paint() {
    for (const c of comps) {
      const on = S.sel === c.part.id && !S.inspect;
      c.mats.forEach((m) => m.emissive.setHex(on ? 0x3a2a00 : 0x000000));
    }
  }

  // ----- harness: every connector on it, from the same route data the multimeter levels use -----
  type HNode = { cid: string; comp: string; id: string; name: string; p: THREE.Vector3 };
  const HNODES: HNode[] = [];
  for (const r of HARNESS.routes) {
    for (const n of r.nodes) {
      if (n.id === 'J1' && HNODES.some((x) => x.id === 'J1')) continue;
      if (n.id === 'X1' && r.cid.startsWith('inj') && r.cid !== 'inj1') continue; // one pass-through feeds all six
      HNODES.push({ cid: n.id === 'J1' ? '' : r.cid, comp: r.comp, id: n.id, name: n.name, p: new THREE.Vector3(n.pos[0], n.pos[1], n.pos[2]) });
    }
  }
  HNODES.push({ cid: '', comp: 'Vehicle (cab) harness', id: 'J2', name: 'ECM vehicle harness connector (J2): power, grounds, key switch, J1939, accelerator pedal', p: new THREE.Vector3(...HARNESS.ecm.j2 as [number, number, number]) });
  const WIRES: Record<number, string> = { 3: '5 V reference · signal · sensor return', 2: 'signal · return' };
  /** The connector nearest a point on the harness (world coordinates), if one is within reach. */
  function harnessNodeAt(pw: THREE.Vector3): HNode | null {
    const c = byId.get('harness')!;
    const p = pw.clone().sub(c.g.position);
    let best: HNode | null = null, bd = 0.045;
    for (const n of HNODES) {
      const d = n.p.distanceTo(p);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best;
  }
  function harnessHTML(): string {
    const pick = S.conn;
    const head = pick
      ? `<div class="tdSub"><b>${esc(pick.id)} · ${esc(pick.name)}</b><p>${pick.cid ? `Circuit: ${esc(pick.comp)}.` : esc(pick.comp)}${pick.id === 'J1' ? ' Every engine circuit starts here: the trunk splits into the front and rear bundles right behind this plug.' : ''}</p></div>`
      : '<p class="small muted">Click a connector on the harness to see which circuit it belongs to.</p>';
    const rows = HARNESS.routes.map((r) => {
      const on = pick && pick.cid === r.cid;
      const path = r.nodes.map((n) => n.id).join(' → ');
      const nw = r.nodes[0].pins?.length ?? 2;
      return `<tr class="${on ? 'on' : ''}"><td>${esc(r.comp)}</td><td class="mono">${esc(path)}</td><td class="mono">${esc((r.nodes[0].pins ?? []).join(', '))}</td><td class="small">${esc(r.cid.startsWith('inj') ? 'high side · low side' : WIRES[nw] ?? '')}</td><td><button data-probe="${r.cid}">Test</button></td></tr>`;
    }).join('');
    return `${head}<div class="lab" style="margin:10px 0 4px">Circuits on this harness</div>
      <table class="sct tdCkt"><tr><th>Circuit</th><th>Connectors</th><th>ECM J1 pins</th><th>Wires</th><th></th></tr>${rows}</table>
      <p class="small muted">Test opens the circuit on the Electrical page's multimeter. Its 3D harness levels use this same harness: same connectors, same sections.</p>`;
  }

  // ----- UI -----
  const stepsEl = $('tdSteps');
  function renderSteps() {
    const off = comps.filter((c) => c.removed).length;
    const total = comps.length - 1;
    $('tdCount').textContent = off === 0 ? `Assembled · ${total} parts to remove` : off === total ? `Stripped to the bare block · ${total} of ${total} off` : `${off} of ${total} parts off`;
    ($('tdBarFill') as HTMLElement).style.width = `${(off / total) * 100}%`;
    stepsEl.innerHTML = comps
      .filter((c) => c.part.id !== 'block')
      .map((c) => {
        const st = c.removed ? 'off' : canRemove(c) ? 'next' : '';
        return `<li data-id="${c.part.id}" class="${st}${S.sel === c.part.id ? ' sel' : ''}"><span>${c.order + 1}</span>${esc(c.part.name)}</li>`;
      })
      .join('') + `<li data-id="block" class="${S.sel === 'block' ? 'sel' : ''}"><span>·</span>Cylinder block (stays on the stand)</li>`;
    ($('tdNext') as HTMLButtonElement).disabled = !comps.some(canRemove);
    ($('tdPrev') as HTMLButtonElement).disabled = !comps.some((c) => c.removed);
  }
  function renderCard() {
    const card = $('tdCard');
    const c = S.sel ? byId.get(S.sel) : null;
    if (!c) {
      card.innerHTML = `<p class="muted">Press <b>Remove next part</b> to take the engine apart one step at a time, or click any part. Every part can then be opened on the inspection bench to see the pieces it is made of.</p>`;
      return;
    }
    const p = c.part;
    const block = p.id === 'block';
    const why = !c.removed && !block && !canRemove(c) ? `<p class="small muted">Comes off after: ${esc(blockersOff(c).join(', '))}.</p>` : '';
    const ib = c.removed ? installBlockers(c) : [];
    const whyIn = c.removed && ib.length ? `<p class="small muted">Goes back on after: ${esc(ib.join(', '))}.</p>` : '';
    const sub = S.inspect && S.subSel ? p.subs.find((s) => s.id === S.subSel) : null;
    card.innerHTML = `
      <h4>${esc(p.name)} <span class="muted small" style="letter-spacing:.08em">${block ? '· stays on the stand' : `· step ${c.order + 1} of ${comps.length - 1}`}</span></h4>
      <div class="egDetail">${detailHTML(p.id, esc) || `<p>${esc(p.does)}</p>`}</div>
      <p><span class="k">Made of</span>${esc(p.made)}</p>
      <p><span class="k">Inspect</span>${esc(p.inspect)}</p>
      <p><span class="k">Removal</span>${esc(p.removal)}</p>
      ${why}${whyIn}
      <div class="bar" style="margin-top:8px;flex-wrap:wrap">
        ${block ? '' : c.removed ? `<button id="tdIn" ${ib.length ? 'disabled' : ''}>Install</button>` : `<button id="tdOut" ${canRemove(c) ? '' : 'disabled'}>Remove</button>`}
        <button id="tdIns" class="dark">${S.inspect === p.id ? 'Close inspection' : 'Take it apart on the bench'}</button>
      </div>
      <div class="tdSubs"><div class="lab" style="margin:10px 0 4px">Made up of</div>${p.subs.map((s) => `<button data-sub="${s.id}" class="${S.subSel === s.id ? 'on' : ''}">${esc(s.name)}</button>`).join('')}</div>
      ${p.id === 'harness' ? harnessHTML() : ''}
      ${sub ? `<div class="tdSub"><b>${esc(sub.name)}</b><p>${esc(sub.does)}</p><p><span class="k">Made of</span>${esc(sub.made)}</p>${detailFor(sub.id) && detailFor(sub.id) !== detailFor(p.id) ? `<details><summary>More on ${esc(detailFor(sub.id)!.title.toLowerCase())}</summary>${detailHTML(sub.id, esc)}</details>` : ''}</div>` : ''}`;
  }
  function select(id: string | null) {
    if (id !== 'harness') S.conn = null;
    S.sel = id;
    if (!S.inspect) S.subSel = null;
    paint();
    renderSteps();
    renderCard();
  }

  // ----- removal / install animation -----
  function enqueue(c: Comp, removed: boolean) {
    S.queue.push({ c, to: removed });
  }
  function startNext() {
    if (S.anim || !S.queue.length) return;
    const { c, to } = S.queue.shift()!;
    if (to ? !canRemove(c) : installBlockers(c).length || !c.removed) {
      startNext();
      return;
    }
    const from = c.g.position.clone();
    c.removed = to;
    S.anim = { c, t0: performance.now(), from, to: restPos(c), lift: 0.45 + (c.g.userData.liftExtra || 0) };
    renderSteps();
    renderCard();
  }
  function stepAnim(now: number) {
    const a = S.anim;
    if (!a) return;
    const dur = S.queue.length > 3 ? 450 : 900;
    const t = Math.min(1, (now - a.t0) / dur);
    const k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const p = a.from.clone().lerp(a.to, k);
    p.y += Math.sin(Math.PI * t) * a.lift;
    a.c.g.position.copy(p);
    for (const r of comps) if (r.rideWith === a.c.part.id && !r.removed) r.g.position.copy(p);
    if (t >= 1) {
      S.anim = null;
      for (const r of comps) if (r.rideWith === a.c.part.id) r.g.position.copy(restPos(r));
      startNext();
    }
  }
  function removeNext() {
    if (!ready) return;
    const c = comps.find((x) => canRemove(x) && !S.queue.some((q) => q.c === x));
    if (c) {
      enqueue(c, true);
      select(c.part.id);
      startNext();
    }
  }
  function installLast() {
    if (!ready) return;
    const c = [...comps].reverse().find((x) => x.removed && !installBlockers(x).length);
    if (c) {
      enqueue(c, false);
      select(c.part.id);
      startNext();
    }
  }
  function stripAll() {
    if (!ready) return;
    exitInspect();
    const sim = new Set(comps.filter((c) => c.removed).map((c) => c.part.id));
    for (const c of comps) {
      if (sim.has(c.part.id) || c.part.id === 'block') continue;
      if (c.part.needs.every((n) => sim.has(n))) {
        enqueue(c, true);
        sim.add(c.part.id);
      }
    }
    // second pass catches parts whose prerequisites come later in the list
    for (let pass = 0; pass < 3; pass++)
      for (const c of comps) {
        if (sim.has(c.part.id) || c.part.id === 'block') continue;
        if (c.part.needs.every((n) => sim.has(n))) {
          enqueue(c, true);
          sim.add(c.part.id);
        }
      }
    startNext();
    flyBench();
  }
  function buildAll() {
    if (!ready) return;
    exitInspect();
    const off = new Set(comps.filter((c) => c.removed).map((c) => c.part.id));
    for (let pass = 0; pass < 30 && off.size; pass++) {
      for (const c of [...comps].reverse()) {
        if (!off.has(c.part.id)) continue;
        const blocked = comps.some((d) => d.part.needs.includes(c.part.id) && d.rideWith !== c.part.id && off.has(d.part.id));
        if (!blocked) {
          enqueue(c, false);
          off.delete(c.part.id);
        }
      }
    }
    startNext();
    flyHome();
  }

  // ----- inspection bench -----
  function setExplode() {
    const c = S.inspect ? byId.get(S.inspect)! : null;
    for (const cc of comps) {
      cc.g.traverse((o) => {
        if (!o.userData.ex) return;
        const k = c === cc ? subK(o) : 0;
        o.position.copy(o.userData.p0 as THREE.Vector3).addScaledVector(o.userData.ex as THREE.Vector3, k);
      });
    }
  }
  // which bench sub a moving object belongs to (its own, or the nearest parent's)
  function subOf(o: THREE.Object3D | null): string | undefined {
    while (o) {
      if (o.userData.sub) return o.userData.sub as string;
      o = o.parent;
    }
    return undefined;
  }
  function subK(o: THREE.Object3D) {
    const id = subOf(o);
    return id ? S.bench.k.get(id) ?? 0 : 0;
  }
  function benchTarget(id: string) {
    const i = S.bench.order.indexOf(id);
    return i >= 0 && i < S.bench.step ? 1 : 0;
  }
  function stepBench(dt: number) {
    if (!S.inspect) return;
    let moved = false;
    for (const id of S.bench.order) {
      const k = S.bench.k.get(id) ?? 0, t = benchTarget(id);
      if (k === t) continue;
      S.bench.k.set(id, t > k ? Math.min(t, k + dt * 1.8) : Math.max(t, k - dt * 1.8));
      moved = true;
    }
    if (moved) setExplode();
  }
  function renderBench() {
    const c = S.inspect ? byId.get(S.inspect) : null;
    if (!c) return;
    const n = S.bench.order.length, st = S.bench.step;
    const name = (id: string) => c.part.subs.find((x) => x.id === id)?.name ?? id;
    $('tdStepTxt').textContent = !n ? 'One piece' : st === 0 ? `Assembled · ${n} pieces come off` : st === n ? `Fully apart · ${n} of ${n}` : `${st} of ${n} off · last: ${name(S.bench.order[st - 1])}`;
    ($('tdBPrev') as HTMLButtonElement).disabled = st === 0;
    ($('tdBNext') as HTMLButtonElement).disabled = st >= n;
    ($('tdBNext') as HTMLButtonElement).textContent = st < n ? `Take off: ${name(S.bench.order[st])} ▸` : 'Take off next ▸';
    ($('tdBAll') as HTMLButtonElement).disabled = st >= n;
    ($('tdBNone') as HTMLButtonElement).disabled = st === 0;
  }
  function benchGo(step: number) {
    S.bench.step = Math.max(0, Math.min(S.bench.order.length, step));
    renderBench();
  }
  function enterInspect(id: string) {
    if (X.on) setXray(false); // the bench shows a part solid
    if (!ready) return;
    const c = byId.get(id)!;
    S.inspect = id;
    S.subSel = null;
    S.turning = false;
    $('tdTurn').textContent = 'Turn the crank';
    for (const cc of comps) cc.g.visible = cc === c;
    grid.visible = false;
    scene.children.forEach((o) => {
      if (o.type === 'Group' && o !== world) o.visible = false;
    });
    // only one cylinder's set for the per-cylinder parts, so its pieces can spread out
    for (const o of c.inst) if (typeof o.userData.inst === 'number') o.visible = o.userData.inst === 0;
    c.g.position.set(0, 0, 0);
    pose(S.phi);
    // frame the camera on the fully apart layout, then start assembled
    S.bench.order = BENCH_ORDER[id] ?? [];
    S.bench.k = new Map(S.bench.order.map((s) => [s, 1]));
    setExplode();
    world.updateMatrixWorld(true);
    const bb = new THREE.Box3();
    c.g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && visibleUp(o)) bb.expandByObject(o);
    });
    const ctr = bb.getCenter(new THREE.Vector3()), size = bb.getSize(new THREE.Vector3()).length();
    const dir = new THREE.Vector3(0.9, 0.55, 1.1).normalize();
    ctr.y += size * 0.1; // leave room for the bench controls across the top
    fly(ctr.clone().addScaledVector(dir, Math.max(0.4, size * 1.5)), ctr);
    S.bench.k = new Map(S.bench.order.map((s) => [s, 0]));
    S.bench.step = 0;
    setExplode();
    $('tdInspect').hidden = false;
    $('tdInsName').textContent = c.part.name;
    renderBench();
    buildSubLabels(c);
    paint();
    renderCard();
  }
  function exitInspect() {
    if (!S.inspect) return;
    const c = byId.get(S.inspect)!;
    S.inspect = null;
    S.subSel = null;
    S.bench.k = new Map();
    for (const cc of comps) cc.g.visible = true;
    for (const o of c.inst) o.visible = true;
    grid.visible = true;
    scene.children.forEach((o) => {
      if (o.type === 'Group') o.visible = true;
    });
    setExplode();
    c.g.position.copy(restPos(c));
    pose(S.phi);
    $('tdInspect').hidden = true;
    labels.innerHTML = '';
    S.subLabs = [];
    paint();
    renderCard();
    flyHome();
  }
  function visibleUp(o: THREE.Object3D | null) {
    while (o) {
      if (!o.visible) return false;
      o = o.parent;
    }
    return true;
  }
  function buildSubLabels(c: Comp) {
    labels.innerHTML = '';
    S.subLabs = [];
    const seen = new Set<string>();
    c.g.traverse((o) => {
      const id = o.userData.sub as string | undefined;
      if (!id || seen.has(id) || !(o as THREE.Mesh).isMesh || !visibleUp(o)) return;
      seen.add(id);
      const s = c.part.subs.find((x) => x.id === id);
      if (!s) return;
      const el = document.createElement('div');
      el.className = 'h3lab v3spot';
      el.textContent = s.name;
      el.dataset.sub = id;
      el.addEventListener('click', () => pickSub(id));
      labels.appendChild(el);
      S.subLabs.push({ el, obj: o });
    });
  }
  function pickSub(id: string) {
    S.subSel = S.subSel === id ? null : id;
    S.subLabs.forEach((l) => l.el.classList.toggle('on', l.el.dataset.sub === S.subSel));
    const c = byId.get(S.inspect!)!;
    // tint the chosen sub-part by giving its meshes a temporary emissive material
    c.g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mine = (o.userData.sub ?? o.parent?.userData.sub) === S.subSel && S.subSel;
      if (mine) {
        if (!o.userData.baseMat) {
          o.userData.baseMat = mesh.material;
          const m2 = (mesh.material as THREE.MeshStandardMaterial).clone();
          m2.emissive.setHex(0x4a3300);
          mesh.material = m2;
        }
      } else if (o.userData.baseMat) {
        mesh.material = o.userData.baseMat;
        delete o.userData.baseMat;
      }
    });
    renderCard();
  }

  // ----- camera -----
  function fly(pos: THREE.Vector3, tgt: THREE.Vector3) {
    if (!controls) {
      camera.position.copy(pos);
      return;
    }
    S.tween = { t0: performance.now(), fp: camera.position.clone(), tp: pos, ft: controls.target.clone(), tt: tgt };
  }
  const flyHome = () => fly(new THREE.Vector3(1.55, 1.05, 1.75), new THREE.Vector3(0, 0.15, 0));
  const flyBench = () => fly(new THREE.Vector3(2.4, 2.9, 3.6), new THREE.Vector3(0, -0.3, 0));

  // ----- events -----
  $('tdNext').addEventListener('click', () => {
    exitInspect();
    removeNext();
  });
  $('tdPrev').addEventListener('click', () => {
    exitInspect();
    installLast();
  });
  $('tdStrip').addEventListener('click', stripAll);
  $('tdBuild').addEventListener('click', buildAll);
  $('tdTurn').addEventListener('click', () => {
    if (S.inspect) exitInspect();
    if (!S.turning && !crankOn()) {
      $('tdTurn').textContent = 'Install the crankshaft first';
      setTimeout(() => ($('tdTurn').textContent = 'Turn the crank'), 1600);
      return;
    }
    S.turning = !S.turning;
    $('tdTurn').textContent = S.turning ? 'Stop the crank' : 'Turn the crank';
  });
  let benchView = false;
  $('tdView').addEventListener('click', () => {
    exitInspect();
    benchView = !benchView;
    $('tdView').textContent = benchView ? 'Look at the engine' : 'Look at the bench';
    if (benchView) flyBench();
    else flyHome();
  });
  $('tdBack').addEventListener('click', exitInspect);
  $('tdBNext').addEventListener('click', () => {
    const id = S.bench.order[S.bench.step];
    benchGo(S.bench.step + 1);
    if (id && S.subSel !== id) pickSub(id);
  });
  $('tdBPrev').addEventListener('click', () => benchGo(S.bench.step - 1));
  $('tdBAll').addEventListener('click', () => benchGo(S.bench.order.length));
  $('tdBNone').addEventListener('click', () => benchGo(0));
  stepsEl.addEventListener('click', (e) => {
    const li = (e.target as HTMLElement).closest('li[data-id]') as HTMLElement | null;
    if (!li) return;
    if (S.inspect && li.dataset.id !== S.inspect) exitInspect();
    select(li.dataset.id!);
  });
  $('tdCard').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const c = S.sel ? byId.get(S.sel) : null;
    if (!c) return;
    if (t.id === 'tdOut') {
      exitInspect();
      enqueue(c, true);
      startNext();
    } else if (t.id === 'tdIn') {
      exitInspect();
      enqueue(c, false);
      startNext();
    } else if (t.id === 'tdIns') {
      if (S.inspect === c.part.id) exitInspect();
      else enterInspect(c.part.id);
    } else if (t.dataset.probe) {
      const w = window as unknown as { probeFromScan?: (cid: string) => void };
      if (w.probeFromScan) w.probeFromScan(t.dataset.probe);
    } else if (t.dataset.sub) {
      if (S.inspect !== c.part.id) enterInspect(c.part.id);
      pickSub(t.dataset.sub);
    }
  });

  // ----- X-ray controls and the per-cylinder strip -----
  const PHASE_TXT: Record<Phase, string> = { intake: 'Intake', compression: 'Compress', pilot: 'Pilot shot', inject: 'Injecting', burn: 'Firing', power: 'Power', exhaust: 'Exhaust' };
  const PHASE_COL: Record<Phase, string> = { ...STROKE_COL, pilot: '#fff2c8', inject: '#fff2c8', burn: '#ff5a14' };
  const cylsEl = $('tdCyls');
  let lastFuel: number[] = [];
  /** Pose the cylinders' gas, sprays and flames. Returns true while the running truck is what turns the crank. */
  function stepXray(dt: number, now: number): boolean {
    const s = sim()?.state;
    const whole = CORE.every(live);
    const running = !!s?.running && whole;
    if (running && !X.paused) S.phi += (s!.rpm * 6 * dt) / X.slow;
    fx.group.visible = whole;
    let out: CylOut[] = [];
    if (whole) {
      const cyl = [1, 2, 3, 4, 5, 6].map((n) => (s && running ? cycleForCylinder(s, n) : { fuel: 0, sealing: s?.engineMech.cyl[n - 1]?.sealing ?? 1 }));
      lastFuel = cyl.map((c) => c.fuel);
      out = fx.update(S.phi, cyl, s?.intakeTempC ?? 38, now);
    }
    if (now - X.hudT > 120) {
      X.hudT = now;
      renderXray(out, running, whole);
    }
    return running;
  }
  function renderXray(out: CylOut[], running: boolean, whole: boolean) {
    const s = sim()?.state;
    ($('tdRun') as HTMLElement).textContent = s?.running ? 'Shut the engine off' : 'Start the engine';
    ($('tdPause') as HTMLElement).textContent = X.paused ? 'Play' : 'Pause';
    cylsEl.innerHTML = out
      .map((c) => `<div style="--pc:${PHASE_COL[c.phase]}" class="${c.phase === 'inject' || c.phase === 'burn' || c.phase === 'pilot' ? 'hot' : ''}"><b>${c.n}</b><span>${PHASE_TXT[c.phase]}</span><em>${Math.round(c.theta)}° · ${Math.round(c.tempC).toLocaleString()} °C</em></div>`)
      .join('');
    cylsEl.hidden = !whole;
    const msg = $('tdXrMsg');
    if (!whole) {
      const miss = CORE.filter((id) => !live(id)).map((id) => byId.get(id)!.part.name.toLowerCase());
      msg.innerHTML = `Put these back on to watch the cylinders fire: <b>${esc(miss.join(', '))}</b>.`;
      return;
    }
    if (!running) {
      msg.innerHTML = s?.key === 'run' && !s.running
        ? 'The key is on Run but the engine is not running (it stalled or will not start). Look at the Engine shop and the scan tool. <b>Turn the crank</b> still shows the air being squeezed, with no fuel.'
        : 'Engine off. <b>Start the engine</b> to watch injection and combustion, or <b>Turn the crank</b> by hand: the air still gets squeezed and hot, but no fuel is injected.';
      return;
    }
    const rpm = Math.round(s!.rpm);
    const gap = ((120 / (s!.rpm * 6)) * X.slow).toFixed(1);
    const firing = out.find((c) => c.phase === 'inject' || c.phase === 'burn' || c.phase === 'pilot');
    const dead = lastFuel.map((f, i) => (f <= 0.001 ? i + 1 : 0)).filter(Boolean);
    const weak = (s!.engineMech.cyl ?? []).map((c, i) => (c.sealing < 0.9 ? i + 1 : 0)).filter(Boolean);
    msg.innerHTML = `Running at <b>${rpm} rpm</b>, ${Math.round(s!.load * 100)}% load, shown ${X.slow.toLocaleString()} times slower: a cylinder fires every ${gap} s, in the order 1-5-3-6-2-4. `
      + (firing ? `Cylinder <b>${firing.n}</b> is ${firing.phase === 'pilot' ? 'getting its small pilot shot, which starts the burn gently and keeps it quiet' : firing.phase === 'inject' ? `injecting: fuel at about 1,800 bar through ${8} holes, ${ENGINE_SPEC.injectionBtdc}° before TDC` : 'firing: the fuel lit in the hot air and the pressure is driving the piston down'}. ` : '')
      + (dead.length ? `<b>No fuel in cylinder ${dead.join(', ')}</b>: no spray and no flame, so it only gets squeezed and let go (a dead cylinder). ` : '')
      + (weak.length ? `Cylinder ${weak.join(', ')} leaks compression: its air never gets as hot. ` : '');
  }
  function setXray(on: boolean) {
    X.on = on;
    const b = $('tdXray');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    $('tdXrayBar').hidden = !on;
    if (!on) {
      fx.group.visible = false;
      cylsEl.hidden = true;
    }
    if (ready) applyGhost();
    if (on) {
      if (S.inspect) exitInspect();
      benchView = false;
      $('tdView').textContent = 'Look at the bench';
      // from the exhaust side (the fuel rail is on the other), far enough back that all six fit a narrow phone view
      const tgt = new THREE.Vector3(0.05, 0.36, 0);
      fly(new THREE.Vector3(0.65, 0.36, -1.2).multiplyScalar(Math.max(1, 1.1 / camera.aspect)).add(tgt), tgt);
    }
  }
  $('tdXray').addEventListener('click', () => setXray(!X.on));
  if (import.meta.env.DEV) (window as unknown as { __tdPhi: (v: number) => void }).__tdPhi = (v: number) => (S.phi = v); // screenshot hook
  $('tdRun').addEventListener('click', () => {
    const e = sim();
    if (!e) return;
    e.dispatch({ type: 'setKey', key: e.state.running ? 'off' : 'run' });
    X.paused = false;
  });
  $('tdSlow').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest('button[data-s]') as HTMLElement | null;
    if (!b) return;
    X.slow = Number(b.dataset.s);
    $('tdSlow').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  });
  $('tdPause').addEventListener('click', () => (X.paused = !X.paused));
  $('tdFire').addEventListener('click', () => {
    // jump to just before the next cylinder's pilot shot, then let it play
    const target = 360 - ENGINE_SPEC.injectionBtdc - 18;
    let best = 720;
    for (let n = 1; n <= 6; n++) {
      const d = (((target - cylinderAngle(S.phi, n)) % 720) + 720) % 720;
      if (d > 1 && d < best) best = d;
    }
    S.phi += best;
  });

  // ----- init 3D lazily (when the page is shown) -----
  function init() {
    if (renderer) return;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      box3d.insertAdjacentHTML('afterbegin', '<p class="muted" style="padding:20px">WebGL is not available in this browser.</p>');
      return;
    }
    const r = renderer;
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    // shop lighting: a soft room reflection on the metal, filmic tone mapping and a shadow under the engine
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.85;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    box3d.insertBefore(r.domElement, box3d.firstChild);
    controls = new OrbitControls(camera, r.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.screenSpacePanning = true;
    camera.position.set(1.55, 1.05, 1.75);
    controls.target.set(0, 0.15, 0);
    const resize = () => {
      const w = box3d.clientWidth || 600, h = box3d.clientHeight || 420;
      r.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    new ResizeObserver(resize).observe(box3d);
    const ray = new THREE.Raycaster();
    let lastHit: THREE.Intersection | null = null;
    const pickAt = (ev: PointerEvent) => {
      const rc = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((ev.clientX - rc.left) / rc.width) * 2 - 1, -((ev.clientY - rc.top) / rc.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(world.children, true).find((h) => visibleUp(h.object) && !ghosted(h.object));
      lastHit = hit ?? null;
      return hit ? hit.object : null;
    };
    const compOf = (o: THREE.Object3D | null) => {
      while (o && !o.userData.comp) o = o.parent;
      return o ? (o.userData.comp as string) : null;
    };
    const subOf = (o: THREE.Object3D | null) => {
      while (o && !o.userData.sub) o = o.parent;
      return o ? (o.userData.sub as string) : null;
    };
    let down: [number, number] | null = null;
    let hoverT = 0;
    r.domElement.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
    r.domElement.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5;
      down = null;
      if (moved) return;
      const o = pickAt(e);
      if (S.inspect) {
        const s = subOf(o);
        if (s) pickSub(s);
        return;
      }
      const id = compOf(o);
      if (id === 'harness' && lastHit) {
        const n = harnessNodeAt(lastHit.point);
        if (n) {
          S.conn = n;
          select('harness');
          return;
        }
      }
      select(id === S.sel ? null : id);
    });
    const tip = $('tdTip');
    r.domElement.addEventListener('pointermove', (e) => {
      if (performance.now() - hoverT < 60) return;
      hoverT = performance.now();
      const o = pickAt(e);
      let name = '';
      if (S.inspect) {
        const s = subOf(o);
        name = s ? byId.get(S.inspect)!.part.subs.find((x) => x.id === s)?.name ?? '' : '';
      } else {
        const id = compOf(o);
        name = id ? byId.get(id)!.part.name : '';
        const n = id === 'harness' && lastHit ? harnessNodeAt(lastHit.point) : null;
        if (n) name = `${n.id}: ${n.cid ? n.comp : n.name}`;
      }
      tip.textContent = name;
      tip.style.display = name ? 'block' : 'none';
      const rc = box3d.getBoundingClientRect();
      tip.style.left = `${e.clientX - rc.left + 14}px`;
      tip.style.top = `${e.clientY - rc.top + 10}px`;
    });
    r.domElement.addEventListener('pointerleave', () => (tip.style.display = 'none'));
    let last = performance.now();
    const v = new THREE.Vector3();
    const loop = (now: number) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!box3d.offsetParent) return;
      stepAnim(now);
      stepBench(dt);
      const xrLive = X.on && !S.inspect && ready && stepXray(dt, now);
      if (S.turning && !S.inspect && !xrLive) {
        if (!crankOn()) {
          S.turning = false;
          $('tdTurn').textContent = 'Turn the crank';
        } else S.phi += dt * 90; // 15 rpm: slow enough to follow every stroke
      }
      // posed every frame, so a part that goes back on picks up the crank's timing at once
      if (!S.inspect && ready) pose(S.phi);
      if (S.tween && controls) {
        const t = Math.min(1, (now - S.tween.t0) / 800), k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        camera.position.lerpVectors(S.tween.fp, S.tween.tp, k);
        controls.target.lerpVectors(S.tween.ft, S.tween.tt, k);
        if (t >= 1) S.tween = null;
      }
      controls!.update();
      r.render(scene, camera);
      if (S.subLabs.length) {
        const w = box3d.clientWidth, h = box3d.clientHeight;
        for (const l of S.subLabs) {
          new THREE.Box3().setFromObject(l.obj).getCenter(v);
          v.project(camera);
          l.el.style.left = `${((v.x + 1) / 2) * w}px`;
          l.el.style.top = `${((1 - v.y) / 2) * h}px`;
        }
      }
    };
    requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) init();
  });
  io.observe(box3d);
  pose(0);
  renderSteps();
  renderCard();
}
