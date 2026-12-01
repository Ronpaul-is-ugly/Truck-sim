// Compression tester tab of the Whole truck page. A gauge in one injector bore at a time, the engine cranked
// with the fuel disabled, dry and then wet. Readings come from src/engine/tools/compression.ts, off the same
// SimEngine as every other page, so a whole-truck job's fault (or a weak battery bank) shows on the gauge.
import './compression.css';
import {
  COMPRESSION_SPEC as SPEC, ENGINE_SPEC, compressionTest, crankingSpeed, judgeCompression, relativeCompression, catalog,
  type CompressionReading,
} from '../engine';
import { shop } from './truck-diag';
import { wt3 } from './truck3d';

const $ = (id: string) => document.getElementById(id)!;
const eng = () => window.simEngine;
const NS = 'http://www.w3.org/2000/svg';
const N = ENGINE_SPEC.cylinders;

const C = {
  setup: false,
  jobId: -1,
  cyl: 1,
  dry: Array<number | null>(N).fill(null),
  wet: Array<number | null>(N).fill(null),
  needle: 0,
  stroke: 0,
  busy: false,
  last: null as CompressionReading | null,
  obs: [] as string[],
  rel: null as number[] | null,
  relMsg: '',
};

const sec = $('sec-compress');
sec.innerHTML = `
<section class="panel" style="--c:var(--amber)">
  <h2>Compression tester · cranking compression, cylinder by cylinder</h2>
  <div class="wt3Slot" style="margin-bottom:14px"></div>
  <div class="ctGrid">
    <div>
      <div class="lab">1 · Set up</div>
      <div id="ctSetup"></div>
      <div class="lab" style="margin-top:16px">2 · Gauge into a cylinder · on the truck above, or here (front of engine on the left)</div>
      <svg id="ctHead" class="tek-screen" viewBox="0 0 640 190" role="img" aria-label="Cylinder head from above: click a cylinder to put the gauge in it"></svg>
      <div class="lab" style="margin-top:16px">3 · Test</div>
      <div class="bar" id="ctBtns">
        <button class="dark" id="ctCrank">Crank it · ${SPEC.strokes} strokes</button>
        <button id="ctWet">Wet test · a few drops of oil, crank again</button>
      </div>
      <div class="ctObs" id="ctObs"></div>
    </div>
    <div class="ctRight">
      <svg id="ctGauge" class="tek-screen" viewBox="0 0 320 300" role="img" aria-label="Compression gauge"></svg>
      <div class="ctRead" id="ctRead"></div>
    </div>
  </div>
  <div style="overflow-x:auto;margin-top:16px"><table class="tdTable" id="ctTable"></table></div>
  <p class="note">Spec for this engine: at least <b>${SPEC.minPsi} psi</b> on every cylinder at about ${SPEC.specRpm} rpm cranking (about ${SPEC.nominalPsi} psi new), and no cylinder more than <b>${SPEC.maxSpreadPct} %</b> below the highest. The <b>spread</b> between cylinders matters more than the number: altitude, temperature, cranking speed and the gauge itself all move every reading together.</p>
</section>
<div class="row r2">
  <section class="panel" style="--c:var(--blue)">
    <h2>Relative compression · OEM software</h2>
    <p class="small">The ECM cranks the engine with the injectors disabled and times how much each cylinder slows the crankshaft on its compression stroke. Nothing comes apart, so it is the first test to run. It says <b>which</b> cylinder is weak, not <b>why</b>, and it needs an ECM that is powered and talking on the bus and a steady cranking speed.</p>
    <div class="bar"><button id="ctRelRun">Run relative compression · ${SPEC.labor.relative} min</button></div>
    <svg id="ctRel" class="tek-screen" viewBox="0 0 560 200" role="img" aria-label="Relative compression bar chart"></svg>
    <div class="small" id="ctRelMsg"></div>
  </section>
  <section class="panel" style="--c:var(--k-12)">
    <h2>Reading the results</h2>
    <table class="tdTable ctGuide">
      <thead><tr><th>Dry</th><th>Wet</th><th>Also</th><th>Points to</th></tr></thead>
      <tbody>
        <tr><td>All even, in spec</td><td>—</td><td></td><td>The base engine seals. Look at fuel, air or electronics.</td></tr>
        <tr><td>All low, fairly even</td><td>Rises</td><td>Air out of the oil fill, blue smoke</td><td>Worn rings and liners (high hours)</td></tr>
        <tr><td>All low, fairly even</td><td>—</td><td>Starter turning slowly</td><td>Not the engine: batteries, cables or ground. Fix the cranking, then test again.</td></tr>
        <tr><td>One very low</td><td>Rises a little</td><td>Lots of air out of the breather</td><td>Cracked piston or broken ring land on that cylinder</td></tr>
        <tr><td>One low</td><td>No change</td><td>Hiss at the tailpipe</td><td>Burnt or stuck exhaust valve</td></tr>
        <tr><td>One low</td><td>No change</td><td>Chuff at the air cleaner</td><td>Intake valve not closing (lash too tight, bent valve)</td></tr>
        <tr><td>One or two side by side low</td><td>No change</td><td>Bubbles in the surge tank</td><td>Head gasket breach or a cracked head</td></tr>
      </tbody>
    </table>
    <ul class="small" style="margin:10px 0 0;padding-left:18px">
      <li>Needle climbs slowly over the strokes: leakage past the rings. Low on the first stroke and barely climbs: a valve or gasket.</li>
      <li>Wet test: <b>a few drops only</b>. Oil doesn't compress: too much hydro-locks the cylinder and can bend a rod.</li>
      <li>Disable the fuel and unplug the injector harness first. All the injectors come out so every cylinder cranks at the same speed.</li>
      <li>Follow a low reading with a <b>leak-down test</b> (Diagnosis tab, Engine checks): it tells you where the air goes.</li>
    </ul>
  </section>
</div>`;

// ---------------- drawing ----------------
function el(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
const highest = () => Math.max(0, ...C.dry.filter((x): x is number => x !== null));

function drawHead(): void {
  const svg = $('ctHead');
  svg.textContent = '';
  svg.appendChild(el('rect', { x: 10, y: 16, width: 620, height: 150, class: 'ctHeadBody' }));
  svg.appendChild(el('text', { x: 18, y: 12, class: 'ctTiny' }, 'FRONT'));
  svg.appendChild(el('text', { x: 622, y: 12, class: 'ctTiny', 'text-anchor': 'end' }, `FIRING ORDER ${ENGINE_SPEC.firingOrder.join('-')}`));
  const hi = highest();
  for (let i = 0; i < N; i++) {
    const cx = 62 + i * 103;
    const n = i + 1;
    const d = C.dry[i];
    const w = C.wet[i];
    const v = d !== null ? judgeCompression(d, hi) : null;
    const g = el('g', { class: `ctCyl${C.cyl === n ? ' sel' : ''}${v ? (v.low ? ' low' : ' ok') : ''}`, 'data-cyl': n, tabindex: 0, role: 'button', 'aria-label': `Cylinder ${n}` });
    g.appendChild(el('rect', { x: cx - 46, y: 22, width: 92, height: 138, class: 'ctHit' }));
    g.appendChild(el('circle', { cx, cy: 82, r: 38, class: 'ctBore' }));
    // injector bore (or the gauge adapter when it's in this one)
    g.appendChild(el('circle', { cx, cy: 82, r: C.setup ? 9 : 12, class: C.setup ? 'ctHole' : 'ctInj' }));
    if (C.setup && C.cyl === n) g.appendChild(el('circle', { cx, cy: 82, r: 15, class: 'ctAdapter' }));
    g.appendChild(el('text', { x: cx, y: 33, class: 'ctNum', 'text-anchor': 'middle' }, String(n)));
    g.appendChild(el('text', { x: cx, y: 145, class: 'ctPsi', 'text-anchor': 'middle' }, d !== null ? `${d}` : '—'));
    g.appendChild(el('text', { x: cx, y: 161, class: 'ctWetT', 'text-anchor': 'middle' }, w !== null ? `wet ${w}` : ''));
    svg.appendChild(g);
  }
}

const G = { cx: 160, cy: 160, r: 120, a0: -225, a1: 45 };
const angOf = (psi: number) => G.a0 + (G.a1 - G.a0) * Math.min(1, Math.max(0, psi / SPEC.gaugeMaxPsi));
const pt = (a: number, r: number): [number, number] => [G.cx + r * Math.cos((a * Math.PI) / 180), G.cy + r * Math.sin((a * Math.PI) / 180)];
function arc(p0: number, p1: number, r: number): string {
  const [x0, y0] = pt(angOf(p0), r);
  const [x1, y1] = pt(angOf(p1), r);
  const large = angOf(p1) - angOf(p0) > 180 ? 1 : 0;
  return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}
function drawGauge(): void {
  const svg = $('ctGauge');
  svg.textContent = '';
  svg.appendChild(el('circle', { cx: G.cx, cy: G.cy, r: G.r + 14, class: 'ctFace' }));
  svg.appendChild(el('path', { d: arc(0, SPEC.minPsi, G.r - 6), class: 'ctBandLow' }));
  svg.appendChild(el('path', { d: arc(SPEC.minPsi, 460, G.r - 6), class: 'ctBandOk' }));
  for (let p = 0; p <= SPEC.gaugeMaxPsi; p += 25) {
    const major = p % 100 === 0;
    const [x0, y0] = pt(angOf(p), G.r);
    const [x1, y1] = pt(angOf(p), G.r - (major ? 16 : 8));
    svg.appendChild(el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: major ? 'ctTickM' : 'ctTick' }));
    if (major) {
      const [tx, ty] = pt(angOf(p), G.r - 30);
      svg.appendChild(el('text', { x: tx, y: ty + 4, class: 'ctTickL', 'text-anchor': 'middle' }, String(p)));
    }
  }
  svg.appendChild(el('text', { x: G.cx, y: G.cy + 52, class: 'ctUnit', 'text-anchor': 'middle' }, 'PSI'));
  // stroke dots
  for (let k = 0; k < SPEC.strokes; k++) svg.appendChild(el('circle', { cx: G.cx - 37 + k * 15, cy: G.cy + 74, r: 4, class: k < C.stroke ? 'ctDotOn' : 'ctDot' }));
  svg.appendChild(el('text', { x: G.cx, y: G.cy + 96, class: 'ctTiny', 'text-anchor': 'middle' }, 'COMPRESSION STROKES'));
  const [nx, ny] = pt(angOf(C.needle), G.r - 10);
  svg.appendChild(el('line', { x1: G.cx, y1: G.cy, x2: nx, y2: ny, class: 'ctNeedle' }));
  svg.appendChild(el('circle', { cx: G.cx, cy: G.cy, r: 8, class: 'ctHub' }));
}

function renderRead(): void {
  const e = eng();
  const s = e.state;
  const ck = crankingSpeed(s, e.faults);
  const L = C.last;
  $('ctRead').innerHTML = `<div class="ctBig">${Math.round(C.needle)}<small>psi</small></div>
    <div class="ctMeta"><span>Cylinder <b>${C.cyl}</b></span><span>${L ? (L.wet ? 'Wet' : 'Dry') : '—'}</span><span>Cranking <b>${C.busy || L ? `${(L ?? { crank: ck }).crank.rpm} rpm` : '—'}</b></span><span>Batteries <b>${C.busy || L ? `${(L ?? { crank: ck }).crank.volts.toFixed(1)} V` : '—'}</b></span></div>`;
}

let setupHtml = '';
function renderSetup(): void {
  const e = eng();
  const run = e.state.running;
  const open = shop.jobOpen();
  const html = C.setup
    ? `<div class="ctState ctReady"><b>Ready.</b> Fuel disabled, injector harness unplugged, valve cover off, all six injectors out. Gauge adapter in cylinder ${C.cyl}. <button id="ctUndo">Put the injectors back</button></div>`
    : `<div class="ctState">${run ? '<b>The engine is running.</b> Shut it off first. ' : ''}Disable the fuel, unplug the injector harness, take the valve cover off and pull the injectors. ${open ? `Book time <b>${SPEC.labor.setup} min</b> (puts everything back too).` : ''}
       <div class="bar" style="margin-top:8px">${run ? '<button id="ctOff">Shut the engine off</button>' : ''}<button class="dark" id="ctDoSetup" ${run ? 'disabled' : ''}>Set up the tester</button></div></div>`;
  if (html !== setupHtml) {
    setupHtml = html;
    $('ctSetup').innerHTML = html;
  }
  ($('ctCrank') as HTMLButtonElement).disabled = !C.setup || C.busy;
  ($('ctWet') as HTMLButtonElement).disabled = !C.setup || C.busy;
}

function renderObs(): void {
  $('ctObs').innerHTML = C.obs.length ? C.obs.map((o) => `<div>${o}</div>`).join('') : '<div class="muted">Set up, pick a cylinder, crank it and write down the reading. Then the next one. Compare them all.</div>';
}

function renderTable(): void {
  const hi = highest();
  const rows = C.dry.map((d, i) => {
    const w = C.wet[i];
    const v = d !== null ? judgeCompression(d, hi) : null;
    const rose = d !== null && w !== null ? w - d : null;
    return `<tr class="${C.cyl === i + 1 ? 'ctRowSel' : ''}"><td class="mono">#${i + 1}</td><td class="mono">${d ?? '—'}</td><td class="mono">${w ?? '—'}</td>
      <td class="mono">${rose === null ? '—' : rose > SPEC.wetRisePsi ? `<b class="ctUp">+${rose}</b>` : `${rose >= 0 ? '+' : ''}${rose}`}</td>
      <td class="mono">${v ? `${v.spreadPct} %` : '—'}</td><td>${v ? (v.low ? '<b class="ctBad">LOW</b>' : '<span class="ctGood">OK</span>') : ''}</td></tr>`;
  });
  $('ctTable').innerHTML = `<thead><tr><th>Cyl</th><th>Dry psi</th><th>Wet psi</th><th>Wet change</th><th>Below highest</th><th>Verdict</th></tr></thead><tbody>${rows.join('')}</tbody>`;
}

function drawRel(): void {
  const svg = $('ctRel');
  svg.textContent = '';
  svg.appendChild(el('line', { x1: 40, y1: 170, x2: 550, y2: 170, class: 'ctAxis' }));
  [60, 80, 100].forEach((p) => {
    const y = 170 - (p / 100) * 150;
    svg.appendChild(el('line', { x1: 40, y1: y, x2: 550, y2: y, class: 'ctGridL' }));
    svg.appendChild(el('text', { x: 34, y: y + 4, class: 'ctTiny', 'text-anchor': 'end' }, `${p}%`));
  });
  for (let i = 0; i < N; i++) {
    const x = 60 + i * 82;
    const v = C.rel ? C.rel[i] : 0;
    const h = (v / 100) * 150;
    if (C.rel) svg.appendChild(el('rect', { x, y: 170 - h, width: 52, height: h, class: v < 90 ? 'ctBarLow' : 'ctBar' }));
    if (C.rel) svg.appendChild(el('text', { x: x + 26, y: 164 - h, class: 'ctBarT', 'text-anchor': 'middle' }, `${v}`));
    svg.appendChild(el('text', { x: x + 26, y: 188, class: 'ctTiny', 'text-anchor': 'middle' }, `CYL ${i + 1}`));
  }
  if (!C.rel) svg.appendChild(el('text', { x: 295, y: 105, class: 'ctTiny', 'text-anchor': 'middle' }, 'KEY ON, ENGINE OFF · RUN THE TEST'));
  $('ctRelMsg').innerHTML = C.relMsg;
}

/** The same state on the 3D truck: gauge adapter in the cylinder, readings on each cylinder. */
function sync3d(): void {
  const hi = highest();
  wt3.setCompression({ setup: C.setup, cyl: C.cyl, dry: C.dry, wet: C.wet, needle: C.needle, low: C.dry.map((d) => d !== null && judgeCompression(d, hi).low) });
}
function renderAll(): void {
  sync3d();
  drawHead();
  drawGauge();
  renderRead();
  renderSetup();
  renderObs();
  renderTable();
  drawRel();
}

// ---------------- actions ----------------
function setKeyOff(): void {
  const b = document.querySelector('#keySeg button[data-k="off"]') as HTMLButtonElement | null;
  if (b) b.click();
  else eng().dispatch({ type: 'setKey', key: 'off' });
  eng().state.speedMph = 0;
}
function charge(label: string, minutes: number, text: string): void {
  if (shop.jobOpen()) shop.addLabor('Compression tester', label, minutes, text);
}

function crank(wet: boolean): void {
  if (C.busy || !C.setup) return;
  const e = eng();
  const r = compressionTest(e.state, e.faults, C.cyl, wet);
  if (!r.ok) {
    C.obs = [`<b>Cylinder ${C.cyl}:</b> ${r.reason}`, ...C.obs].slice(0, 8);
    renderObs();
    return;
  }
  charge(`${wet ? 'Wet test' : 'Dry test'}, cylinder ${C.cyl}`, wet ? SPEC.labor.wet + SPEC.labor.perCylinder : SPEC.labor.perCylinder, `${r.psi} psi at ${r.crank.rpm} rpm cranking.${r.observe.length ? ' ' + r.observe.join(' ') : ''}`);
  C.busy = true;
  C.last = r;
  C.stroke = 0;
  C.needle = 0;
  renderAll();
  // one compression stroke on this cylinder every two crank revolutions
  const perStroke = Math.max(250, Math.min(1400, (120000 / r.crank.rpm) * 0.5));
  let k = 0;
  const step = () => {
    const from = C.needle;
    const to = r.puffs[k];
    const t0 = performance.now();
    const anim = (now: number) => {
      const f = Math.min(1, (now - t0) / 160);
      C.needle = from + (to - from) * (1 - (1 - f) ** 3);
      drawGauge();
      sync3d();
      renderRead();
      if (f < 1) requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
    C.stroke = k + 1;
    k++;
    if (k < r.puffs.length) setTimeout(step, perStroke);
    else
      setTimeout(() => {
        C.busy = false;
        if (wet) C.wet[C.cyl - 1] = r.psi;
        else C.dry[C.cyl - 1] = r.psi;
        C.obs = [`<b>Cylinder ${C.cyl} ${wet ? 'wet' : 'dry'}: ${r.psi} psi</b> (${r.puffs.join(' → ')}).${r.observe.length ? ' ' + r.observe.join(' ') : ''}`, ...C.obs].slice(0, 8);
        renderAll();
      }, 250);
  };
  step();
}

function resetForJob(): void {
  C.setup = false;
  C.dry.fill(null);
  C.wet.fill(null);
  C.needle = 0;
  C.stroke = 0;
  C.last = null;
  C.obs = [];
  C.rel = null;
  C.relMsg = '';
  C.jobId = shop.jobId();
  renderAll();
}
wt3.onPick((id) => {
  const m = /^cyl:(\d)$/.exec(id);
  if (!m) return false;
  if (!C.busy) {
    C.cyl = +m[1];
    C.needle = 0;
    C.stroke = 0;
    C.last = null;
    renderAll();
  }
  return true;
});
shop.onJobChange(() => {
  if (shop.jobId() !== C.jobId) resetForJob();
  else renderSetup();
});

sec.addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  const cyl = t.closest('[data-cyl]') as HTMLElement | null;
  if (cyl && !C.busy) {
    C.cyl = +cyl.dataset.cyl!;
    C.needle = 0;
    C.stroke = 0;
    C.last = null;
    renderAll();
    return;
  }
  switch (t.id) {
    case 'ctOff':
      setKeyOff();
      setTimeout(renderSetup, 300);
      break;
    case 'ctDoSetup':
      if (eng().state.running) return;
      setKeyOff();
      C.setup = true;
      charge('Set up: fuel off, valve cover off, injectors out (and back in)', SPEC.labor.setup, 'Compression tester set up.');
      renderAll();
      break;
    case 'ctUndo':
      C.setup = false;
      renderAll();
      break;
    case 'ctCrank':
      crank(false);
      break;
    case 'ctWet':
      crank(true);
      break;
    case 'ctRelRun': {
      const e = eng();
      if (C.setup) {
        C.relMsg = 'Put the injectors back first: the software test fires the engine\'s own injectors off and measures the crank, so the engine has to be together.';
      } else if (e.state.key === 'off') {
        C.relMsg = 'Turn the key on: the software needs the ECM awake to run the test.';
      } else {
        const r = relativeCompression(e.state, e.faults, e.scan.responding(catalog.ECUS.ecm.sa));
        if (r.ok) {
          // the test cranks the engine with the injectors cut out: it leaves it stopped
          if (e.state.running) setKeyOff();
          C.rel = r.pct;
          const low = r.pct.map((p, i) => [p, i + 1]).filter(([p]) => p < 90).map(([, n]) => n);
          C.relMsg = low.length ? `Weak: cylinder ${low.join(', ')}. Confirm with the compression gauge, then a leak-down.` : 'All six within 10 % of each other: compression is even.';
          charge('Relative compression (OEM software)', SPEC.labor.relative, C.relMsg);
        } else {
          C.rel = null;
          C.relMsg = r.reason ?? '';
        }
      }
      drawRel();
      break;
    }
  }
});
sec.addEventListener('keydown', (ev) => {
  const t = (ev.target as HTMLElement).closest('[data-cyl]') as HTMLElement | null;
  if (t && (ev.key === 'Enter' || ev.key === ' ')) {
    ev.preventDefault();
    t.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});

// the engine can't run with the injectors out: if someone starts it, the setup is undone
setInterval(() => {
  if (document.body.dataset.tab !== 'compress' || C.busy) return;
  const e = eng();
  if (!e) return;
  if (C.setup && e.state.running) {
    C.setup = false;
    C.obs = ['The engine was started, so the injectors went back in. Set the tester up again to keep testing.', ...C.obs].slice(0, 8);
    renderAll();
  } else renderSetup();
}, 700);
window.addEventListener('tek:tab', (ev) => {
  if ((ev as CustomEvent).detail === 'compress') renderAll();
});
C.jobId = shop.jobId();
renderAll();
