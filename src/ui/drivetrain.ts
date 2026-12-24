// Drivetrain page: clutch, transmission, driveshaft and tandem drive axles. Same engine instance as every
// other page (window.simEngine): the driveline turns with the truck's own engine and road speed, the TCM
// and ABS codes go out on the J1939 bus, and the range shift uses air from the air brake system.
// This file only draws and dispatches actions; the physics lives in src/engine/physics/drivetrain.ts.
import './drivetrain.css';
import THREE from './three-global';
import { mountPtTeardown } from './powertrain-teardown';
import { mountTransFlow } from './trans-flow';
import { attachTruckModel, axleGearAngles, loadTruckModel, paintRig, poseRig, selectPart, setGlow, setSeeInside, BRAKE_OF, type TruckRig, type SpinKey, type WheelKey } from './truck-model';
import {
  DRIVETRAIN_CHECKS, DRIVETRAIN_COMPONENTS, DRIVETRAIN_FAULTS, DRIVETRAIN_SPEC, GEARS, AXLE, REVMI,
  type SimEngine, type DrivetrainCheck, type DrivetrainFault,
} from '../engine';

declare global {
  interface Window {
    simEngine: SimEngine;
  }
}

const $ = (id: string) => document.getElementById(id)!;
const eng = () => window.simEngine;
const NS = 'http://www.w3.org/2000/svg';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const F = (c: number) => Math.round(c * 1.8 + 32);
const SPEC = DRIVETRAIN_SPEC;

const U = {
  part: 'clutch' as string,
  checks: [] as string[],
  analyzer: false,
  orders: true,
  instructor: new Map<string, string[]>(),
  mystery: null as null | { fault: DrivetrainFault; ids: string[]; answered: string | null },
  phase: { ds: 0, w: 0 },
};

// ---------------- markup ----------------
const sec = $('sec-drive');
sec.innerHTML = `
<section class="panel" style="--c:var(--blue)">
  <h2>The powertrain on the truck · 3D</h2>
  <div class="v3wrap">
    <div><div class="v3box dt3box" id="dt3d"></div>
      <p class="note" style="margin:6px 0 0">The whole truck: the engine, then the clutch, the automated 10-speed, the two-piece driveshaft on its carrier bearing, the tandem drive axles with the power divider, and the wheel ends with their S-cam air brakes. Everything turns with the live truck: drive it with the buttons below or the Vehicle control panel. Click any part. <b>Take it apart</b> pulls the driveline down in shop order, right to the ring and pinion and the spider gears.</p></div>
    <div>
      <div class="bar" style="margin-bottom:6px"><button id="dt3Td" class="dark">Take it apart</button></div>
      <div id="dtTd" hidden></div>
      <div id="dt3Live">
      <div class="bar" style="flex-wrap:wrap">
        <button id="dt3Home">Whole truck</button><button data-cam="under">Underneath</button><button data-cam="trans">Transmission</button><button data-cam="axles">Drive axles</button><button data-cam="wheel">Wheel end and brake</button>
      </div>
      <div class="bar" style="flex-wrap:wrap;margin-top:6px">
        <label class="small"><input type="checkbox" id="dt3Inside"> See inside (cases and drums clear)</label>
        <label class="small"><input type="checkbox" id="dt3Labels" checked> Labels</label>
      </div>
      <div class="bar" style="margin-top:6px"><span class="small muted">Motion</span><span class="seg" id="dt3Speed"><button data-v="1">Real speed</button><button data-v="0.25">1/4</button><button data-v="0.08">Slow</button></span></div>
      <div class="v3chips" id="dt3Chips"></div>
      <div class="egCard" id="dt3Card"></div>
      <div class="egRead" id="dt3Read" style="grid-template-columns:repeat(2,1fr)"></div>
      </div>
    </div>
  </div>
</section>
<section class="panel" style="--c:var(--blue)">
  <h2>Driveline · live from the truck</h2>
  <div class="dtGrid">
    <div>
      <svg id="dtSvg" viewBox="0 0 1000 420" role="img" aria-label="Plan view of the clutch, transmission, driveshaft and tandem drive axles"></svg>
      <p class="note">Seen from above, front of the truck on the left. Click any part to read about it. Shaft stripes turn at the real shaft speed (slowed down so you can follow them).</p>
    </div>
    <div class="dtSide">
      <div class="lab">Dash</div>
      <div class="dtLamps"><div class="lamp amb" id="dtAtc">ATC</div><div class="lamp amb" id="dtIadL">IAD LOCK</div><div class="lamp amb" id="dtDiffL">DIFF LOCK</div></div>
      <div class="lab">Inter-axle differential lock</div>
      <span class="seg" id="dtIad"><button data-v="0">Unlocked</button><button data-v="1">Locked</button></span>
      <div class="lab" style="margin-top:10px">Wheel differential lock</div>
      <span class="seg" id="dtDiff"><button data-v="0">Off</button><button data-v="1">On</button></span>
      <div class="small muted" id="dtLockMsg" style="margin-top:4px"></div>
      <div class="lab" style="margin-top:14px">Drive it</div>
      <div class="dtDrive">
        <button data-run="cruise">Highway cruise</button>
        <button data-run="grade">Pull the grade</button>
        <button data-run="coast">Let it coast</button>
        <button data-run="stop">Stop</button>
        <button data-run="ice">Launch on ice</button>
        <button data-run="iceGrade">Icy grade</button>
      </div>
      <div class="small muted" style="margin-top:6px">These set the Vehicle control panel above: key, speed, load and road.</div>
    </div>
  </div>
  <div class="status" id="dtStatus"></div>
</section>
<section class="panel" style="--c:var(--blue)" id="dtTransFlow">
  <h2>Transmission power flow · 10, 13 and 18 speed</h2>
  <div id="tfHost"></div>
</section>
<div class="row r2">
  <section class="panel" style="--c:var(--amber)" id="dtFlowPanel">
    <h2>Follow the power · gears and torque</h2>
    <div id="dtFlow"></div>
    <h3 style="margin-top:14px">The 10 gears (5-speed main box × 2-speed range)</h3>
    <div id="dtGears"></div>
  </section>
  <section class="panel" style="--c:var(--violet)" id="dtPartPanel">
    <h2>Parts explorer</h2>
    <div class="bar" id="dtPartList"></div>
    <div class="egCard" id="dtPartCard" style="margin-top:10px"></div>
  </section>
</div>
<section class="panel" style="--c:var(--red)">
  <h2>Vibration analyzer (NVH)</h2>
  <div class="bar"><button id="dtAn" class="dark">Attach the analyzer</button><label class="small"><input type="checkbox" id="dtOrd" checked> Show shaft order lines</label><span class="small muted">Vibration frequency × 60 ÷ shaft rpm = order. 1st order of a shaft: unbalance, a worn U-joint or bearing. 2nd order of the driveshaft: U-joint angles or phasing.</span></div>
  <svg id="dtSpec" viewBox="0 0 1000 220" role="img" aria-label="Vibration spectrum"></svg>
</section>
<div class="row r2">
  <section class="panel" style="--c:var(--green)">
    <h2>Hands-on checks</h2>
    <div class="bar" id="dtChecks"></div>
    <div id="dtCheckLog" class="dtLog" style="margin-top:8px"></div>
  </section>
  <section class="panel" style="--c:var(--blue)">
    <h2>Mystery powertrain fault</h2>
    <div id="dtMystery"></div>
    <details style="margin-top:14px"><summary class="small muted">Instructor: put powertrain faults on the truck</summary><div id="dtInstr"></div></details>
  </section>
</div>`;

mountTransFlow($('tfHost'));

// ---------------- schematic ----------------
const svg = $('dtSvg') as unknown as SVGSVGElement;
function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element = svg): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
}
function text(x: number, y: number, s: string, attrs: Record<string, string | number> = {}, parent: Element = svg) {
  const t = el('text', { x, y, fill: '#cccccc', 'font-size': 13, 'font-family': 'IBM Plex Mono, monospace', ...attrs }, parent);
  t.textContent = s;
  return t;
}
const part = (id: string) => {
  const g = el('g', { 'data-part': id, class: 'dtPart' });
  return g;
};
// a turning shaft: a dark tube with a dashed stripe whose offset moves with shaft speed
function shaft(x1: number, y1: number, x2: number, y2: number, parent: Element, w = 14) {
  el('line', { x1, y1, x2, y2, stroke: '#2a2a2a', 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
  return el('line', { x1, y1, x2, y2, stroke: '#b3b3b3', 'stroke-width': w - 6, 'stroke-dasharray': '6 10' }, parent);
}

// engine
const gEng = part('clutch');
el('rect', { x: 20, y: 150, width: 110, height: 120, fill: '#171717', stroke: '#3a3a3a' }, gEng);
text(75, 175, 'ENGINE', { 'text-anchor': 'middle', 'font-size': 10, fill: '#b3b3b3' }, gEng);
const tEngRpm = text(75, 205, '0 rpm', { 'text-anchor': 'middle', 'font-size': 15, fill: '#ffffff' }, gEng);
const tEngTq = text(75, 228, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#b3b3b3' }, gEng);
// clutch
const clutchDisc = el('rect', { x: 138, y: 160, width: 22, height: 100, rx: 4, fill: '#3a3a3a', stroke: '#b3b3b3' }, gEng);
text(149, 150, 'CLUTCH', { 'text-anchor': 'middle', 'font-size': 9, fill: '#b3b3b3' }, gEng);
const tSlip = text(149, 280, '', { 'text-anchor': 'middle', 'font-size': 11 }, gEng);
// transmission
const gTr = part('mainbox');
el('rect', { x: 170, y: 140, width: 180, height: 140, rx: 10, fill: '#171717', stroke: '#4ea4ff' }, gTr);
text(260, 132, 'TRANSMISSION', { 'text-anchor': 'middle', 'font-size': 10, fill: '#4ea4ff' }, gTr);
const tGear = text(225, 215, 'N', { 'text-anchor': 'middle', 'font-size': 46, fill: '#ffffff', 'font-family': 'Inter Tight, sans-serif' }, gTr);
const tRatio = text(225, 245, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#b3b3b3' }, gTr);
const gRange = part('range');
el('rect', { x: 290, y: 165, width: 52, height: 90, rx: 6, fill: '#111111', stroke: '#3a3a3a' }, gRange);
text(316, 180, 'RANGE', { 'text-anchor': 'middle', 'font-size': 8, fill: '#b3b3b3' }, gRange);
const tRange = text(316, 215, 'HI', { 'text-anchor': 'middle', 'font-size': 15 }, gRange);
const tRangeAir = text(316, 240, '', { 'text-anchor': 'middle', 'font-size': 9, fill: '#b3b3b3' }, gRange);
const tTrOil = text(260, 300, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#b3b3b3' }, gTr);
const tIn = text(185, 160, '', { 'font-size': 9, fill: '#b3b3b3' }, gTr);
// driveshaft
const gDs = part('driveshaft');
const dsStripe1 = shaft(352, 210, 470, 210, gDs);
const dsStripe2 = shaft(478, 210, 576, 210, gDs);
text(410, 190, 'DRIVESHAFT', { 'text-anchor': 'middle', 'font-size': 9, fill: '#b3b3b3' }, gDs);
const tDs = text(470, 245, '', { 'text-anchor': 'middle', 'font-size': 11 }, gDs);
const gUj = part('ujoint');
const uj = [352, 576].map((x) => el('circle', { cx: x, cy: 210, r: 9, fill: '#111111', stroke: '#e6e6e6', 'stroke-width': 2 }, gUj));
const gCar = part('carrier');
const carrier = el('rect', { x: 466, y: 196, width: 16, height: 28, rx: 3, fill: '#111111', stroke: '#e6e6e6' }, gCar);
text(474, 270, 'carrier', { 'text-anchor': 'middle', 'font-size': 9, fill: '#b3b3b3' }, gCar);
// axles
function axle(x: number, label: string, id: string) {
  const g = part(id);
  el('line', { x1: x, y1: 70, x2: x, y2: 350, stroke: '#3a3a3a', 'stroke-width': 18 }, g);
  const s1 = shaft(x, 90, x, 180, g, 10);
  const s2 = shaft(x, 240, x, 330, g, 10);
  const pumpkin = el('circle', { cx: x, cy: 210, r: 30, fill: '#171717', stroke: '#ffb020', 'stroke-width': 2 }, g);
  text(x, 205, label, { 'text-anchor': 'middle', 'font-size': 9, fill: '#ffb020' }, g);
  const t = text(x, 222, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#ffffff' }, g);
  return { s1, s2, pumpkin, t };
}
const axF = axle(620, 'FWD-REAR', 'ringpinion');
const axR = axle(860, 'REAR-REAR', 'diff');
const gIad = part('iad');
const iadShaft = shaft(650, 210, 830, 210, gIad, 12);
const iadBox = el('rect', { x: 655, y: 194, width: 44, height: 32, rx: 4, fill: '#111111', stroke: '#b3b3b3' }, gIad);
text(677, 214, 'IAD', { 'text-anchor': 'middle', 'font-size': 10 }, gIad);
const tIad = text(740, 248, '', { 'text-anchor': 'middle', 'font-size': 10, fill: '#b3b3b3' }, gIad);
// wheels (dual tires drawn as one block per end)
type WheelUi = { r: SVGRectElement; t: SVGTextElement; stripes: SVGLineElement };
function wheel(x: number, y: number, id: string, label: string): WheelUi {
  const g = part(id);
  const r = el('rect', { x: x - 40, y, width: 80, height: 34, rx: 6, fill: '#111111', stroke: '#b3b3b3', 'stroke-width': 2 }, g);
  const stripes = el('line', { x1: x - 36, y1: y + 17, x2: x + 36, y2: y + 17, stroke: '#3a3a3a', 'stroke-width': 26, 'stroke-dasharray': '3 9' }, g);
  text(x, y - 6 + (y > 200 ? 52 : 0), label, { 'text-anchor': 'middle', 'font-size': 9, fill: '#b3b3b3' }, g);
  const t = text(x, y + 22, '', { 'text-anchor': 'middle', 'font-size': 10, fill: '#ffffff' }, g);
  return { r, t, stripes };
}
const wh = {
  flr: wheel(620, 30, 'wheelend', 'LEFT (ABS sensed)'),
  frr: wheel(620, 356, 'wheelend', 'RIGHT (ABS sensed)'),
  rlr: wheel(860, 30, 'axleshaft', 'LEFT'),
  rrr: wheel(860, 356, 'axleshaft', 'RIGHT'),
};
const lockMark = (x: number) => el('rect', { x: x - 14, y: 160, width: 28, height: 8, fill: '#ffb020', opacity: 0 });
const diffLockF = lockMark(620);
const diffLockR = lockMark(860);
svg.addEventListener('click', (ev) => {
  const g = (ev.target as Element).closest('[data-part]');
  if (g) {
    U.part = (g as SVGGElement).dataset.part!;
    renderPart();
    $('dtPartPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});

// ---------------- controls ----------------
const vc = (sel: string) => document.querySelector(sel) as HTMLElement | null;
function setCtrl(opts: { key?: 'off' | 'on' | 'run'; mph?: number; load?: string; road?: string }) {
  const e = eng();
  if (opts.key && e.state.key !== opts.key) (vc(`#keySeg button[data-k="${opts.key}"]`) as HTMLButtonElement | null)?.click();
  if (e.state.driver.parkBrake) e.dispatch({ type: 'setParkBrake', applied: false });
  // the trailer's spring brakes release with the red knob
  if (!e.state.driver.trailerSupply) e.dispatch({ type: 'setTrailerSupply', charged: true });
  if (opts.load) {
    const s = vc('#loadSel') as HTMLSelectElement | null;
    if (s) {
      s.value = opts.load;
      s.dispatchEvent(new Event('change'));
    }
  }
  if (opts.road) {
    const s = vc('#roadSel') as HTMLSelectElement | null;
    if (s) {
      s.value = opts.road;
      s.dispatchEvent(new Event('change'));
    }
  }
  if (opts.mph !== undefined) {
    const s = vc('#mphSlider') as HTMLInputElement | null;
    if (s) {
      s.value = String(opts.mph);
      s.dispatchEvent(new Event('input'));
      s.dispatchEvent(new Event('change'));
    }
    if (e.state.driver.setMph !== opts.mph) e.dispatch({ type: 'setTargetSpeed', mph: opts.mph });
  }
}
$('sec-drive').querySelector('.dtDrive')!.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-run]') as HTMLButtonElement | null;
  if (!b) return;
  const e = eng();
  switch (b.dataset.run) {
    case 'cruise': setCtrl({ key: 'run', mph: 62, load: 'loaded', road: 'dry' }); break;
    case 'grade': setCtrl({ key: 'run', mph: 50, load: 'grade', road: 'dry' }); break;
    case 'coast': setCtrl({ mph: Math.max(0, Math.round(e.state.speedMph) - 25), load: 'bobtail' }); break;
    case 'stop': setCtrl({ mph: 0 }); break;
    case 'ice':
    case 'iceGrade':
      // a launch: start from a standstill at the bottom of the patch, then ask for 30 mph
      setCtrl({ key: 'run', mph: 0, load: b.dataset.run === 'ice' ? 'loaded' : 'grade', road: 'ice' });
      e.state.speedMph = 0;
      setTimeout(() => setCtrl({ mph: 30 }), 300);
      break;
  }
});
function lockSeg(id: string, which: 'iad' | 'wheel') {
  $(id).addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest('button[data-v]') as HTMLButtonElement | null;
    if (!b) return;
    const r = eng().dispatch({ type: 'setLocks', [which]: b.dataset.v === '1' });
    $('dtLockMsg').textContent = r.text ?? '';
  });
}
lockSeg('dtIad', 'iad');
lockSeg('dtDiff', 'wheel');

// ---------------- follow the power ----------------
const MAIN = SPEC.mainBox;
$('dtGears').innerHTML = `<table class="sct dtGearTab"><tr><th>Gear</th><th>Range</th><th>Main box</th><th>× range</th><th>Ratio</th><th>mph at 1500 rpm</th></tr>${GEARS.map((g, i) => {
  const lo = i < 5;
  const mph = (((1500 / g) * 60) / (REVMI * AXLE)).toFixed(0);
  return `<tr data-g="${i + 1}"><td>${i + 1}</td><td>${lo ? 'Low' : 'High'}</td><td>${MAIN[i % 5].toFixed(2)}</td><td>${(lo ? SPEC.rangeLow : SPEC.rangeHigh).toFixed(1)}</td><td><b>${g.toFixed(2)}</b></td><td>${mph}</td></tr>`;
}).join('')}</table>
<p class="small muted">Low range gears are the main box ratios times about 4.9; high range runs them 1:1. Every ratio then gets multiplied again by the axle ratio (${AXLE}:1). Torque goes up by the same factor that speed goes down (less a few percent lost as heat).</p>`;

function renderFlow() {
  const s = eng().state;
  const d = s.drivetrain;
  const tq = s.running ? Math.round(s.load * SPEC.peakTorqueLbFt) : 0;
  const ratio = s.gearRatio || 0;
  const outTq = Math.round(d.outputTorqueLbFt);
  const axleTq = Math.round(outTq * AXLE * 0.96);
  const row = (a: string, b: string, c: string) => `<tr><td>${a}</td><td class="mono">${b}</td><td class="mono">${c}</td></tr>`;
  $('dtFlow').innerHTML = `<table class="sct dtFlowTab"><tr><th>Stage</th><th>Speed</th><th>Torque</th></tr>
    ${row('Engine (flywheel)', `${Math.round(s.rpm)} rpm`, `${tq} lb-ft`)}
    ${row(`Clutch${d.clutchSlipPct > 1 ? ` <span class="bad">slipping ${d.clutchSlipPct.toFixed(0)}%</span>` : ''}`, `${s.issRpm} rpm input shaft`, d.clutchSlipPct > 1 ? 'capped by the clutch' : `${tq} lb-ft`)}
    ${row(`Transmission ${s.gear ? `gear ${s.gear} (${ratio.toFixed(2)}:1)` : 'neutral'}`, `${s.ossRpm} rpm output`, `${outTq} lb-ft`)}
    ${row('Driveshaft', `${Math.round(d.driveshaftRpm)} rpm`, `${outTq} lb-ft`)}
    ${row(`Axles (${AXLE}:1, split by the IAD${d.iadLocked ? ', locked' : ''})`, `${Math.round(d.wheelRpm)} rpm at the wheels`, `${axleTq} lb-ft total`)}
    ${row('Road', `${s.speedMph.toFixed(0)} mph`, d.tractionFactor < 0.98 ? `<span class="bad">only ${Math.round(d.tractionFactor * 100)}% gets to the road</span>` : 'all of it')}</table>`;
  document.querySelectorAll('.dtGearTab tr[data-g]').forEach((r) => r.classList.toggle('on', Number((r as HTMLElement).dataset.g) === s.gear));
}

// ---------------- parts ----------------
$('dtPartList').innerHTML = DRIVETRAIN_COMPONENTS.map((c) => `<button data-p="${c.id}">${esc(c.name)}</button>`).join('');
$('dtPartList').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-p]') as HTMLButtonElement | null;
  if (b) {
    U.part = b.dataset.p!;
    renderPart();
  }
});
function renderPart() {
  const c = (ALL_PARTS as Part3D[]).find((x) => x.id === U.part) ?? DRIVETRAIN_COMPONENTS[0];
  $('dtPartCard').innerHTML = `<h3>${esc(c.name)}</h3><p>${esc(c.what)}</p><div class="box small"><b>What you check:</b> ${esc(c.check)}</div><div class="box small"><b>How it fails:</b> ${esc(c.fails)}</div>`;
  document.querySelectorAll('#dtPartList button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.p === c.id));
  svg.querySelectorAll('[data-part]').forEach((g) => g.classList.toggle('sel', (g as SVGGElement).dataset.part === c.id));
  document.querySelectorAll('#dt3Chips button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.s === c.id));
  const card = document.getElementById('dt3Card');
  if (card) card.innerHTML = `<h4>${esc(c.name)}</h4><p>${esc(c.what)}</p><p><span class="k">Check</span>${esc(c.check)}</p><p><span class="k">Fails</span>${esc(c.fails)}</p>`;
  if (D3.rig) selectPart(D3.rig, c.id);
}

// ---------------- 3D truck ----------------
type V3 = [number, number, number];
interface Part3D { id: string; name: string; what: string; check: string; fails: string }
// parts on the 3D truck that are not in the powertrain data: wheel ends of the steer axle and the air brake hardware
const EXTRA3D: Part3D[] = [
  { id: 'steer', name: 'Steer axle wheel end', what: 'The front hub turns on two tapered roller bearings on the knuckle spindle, in oil from the hub cap. The clear window in the cap shows the oil level. The knuckle turns on the kingpin for steering.', check: 'Oil level in the hub cap window, endplay with a dial indicator, kingpin play by rocking the tire top to bottom.', fails: 'Low hub oil ruins the bearings: heat, a growl, then a wheel that wobbles or comes off.' },
  { id: 'scam', name: 'S-cam drum brake', what: 'Turning the S-shaped cam spreads two shoes against the inside of the drum. The camshaft runs in a tube from the slack adjuster to the brake spider.', check: 'Lining thickness through the inspection holes (no less than 1/4 in), drum cracks and heat checks, cam bushing play.', fails: 'Worn linings or a seized cam: long pushrod stroke, a weak or pulling brake. A cracked or glazed drum fades on long grades.' },
  { id: 'slack', name: 'Automatic slack adjuster', what: 'Lever on the camshaft splines. The chamber pushrod pushes its clevis, the slack turns the cam. It takes up lining wear automatically.', check: 'Applied pushrod stroke at 90 to 100 psi; check the clevis pin, the boot and the grease.', fails: 'A slack that keeps going out of adjustment means a foundation brake problem: worn cam bushings, shoes or drums. Never use it to hide one.' },
  { id: 'springCh', name: 'Spring brake chamber (30/30)', what: 'Two chambers in one on each drive wheel: a service side that air applies, and a powerful spring that air holds off. Lose the hold-off air and the spring applies the brake: that is the parking and emergency brake.', check: 'Pushrod stroke (readjust limit 2 in), cracked housings, clamp band, the release (caging) bolt stored in its pocket.', fails: 'A leaking diaphragm hisses and drags air down; a broken spring can let the brake drag. Never take a spring chamber apart.' },
  { id: 'frontCh', name: 'Front service chamber (type 24)', what: 'Service-only chamber on each steer axle brake. Air from the secondary circuit through the quick release valve pushes the diaphragm and pushrod.', check: 'Pushrod stroke (readjust limit 1-3/4 in), hose rubbing on the axle in a full turn.', fails: 'A leaking diaphragm: air loss during a brake application and a weak front brake on that side.' },
  { id: 'relay', name: 'Relay valve', what: 'On a crossmember between the drive axles. A small control signal from the foot valve opens it and it fills the rear chambers right from the primary tank, so the rears apply and release fast.', check: 'Rear brakes apply and release as fast as the fronts; no air out of the exhaust port with the brakes released.', fails: 'Slow application or release on the rear axles; a leaking exhaust.' },
  { id: 'qr', name: 'Quick release valve', what: 'Between the front chambers. When the pedal is let up it dumps their air right there instead of sending it back to the foot valve.', check: 'Front brakes release promptly; air exhausts at the valve.', fails: 'Dragging front brakes or a constant leak at the exhaust.' },
  { id: 'absValve', name: 'ABS modulator valves', what: 'One per wheel position. The ABS module pulses them to hold or dump chamber air when its wheel speed sensor sees that wheel locking up.', check: 'The ABS lamp bulb check at key on, the chuff test (each valve clicks in turn), the connector and wiring.', fails: 'An ABS valve code; a stuck valve can hold air in a chamber.' },
  { id: 'hoses', name: 'Brake hoses and lines', what: 'Flexible rubber hoses wherever an axle moves against the frame, nylon tubing along the frame. Service and spring brake hold-off air go through separate lines.', check: 'Chafing, cracks, bulges and leaks (soapy water) with the system charged and the brakes applied.', fails: 'A chafed hose leaks air or bursts: fast air loss and the spring brakes come on.' },
];
const ALL_PARTS: Part3D[] = [...DRIVETRAIN_COMPONENTS, ...EXTRA3D];
const P3: Record<string, V3> = {
  clutch: [0.62, 1.18, 0], input: [0.42, 1.36, -0.1], mainbox: [0.25, 1.22, 0], range: [-0.08, 1.24, 0], output: [-0.25, 1.2, 0],
  driveshaft: [-1.2, 1.12, 0], ujoint: [-1.84, 1.08, 0], carrier: [-1.72, 1.04, 0], iad: [-3.64, 0.8, 0], ringpinion: [-3.85, 0.56, 0], diff: [-5.15, 0.56, 0],
  axleshaft: [-4.0, 0.52, 1.25], wheelend: [-4.0, 0.52, 1.05], steer: [2.2, 0.52, 1.05], scam: [-3.86, 0.42, 0.85], slack: [-3.86, 0.47, 0.66],
  springCh: [-3.5, 0.55, 0.66], frontCh: [2.55, 0.58, 0.74], relay: [-4.72, 0.93, 0], qr: [1.94, 0.92, 0], absValve: [-4.74, 0.92, 0.2], hoses: [-4.3, 0.76, 0.5],
};
const LABELS: [string, string, V3][] = [['mainbox', 'Transmission', [0.25, 1.45, 0]], ['carrier', 'Carrier bearing', [-1.72, 0.92, 0]], ['driveshaft', 'Driveshaft', [-2.7, 1.02, 0]],
  ['iad', 'Power divider', [-3.62, 0.95, 0]], ['diff', 'Rear-rear axle', [-5.3, 0.82, 0]], ['wheelend', 'Wheel end', [-4.0, 1.08, 1.25]], ['steer', 'Steer wheel end', [2.2, 1.08, 1.05]]];
const CAMS: Record<string, [V3, V3]> = {
  home: [[4.2, 3.4, 7.2], [-1.6, 0.9, 0]],
  under: [[-1.4, -2.2, 0.45], [-2.4, 0.95, 0]],
  trans: [[1.3, 1.95, 1.75], [0.15, 1.15, 0]],
  axles: [[-6.9, 0.72, 0.55], [-4.5, 0.62, 0.0]],
  wheel: [[-2.9, 0.75, 2.0], [-3.9, 0.5, 0.8]],
};
interface Viewer { select(id: string): void; home(now?: boolean): void; fly(p: THREE.Vector3, t: THREE.Vector3, now?: boolean): void; build(): void; labels?: HTMLElement; renderer?: THREE.WebGLRenderer; camera?: THREE.Camera; controls?: { target: THREE.Vector3 } }
const D3 = { rig: null as TruckRig | null, g: null as THREE.Group | null, loading: false, speed: 0.08, ang: {} as Partial<Record<SpinKey, number>>, wh: {} as Partial<Record<WheelKey, number>>, tick: 0, failed: false };
(window as unknown as { __dt3: typeof D3 }).__dt3 = D3;
const vv = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const dt3 = (window as unknown as { v3Viewer: (box: HTMLElement, o: unknown) => Viewer }).v3Viewer($('dt3d'), {
  env: 'truck',
  envLabels: false,
  spots: LABELS.map(([id, label, pos]) => ({ id, label, pos, view: undefined })),
  cams: { truck: CAMS.home },
  extra: (g: THREE.Group, V: Viewer) => {
    PT.exit();
    D3.rig = null;
    D3.g = g;
    loadTruckModel().then((src) => {
      if (D3.rig && D3.rig.root.parent === g) return;
      D3.rig = attachTruckModel(g, src, V.renderer);
      D3.rig.seeInside = ($('dt3Inside') as HTMLInputElement).checked;
      D3.rig.sel = null; // highlight only after a part is picked
      paintRig(D3.rig);
    }).catch(() => {
      if (!D3.failed) $('dt3Card').insertAdjacentHTML('afterbegin', '<p class="bad small">The detailed driveline model could not load; showing the simple truck.</p>');
      D3.failed = true;
    });
    return {};
  },
  onFrame: () => dt3Frame(),
  onPick: (id: string) => {
    if (!PT.pick(id)) pickPart(id, false);
  },
});
// teardown: the driveline comes apart in shop order and each unit opens up on the inspection bench
const PT = mountPtTeardown($('dtTd'), {
  rig: () => D3.rig,
  group: () => D3.g,
  camera: () => dt3.camera,
  fly: (p, t) => dt3.fly(p, t),
  renderer: () => dt3.renderer,
  box: $('dt3d'),
  onExit: () => {
    $('dtTd').hidden = true;
    $('dt3Live').hidden = false;
    $('dt3Td').hidden = false;
    $('dt3d').classList.toggle('nolabels', !($('dt3Labels') as HTMLInputElement).checked);
    if (D3.rig) {
      setSeeInside(D3.rig, ($('dt3Inside') as HTMLInputElement).checked);
      selectPart(D3.rig, null);
    }
    dt3.fly(vv(CAMS.axles[0]), vv(CAMS.axles[1]));
  },
});
$('dt3Td').addEventListener('click', () => {
  if (!D3.rig) {
    $('dt3Card').insertAdjacentHTML('afterbegin', '<p class="small muted">The 3D model is still loading.</p>');
    return;
  }
  if (!PT.enter()) return;
  $('dtTd').hidden = false;
  $('dt3Live').hidden = true;
  $('dt3Td').hidden = true;
  $('dt3d').classList.add('nolabels');
  dt3.fly(new THREE.Vector3(-1.2, 1.6, 5.2), new THREE.Vector3(-2.4, 0.7, 0.4));
});
function pickPart(id: string, fly: boolean) {
  if (!ALL_PARTS.some((p) => p.id === id)) return;
  U.part = id;
  renderPart();
  if (fly) {
    const p = P3[id];
    if (p) {
      const t = vv(p);
      const outside = p[2] > 0.6;
      dt3.fly(t.clone().add(outside ? new THREE.Vector3(1.0, 0.45, 1.6) : new THREE.Vector3(1.1, 0.75, 1.9)), t);
    }
  }
}
$('dt3Home').addEventListener('click', () => dt3.home());
sec.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => {
  const c = CAMS[(b as HTMLElement).dataset.cam!];
  dt3.fly(vv(c[0]), vv(c[1]));
}));
($('dt3Inside') as HTMLInputElement).addEventListener('change', (ev) => { if (D3.rig) setSeeInside(D3.rig, (ev.target as HTMLInputElement).checked); });
($('dt3Labels') as HTMLInputElement).addEventListener('change', (ev) => { $('dt3d').classList.toggle('nolabels', !(ev.target as HTMLInputElement).checked); });
$('dt3Speed').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-v]') as HTMLButtonElement | null;
  if (!b) return;
  D3.speed = Number(b.dataset.v);
  document.querySelectorAll('#dt3Speed button').forEach((x) => x.classList.toggle('on', x === b));
});
document.querySelector(`#dt3Speed button[data-v="0.08"]`)?.classList.add('on');
$('dt3Chips').innerHTML = ALL_PARTS.map((c) => `<button data-s="${c.id}">${esc(c.name.replace(/ \(.*\)$/, ''))}</button>`).join('');
$('dt3Chips').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-s]') as HTMLElement | null;
  if (b) pickPart(b.dataset.s!, true);
});
let lastFrame = 0;
/** Turn the driveline (wheels, axle gears, driveshaft, transmission, engine) from the sim state, and stroke the
 * brake pushrods. `st` keeps the unwrapped angles between frames. Shared with the Whole truck model (truck3d.ts). */
export function stepDriveline(st: { ang: Partial<Record<SpinKey, number>>; wh: Partial<Record<WheelKey, number>> }, rig: TruckRig, dt: number, speed: number) {
  const s = eng().state;
  const d = s.drivetrain;
  const k = (rpm: number) => (rpm / 60) * Math.PI * 2 * dt * speed;
  const lowRange = s.gear > 0 && s.gear <= 5;
  // wheels first (unwrapped, so the differentials can average them), then every gear back to the engine from them
  const kmh = s.wheelsKmh;
  const wrpm = (kmhv: number) => (kmhv / 1.609344) * REVMI / 60;
  const wr: Record<WheelKey, number> = { sL: wrpm(kmh[0] ?? 0), sR: wrpm(kmh[1] ?? 0), fL: wrpm(kmh[2] ?? 0), fR: wrpm(kmh[3] ?? 0), rL: s.speedMph * REVMI / 60, rR: s.speedMph * REVMI / 60 };
  if (d.diffLocked && d.spinning) wr.rL = wr.rR = Math.max(wr.fL, wr.fR);
  if (d.iadLocked) wr.rL = wr.rR = (wr.fL + wr.fR) / 2; // locked power divider: both axles turn together
  for (const w in wr) {
    const ww = w as WheelKey;
    st.wh[ww] = (st.wh[ww] ?? 0) - k(wr[ww]);
  }
  const ax = axleGearAngles(st.wh.fL ?? 0, st.wh.fR ?? 0, st.wh.rL ?? 0, st.wh.rR ?? 0);
  const dOut = (ax.ds ?? 0) - (st.ang.ds ?? 0); // driveshaft = transmission output
  Object.assign(st.ang, ax);
  const A = st.ang as Record<SpinKey, number>;
  const turn = (key: SpinKey, da: number) => { A[key] = (A[key] ?? 0) + da; };
  turn('eng', k(s.running ? s.rpm : 0));
  turn('out', dOut);
  turn('ring', lowRange ? 0 : dOut); // range ring gear: held in low, locked to the output in high
  const msBefore = A.ms ?? 0, inBefore = A.in ?? 0;
  if (s.gear) {
    turn('ms', dOut * (lowRange ? SPEC.rangeLow : SPEC.rangeHigh)); // sun gear on the main shaft
    turn('in', (A.ms - msBefore) * MAIN[(s.gear - 1) % 5]);
  } else {
    turn('in', k(s.issRpm));
    turn('ms', k(s.issRpm * 0.6));
  }
  turn('cs', -(A.in - inBefore) * 0.72);
  const a = s.air;
  const strokes: Partial<Record<WheelKey, number>> = {};
  for (const w of Object.keys(BRAKE_OF) as WheelKey[]) strokes[w] = (a?.strokeIn?.[BRAKE_OF[w]] ?? 0) * 0.0254;
  const big = d.vibration.reduce((m, p) => (Math.abs(p.hz - d.driveshaftRpm / 60) < 1.5 || Math.abs(p.hz - d.driveshaftRpm / 30) < 1.5 ? Math.max(m, p.ips) : m), 0);
  poseRig(rig, st.ang, st.wh, strokes, big >= SPEC.vibrationFeelIps ? Math.min(0.006, big * 0.012) : 0);
}
function dt3Frame() {
  const rig = D3.rig;
  const now = performance.now();
  const dt = Math.min(0.1, (now - (lastFrame || now)) / 1000);
  lastFrame = now;
  if (!rig) return;
  if (PT.active()) {
    PT.frame();
    return;
  }
  const s = eng().state;
  const d = s.drivetrain;
  const lowRange = s.gear > 0 && s.gear <= 5;
  const a = s.air;
  stepDriveline(D3, rig, dt, D3.speed);
  if (++D3.tick % 10 === 0) {
    setGlow(rig, {
      clutch: d.clutchSlipPct > 1 ? 0xff3b30 : null,
      range: d.rangeMissed ? 0xff3b30 : null,
      ringpinion: d.axleOilC.fwd > SPEC.axleOilMaxC ? 0xff6b2b : null,
      diff: d.axleOilC.rear > SPEC.axleOilMaxC ? 0xff6b2b : null,
      iad: d.iadLocked ? 0xf5a623 : null,
    });
    const cell = (kk: string, v: string) => `<div><span>${kk}</span><b>${v}</b></div>`;
    $('dt3Read').innerHTML = cell('Engine / input', `${Math.round(s.rpm)} / ${s.issRpm} rpm`) + cell('Gear', s.gear ? `${s.gear} (${lowRange ? 'low' : 'high'} range)` : 'neutral') +
      cell('Driveshaft', `${Math.round(d.driveshaftRpm)} rpm`) + cell('Wheels', `${Math.round(d.wheelRpm)} rpm · ${s.speedMph.toFixed(0)} mph`) +
      cell('Axle oil', `${F(d.axleOilC.fwd)} / ${F(d.axleOilC.rear)} °F`) + cell('Brake stroke', `${(a?.strokeIn?.lr ?? 0).toFixed(2)}" rear`);
  }
}

renderPart();

// ---------------- vibration analyzer ----------------
const spec = $('dtSpec') as unknown as SVGSVGElement;
$('dtAn').addEventListener('click', () => {
  U.analyzer = !U.analyzer;
  if (U.analyzer) {
    const e = eng();
    e.dispatch({ type: 'labor', what: 'vibration', minutes: 20 });
    const r = e.dispatch({ type: 'drivetrainCheck', check: 'vibration' });
    U.checks.unshift(`<b>Vibration analyzer attached</b>: ${r.text ?? ''}`);
    renderChecks();
  }
  $('dtAn').textContent = U.analyzer ? 'Remove the analyzer' : 'Attach the analyzer';
});
($('dtOrd') as HTMLInputElement).addEventListener('change', (ev) => (U.orders = (ev.target as HTMLInputElement).checked));
const HZMAX = 120;
function renderSpectrum() {
  const s = eng().state;
  const d = s.drivetrain;
  const W = 1000, H = 220, L = 50, B = 190;
  const x = (hz: number) => L + (Math.min(hz, HZMAX) / HZMAX) * (W - L - 20);
  const y = (ips: number) => B - Math.min(1, ips / 0.5) * (B - 20);
  let h = `<rect x="0" y="0" width="${W}" height="${H}" fill="#0a0a0a"/>`;
  for (let hz = 0; hz <= HZMAX; hz += 20) h += `<line x1="${x(hz)}" y1="20" x2="${x(hz)}" y2="${B}" stroke="#2a2a2a"/><text x="${x(hz)}" y="${B + 16}" fill="#b3b3b3" font-size="11" text-anchor="middle" font-family="IBM Plex Mono">${hz} Hz</text>`;
  h += `<line x1="${L}" y1="${y(SPEC.vibrationFeelIps)}" x2="${W - 20}" y2="${y(SPEC.vibrationFeelIps)}" stroke="#ff3b30" stroke-dasharray="4 4" opacity=".6"/><text x="${W - 22}" y="${y(SPEC.vibrationFeelIps) - 4}" fill="#ff3b30" font-size="10" text-anchor="end" font-family="IBM Plex Mono">driver feels it (0.2 in/s)</text>`;
  if (!U.analyzer) {
    h += `<text x="${W / 2}" y="${H / 2}" fill="#b3b3b3" font-size="14" text-anchor="middle" font-family="IBM Plex Mono">Analyzer not attached</text>`;
  } else {
    if (U.orders && s.speedMph > 3) {
      const lines: [number, string, string][] = [
        [d.wheelRpm / 60, 'wheel 1×', '#3fd47f'],
        [d.driveshaftRpm / 60, 'driveshaft 1×', '#4ea4ff'],
        [(d.driveshaftRpm / 60) * 2, 'driveshaft 2×', '#4ea4ff'],
        [(s.rpm / 60) * 3, 'engine firing 3×', '#b3b3b3'],
      ];
      lines.forEach(([hz, n, c], i) => {
        if (hz > 0.5 && hz <= HZMAX) h += `<line x1="${x(hz)}" y1="20" x2="${x(hz)}" y2="${B}" stroke="${c}" stroke-dasharray="2 4" opacity=".7"/><text x="${x(hz) + 3}" y="${32 + i * 13}" fill="${c}" font-size="10" font-family="IBM Plex Mono">${n}</text>`;
      });
    }
    for (const p of d.vibration) {
      const px = x(p.hz);
      const over = p.hz > HZMAX;
      h += `<line x1="${px}" y1="${B}" x2="${px}" y2="${y(p.ips)}" stroke="${p.ips >= SPEC.vibrationFeelIps ? '#ff3b30' : '#f2f2f2'}" stroke-width="5"/>`;
      if (p.ips > 0.05) h += `<text x="${px}" y="${y(p.ips) - 6}" fill="#f2f2f2" font-size="10" text-anchor="middle" font-family="IBM Plex Mono">${over ? '>' : ''}${p.hz.toFixed(1)}</text>`;
    }
    h += `<text x="${L}" y="14" fill="#b3b3b3" font-size="11" font-family="IBM Plex Mono">${s.speedMph.toFixed(0)} mph · engine ${Math.round(s.rpm)} rpm · driveshaft ${Math.round(d.driveshaftRpm)} rpm · wheels ${Math.round(d.wheelRpm)} rpm · gear mesh ${((d.pinionRpm * SPEC.pinionTeeth) / 60).toFixed(0)} Hz (off scale)</text>`;
  }
  spec.innerHTML = h;
}

// ---------------- checks, mystery, instructor ----------------
$('dtChecks').innerHTML = DRIVETRAIN_CHECKS.filter((c) => c.id !== 'vibration').map((c) => `<button data-c="${c.id}" title="${esc(c.needs ?? '')}">${esc(c.label)}</button>`).join('');
$('dtChecks').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-c]') as HTMLButtonElement | null;
  if (!b) return;
  const id = b.dataset.c as DrivetrainCheck;
  const c = DRIVETRAIN_CHECKS.find((x) => x.id === id)!;
  const e = eng();
  e.dispatch({ type: 'labor', what: id, minutes: c.minutes });
  const r = e.dispatch({ type: 'drivetrainCheck', check: id });
  U.checks.unshift(`<b>${esc(c.label)}</b> (${c.minutes} min, ${e.state.speedMph.toFixed(0)} mph): ${r.text ?? ''}`);
  renderChecks();
});
function renderChecks() {
  $('dtCheckLog').innerHTML = U.checks.length ? U.checks.slice(0, 10).map((m) => `<div>${m}</div>`).join('') : '<div class="muted">Pick a check. Some only tell you something while the truck is moving or pulling hard: use the Drive it buttons.</div>';
}
renderChecks();

function clearMystery() {
  if (U.mystery) for (const id of U.mystery.ids) eng().dispatch({ type: 'removeFault', id });
  U.mystery = null;
}
function newMystery() {
  clearMystery();
  const f = DRIVETRAIN_FAULTS[Math.floor(Math.random() * DRIVETRAIN_FAULTS.length)];
  const ids = f.faults.map((spec) => eng().dispatch({ type: 'injectFault', fault: spec }).faultId!);
  U.mystery = { fault: f, ids, answered: null };
  U.checks = [];
  renderChecks();
  renderMystery();
}
function renderMystery() {
  const m = U.mystery;
  if (!m) {
    $('dtMystery').innerHTML = `<p class="small muted">The truck gets one hidden powertrain problem and a driver complaint. Road test it, use the checks and the scan tool (Diagnostic tools page), then pick the cause.</p><button id="dtNew" class="dark">New mystery fault</button>`;
  } else if (!m.answered) {
    const opts = [...DRIVETRAIN_FAULTS].sort((a, b) => a.label.localeCompare(b.label));
    $('dtMystery').innerHTML = `<div class="box"><b>Driver complaint:</b> ${esc(m.fault.complaint)}</div>
      <div class="bar"><select id="dtAns" style="flex:1"><option value="">Pick the cause…</option>${opts.map((o) => `<option value="${o.id}">${esc(o.label)}</option>`).join('')}</select><button id="dtSubmit">Submit</button><button id="dtGiveUp">Give up</button></div>`;
  } else {
    const ok = m.answered === m.fault.id;
    $('dtMystery').innerHTML = `<div class="box"><span class="${ok ? 'ok' : 'bad'}">${ok ? 'Correct.' : 'Not quite.'}</span> It was: <b>${esc(m.fault.label)}</b>.<br>${esc(m.fault.found)}</div><div class="bar"><button id="dtNew" class="dark">Next mystery fault</button><button id="dtFix">Repair the truck</button></div>`;
  }
}
$('dtMystery').addEventListener('click', (ev) => {
  const t = (ev.target as HTMLElement).closest('button');
  if (!t) return;
  if (t.id === 'dtNew') newMystery();
  if (t.id === 'dtFix') {
    clearMystery();
    renderMystery();
  }
  if ((t.id === 'dtSubmit' || t.id === 'dtGiveUp') && U.mystery) {
    const v = t.id === 'dtGiveUp' ? 'gave up' : ($('dtAns') as HTMLSelectElement).value;
    if (!v) return;
    eng().dispatch({ type: 'submitDiagnosis', circuit: 'drivetrain', location: v, kind: 'drivetrain', cause: v });
    U.mystery.answered = v;
    renderMystery();
  }
});
renderMystery();
function renderInstr() {
  $('dtInstr').innerHTML = `<p class="small muted">Tick a fault to put it on the truck. It stays until you untick it or press Reset.</p>` +
    DRIVETRAIN_FAULTS.map((f) => `<label class="small" style="display:block"><input type="checkbox" data-f="${f.id}" ${U.instructor.has(f.id) ? 'checked' : ''}> ${esc(f.label)}</label>`).join('');
}
renderInstr();
$('dtInstr').addEventListener('change', (ev) => {
  const cb = ev.target as HTMLInputElement;
  const id = cb.dataset.f;
  if (!id) return;
  const e = eng();
  if (cb.checked) {
    const f = DRIVETRAIN_FAULTS.find((x) => x.id === id)!;
    U.instructor.set(id, f.faults.map((spec) => e.dispatch({ type: 'injectFault', fault: spec }).faultId!));
  } else {
    for (const fid of U.instructor.get(id) ?? []) e.dispatch({ type: 'removeFault', id: fid });
    U.instructor.delete(id);
  }
});
document.getElementById('btnReset')?.addEventListener('click', () => {
  U.instructor.clear();
  U.mystery = null;
  renderInstr();
  renderMystery();
});

// ---------------- live drawing ----------------
function render(dtMs: number) {
  const e = eng();
  const s = e.state;
  const d = s.drivetrain;
  // animation: shaft stripes move at shaft speed, scaled down so they can be followed by eye
  U.phase.ds = (U.phase.ds + (d.driveshaftRpm / 60) * (dtMs / 1000) * 16 * 0.25) % 160;
  U.phase.w = (U.phase.w + (d.wheelRpm / 60) * (dtMs / 1000) * 12) % 120;
  for (const st of [dsStripe1, dsStripe2]) st.setAttribute('stroke-dashoffset', String(-U.phase.ds));
  iadShaft.setAttribute('stroke-dashoffset', String(-U.phase.ds));
  for (const a of [axF, axR]) {
    a.s1.setAttribute('stroke-dashoffset', String(U.phase.w));
    a.s2.setAttribute('stroke-dashoffset', String(-U.phase.w));
  }
  tEngRpm.textContent = `${Math.round(s.rpm)} rpm`;
  tEngTq.textContent = s.running ? `${Math.round(s.load * SPEC.peakTorqueLbFt)} lb-ft` : 'stopped';
  const slip = d.clutchSlipPct;
  clutchDisc.setAttribute('fill', slip > 1 ? '#ff3b30' : s.gear ? '#b3b3b3' : '#3a3a3a');
  tSlip.textContent = slip > 1 ? `slip ${slip.toFixed(0)}%` : s.gear ? 'locked' : '';
  tSlip.setAttribute('fill', slip > 1 ? '#ff3b30' : '#b3b3b3');
  tGear.textContent = s.gear ? String(s.gear) : 'N';
  tRatio.textContent = s.gear ? `${s.gearRatio.toFixed(2)}:1` : '';
  tRange.textContent = d.rangeMissed ? 'LO!' : d.range === 'high' ? 'HI' : 'LO';
  tRange.setAttribute('fill', d.rangeMissed ? '#ff3b30' : '#ffffff');
  tRangeAir.textContent = `${Math.round(d.rangeAirPsi)} psi`;
  tTrOil.textContent = `oil ${F(s.transOilC)} °F`;
  tIn.textContent = `in ${s.issRpm} · out ${s.ossRpm} rpm`;
  tDs.textContent = `${Math.round(d.driveshaftRpm)} rpm`;
  const big = d.vibration.find((p) => p.ips >= SPEC.vibrationFeelIps);
  uj.forEach((c) => c.setAttribute('stroke', big && Math.abs(big.hz - d.driveshaftRpm / 60) < 1 ? '#ff3b30' : '#e6e6e6'));
  carrier.setAttribute('stroke', '#e6e6e6');
  const hot = (c: number) => (c > SPEC.axleOilMaxC ? '#ff3b30' : c > SPEC.axleOilNormalC[1] ? '#ffb020' : '#ffb020');
  axF.t.textContent = `${F(d.axleOilC.fwd)} °F`;
  axR.t.textContent = `${F(d.axleOilC.rear)} °F`;
  axF.pumpkin.setAttribute('stroke', hot(d.axleOilC.fwd));
  axR.pumpkin.setAttribute('stroke', hot(d.axleOilC.rear));
  axF.t.setAttribute('fill', d.axleOilC.fwd > SPEC.axleOilMaxC ? '#ff3b30' : '#ffffff');
  iadBox.setAttribute('fill', d.iadLocked ? '#ffb020' : '#111111');
  tIad.textContent = d.iadLocked ? 'LOCKED: axles turn together' : 'open: splits torque';
  diffLockF.setAttribute('opacity', d.diffLocked ? '1' : '0');
  diffLockR.setAttribute('opacity', d.diffLocked ? '1' : '0');
  const kmh = s.wheelsKmh;
  const wheelMph = (i: number) => (kmh[i] ?? 0) / 1.609344;
  const setW = (w: WheelUi, mph: number, spin: boolean) => {
    w.t.textContent = `${mph.toFixed(0)} mph`;
    w.r.setAttribute('stroke', spin ? '#ff3b30' : '#b3b3b3');
    w.stripes.setAttribute('stroke-dashoffset', String((U.phase.w * (mph / Math.max(1, s.speedMph))) % 120));
  };
  setW(wh.flr, wheelMph(2), d.spinning === 'lr' || (!!d.spinning && d.diffLocked));
  setW(wh.frr, wheelMph(3), d.spinning === 'rr' || (!!d.spinning && d.diffLocked));
  setW(wh.rlr, s.speedMph, false);
  setW(wh.rrr, s.speedMph, false);
  // dash
  const D = e.module('clu').display();
  $('dtAtc').classList.toggle('on', !!D?.lamps.atc);
  $('dtAtc').classList.toggle('blink', !!D?.lamps.atc);
  $('dtIadL').classList.toggle('on', s.key !== 'off' && d.iadLocked);
  $('dtDiffL').classList.toggle('on', s.key !== 'off' && d.diffLocked);
  document.querySelectorAll('#dtIad button').forEach((b) => b.classList.toggle('on', ((b as HTMLElement).dataset.v === '1') === s.driver.iadLock));
  document.querySelectorAll('#dtDiff button').forEach((b) => b.classList.toggle('on', ((b as HTMLElement).dataset.v === '1') === s.driver.diffLock));
  const tcm = e.module('tcm').dtcs('active').map((x) => `${x.spn}/${x.fmi}`);
  $('dtStatus').innerHTML = [
    s.running ? `ENGINE ${Math.round(s.rpm)} rpm · ${s.speedMph.toFixed(0)} mph · ${s.gear ? 'gear ' + s.gear : 'neutral'} · ${s.driver.road.toUpperCase()} · ${s.driver.load.toUpperCase()}` : s.key === 'on' ? 'KEY ON · ENGINE OFF' : 'KEY OFF',
    d.spinning ? `<span class="r">${d.diffLocked ? 'BOTH' : d.spinning === 'lr' ? 'LEFT' : 'RIGHT'} REAR${d.diffLocked ? 'S' : ''} SPINNING · ${Math.round(d.tractionFactor * 100)}% TRACTION</span>` : '',
    d.rangeMissed ? '<span class="r">STUCK IN LOW RANGE</span>' : '',
    tcm.length ? `<span class="w">TCM codes ${tcm.join(', ')}</span>` : '',
    s.driver.parkBrake ? '<span class="w">PARKING BRAKE SET</span>' : '',
  ].filter(Boolean).join(' · ');
}

let last = 0;
let lastFlow = 0;
function loop(now: number) {
  requestAnimationFrame(loop);
  if (!eng() || !sec.classList.contains('on')) {
    last = now;
    return;
  }
  const dt = Math.min(100, now - last);
  last = now;
  render(dt);
  if (now - lastFlow > 250) {
    lastFlow = now;
    renderFlow();
    renderSpectrum();
  }
}
requestAnimationFrame(loop);
