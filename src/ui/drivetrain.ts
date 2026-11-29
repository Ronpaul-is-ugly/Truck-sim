// Drivetrain page: clutch, transmission, driveshaft and tandem drive axles. Same engine instance as every
// other page (window.simEngine): the driveline turns with the truck's own engine and road speed, the TCM
// and ABS codes go out on the J1939 bus, and the range shift uses air from the air brake system.
// This file only draws and dispatches actions; the physics lives in src/engine/physics/drivetrain.ts.
import './drivetrain.css';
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
<section class="panel" style="--c:#6fd3ff">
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
<div class="row r2">
  <section class="panel" style="--c:#f5a623">
    <h2>Follow the power · gears and torque</h2>
    <div id="dtFlow"></div>
    <h3 style="margin-top:14px">The 10 gears (5-speed main box × 2-speed range)</h3>
    <div id="dtGears"></div>
  </section>
  <section class="panel" style="--c:#b07aff" id="dtPartPanel">
    <h2>Parts explorer</h2>
    <div class="bar" id="dtPartList"></div>
    <div class="egCard" id="dtPartCard" style="margin-top:10px"></div>
  </section>
</div>
<section class="panel" style="--c:#ff6b6b">
  <h2>Vibration analyzer (NVH)</h2>
  <div class="bar"><button id="dtAn" class="dark">Attach the analyzer</button><label class="small"><input type="checkbox" id="dtOrd" checked> Show shaft order lines</label><span class="small muted">Vibration frequency × 60 ÷ shaft rpm = order. 1st order of a shaft: unbalance, a worn U-joint or bearing. 2nd order of the driveshaft: U-joint angles or phasing.</span></div>
  <svg id="dtSpec" viewBox="0 0 1000 220" role="img" aria-label="Vibration spectrum"></svg>
</section>
<div class="row r2">
  <section class="panel" style="--c:#69db7c">
    <h2>Hands-on checks</h2>
    <div class="bar" id="dtChecks"></div>
    <div id="dtCheckLog" class="dtLog" style="margin-top:8px"></div>
  </section>
  <section class="panel" style="--c:#6fd3ff">
    <h2>Mystery powertrain fault</h2>
    <div id="dtMystery"></div>
    <details style="margin-top:14px"><summary class="small muted">Instructor: put powertrain faults on the truck</summary><div id="dtInstr"></div></details>
  </section>
</div>`;

// ---------------- schematic ----------------
const svg = $('dtSvg') as unknown as SVGSVGElement;
function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element = svg): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
}
function text(x: number, y: number, s: string, attrs: Record<string, string | number> = {}, parent: Element = svg) {
  const t = el('text', { x, y, fill: '#c9c9cf', 'font-size': 13, 'font-family': 'IBM Plex Mono, monospace', ...attrs }, parent);
  t.textContent = s;
  return t;
}
const part = (id: string) => {
  const g = el('g', { 'data-part': id, class: 'dtPart' });
  return g;
};
// a turning shaft: a dark tube with a dashed stripe whose offset moves with shaft speed
function shaft(x1: number, y1: number, x2: number, y2: number, parent: Element, w = 14) {
  el('line', { x1, y1, x2, y2, stroke: '#2a2b2d', 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
  return el('line', { x1, y1, x2, y2, stroke: '#a9a7a0', 'stroke-width': w - 6, 'stroke-dasharray': '6 10' }, parent);
}

// engine
const gEng = part('clutch');
el('rect', { x: 20, y: 150, width: 110, height: 120, fill: '#18191b', stroke: '#3a3b3e' }, gEng);
text(75, 175, 'ENGINE', { 'text-anchor': 'middle', 'font-size': 10, fill: '#a9a7a0' }, gEng);
const tEngRpm = text(75, 205, '0 rpm', { 'text-anchor': 'middle', 'font-size': 15, fill: '#fff' }, gEng);
const tEngTq = text(75, 228, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#a9a7a0' }, gEng);
// clutch
const clutchDisc = el('rect', { x: 138, y: 160, width: 22, height: 100, rx: 4, fill: '#3a3b3e', stroke: '#a9a7a0' }, gEng);
text(149, 150, 'CLUTCH', { 'text-anchor': 'middle', 'font-size': 9, fill: '#a9a7a0' }, gEng);
const tSlip = text(149, 280, '', { 'text-anchor': 'middle', 'font-size': 11 }, gEng);
// transmission
const gTr = part('mainbox');
el('rect', { x: 170, y: 140, width: 180, height: 140, rx: 10, fill: '#18191b', stroke: '#6fd3ff' }, gTr);
text(260, 132, 'TRANSMISSION', { 'text-anchor': 'middle', 'font-size': 10, fill: '#6fd3ff' }, gTr);
const tGear = text(225, 215, 'N', { 'text-anchor': 'middle', 'font-size': 46, fill: '#fff', 'font-family': 'Inter Tight, sans-serif' }, gTr);
const tRatio = text(225, 245, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#a9a7a0' }, gTr);
const gRange = part('range');
el('rect', { x: 290, y: 165, width: 52, height: 90, rx: 6, fill: '#121314', stroke: '#3a3b3e' }, gRange);
text(316, 180, 'RANGE', { 'text-anchor': 'middle', 'font-size': 8, fill: '#a9a7a0' }, gRange);
const tRange = text(316, 215, 'HI', { 'text-anchor': 'middle', 'font-size': 15 }, gRange);
const tRangeAir = text(316, 240, '', { 'text-anchor': 'middle', 'font-size': 9, fill: '#a9a7a0' }, gRange);
const tTrOil = text(260, 300, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#a9a7a0' }, gTr);
const tIn = text(185, 160, '', { 'font-size': 9, fill: '#a9a7a0' }, gTr);
// driveshaft
const gDs = part('driveshaft');
const dsStripe1 = shaft(352, 210, 470, 210, gDs);
const dsStripe2 = shaft(478, 210, 576, 210, gDs);
text(410, 190, 'DRIVESHAFT', { 'text-anchor': 'middle', 'font-size': 9, fill: '#a9a7a0' }, gDs);
const tDs = text(470, 245, '', { 'text-anchor': 'middle', 'font-size': 11 }, gDs);
const gUj = part('ujoint');
const uj = [352, 576].map((x) => el('circle', { cx: x, cy: 210, r: 9, fill: '#121314', stroke: '#e6e6e9', 'stroke-width': 2 }, gUj));
const gCar = part('carrier');
const carrier = el('rect', { x: 466, y: 196, width: 16, height: 28, rx: 3, fill: '#121314', stroke: '#e6e6e9' }, gCar);
text(474, 270, 'carrier', { 'text-anchor': 'middle', 'font-size': 9, fill: '#a9a7a0' }, gCar);
// axles
function axle(x: number, label: string, id: string) {
  const g = part(id);
  el('line', { x1: x, y1: 70, x2: x, y2: 350, stroke: '#3a3b3e', 'stroke-width': 18 }, g);
  const s1 = shaft(x, 90, x, 180, g, 10);
  const s2 = shaft(x, 240, x, 330, g, 10);
  const pumpkin = el('circle', { cx: x, cy: 210, r: 30, fill: '#18191b', stroke: '#f5a623', 'stroke-width': 2 }, g);
  text(x, 205, label, { 'text-anchor': 'middle', 'font-size': 9, fill: '#f5a623' }, g);
  const t = text(x, 222, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#fff' }, g);
  return { s1, s2, pumpkin, t };
}
const axF = axle(620, 'FWD-REAR', 'ringpinion');
const axR = axle(860, 'REAR-REAR', 'diff');
const gIad = part('iad');
const iadShaft = shaft(650, 210, 830, 210, gIad, 12);
const iadBox = el('rect', { x: 655, y: 194, width: 44, height: 32, rx: 4, fill: '#121314', stroke: '#a9a7a0' }, gIad);
text(677, 214, 'IAD', { 'text-anchor': 'middle', 'font-size': 10 }, gIad);
const tIad = text(740, 248, '', { 'text-anchor': 'middle', 'font-size': 10, fill: '#a9a7a0' }, gIad);
// wheels (dual tires drawn as one block per end)
type WheelUi = { r: SVGRectElement; t: SVGTextElement; stripes: SVGLineElement };
function wheel(x: number, y: number, id: string, label: string): WheelUi {
  const g = part(id);
  const r = el('rect', { x: x - 40, y, width: 80, height: 34, rx: 6, fill: '#121314', stroke: '#a9a7a0', 'stroke-width': 2 }, g);
  const stripes = el('line', { x1: x - 36, y1: y + 17, x2: x + 36, y2: y + 17, stroke: '#3a3b3e', 'stroke-width': 26, 'stroke-dasharray': '3 9' }, g);
  text(x, y - 6 + (y > 200 ? 52 : 0), label, { 'text-anchor': 'middle', 'font-size': 9, fill: '#a9a7a0' }, g);
  const t = text(x, y + 22, '', { 'text-anchor': 'middle', 'font-size': 10, fill: '#fff' }, g);
  return { r, t, stripes };
}
const wh = {
  flr: wheel(620, 30, 'wheelend', 'LEFT (ABS sensed)'),
  frr: wheel(620, 356, 'wheelend', 'RIGHT (ABS sensed)'),
  rlr: wheel(860, 30, 'axleshaft', 'LEFT'),
  rrr: wheel(860, 356, 'axleshaft', 'RIGHT'),
};
const lockMark = (x: number) => el('rect', { x: x - 14, y: 160, width: 28, height: 8, fill: '#f5a623', opacity: 0 });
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
  const c = DRIVETRAIN_COMPONENTS.find((x) => x.id === U.part) ?? DRIVETRAIN_COMPONENTS[0];
  $('dtPartCard').innerHTML = `<h3>${esc(c.name)}</h3><p>${esc(c.what)}</p><div class="box small"><b>What you check:</b> ${esc(c.check)}</div><div class="box small"><b>How it fails:</b> ${esc(c.fails)}</div>`;
  document.querySelectorAll('#dtPartList button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.p === c.id));
  svg.querySelectorAll('[data-part]').forEach((g) => g.classList.toggle('sel', (g as SVGGElement).dataset.part === c.id));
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
  let h = `<rect x="0" y="0" width="${W}" height="${H}" fill="#0c0d0e"/>`;
  for (let hz = 0; hz <= HZMAX; hz += 20) h += `<line x1="${x(hz)}" y1="20" x2="${x(hz)}" y2="${B}" stroke="#2a2b2d"/><text x="${x(hz)}" y="${B + 16}" fill="#a9a7a0" font-size="11" text-anchor="middle" font-family="IBM Plex Mono">${hz} Hz</text>`;
  h += `<line x1="${L}" y1="${y(SPEC.vibrationFeelIps)}" x2="${W - 20}" y2="${y(SPEC.vibrationFeelIps)}" stroke="#ff3b30" stroke-dasharray="4 4" opacity=".6"/><text x="${W - 22}" y="${y(SPEC.vibrationFeelIps) - 4}" fill="#ff6b6b" font-size="10" text-anchor="end" font-family="IBM Plex Mono">driver feels it (0.2 in/s)</text>`;
  if (!U.analyzer) {
    h += `<text x="${W / 2}" y="${H / 2}" fill="#a9a7a0" font-size="14" text-anchor="middle" font-family="IBM Plex Mono">Analyzer not attached</text>`;
  } else {
    if (U.orders && s.speedMph > 3) {
      const lines: [number, string, string][] = [
        [d.wheelRpm / 60, 'wheel 1×', '#69db7c'],
        [d.driveshaftRpm / 60, 'driveshaft 1×', '#6fd3ff'],
        [(d.driveshaftRpm / 60) * 2, 'driveshaft 2×', '#3b8fd9'],
        [(s.rpm / 60) * 3, 'engine firing 3×', '#a9a7a0'],
      ];
      lines.forEach(([hz, n, c], i) => {
        if (hz > 0.5 && hz <= HZMAX) h += `<line x1="${x(hz)}" y1="20" x2="${x(hz)}" y2="${B}" stroke="${c}" stroke-dasharray="2 4" opacity=".7"/><text x="${x(hz) + 3}" y="${32 + i * 13}" fill="${c}" font-size="10" font-family="IBM Plex Mono">${n}</text>`;
      });
    }
    for (const p of d.vibration) {
      const px = x(p.hz);
      const over = p.hz > HZMAX;
      h += `<line x1="${px}" y1="${B}" x2="${px}" y2="${y(p.ips)}" stroke="${p.ips >= SPEC.vibrationFeelIps ? '#ff3b30' : '#f4f3ef'}" stroke-width="5"/>`;
      if (p.ips > 0.05) h += `<text x="${px}" y="${y(p.ips) - 6}" fill="#f4f3ef" font-size="10" text-anchor="middle" font-family="IBM Plex Mono">${over ? '>' : ''}${p.hz.toFixed(1)}</text>`;
    }
    h += `<text x="${L}" y="14" fill="#a9a7a0" font-size="11" font-family="IBM Plex Mono">${s.speedMph.toFixed(0)} mph · engine ${Math.round(s.rpm)} rpm · driveshaft ${Math.round(d.driveshaftRpm)} rpm · wheels ${Math.round(d.wheelRpm)} rpm · gear mesh ${((d.pinionRpm * SPEC.pinionTeeth) / 60).toFixed(0)} Hz (off scale)</text>`;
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
  clutchDisc.setAttribute('fill', slip > 1 ? '#ff3b30' : s.gear ? '#a9a7a0' : '#3a3b3e');
  tSlip.textContent = slip > 1 ? `slip ${slip.toFixed(0)}%` : s.gear ? 'locked' : '';
  tSlip.setAttribute('fill', slip > 1 ? '#ff6b6b' : '#a9a7a0');
  tGear.textContent = s.gear ? String(s.gear) : 'N';
  tRatio.textContent = s.gear ? `${s.gearRatio.toFixed(2)}:1` : '';
  tRange.textContent = d.rangeMissed ? 'LO!' : d.range === 'high' ? 'HI' : 'LO';
  tRange.setAttribute('fill', d.rangeMissed ? '#ff6b6b' : '#fff');
  tRangeAir.textContent = `${Math.round(d.rangeAirPsi)} psi`;
  tTrOil.textContent = `oil ${F(s.transOilC)} °F`;
  tIn.textContent = `in ${s.issRpm} · out ${s.ossRpm} rpm`;
  tDs.textContent = `${Math.round(d.driveshaftRpm)} rpm`;
  const big = d.vibration.find((p) => p.ips >= SPEC.vibrationFeelIps);
  uj.forEach((c) => c.setAttribute('stroke', big && Math.abs(big.hz - d.driveshaftRpm / 60) < 1 ? '#ff6b6b' : '#e6e6e9'));
  carrier.setAttribute('stroke', '#e6e6e9');
  const hot = (c: number) => (c > SPEC.axleOilMaxC ? '#ff3b30' : c > SPEC.axleOilNormalC[1] ? '#f5a623' : '#f5a623');
  axF.t.textContent = `${F(d.axleOilC.fwd)} °F`;
  axR.t.textContent = `${F(d.axleOilC.rear)} °F`;
  axF.pumpkin.setAttribute('stroke', hot(d.axleOilC.fwd));
  axR.pumpkin.setAttribute('stroke', hot(d.axleOilC.rear));
  axF.t.setAttribute('fill', d.axleOilC.fwd > SPEC.axleOilMaxC ? '#ff6b6b' : '#fff');
  iadBox.setAttribute('fill', d.iadLocked ? '#f5a623' : '#121314');
  tIad.textContent = d.iadLocked ? 'LOCKED: axles turn together' : 'open: splits torque';
  diffLockF.setAttribute('opacity', d.diffLocked ? '1' : '0');
  diffLockR.setAttribute('opacity', d.diffLocked ? '1' : '0');
  const kmh = s.wheelsKmh;
  const wheelMph = (i: number) => (kmh[i] ?? 0) / 1.609344;
  const setW = (w: WheelUi, mph: number, spin: boolean) => {
    w.t.textContent = `${mph.toFixed(0)} mph`;
    w.r.setAttribute('stroke', spin ? '#ff3b30' : '#a9a7a0');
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
