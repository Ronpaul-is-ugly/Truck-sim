// Engine tab: construction and fundamentals. Same engine instance as every other tab (window.simEngine):
// the four-stroke animation draws the truck's own cylinders (a weak cylinder shows a weak pressure trace),
// the systems panel reads the same rpm, boost, oil pressure and coolant temperature the ECM and the dash
// read, and the mystery faults set real J1939 codes. This file only draws and dispatches actions; the
// physics lives in src/engine/physics/enginemech.ts.
import './engine.css';
import * as FK from '../curriculum/fig-kit';
import { mountCycle } from './engine-cycle';
import { mountTiming } from './engine-timing';
import { mountTeardown } from './engine-teardown';
import { mountPhysics } from './engine-physics';
import { mountSystems } from './engine-systems';
import { detailHTML } from './engine-detail';
import {
  ENGINE_SPEC, ENGINE_CHECKS, ENGINE_COMPONENTS, ENGINE_QUIZ, ENGINE_FAULTS, displacementL, cylinderPressure, cycleForCylinder, cylinderAngle,
  strokeAt, valveLift, pistonFromTdcMm, airTempC, type SimEngine, type EngineFault, type EngineCheck, type Stroke,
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
const fToC = (c: number) => Math.round(c * 1.8 + 32);
const STROKE_COL: Record<Stroke, string> = { intake: '#4ea4ff', compression: '#ffb020', power: '#ff3b30', exhaust: '#b3b3b3' };
const FIRING = ENGINE_SPEC.firingOrder as readonly number[];

// ---------------- UI state ----------------
const U = {
  phi: 0, // crank angle of cylinder 1
  speed: 45, // animation, crank degrees per second
  playing: true,
  cyl: 1,
  part: null as string | null,
  drill: null as null | { order: string[]; i: number; right: number; msg: string },
  quiz: { i: 0, picked: -1, right: 0, done: 0 },
  checks: [] as string[],
  instructor: new Map<string, string[]>(),
  mystery: null as null | { fault: EngineFault; ids: string[]; answered: string | null },
};

// ---------------- markup ----------------
const sec = $('sec-engine');
sec.innerHTML = `
<nav class="egJump" id="egJump"><span>On this page</span>
  <a href="#eg-teardown">Teardown</a><a href="#eg-physics">Basic physics</a><a href="#eg-systems">Engine systems</a><a href="#egCyclePanel">Four-stroke cycle</a><a href="#egTimingPanel">Timing</a><a href="#eg-parts">Parts &amp; systems</a><a href="#eg-shop">Engine shop</a>
</nav>
<section class="panel" style="--c:var(--k-14)" id="eg-teardown"></section>
<section class="panel" style="--c:var(--green)" id="eg-physics"></section>
<section class="panel" style="--c:var(--blue)" id="eg-systems"></section>
<section class="panel" style="--c:var(--red)" id="egCyclePanel"></section>
<section class="panel" style="--c:var(--violet)" id="egTimingPanel"></section>
<div class="row r2" id="eg-parts">
  <section class="panel" style="--c:var(--amber)">
    <h2>Engine construction · parts explorer</h2>
    <div class="egParts">
      <svg id="egPartsSvg" viewBox="0 0 560 600" role="img" aria-label="Cross-section of an inline six diesel engine, viewed from the front"></svg>
      <div class="bar"><button id="egDrill" class="dark">Identify the parts drill</button><span class="small muted" id="egDrillMsg">Click any part to see what it does, what it's made of, what gets measured and how it fails.</span></div>
      <div class="egCard" id="egPartCard"></div>
    </div>
  </section>
  <section class="panel" style="--c:var(--blue)">
    <h2>Engine systems · live from the truck</h2>
    <div class="egSys" id="egSys"></div>
    <h2 style="margin-top:18px">Cause and effect</h2>
    <div class="egQuiz" id="egQuiz"></div>
  </section>
</div>
<div class="row r2" id="eg-shop">
  <section class="panel" style="--c:var(--green)">
    <h2>Engine shop · hands-on checks</h2>
    <div class="bar" style="flex-wrap:wrap;gap:10px;align-items:center">
      <span class="lab" style="margin:0">Key</span><span class="seg" id="egKey"><button data-k="off">Off</button><button data-k="on">On</button><button data-k="run">Run</button></span>
      <span class="seg" id="egMode"><button data-m="idle">Parked, idling</button><button data-m="hwy">Highway, loaded</button><button data-m="grade">Climbing a grade</button></span>
    </div>
    <div class="egStatus box" id="egStatus"></div>
    <div class="egChecks" id="egChecks"></div>
    <div class="egLog" id="egCheckLog" style="margin-top:8px"></div>
  </section>
  <section class="panel" style="--c:var(--k-14)">
    <h2>Mystery engine fault</h2>
    <div id="egMystery"></div>
    <details style="margin-top:14px"><summary class="small muted">Instructor: put engine faults on the truck</summary><div id="egInstr"></div></details>
    <h2 style="margin-top:18px">Specs and measurements</h2>
    <table class="egSpec" id="egSpec"></table>
    <h3 style="margin-top:12px">Displacement and compression ratio calculator</h3>
    <div class="egCalc">
      <label>Bore, mm<input id="cBore" type="number" value="${ENGINE_SPEC.boreMm}"></label>
      <label>Stroke, mm<input id="cStroke" type="number" value="${ENGINE_SPEC.strokeMm}"></label>
      <label>Cylinders<input id="cCyl" type="number" value="${ENGINE_SPEC.cylinders}"></label>
      <label>Compression ratio<input id="cCr" type="number" step="0.5" value="${ENGINE_SPEC.compressionRatio}"></label>
    </div>
    <div class="box small" id="cOut"></div>
  </section>
</div>`;

// ---------------- SVG helpers ----------------
function el<K extends keyof SVGElementTagNameMap>(parent: Element, tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent.appendChild(e);
  return e;
}
function txt(parent: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) {
  const t = el(parent, 'text', { x, y, fill: '#b3b3b3', 'font-size': 11, 'font-family': 'IBM Plex Mono, monospace', ...attrs });
  t.textContent = s;
  return t;
}

// ---------------- four-stroke cycle and companion / cam timing ----------------
$('egJump').addEventListener('click', (ev) => {
  const a = (ev.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
  if (!a) return;
  ev.preventDefault();
  document.getElementById(a.getAttribute('href')!.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
mountTeardown($('eg-teardown'));
mountPhysics($('eg-physics'));
mountSystems($('eg-systems'));
mountCycle($('egCyclePanel'));
mountTiming($('egTimingPanel'));

// ---------------- parts explorer ----------------
const ps = $('egPartsSvg') as unknown as SVGSVGElement;
const groups: Record<string, SVGGElement> = {};
function part(id: string, draw: (g: SVGGElement) => void) {
  const g = el(ps, 'g', { 'data-part': id });
  const c = ENGINE_COMPONENTS.find((x) => x.id === id)!;
  el(g, 'title', {}).textContent = c.name;
  draw(g);
  groups[id] = g;
}
// Drawn in the Tek drafting style: cut cast iron is hatched, moving parts are plain metal, fluids and signal parts
// carry their signal colour. Parts stay unlabelled so the identify drill still works.
function partS(id: string, html: string) { part(id, (g) => { g.insertAdjacentHTML('beforeend', html); }); }
ps.insertAdjacentHTML('beforeend', `<defs><pattern id="egHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${FK.BODY}"/><line x1="0" y1="0" x2="0" y2="5" stroke="${FK.EDGE}" stroke-width="1"/></pattern><pattern id="egHatch2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="7" height="7" fill="${FK.BODY}"/><line x1="0" y1="0" x2="0" y2="7" stroke="${FK.EDGE}" stroke-width="1"/></pattern></defs>`);
const H = (d: string, alt = false) => `<path d="${d}" fill="url(#${alt ? 'egHatch2' : 'egHatch'})" stroke="${FK.INK2}" stroke-width="1" stroke-linejoin="round"/>`;
const M = (d: string, c = FK.INK2, f = FK.METAL) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`;
ps.insertAdjacentHTML('beforeend', FK.centre('M280 30 V560'));
partS('oilPan', M('M118 472 H442 L430 520 L418 586 H142 L130 520 Z', FK.EDGE, FK.BODY) + `<rect x="144" y="540" width="272" height="44" fill="${FK.AMB.tint}"/>` + FK.ln('M146 540 H414', FK.AMB.dk, 1, { dash: '3 2' }));
partS('block', H('M140 200 H420 V330 L446 472 H404 L386 330 V214 H392 V200 Z M140 200 H168 V214 H174 V330 L156 472 H114 L140 330 Z'));
partS('waterJacket', [[150, 214, 18, 110], [392, 214, 18, 110], [214, 146, 20, 26], [326, 146, 20, 26]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${FK.BLU.tint}" stroke="${FK.BLU.base}" stroke-width="1"/>`).join(''));
partS('liner', H('M168 200 H180 V340 H168 Z', true) + H('M380 200 H392 V340 H380 Z', true));
partS('rod', M('M272 262 H290 L310 410 L288 414 Z') + FK.ln('M281 270 L298 404', FK.EDGE, 1) + FK.circ(281, 262, 9, FK.INK2, FK.BODY2, 1));
partS('piston', M('M182 222 H244 C250 246 270 250 280 236 C290 250 310 246 316 222 H378 V292 H182 Z', FK.INK2, FK.BODY2) + FK.ln('M182 256 H378', FK.EDGE, 1) + FK.circ(281, 262, 12, FK.EDGE, FK.BG, 1));
partS('rings', [229, 238, 248].map((y) => `<rect x="180" y="${y}" width="16" height="5" fill="${FK.AMB.tint}" stroke="${FK.AMB.base}" stroke-width="1"/><rect x="364" y="${y}" width="16" height="5" fill="${FK.AMB.tint}" stroke="${FK.AMB.base}" stroke-width="1"/>`).join(''));
partS('crankshaft', M('M234 452 A48 48 0 0 0 326 452 L300 476 H260 Z', FK.EDGE, FK.BODY) + FK.circ(280, 445, 28, FK.INK2, FK.METAL, 1) + M('M280 445 L299 416 L312 426 L292 452 Z', FK.EDGE, FK.BODY) + FK.circ(299, 420, 15, FK.INK2, FK.BODY2, 1) + FK.dot(280, 445, 2, FK.MUTED) + FK.ln('M286 454 Q300 440 300 428', FK.AMB.dk, 1, { dash: '2 2' }));
partS('mainBearings', `<path d="M250 445 A30 30 0 0 0 310 445" fill="none" stroke="${FK.AMB.base}" stroke-width="4"/>` + H('M234 478 H326 V496 H234 Z'));
partS('oilPump', `<rect x="352" y="494" width="48" height="28" fill="${FK.BODY2}" stroke="${FK.AMB.base}" stroke-width="1"/><circle cx="366" cy="508" r="8" fill="none" stroke="${FK.AMB.base}"/><circle cx="386" cy="508" r="8" fill="none" stroke="${FK.AMB.base}"/>` + FK.ln('M376 522 V566 H344', FK.AMB.base, 3) + `<rect x="320" y="562" width="24" height="10" fill="${FK.BG}" stroke="${FK.AMB.base}"/>`);
partS('headGasket', `<rect x="140" y="193" width="280" height="7" fill="${FK.AMB.tint}" stroke="${FK.AMB.base}" stroke-width="1"/>`);
partS('head', H('M140 80 H420 V193 H344 L330 184 H310 V160 H250 V184 H230 L216 193 H140 Z'));
partS('intakeManifold', `<path d="M40 110 H140 V170 H40 Z" fill="${FK.BLU.tint}" stroke="${FK.BLU.base}" stroke-width="1"/>` + M('M140 120 H200 Q235 125 238 185 H218 Q215 150 190 160 H140 Z', FK.BLU.base, FK.BG) + FK.ln('M60 140 H120', FK.BLU.base, 1.5) + `<path d="M118 136 L126 140 L118 144 Z" fill="${FK.BLU.base}"/>`);
partS('exhaustManifold', `<path d="M420 125 H480 V175 H420 Z" fill="${FK.RED.tint}" stroke="${FK.RED.base}" stroke-width="1"/>` + M('M420 128 H370 Q328 132 324 185 H344 Q348 155 370 160 H420 Z', FK.RED.base, FK.BG) + FK.ln('M436 150 H468', FK.RED.base, 1.5) + `<path d="M466 146 L474 150 L466 154 Z" fill="${FK.RED.base}"/>`);
partS('valves', [228, 332].map((x) => M(`M${x - 3} 104 H${x + 3} V182 H${x - 3} Z`) + M(`M${x - 16} 193 L${x - 3} 182 H${x + 3} L${x + 16} 193 Z`) + FK.coil(x, 112, 140, 9, 4, FK.MUTED) + `<rect x="${x - 11}" y="108" width="22" height="4" fill="${FK.METAL}" stroke="${FK.EDGE}"/>`).join(''));
partS('injector', M('M273 60 H287 V170 L284 182 H276 L273 170 Z', FK.INK2, FK.BODY2) + `<rect x="275" y="70" width="10" height="20" fill="${FK.BLU.tint}" stroke="${FK.BLU.base}" stroke-width="1"/>` + FK.ln('M280 182 L272 194 M280 182 V196 M280 182 L288 194', FK.RED.lt, 1));
partS('commonRail', `<rect x="150" y="52" width="60" height="16" fill="${FK.RED.tint}" stroke="${FK.RED.base}" stroke-width="1"/>` + FK.ln('M210 60 H273', FK.RED.base, 2));
partS('rocker', M('M222 100 L300 88 L306 98 L226 110 Z') + M('M338 100 L374 92 L378 102 L340 110 Z') + FK.circ(300, 94, 4, FK.EDGE, FK.BG, 1));
partS('camshaft', FK.circ(380, 70, 15, FK.INK2, FK.BODY2, 1) + M('M380 55 C398 55 404 80 392 96 C386 104 374 104 368 96 C358 82 362 55 380 55 Z', FK.AMB.base, 'none') + FK.dot(380, 70, 2, FK.MUTED));
partS('valveCover', `<path d="M150 80 V30 H410 V80" fill="${FK.BODY}" fill-opacity=".5" stroke="${FK.EDGE}" stroke-width="1"/>` + FK.ln('M150 36 H410', FK.HAIR, 1));
partS('turbo', `<circle cx="505" cy="175" r="32" fill="${FK.BODY2}" stroke="${FK.RED.base}"/><circle cx="505" cy="175" r="12" fill="${FK.BG}" stroke="${FK.RED.base}"/><circle cx="505" cy="95" r="28" fill="${FK.BODY2}" stroke="${FK.BLU.base}"/><circle cx="505" cy="95" r="10" fill="${FK.BG}" stroke="${FK.BLU.base}"/>` + M('M501 120 H509 V146 H501 Z') + FK.ln('M480 150 H470', FK.RED.base, 6) + FK.ln('M505 67 V14 H60 V108', FK.BLU.base, 2, { dash: '6 3' }));
ps.insertAdjacentHTML('beforeend', FK.mono(300, 10, 'boost → charge air cooler → intake', FK.BLU.lt, 'middle', 8) + FK.mono(12, 596, 'Inline six · section through cylinder 1 · hatched = cut iron', FK.MUTED, 'start', 8));

function partHTML(id: string | null, hint: string) {
  const c = id ? ENGINE_COMPONENTS.find((x) => x.id === id) : null;
  return c
    ? `<h4>${esc(c.name)} <span class="muted small" style="letter-spacing:.08em">· ${c.group}</span></h4><div class="egDetail">${detailHTML(c.id, esc) || `<p>${esc(c.does)}</p>`}</div><p><span class="k">Made of</span>${esc(c.madeOf)}</p><p><span class="k">Measure</span>${esc(c.measure)}</p><p><span class="k">How it fails</span>${esc(c.fails)}</p>`
    : `<p class="muted">${hint}</p>`;
}
function showPart(id: string | null) {
  U.part = id;
  for (const [k, g] of Object.entries(groups)) {
    g.classList.toggle('sel', k === id);
  }
  $('egPartCard').innerHTML = partHTML(id, `${ENGINE_COMPONENTS.length} major components. Hover to see a name, click for the details.`);
}
showPart(null);
ps.addEventListener('click', (ev) => {
  const g = (ev.target as Element).closest('[data-part]') as SVGGElement | null;
  if (!g) return;
  const id = g.dataset.part!;
  const d = U.drill;
  if (d && d.i < d.order.length) {
    const want = d.order[d.i];
    const ok = id === want;
    if (ok) d.right++;
    d.msg = ok ? `<span class="ok">Right:</span> that's the ${ENGINE_COMPONENTS.find((x) => x.id === want)!.name.toLowerCase()}.` : `<span class="bad">That's the ${ENGINE_COMPONENTS.find((x) => x.id === id)!.name.toLowerCase()}.</span> The ${ENGINE_COMPONENTS.find((x) => x.id === want)!.name.toLowerCase()} is highlighted.`;
    showPart(want);
    d.i++;
    renderDrill();
    return;
  }
  showPart(id === U.part ? null : id);
});
function renderDrill() {
  const d = U.drill;
  if (!d) {
    $('egDrillMsg').innerHTML = 'Click any part to see what it does, what it\'s made of, what gets measured and how it fails.';
    $('egDrill').textContent = 'Identify the parts drill';
    return;
  }
  if (d.i >= d.order.length) {
    $('egDrillMsg').innerHTML = `${d.msg} <b>Score: ${d.right} / ${d.order.length}.</b>`;
    $('egDrill').textContent = 'Try again';
    U.drill = null;
    return;
  }
  const want = ENGINE_COMPONENTS.find((x) => x.id === d.order[d.i])!;
  $('egDrillMsg').innerHTML = `${d.msg ? d.msg + '<br>' : ''}<b>${d.i + 1}/${d.order.length}: click the ${esc(want.name.toLowerCase())}.</b>`;
  $('egDrill').textContent = 'Stop drill';
}
$('egDrill').addEventListener('click', () => {
  if (U.drill) {
    U.drill = null;
    renderDrill();
    return;
  }
  const order = ENGINE_COMPONENTS.map((c) => c.id).filter((id) => groups[id]).sort(() => Math.random() - 0.5).slice(0, 10);
  U.drill = { order, i: 0, right: 0, msg: '' };
  showPart(null);
  renderDrill();
});


// ---------------- systems (live) ----------------
function renderSystems() {
  const s = eng().state;
  const m = s.engineMech;
  const v = (k: string, val: string) => `<div class="v"><span>${k}</span><b>${val}</b></div>`;
  const run = s.running;
  $('egSys').innerHTML = `
  <div style="--c:var(--blue)"><h4>Air: intake, turbo, charge air</h4>
    ${v('Intake restriction', run ? `${m.intakeRestrictionInH2O.toFixed(1)} inH₂O` : '—')}
    ${v('Boost', `${(Math.max(0, s.boostKpa) * 0.145).toFixed(1)} psi`)}
    ${v('Intake manifold temp', `${fToC(s.intakeTempC)} °F`)}
    ${v('Exhaust temp', `${fToC(m.exhaustTempC)} °F`)}
    <p>Air filter → turbo compressor → charge air cooler → intake manifold → cylinders → exhaust manifold → turbine → aftertreatment.</p></div>
  <div style="--c:var(--amber)"><h4>Fuel: common rail injection</h4>
    ${v('Rail pressure', `${(s.railMpa * 145).toFixed(0)} psi`)}
    ${v('Fuel rate', `${(s.fuelRateLph * 0.264).toFixed(1)} gal/h`)}
    ${v('Smoke', m.smoke)}
    <div class="small muted">Cylinder contribution 1–6</div><div class="egBars">${s.cylinderContribution.map((x, i) => `<i title="#${i + 1}: ${Math.round(x * 100)}%" style="height:${Math.max(4, x * 100)}%;background:${x < 0.5 ? 'var(--red)' : x < 0.9 ? 'var(--amber)' : 'var(--green)'}"></i>`).join('')}</div>
    <p>Tank → lift pump → filters → high-pressure pump → rail → injectors. The ECM sets rail pressure and injection timing.</p></div>
  <div style="--c:var(--amber)"><h4>Lubrication</h4>
    ${v('Oil pressure', `${(s.oilKpa * 0.145).toFixed(0)} psi`)}
    ${v('Blow-by', run ? `${m.blowbyCfm.toFixed(1)} cfm` : '—')}
    ${v('Engine speed', `${Math.round(s.rpm)} rpm`)}
    <p>Pan → pickup → pump → cooler → filter → main gallery → crank, rod and cam bearings, piston cooling jets, valvetrain, turbo → back to the pan.</p></div>
  <div style="--c:var(--blue)"><h4>Cooling</h4>
    ${v('Coolant temp', `${fToC(s.coolantC)} °F`)}
    ${v('Coolant level', `${Math.round(m.coolantLevelPct)}%`)}
    ${v('Thermostat opens', `${fToC(ENGINE_SPEC.thermostatOpensC)} °F`)}
    <p>Water pump → oil cooler → block (around the liners) → head → thermostat → radiator (or bypass when cold) → pump.</p></div>`;
}

// ---------------- quiz ----------------
function renderQuiz() {
  const z = U.quiz;
  const q = ENGINE_QUIZ[z.i % ENGINE_QUIZ.length];
  $('egQuiz').innerHTML = `<div class="small muted">Question ${(z.i % ENGINE_QUIZ.length) + 1} of ${ENGINE_QUIZ.length} · ${z.right}/${z.done} right</div>
    <div style="margin-top:4px"><b>${esc(q.q)}</b></div>
    <div class="opts">${q.options.map((o, i) => `<button data-o="${i}" class="${z.picked < 0 ? '' : i === q.a ? 'right' : i === z.picked ? 'wrong' : ''}" ${z.picked >= 0 ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
    ${z.picked >= 0 ? `<div class="box small">${z.picked === q.a ? '<span class="ok">Right.</span> ' : '<span class="bad">Not quite.</span> '}${esc(q.why)}</div><button id="egNextQ">Next question</button>` : ''}`;
}
$('egQuiz').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button') as HTMLButtonElement | null;
  if (!b) return;
  const z = U.quiz;
  if (b.id === 'egNextQ') {
    z.i++;
    z.picked = -1;
  } else if (b.dataset.o !== undefined && z.picked < 0) {
    z.picked = +b.dataset.o;
    z.done++;
    if (z.picked === ENGINE_QUIZ[z.i % ENGINE_QUIZ.length].a) z.right++;
  }
  renderQuiz();
});
renderQuiz();

// ---------------- specs and calculator ----------------
const SP = ENGINE_SPEC;
$('egSpec').innerHTML = [
  ['Layout', SP.layout],
  ['Bore × stroke', `${SP.boreMm} × ${SP.strokeMm} mm (${(SP.boreMm / 25.4).toFixed(2)} × ${(SP.strokeMm / 25.4).toFixed(2)} in)`],
  ['Displacement', `${displacementL().toFixed(1)} L (${Math.round(displacementL() * 61.024)} in³)`],
  ['Compression ratio', `${SP.compressionRatio} : 1`],
  ['Firing order', SP.firingOrder.join('-')],
  ['Low idle / rated / governed', `${SP.lowIdleRpm} / ${SP.ratedRpm} / ${SP.governedRpm} rpm`],
  ['Valve lash (cold)', `intake ${SP.valveLashMm.intake.toFixed(2)} mm (${(SP.valveLashMm.intake / 25.4).toFixed(3)} in), exhaust ${SP.valveLashMm.exhaust.toFixed(2)} mm (${(SP.valveLashMm.exhaust / 25.4).toFixed(3)} in)`],
  ['Cranking compression', `${SP.compression.minPsi} psi minimum, within ${SP.compression.maxSpreadPct}% of the highest`],
  ['Cylinder leak-down', `under ${SP.leakdown.goodPct}% good, over ${SP.leakdown.limitPct}% find the leak`],
  ['Oil pressure (hot)', `${SP.oilPsi.idleMin} psi min at idle, ${SP.oilPsi.ratedMin} psi min at rated speed`],
  ['Intake restriction', `${SP.intakeRestriction.maxInH2O} inH₂O max at full airflow`],
  ['Thermostat', `starts to open at ${SP.thermostatOpensC} °C (${fToC(SP.thermostatOpensC)} °F)`],
].map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('') + '<tr><td colspan="2" class="note">Training values for this simulated engine. On a real truck, always use the OEM service information.</td></tr>';
function calc() {
  const b = +($('cBore') as HTMLInputElement).value, st = +($('cStroke') as HTMLInputElement).value;
  const n = +($('cCyl') as HTMLInputElement).value, cr = +($('cCr') as HTMLInputElement).value;
  const vd = (Math.PI / 4) * (b / 10) ** 2 * (st / 10);
  const vc = cr > 1 ? vd / (cr - 1) : NaN;
  $('cOut').innerHTML = b > 0 && st > 0 && n > 0
    ? `Swept volume per cylinder = π/4 × bore² × stroke = π/4 × ${(b / 10).toFixed(1)}² × ${(st / 10).toFixed(1)} = <b>${vd.toFixed(0)} cm³</b>.<br>
       Displacement = ${vd.toFixed(0)} × ${n} = <b>${(vd * n / 1000).toFixed(2)} L</b> (${(vd * n * 0.061024).toFixed(0)} in³).<br>
       Clearance volume = swept ÷ (CR − 1) = <b>${vc.toFixed(0)} cm³</b>: all the room the air has left at TDC.`
    : 'Enter positive numbers.';
}
document.querySelectorAll('.egCalc input').forEach((i) => i.addEventListener('input', calc));
calc();

// ---------------- engine shop ----------------
const SPN_NAME: Record<number, string> = { 100: 'oil pressure', 102: 'boost pressure', 110: 'coolant temperature', 651: 'injector cyl 1', 652: 'injector cyl 2', 653: 'injector cyl 3', 654: 'injector cyl 4', 655: 'injector cyl 5', 656: 'injector cyl 6' };
$('egChecks').innerHTML = ENGINE_CHECKS.map((c) => `<button data-c="${c.id}" title="${esc(c.how)}">${esc(c.label)}</button>`).join('') + '<button data-c="cutout" title="Scan tool: the ECM cuts each injector in turn and reports how far the engine speed drops.">Cylinder cutout (scan tool)</button>';
function logCheck(label: string, t: string) {
  U.checks.unshift(`<b>${esc(label)}</b> <span class="muted">· ${Math.round(eng().state.rpm)} rpm</span><br>${t}`);
  if (U.checks.length > 30) U.checks.pop();
  $('egCheckLog').innerHTML = U.checks.map((x) => `<div>${x}</div>`).join('');
}
$('egChecks').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-c]') as HTMLElement | null;
  if (!b) return;
  const id = b.dataset.c!;
  const e = eng();
  if (id === 'cutout') {
    const drops = e.scan.cylinderCutout();
    logCheck('Cylinder cutout', drops ? `Engine speed drop when each cylinder is cut out: ${drops.map((d, i) => `#${i + 1} ${Math.round(d)} rpm${d < 15 ? ' <b>(no change: dead)</b>' : ''}`).join(' · ')}. A healthy cylinder drops the idle about 40–50 rpm.` : 'The ECM refused: the engine has to be running.');
    return;
  }
  const c = ENGINE_CHECKS.find((x) => x.id === id)!;
  const r = e.dispatch({ type: 'engineCheck', check: id as EngineCheck });
  if (r.text && !/^(Shut|Start)/.test(r.text)) e.dispatch({ type: 'labor', what: c.label, minutes: c.minutes });
  logCheck(c.label, r.text ?? '');
});
$('egKey').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-k]') as HTMLElement | null;
  if (b) eng().dispatch({ type: 'setKey', key: b.dataset.k as 'off' | 'on' | 'run' });
});
$('egMode').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-m]') as HTMLElement | null;
  if (!b) return;
  const e = eng();
  const m = b.dataset.m!;
  if (m === 'idle') {
    e.dispatch({ type: 'setTargetSpeed', mph: 0 });
    if (e.state.speedMph < 1) e.dispatch({ type: 'setParkBrake', applied: true });
    return;
  }
  if (e.state.key !== 'run') e.dispatch({ type: 'setKey', key: 'run' });
  const r = e.dispatch({ type: 'setParkBrake', applied: false });
  if (r.text) logCheck('Park brake', r.text);
  else if (!e.state.driver.trailerSupply) e.dispatch({ type: 'setTrailerSupply', charged: true });
  e.dispatch({ type: 'setLoad', load: m === 'grade' ? 'grade' : 'loaded' });
  e.dispatch({ type: 'setTargetSpeed', mph: m === 'grade' ? 50 : 62 });
});
let parkWhenStopped = false;
function renderStatus() {
  const e = eng();
  const s = e.state;
  const m = s.engineMech;
  if (s.driver.setMph === 0 && s.speedMph < 0.3 && !s.driver.parkBrake && parkWhenStopped) {
    parkWhenStopped = false;
    e.dispatch({ type: 'setParkBrake', applied: true });
  }
  if (s.driver.setMph === 0 && s.speedMph > 0.3) parkWhenStopped = true;
  document.querySelectorAll<HTMLElement>('#egKey button').forEach((b) => b.classList.toggle('on', b.dataset.k === s.key));
  const mode = s.driver.setMph === 0 ? 'idle' : s.driver.load === 'grade' ? 'grade' : 'hwy';
  document.querySelectorAll<HTMLElement>('#egMode button').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
  const codes = e.module('ecm').dtcs('active');
  const oil = s.oilKpa * 0.145;
  $('egStatus').innerHTML = [
    s.running ? `ENGINE RUNNING · ${Math.round(s.rpm)} rpm · ${s.speedMph.toFixed(0)} mph · load ${Math.round(s.load * 100)}%` : s.key === 'on' ? 'KEY ON · ENGINE OFF' : s.key === 'off' ? 'KEY OFF' : 'NO START',
    `oil ${oil.toFixed(0)} psi${s.running && oil < 15 ? ' <span class="r">LOW</span>' : ''} · coolant ${fToC(s.coolantC)} °F${s.coolantC >= 102 ? ' <span class="r">HOT</span>' : ''} · level ${Math.round(m.coolantLevelPct)}% · smoke <span class="${m.smoke === 'clear' ? '' : 'w'}">${m.smoke}</span>`,
    `<span class="egCodes">ECM active codes: ${codes.length ? codes.map((d) => `<span title="${SPN_NAME[d.spn] ?? ''}">SPN ${d.spn} FMI ${d.fmi}${SPN_NAME[d.spn] ? ' · ' + SPN_NAME[d.spn] : ''}</span>`).join('') : '<span style="border-color:var(--k-6);color:var(--k-11)">none</span>'}</span>`,
  ].join('<br>');
}

// mystery + instructor
function clearMystery() {
  if (U.mystery) for (const id of U.mystery.ids) eng().dispatch({ type: 'removeFault', id });
  U.mystery = null;
}
function newMystery() {
  clearMystery();
  const f = ENGINE_FAULTS[Math.floor(Math.random() * ENGINE_FAULTS.length)];
  const ids = f.faults.map((spec) => eng().dispatch({ type: 'injectFault', fault: spec }).faultId!);
  U.mystery = { fault: f, ids, answered: null };
  U.checks = [];
  $('egCheckLog').innerHTML = '';
  renderMystery();
}
function renderMystery() {
  const m = U.mystery;
  if (!m) {
    $('egMystery').innerHTML = `<p class="small muted">The truck gets one hidden engine problem and a driver complaint. Use the Engine shop checks, the scan tool and the gauges, then pick the cause. Every check costs shop time, so think before you pull the valve cover.</p><button id="egNew" class="dark">New mystery fault</button>`;
  } else if (!m.answered) {
    const opts = [...ENGINE_FAULTS].sort((a, b) => a.label.localeCompare(b.label));
    $('egMystery').innerHTML = `<div class="box"><b>Driver complaint:</b> ${esc(m.fault.complaint)}</div>
      <div class="bar"><select id="egAns" style="flex:1;min-width:0"><option value="">Pick the cause…</option>${opts.map((o) => `<option value="${o.id}">${esc(o.label)}</option>`).join('')}</select><button id="egSubmit">Submit</button><button id="egGiveUp">Give up</button></div>`;
  } else {
    const ok = m.answered === m.fault.id;
    const mins = eng().log.laborMinutes();
    $('egMystery').innerHTML = `<div class="box"><span class="${ok ? 'ok' : 'bad'}">${ok ? 'Correct.' : 'Not quite.'}</span> It was: <b>${esc(m.fault.label)}</b>.<br>${esc(m.fault.found)}<div class="small muted" style="margin-top:4px">Shop time logged this session: ${mins} min.</div></div><div class="bar"><button id="egNew" class="dark">Next mystery fault</button><button id="egFix">Repair the engine</button></div>`;
  }
}
$('egMystery').addEventListener('click', (ev) => {
  const t = (ev.target as HTMLElement).closest('button');
  if (!t) return;
  if (t.id === 'egNew') newMystery();
  if (t.id === 'egFix') {
    clearMystery();
    renderMystery();
  }
  if ((t.id === 'egSubmit' || t.id === 'egGiveUp') && U.mystery) {
    const v = t.id === 'egGiveUp' ? 'gave up' : ($('egAns') as HTMLSelectElement).value;
    if (!v) return;
    eng().dispatch({ type: 'submitDiagnosis', circuit: 'engine', location: v, kind: 'engine', cause: v });
    U.mystery.answered = v;
    renderMystery();
  }
});
function renderInstr() {
  $('egInstr').innerHTML = `<p class="small muted">Tick a fault to put it on the truck. It stays until you untick it or press Reset.</p>` +
    ENGINE_FAULTS.map((f) => `<label class="small" style="display:block"><input type="checkbox" data-f="${f.id}" ${U.instructor.has(f.id) ? 'checked' : ''}> ${esc(f.label)}</label>`).join('');
}
renderInstr();
$('egInstr').addEventListener('change', (ev) => {
  const cb = ev.target as HTMLInputElement;
  const id = cb.dataset.f;
  if (!id) return;
  const e = eng();
  if (cb.checked) {
    const f = ENGINE_FAULTS.find((x) => x.id === id)!;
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
renderMystery();

// slower panels: 4 times a second while the tab is open
setInterval(() => {
  if (!eng() || !sec.classList.contains('on')) return;
  renderSystems();
  renderStatus();
}, 250);
