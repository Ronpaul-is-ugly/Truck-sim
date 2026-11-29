// Powertrain teardown on the 3D truck (Powertrain page). The driveline model's meshes carry a teardown unit (`td`) and a
// bench piece (`sub`) from tools/truck-model. Entering teardown stops the motion, gathers each unit's meshes into its
// own group (keeping where they were), and lets the units come off in a real shop order: each one slides off its fits,
// then is carried to the floor beside the truck. Any unit then opens up on the inspection bench into its pieces.
import THREE from './three-global';
import './engine.css';
import { paintRig, poseRig, type TruckRig } from './truck-model';
import { PT_TEARDOWN, type PtPart } from './powertrain-teardown-data';
import { createRoadranger } from './roadranger';

type V3 = [number, number, number];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// proto wheel-end tags: the axle shaft flange belongs to whichever shaft is in that hub; the rest only on the left
// forward-rear wheel end (the one the list takes apart)
const SHAFT_OF: Record<string, string> = { fL: 'frShaftL', fR: 'frShaftR', rL: 'rrShaftL', rR: 'rrShaftR' };

interface Saved { m: THREE.Mesh; parent: THREE.Object3D; pos: THREE.Vector3; quat: THREE.Quaternion; scale: THREE.Vector3; spot: unknown; vis: boolean; p0?: THREE.Vector3; sub: string; ex?: THREE.Vector3 }
interface Unit {
  part: PtPart;
  order: number;
  g: THREE.Group;
  meshes: Saved[];
  removed: boolean;
  bench: THREE.Vector3;
  subs: string[];
}
export interface PtContext {
  rig(): TruckRig | null;
  group(): THREE.Group | null;
  camera(): THREE.Camera | undefined;
  fly(p: THREE.Vector3, t: THREE.Vector3): void;
  renderer(): THREE.WebGLRenderer | undefined;
  box: HTMLElement;
  onExit(): void;
}

export function mountPtTeardown(panel: HTMLElement, ctx: PtContext) {
  panel.innerHTML = `
    <div class="tdProg"><span id="ptCount"></span><i><b id="ptFill"></b></i></div>
    <div class="bar" style="flex-wrap:wrap;margin-bottom:8px">
      <button id="ptNext" class="dark">Remove next part</button><button id="ptPrev">Install last part</button>
      <button id="ptStrip">Strip it all</button><button id="ptBuild">Rebuild it</button>
      <button id="ptView">Look at the bench</button><button id="ptExit">Back to the running truck</button>
    </div>
    <ol class="tdSteps ptSteps" id="ptSteps"></ol>
    <div class="egCard" id="ptCard"></div>`;
  const $ = (id: string) => panel.querySelector('#' + id) as HTMLElement;
  const ins = document.createElement('div');
  ins.className = 'tdInspect';
  ins.hidden = true;
  ins.innerHTML = `<b id="ptInsName"></b><span class="tdStepTxt" id="ptStepTxt"></span>
    <span class="tdBenchBtns"><button id="ptBPrev">◂ Put back</button><button id="ptBNext" class="dark">Take off next ▸</button><button id="ptBAll">All apart</button><button id="ptBNone">Reassemble</button></span>
    <button id="ptSpin" hidden>Turn the input shaft</button><button id="ptBack">Back to the truck</button>`;
  ctx.box.appendChild(ins);
  const labs = document.createElement('div');
  labs.className = 'h3labels ptLabs';
  ctx.box.appendChild(labs);
  const I = (id: string) => ins.querySelector('#' + id) as HTMLElement;

  const S = {
    on: false,
    rig: null as TruckRig | null,
    units: [] as Unit[],
    byId: new Map<string, Unit>(),
    sel: null as string | null,
    subSel: null as string | null,
    queue: [] as { u: Unit; to: boolean }[],
    anim: null as null | { u: Unit; t0: number; pts: THREE.Vector3[]; split: number; remove: boolean },
    inspect: null as string | null,
    bench: { order: [] as string[], step: 0, k: new Map<string, number>(), dir: new Map<string, THREE.Vector3>(), dist: 0.3 },
    hidden: [] as { o: THREE.Object3D; v: boolean }[],
    subLabs: [] as { el: HTMLElement; ms: THREE.Mesh[] }[],
    hl: new Map<THREE.Material, THREE.Material>(),
  };
  const canRemove = (u: Unit) => !u.removed && u.part.needs.every((n) => S.byId.get(n)?.removed ?? true);
  const blockersOff = (u: Unit) => u.part.needs.filter((n) => !S.byId.get(n)?.removed).map((n) => S.byId.get(n)!.part.name);
  const installBlockers = (u: Unit) => S.units.filter((d) => d.part.needs.includes(u.part.id) && d.removed).map((d) => d.part.name);
  const queued = (u: Unit) => S.queue.some((q) => q.u === u) || S.anim?.u === u;

  // ---------------- enter / exit ----------------
  function enter(): boolean {
    const rig = ctx.rig();
    if (!rig || S.on) return !!rig;
    S.on = true;
    S.rig = rig;
    poseRig(rig, {}, {}, {}, 0); // everything at rest, so parts line up as built
    rig.seeInside = false;
    rig.sel = null;
    paintRig(rig);
    rig.root.updateMatrixWorld(true);
    const units = new Map<string, Unit>();
    PT_TEARDOWN.forEach((part, order) => {
      const g = new THREE.Group();
      g.name = 'td_' + part.id;
      units.set(part.id, { part, order, g, meshes: [], removed: false, bench: new THREE.Vector3(), subs: [] });
    });
    const found: [THREE.Mesh, string, string, THREE.Vector3 | undefined][] = [];
    const m3 = new THREE.Matrix3();
    rig.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      let td: string | undefined, sub: string | undefined, wheel: string | undefined, ex: THREE.Vector3 | undefined;
      for (let p: THREE.Object3D | null = m; p && p !== rig.root; p = p.parent) {
        td = td ?? p.userData.td;
        sub = sub ?? p.userData.sub;
        wheel = wheel ?? p.userData.wheel;
        // `ex`: the way this piece comes off on the bench, in its parent's frame (e.g. a U-joint cup along its trunnion)
        const e = p.userData.ex;
        if (!ex && Array.isArray(e) && p.parent) ex = new THREE.Vector3(e[0], e[1], e[2]).applyMatrix3(m3.setFromMatrix4(p.parent.matrixWorld));
      }
      // numbered pieces (cup0..cup3) are one bench step and one card; each still moves its own way
      sub = sub?.replace(/\d+$/, '');
      if (!td) return;
      if (td === 'shaft') td = wheel ? SHAFT_OF[wheel] : undefined;
      else if (td.startsWith('we') && wheel !== 'fL') td = undefined;
      if (td && units.has(td)) found.push([m, td, sub || 'main', ex]);
    });
    for (const [m, td, sub, ex] of found) {
      const u = units.get(td)!;
      u.meshes.push({ m, parent: m.parent!, pos: m.position.clone(), quat: m.quaternion.clone(), scale: m.scale.clone(), spot: m.userData.spot, vis: m.visible, sub, ex });
      if (!u.subs.includes(sub)) u.subs.push(sub);
    }
    for (const u of units.values()) {
      rig.root.add(u.g);
      for (const s of u.meshes) {
        u.g.attach(s.m);
        s.m.visible = true;
        s.m.userData.spot = 'td:' + u.part.id;
        s.p0 = s.m.position.clone();
      }
    }
    S.units = [...units.values()].filter((u) => u.meshes.length);
    S.byId = new Map(S.units.map((u) => [u.part.id, u]));
    layoutBench();
    ctx.box.classList.add('ptOn');
    S.sel = null;
    render();
    return true;
  }
  function exit() {
    if (!S.on) return;
    exitInspect(false);
    S.queue = [];
    S.anim = null;
    for (const u of S.units) {
      for (const s of u.meshes) {
        s.parent.add(s.m);
        s.m.position.copy(s.pos);
        s.m.quaternion.copy(s.quat);
        s.m.scale.copy(s.scale);
        s.m.userData.spot = s.spot;
        s.m.visible = s.vis;
      }
      u.g.parent?.remove(u.g);
    }
    S.units = [];
    S.byId.clear();
    S.on = false;
    ctx.box.classList.remove('ptOn');
    if (S.rig) paintRig(S.rig);
    ctx.onExit();
  }

  // ---------------- bench layout: rows on the floor along the left side, in removal order ----------------
  function layoutBench() {
    S.rig!.root.updateMatrixWorld(true);
    let x = 1.8, z0 = 2.0, depth = 0;
    for (const u of S.units) {
      const bb = new THREE.Box3().setFromObject(u.g);
      const size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
      if (x - size.x < -7.6 && x < 1.8) {
        z0 += depth + 0.35;
        x = 1.8;
        depth = 0;
      }
      const tx = x - size.x / 2, tz = z0 + size.z / 2;
      x -= size.x + 0.3;
      depth = Math.max(depth, size.z);
      u.bench.set(tx - ctr.x, 0.01 - bb.min.y, tz - ctr.z);
    }
  }

  // ---------------- highlight ----------------
  function paint() {
    if (!S.rig) return;
    for (const u of S.units) {
      const on = S.sel === u.part.id;
      for (const s of u.meshes) {
        const base = S.rig.base.get(s.m) ?? s.m.material;
        const mine = on && (!S.inspect || !S.subSel || s.sub === S.subSel);
        s.m.material = mine && !(S.inspect && !S.subSel) ? hi(base as THREE.Material) : (base as THREE.Material);
      }
    }
  }
  function hi(m: THREE.Material) {
    let c = S.hl.get(m);
    if (!c) {
      const x = (m as THREE.MeshStandardMaterial).clone();
      x.emissive = new THREE.Color(0x6a4a00);
      x.emissiveIntensity = 0.7;
      S.hl.set(m, x);
      c = x;
    }
    return c;
  }

  // ---------------- UI ----------------
  function render() {
    renderSteps();
    renderCard();
    paint();
  }
  function renderSteps() {
    const off = S.units.filter((u) => u.removed).length, total = S.units.length;
    $('ptCount').textContent = off === 0 ? `Assembled · ${total} units to remove` : off === total ? `Everything is off · ${total} of ${total}` : `${off} of ${total} units off`;
    $('ptFill').style.width = `${(off / Math.max(1, total)) * 100}%`;
    // grouped by where it is on the truck; the numbers are the shop order
    const areas = [...new Set(S.units.map((u) => u.part.area))];
    $('ptSteps').innerHTML = areas.map((area) => `<li class="ptArea">${esc(area)}</li>` + S.units.filter((u) => u.part.area === area).map((u) => {
      const st = u.removed ? 'off' : canRemove(u) ? 'next' : '';
      return `<li data-id="${u.part.id}" class="${st}${S.sel === u.part.id ? ' sel' : ''}"><span>${u.order + 1}</span>${esc(u.part.name)}</li>`;
    }).join('')).join('');
    ($('ptNext') as HTMLButtonElement).disabled = !S.units.some((u) => canRemove(u) && !queued(u));
    ($('ptPrev') as HTMLButtonElement).disabled = !S.units.some((u) => u.removed);
  }
  function renderCard() {
    const card = $('ptCard');
    const u = S.sel ? S.byId.get(S.sel) : null;
    if (!u) {
      card.innerHTML = `<p class="muted">Press <b>Remove next part</b> to take the driveline apart one step at a time, or click any part on the truck. Every unit can then be taken apart on the inspection bench, down to the ring and pinion, the spider gears and the bearings.</p>`;
      return;
    }
    const p = u.part;
    if (RR.on && RR.m && S.inspect === p.id) {
      const st = RR.m.steps()[RR.m.step()], T = st.task;
      card.innerHTML = `<h4>${esc(st.t)} <span class="muted small" style="letter-spacing:.08em">· step ${RR.m.step() + 1} of ${RR.m.steps().length}</span></h4>
        <ol class="small" style="margin:6px 0 8px;padding-left:20px">${st.body.map((b: string) => `<li>${esc(b)}</li>`).join('')}</ol>
        <p class="small muted">${esc(st.ref)}</p>
        ${T && T.type === 'mc' ? `<div class="tdSub"><b>Check yourself</b><p>${esc(T.q)}</p><div class="tdSubs">${T.opts.map((o: string, i: number) => `<button data-mc="${i}" class="${RR.mc === i ? 'on' : ''}">${esc(o)}</button>`).join('')}</div>${RR.mc !== null ? `<p class="${RR.mc === T.ok ? 'ok' : 'bad'} small">${RR.mc === T.ok ? 'Right. ' : 'Not quite. '}${esc(T.why)}</p>` : ''}</div>` : ''}
        ${T && T.type === 'chk' ? `<div class="tdSub"><b>Before you start</b><ul class="small" style="margin:4px 0;padding-left:18px">${T.items.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        <p class="small muted" style="margin-top:8px">Eaton Fuller Roadranger twin countershaft: a 5-speed front section with two countershafts that share the load, and a 2-speed planetary-style range in the auxiliary section. The automated version on this truck is built on the same gearbox. Procedures: Eaton Fuller TRSM0550, TRSM0670, RTOF-11610.</p>`;
      return;
    }
    const why = !u.removed && !canRemove(u) ? `<p class="small muted">Comes off after: ${esc(blockersOff(u).join(', '))}.</p>` : '';
    const ib = u.removed ? installBlockers(u) : [];
    const whyIn = u.removed && ib.length ? `<p class="small muted">Goes back on after: ${esc(ib.join(', '))}.</p>` : '';
    const subs = p.subs.filter((s) => u.subs.includes(s.id));
    const sub = S.subSel ? subs.find((s) => s.id === S.subSel) : null;
    card.innerHTML = `
      <h4>${esc(p.name)} <span class="muted small" style="letter-spacing:.08em">· ${esc(p.area)}</span></h4>
      <p>${esc(p.does)}</p>
      <p><span class="k">Made of</span>${esc(p.made)}</p>
      <p><span class="k">Inspect</span>${esc(p.inspect)}</p>
      <p><span class="k">Removal</span>${esc(p.removal)}</p>
      ${why}${whyIn}
      <div class="bar" style="margin-top:8px;flex-wrap:wrap">
        ${u.removed ? `<button id="ptIn" ${ib.length ? 'disabled' : ''}>Install</button>` : `<button id="ptOut" ${canRemove(u) ? '' : 'disabled'}>Remove</button>`}
        <button id="ptIns" class="dark">${S.inspect === p.id ? 'Close inspection' : 'Take it apart on the bench'}</button>
      </div>
      ${subs.length ? `<div class="tdSubs"><div class="lab" style="margin:10px 0 4px">Made up of</div>${subs.map((s) => `<button data-sub="${s.id}" class="${S.subSel === s.id ? 'on' : ''}">${esc(s.name)}</button>`).join('')}</div>` : ''}
      ${sub ? `<div class="tdSub"><b>${esc(sub.name)}</b><p>${esc(sub.does)}</p><p><span class="k">Made of</span>${esc(sub.made)}</p></div>` : ''}`;
  }
  function select(id: string | null) {
    S.sel = id;
    if (!S.inspect) S.subSel = null;
    render();
  }

  // ---------------- removal / install ----------------
  function enqueue(u: Unit, removed: boolean) {
    S.queue.push({ u, to: removed });
    startNext();
  }
  function startNext() {
    if (S.anim || !S.queue.length) return;
    const { u, to } = S.queue.shift()!;
    if (to ? !canRemove(u) : !u.removed || installBlockers(u).length) {
      startNext();
      return;
    }
    const pull = new THREE.Vector3(...((u.part.pull ?? [0, 0.3, 0]) as V3));
    const home = new THREE.Vector3();
    u.removed = to;
    const pts = to ? [u.g.position.clone(), home.clone().add(pull), u.bench.clone()] : [u.g.position.clone(), home.clone().add(pull), home];
    S.anim = { u, t0: performance.now(), pts, split: to ? 0.3 : 0.7, remove: to };
    renderSteps();
    renderCard();
  }
  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function stepAnim(now: number) {
    const a = S.anim;
    if (!a) return;
    const dur = S.queue.length > 3 ? 900 : 1700;
    const t = Math.min(1, (now - a.t0) / dur);
    const [p0, p1, p2] = a.pts;
    const p = new THREE.Vector3();
    // the slide along the fits is straight; the carry to or from the floor arcs up over whatever is in the way
    const straightFirst = a.remove;
    if (t < a.split) {
      const k = ease(t / a.split);
      p.lerpVectors(p0, p1, k);
      if (!straightFirst) p.y += Math.sin(Math.PI * k) * 0.5;
    } else {
      const k = ease((t - a.split) / (1 - a.split));
      p.lerpVectors(p1, p2, k);
      if (straightFirst) p.y += Math.sin(Math.PI * k) * 0.5;
    }
    a.u.g.position.copy(p);
    if (t >= 1) {
      S.anim = null;
      startNext();
      renderSteps();
    }
  }
  function removeNext() {
    const u = S.units.find((x) => canRemove(x) && !queued(x));
    if (u) {
      select(u.part.id);
      enqueue(u, true);
    }
  }
  function installLast() {
    const u = [...S.units].reverse().find((x) => x.removed && !installBlockers(x).length && !queued(x));
    if (u) {
      select(u.part.id);
      enqueue(u, false);
    }
  }
  function stripAll() {
    exitInspect();
    const sim = new Set(S.units.filter((u) => u.removed).map((u) => u.part.id));
    for (let pass = 0; pass < 5; pass++)
      for (const u of S.units) {
        if (sim.has(u.part.id) || queued(u)) continue;
        if (u.part.needs.every((n) => sim.has(n) || !S.byId.has(n))) {
          S.queue.push({ u, to: true });
          sim.add(u.part.id);
        }
      }
    startNext();
    flyBench();
  }
  function buildAll() {
    exitInspect();
    const off = new Set(S.units.filter((u) => u.removed).map((u) => u.part.id));
    for (let pass = 0; pass < 30 && off.size; pass++)
      for (const u of [...S.units].reverse()) {
        if (!off.has(u.part.id)) continue;
        if (!S.units.some((d) => d.part.needs.includes(u.part.id) && off.has(d.part.id))) {
          S.queue.push({ u, to: false });
          off.delete(u.part.id);
        }
      }
    startNext();
  }
  const flyBench = () => ctx.fly(new THREE.Vector3(-2.2, 5.4, 10.5), new THREE.Vector3(-2.6, 0.2, 3.0));

  // ---------------- inspection bench ----------------
  const EX_DIST = 0.09;
  const FALLBACK: V3[] = [[0, 1, 0], [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0.7, 0.7], [0, 0.7, -0.7]];
  function enterInspect(id: string) {
    const u = S.byId.get(id);
    if (!u || S.anim?.u === u) return;
    exitInspect(false);
    S.inspect = id;
    S.sel = id;
    S.subSel = null;
    // hide everything but this unit
    const g = ctx.group();
    const hide = (o: THREE.Object3D) => {
      S.hidden.push({ o, v: o.visible });
      o.visible = false;
    };
    g?.children.forEach((o) => o !== S.rig!.root && hide(o));
    S.rig!.root.children.forEach((o) => o !== u.g && hide(o));
    for (const s of u.meshes) s.m.userData.spot = 'sub:' + s.sub;
    // pieces fly out from the unit's center, in the bench order (outer parts first), the rest stay as the base piece
    u.g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(u.g);
    const ctr = bb.getCenter(new THREE.Vector3()), size = bb.getSize(new THREE.Vector3()).length();
    if (id === 'trans') {
      startRR(u, ctr);
      return;
    }
    const order = (u.part.bench ?? []).filter((s) => u.subs.includes(s));
    S.bench.order = order;
    S.bench.step = 0;
    S.bench.k = new Map(order.map((s) => [s, 0]));
    S.bench.dir = new Map();
    S.bench.dist = Math.max(0.12, size * 0.3);
    order.forEach((sid, i) => {
      const sb = new THREE.Box3();
      u.meshes.forEach((s) => s.sub === sid && sb.expandByObject(s.m));
      const d = sb.getCenter(new THREE.Vector3()).sub(ctr);
      if (d.length() < size * 0.12) d.set(...FALLBACK[i % FALLBACK.length]);
      d.normalize().multiplyScalar(1 + 0.05 * i);
      S.bench.dir.set(sid, d);
    });
    // frame the camera on the fully apart layout, then start assembled
    order.forEach((sid) => S.bench.k.set(sid, 1));
    setExplode();
    const all = new THREE.Box3();
    u.meshes.forEach((s) => all.expandByObject(s.m));
    order.forEach((sid) => S.bench.k.set(sid, 0));
    setExplode();
    const c2 = all.getCenter(new THREE.Vector3()), r = all.getBoundingSphere(new THREE.Sphere()).radius;
    const dir = new THREE.Vector3(0.75, 0.6, 1.1).normalize();
    c2.y += r * 0.12; // room for the bench controls across the top
    ctx.fly(c2.clone().addScaledVector(dir, Math.max(0.45, r * 1.75)), c2);
    lastLook.copy(c2);
    ins.hidden = false;
    I('ptInsName').textContent = u.part.name;
    buildSubLabels(u);
    renderBench();
    render();
  }
  function exitInspect(fly = true) {
    if (!S.inspect) return;
    const u = S.byId.get(S.inspect);
    S.inspect = null;
    S.subSel = null;
    stopRR();
    for (const h of S.hidden) h.o.visible = h.v;
    S.hidden = [];
    if (u)
      for (const s of u.meshes) {
        s.m.position.copy(s.p0!);
        s.m.userData.spot = 'td:' + u.part.id;
      }
    ins.hidden = true;
    labs.innerHTML = '';
    S.subLabs = [];
    render();
    if (fly && u) {
      const bb = new THREE.Box3().setFromObject(u.g), c = bb.getCenter(new THREE.Vector3());
      ctx.fly(c.clone().add(new THREE.Vector3(1.6, 1.4, 2.8)), c);
    }
  }
  function setExplode() {
    const u = S.inspect ? S.byId.get(S.inspect) : null;
    if (!u) return;
    for (const s of u.meshes) {
      const k = S.bench.k.get(s.sub) ?? 0, d = S.bench.dir.get(s.sub);
      s.m.position.copy(s.p0!);
      if (!k) continue;
      if (s.ex) s.m.position.addScaledVector(s.ex, k * EX_DIST); // small pieces pressed off along their own axis
      else if (d) s.m.position.addScaledVector(d, k * S.bench.dist);
    }
  }
  function stepBench(dt: number) {
    if (!S.inspect) return;
    let moved = false;
    S.bench.order.forEach((id, i) => {
      const k = S.bench.k.get(id) ?? 0, t = i < S.bench.step ? 1 : 0;
      if (k === t) return;
      S.bench.k.set(id, t > k ? Math.min(t, k + dt * 1.6) : Math.max(t, k - dt * 1.6));
      moved = true;
    });
    if (moved) setExplode();
  }
  function renderBench() {
    const u = S.inspect ? S.byId.get(S.inspect) : null;
    if (!u) return;
    I('ptSpin').hidden = !RR.on;
    if (RR.on && RR.m) {
      const n = RR.m.steps().length, st = RR.m.step();
      I('ptStepTxt').textContent = `Step ${st + 1} of ${n} · ${RR.m.viewName()}`;
      (I('ptBPrev') as HTMLButtonElement).disabled = st === 0;
      (I('ptBNext') as HTMLButtonElement).disabled = st >= n - 1;
      I('ptBNext').textContent = st < n - 1 ? `Next: ${RR.m.steps()[st + 1].t} ▸` : 'Fully apart';
      (I('ptBAll') as HTMLButtonElement).disabled = st >= n - 1;
      (I('ptBNone') as HTMLButtonElement).disabled = st === 0;
      return;
    }
    const n = S.bench.order.length, st = S.bench.step;
    const name = (id: string) => u.part.subs.find((x) => x.id === id)?.name ?? id;
    I('ptStepTxt').textContent = !n ? 'One piece' : st === 0 ? `Assembled · ${n} pieces come off` : st === n ? `Fully apart · ${n} of ${n}` : `${st} of ${n} off · last: ${name(S.bench.order[st - 1])}`;
    (I('ptBPrev') as HTMLButtonElement).disabled = st === 0;
    (I('ptBNext') as HTMLButtonElement).disabled = st >= n;
    I('ptBNext').textContent = st < n ? `Take off: ${name(S.bench.order[st])} ▸` : 'Take off next ▸';
    (I('ptBAll') as HTMLButtonElement).disabled = st >= n;
    (I('ptBNone') as HTMLButtonElement).disabled = st === 0;
  }
  function benchGo(step: number) {
    const fwd = step > S.bench.step;
    S.bench.step = Math.max(0, Math.min(S.bench.order.length, step));
    renderBench();
    // small pieces (U-joint cups, needles, seals) on a long part: bring the camera in to where they come off
    const u = S.inspect ? S.byId.get(S.inspect) : null, sid = S.bench.order[S.bench.step - 1];
    if (!fwd || !u || !sid) return;
    const ms = u.meshes.filter((m) => m.sub === sid && m.ex);
    if (!ms.length) return;
    const ub = new THREE.Box3();
    u.meshes.forEach((m) => ub.expandByObject(m.m));
    // gltfpack moves mesh origins, so place pieces by their bounding-box centres
    const ctr = (m: Saved) => new THREE.Box3().setFromObject(m.m).getCenter(new THREE.Vector3());
    const pts = ms.map((m) => ({ m, p: ctr(m) }));
    const near = pts.reduce((a, b) => (b.p.distanceTo(lastLook) < a.p.distanceTo(lastLook) ? b : a));
    const sb = new THREE.Box3();
    // the joint nearest to where we already look: its pieces of this step, where they end up
    pts.forEach(({ m, p }) => {
      if (p.distanceTo(near.p) < 0.15) sb.expandByPoint(p).expandByPoint(p.clone().addScaledVector(m.ex!, -EX_DIST));
    });
    if (sb.isEmpty() || sb.getSize(new THREE.Vector3()).length() > ub.getSize(new THREE.Vector3()).length() * 0.4) return;
    const c = sb.getCenter(new THREE.Vector3());
    lastLook.copy(c);
    ctx.fly(c.clone().add(new THREE.Vector3(0.22, 0.2, 0.32)), c);
  }
  const lastLook = new THREE.Vector3();
  function buildSubLabels(u: Unit) {
    labs.innerHTML = '';
    S.subLabs = [];
    for (const sid of u.subs) {
      const s = u.part.subs.find((x) => x.id === sid);
      if (!s) continue;
      const el = document.createElement('div');
      el.className = 'h3lab v3spot';
      el.textContent = s.name;
      el.dataset.sub = sid;
      el.addEventListener('click', () => pickSub(sid));
      labs.appendChild(el);
      S.subLabs.push({ el, ms: u.meshes.filter((m) => m.sub === sid).map((m) => m.m) });
    }
  }
  function pickSub(id: string) {
    if (!S.inspect) return;
    S.subSel = S.subSel === id ? null : id;
    S.subLabs.forEach((l) => l.el.classList.toggle('on', l.el.dataset.sub === S.subSel));
    render();
  }

  // ---------------- Roadranger transmission on the bench ----------------
  const RR = { m: null as ReturnType<typeof createRoadranger> | null, on: false, spin: false, mc: null as number | null, labs: new Map<string, HTMLElement>(), view: '' };
  function envMap() {
    for (const m of S.rig?.base.values() ?? []) {
      const e = (m as THREE.MeshStandardMaterial).envMap;
      if (e) return e;
    }
    return null;
  }
  function startRR(u: Unit, ctr: THREE.Vector3) {
    if (!RR.m) RR.m = createRoadranger({ envMap: envMap() });
    const m = RR.m;
    S.hidden.push({ o: u.g, v: u.g.visible });
    u.g.visible = false;
    S.rig!.root.add(m.root);
    m.root.position.copy(ctr).add(new THREE.Vector3(0.12, 0, 0));
    m.go(0, true);
    m.place();
    const r = ctx.renderer();
    if (r) r.localClippingEnabled = true; // the cutaway case
    RR.on = true;
    RR.spin = false;
    RR.mc = null;
    RR.view = '';
    S.bench.order = [];
    ins.hidden = false;
    I('ptInsName').textContent = 'Roadranger 10-speed overhaul';
    I('ptSpin').textContent = 'Turn the input shaft';
    rrStep(0, true);
  }
  function rrStep(i: number, instant = false) {
    if (!RR.m) return;
    RR.m.go(i, instant);
    RR.mc = null;
    const [p, t] = RR.m.camera();
    ctx.fly(p, t);
    renderBench();
    render();
  }
  function stopRR() {
    if (!RR.on || !RR.m) return;
    RR.on = false;
    RR.m.root.parent?.remove(RR.m.root);
    RR.labs.forEach((el) => el.remove());
    RR.labs.clear();
    const r = ctx.renderer();
    if (r) r.localClippingEnabled = false;
    I('ptSpin').hidden = true;
  }
  function rrFrame(now: number, dt: number) {
    const m = RR.m!, cam = ctx.camera();
    if (RR.spin) m.spin(dt * 1.2);
    const { labels } = m.frame(now);
    if (!cam) return;
    const w = ctx.box.clientWidth, h = ctx.box.clientHeight, seen = new Set<string>();
    for (const [id, nm, p] of labels as [string, string, THREE.Vector3][]) {
      let el = RR.labs.get(id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'h3lab v3spot';
        labs.appendChild(el);
        RR.labs.set(id, el);
      }
      if (el.textContent !== nm) el.textContent = nm;
      v.copy(p).project(cam);
      el.style.display = v.z > 1 ? 'none' : '';
      el.style.left = `${((v.x + 1) / 2) * w}px`;
      el.style.top = `${((1 - v.y) / 2) * h}px`;
      seen.add(id);
    }
    RR.labs.forEach((el, id) => {
      if (!seen.has(id)) el.style.display = 'none';
    });
  }

  // ---------------- per frame ----------------
  let last = 0;
  const v = new THREE.Vector3();
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    stepAnim(now);
    stepBench(dt);
    if (RR.on) rrFrame(now, dt);
    const cam = ctx.camera();
    if (S.subLabs.length && cam) {
      const w = ctx.box.clientWidth, h = ctx.box.clientHeight;
      for (const l of S.subLabs) {
        const bb = new THREE.Box3();
        l.ms.forEach((m) => bb.expandByObject(m));
        bb.getCenter(v).project(cam);
        l.el.style.display = v.z > 1 ? 'none' : '';
        l.el.style.left = `${((v.x + 1) / 2) * w}px`;
        l.el.style.top = `${((1 - v.y) / 2) * h}px`;
      }
    }
  }
  /** A click on the 3D truck while taking it apart. Returns true if it was ours. */
  function pick(spot: string): boolean {
    if (!S.on) return false;
    if (spot.startsWith('sub:')) pickSub(spot.slice(4));
    else if (spot.startsWith('td:') && !S.inspect) select(S.sel === spot.slice(3) ? null : spot.slice(3));
    return true;
  }

  // ---------------- events ----------------
  $('ptNext').addEventListener('click', () => {
    exitInspect();
    removeNext();
  });
  $('ptPrev').addEventListener('click', () => {
    exitInspect();
    installLast();
  });
  $('ptStrip').addEventListener('click', stripAll);
  $('ptBuild').addEventListener('click', buildAll);
  $('ptView').addEventListener('click', () => {
    exitInspect(false);
    flyBench();
  });
  $('ptExit').addEventListener('click', exit);
  $('ptSteps').addEventListener('click', (e) => {
    const li = (e.target as HTMLElement).closest('li[data-id]') as HTMLElement | null;
    if (!li) return;
    if (S.inspect && li.dataset.id !== S.inspect) exitInspect(false);
    select(li.dataset.id!);
  });
  $('ptCard').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const u = S.sel ? S.byId.get(S.sel) : null;
    if (!u) return;
    if (t.id === 'ptOut') {
      exitInspect();
      enqueue(u, true);
    } else if (t.id === 'ptIn') {
      exitInspect();
      enqueue(u, false);
    } else if (t.id === 'ptIns') {
      if (S.inspect === u.part.id) exitInspect();
      else enterInspect(u.part.id);
    } else if (t.dataset.mc !== undefined && RR.on) {
      RR.mc = Number(t.dataset.mc);
      renderCard();
    } else if (t.dataset.sub) {
      if (S.inspect !== u.part.id) enterInspect(u.part.id);
      pickSub(t.dataset.sub);
    }
  });
  I('ptBack').addEventListener('click', () => exitInspect());
  I('ptSpin').addEventListener('click', () => {
    RR.spin = !RR.spin;
    I('ptSpin').textContent = RR.spin ? 'Stop turning' : 'Turn the input shaft';
  });
  I('ptBNext').addEventListener('click', () => {
    if (RR.on) return rrStep(RR.m!.step() + 1);
    const id = S.bench.order[S.bench.step];
    benchGo(S.bench.step + 1);
    if (id && S.subSel !== id) pickSub(id);
  });
  I('ptBPrev').addEventListener('click', () => (RR.on ? rrStep(RR.m!.step() - 1, true) : benchGo(S.bench.step - 1)));
  I('ptBAll').addEventListener('click', () => (RR.on ? rrStep(RR.m!.steps().length - 1) : benchGo(S.bench.order.length)));
  I('ptBNone').addEventListener('click', () => (RR.on ? rrStep(0, true) : benchGo(0)));

  return { enter, exit, frame, pick, active: () => S.on, state: S };
}
