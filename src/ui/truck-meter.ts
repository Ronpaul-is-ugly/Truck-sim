// Multimeter on the whole truck: the starting and charging system, the ground path, the ECM and ABS power
// feeds and the 9-pin, drawn as one schematic you probe with red and black leads or an amp clamp.
// Readings come from src/engine/physics/truckmeter.ts off the same SimEngine as every other tab, so the
// faults set on the Fault injection tab (or hidden in a whole-truck job) show up here.
import './truck-meter.css';
import { TRUCK_POINTS, TRUCK_CLAMPS, truckMeasure, canCrank, type TruckPoint, type TruckClamp, type TruckMeterMode } from '../engine';
import { shop } from './truck-diag';
import { wt3 } from './truck3d';

const $ = (id: string) => document.getElementById(id)!;
const eng = () => window.simEngine;
const NS = 'http://www.w3.org/2000/svg';

const M = {
  mode: 'dcv' as TruckMeterMode,
  red: null as TruckPoint | null,
  black: null as TruckPoint | null,
  clamp: null as TruckClamp | null,
  crankUntil: 0,
  isolated: false,
  log: [] as { cond: string; mode: string; where: string; v: string }[],
  logSig: '',
  jobId: -1,
  charged: false,
};

const PT_NAME = Object.fromEntries(TRUCK_POINTS.map((p) => [p.id, p.name])) as Record<TruckPoint, string>;
const CL_NAME = Object.fromEntries(TRUCK_CLAMPS.map((p) => [p.id, p.name])) as Record<TruckClamp, string>;
const MODES: [TruckMeterMode, string][] = [['dcv', 'V ⎓'], ['acv', 'V ~'], ['ohm', 'Ω'], ['amps', 'A ⎓ clamp']];

$('tmWrap').innerHTML = `
<section class="panel" style="--c:var(--amber)">
  <h2>Multimeter · on the truck: batteries, starter, alternator, grounds, module feeds, 9-pin</h2>
  <div class="tmGrid">
    <div>
      <div class="wt3Slot"></div>
      <div class="small muted" style="margin-top:6px">Probe the truck itself: click a terminal (or its tag) for the <b class="tmR">red</b> lead, then another for the <b>black</b> lead. On the amp clamp, click a cable. The readings are live: change the key, crank it or run it and watch them move.</div>
      <details class="tmSchem" style="margin-top:10px"><summary class="lab" style="cursor:pointer">Wiring diagram · the same points, also clickable</summary>
      <svg id="tmSvg" class="tek-screen" viewBox="0 0 980 450" role="img" aria-label="Starting and charging system schematic: click a point to put a lead on it"></svg></details>
    </div>
    <div class="tmSide">
      <div class="lab">Truck</div>
      <div class="bar">
        <span class="seg" id="tmKey"><button data-k="off">Key off</button><button data-k="on">Key on</button><button data-k="run">Run</button></span>
      </div>
      <div class="bar" style="margin-top:8px">
        <button id="tmCrank">Crank it · fuel disabled</button>
        <label class="small"><input type="checkbox" id="tmIso"> Batteries disconnected</label>
      </div>
      <div class="tmCond" id="tmCond"></div>
      <div class="lab" style="margin-top:14px">Meter</div>
      <div class="seg" id="tmMode">${MODES.map(([m, l]) => `<button data-m="${m}">${l}</button>`).join('')}</div>
      <div class="lcd tmLcd"><span id="tmLcdMode"></span><span id="tmLcd">- - - -</span></div>
      <div class="tmLeads" id="tmLeads"></div>
      <div class="bar" style="margin-top:6px"><button id="tmSwap">Swap leads</button><button id="tmClear">Clear leads</button></div>
      <div class="small tmNote" id="tmNote"></div>
    </div>
  </div>
  <div class="row r2" style="margin-top:14px">
    <div><h3>Readings log</h3><div id="tmLog" class="tmLog"></div></div>
    <div class="box" style="margin:0">
      <div class="lab">Tests that find whole-truck faults</div>
      <ul class="small" style="margin:4px 0 0;padding-left:18px">
        <li><b>Charging voltage:</b> engine running, bank + to bank −: 13.5–14.2 V. Below 13 V = not charging; above 15 V = overcharging.</li>
        <li><b>Alternator output:</b> clamp the alternator cable. Near 0 A with the belt turning = the alternator. <b>Ripple:</b> V~ across the bank, running: under 0.5 V; more = open diodes.</li>
        <li><b>Each battery:</b> disconnect the batteries, then each + post to bank −: 12.6 V when charged. One low = a bad battery.</li>
        <li><b>Voltage drop while cranking:</b> bank + to starter B+, and starter housing to bank −: each under 0.5 V. More on the ground side = a corroded ground strap.</li>
        <li><b>Module feeds:</b> key on, ECM or ABS power pin to its ground pin. Compare with the batteries: a feed that's low only under load has a bad fuse terminal or connector.</li>
        <li><b>9-pin:</b> key off, C to D: 60 Ω. About 120 Ω = a terminating resistor missing. Key on: C ≈ 2.6 V, D ≈ 2.4 V to A.</li>
      </ul>
    </div>
  </div>
</section>`;

// ---------------- schematic ----------------
const P: Record<TruckPoint, [number, number]> = {
  b1: [52, 58], b2: [142, 58], b3: [232, 58], b4: [322, 58],
  bp: [400, 30], bn: [400, 132],
  sb: [520, 282], sg: [575, 352],
  ab: [712, 196], ag: [752, 262],
  fr: [300, 414],
  ep: [492, 226], eg: [592, 226],
  xp: [840, 92], xg: [920, 150],
  nA: [856, 262], nB: [900, 262], nC: [856, 298], nD: [900, 298],
};
const CABLES: { id: TruckClamp; d: string }[] = [
  { id: 'batCable', d: 'M400 30 H470' },
  { id: 'starterCable', d: 'M470 30 V150 H520 V272' },
  { id: 'altCable', d: 'M712 186 V78 H470 V30' },
  { id: 'strap', d: 'M640 382 l8 8 l-16 8 l16 8 l-8 8' },
];
function el(tag: string, a: Record<string, string | number>, text?: string): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
function draw(): void {
  const svg = $('tmSvg');
  svg.textContent = '';
  const add = (t: string, a: Record<string, string | number>, x?: string) => svg.appendChild(el(t, a, x));
  // frame rail and cab
  add('rect', { x: 14, y: 414, width: 952, height: 18, class: 'tmFrame' });
  add('text', { x: 24, y: 446, class: 'tmT' }, 'FRAME RAIL');
  add('rect', { x: 800, y: 40, width: 160, height: 300, class: 'tmCab' });
  add('text', { x: 812, y: 58, class: 'tmT' }, 'CAB');
  // engine block
  add('rect', { x: 462, y: 196, width: 312, height: 186, class: 'tmBlock' });
  add('text', { x: 676, y: 372, class: 'tmT' }, 'ENGINE BLOCK');
  // batteries
  for (let i = 0; i < 4; i++) {
    const x = 26 + i * 90;
    add('rect', { x, y: 70, width: 76, height: 52, class: 'tmBat' });
    add('text', { x: x + 38, y: 102, class: 'tmT', 'text-anchor': 'middle' }, `BATT ${i + 1}`);
  }
  if (!M.isolated) {
    add('path', { d: 'M52 58 V30 H400', class: 'tmWire tmPos' });
    for (let i = 1; i < 4; i++) add('path', { d: `M${52 + i * 90} 58 V30`, class: 'tmWire tmPos' });
    for (let i = 0; i < 4; i++) add('path', { d: `M${86 + i * 90} 122 V132`, class: 'tmWire' });
    add('path', { d: 'M86 132 H400', class: 'tmWire' });
    add('path', { d: 'M400 132 V414', class: 'tmCable' });
  } else {
    add('text', { x: 200, y: 160, class: 'tmT tmWarnT', 'text-anchor': 'middle' }, 'LINKS AND MAIN CABLES OFF');
  }
  // − terminals
  for (let i = 0; i < 4; i++) add('circle', { cx: 86 + i * 90, cy: 122, r: 4, class: 'tmTerm' });
  // ECM and its feed
  add('rect', { x: 478, y: 206, width: 128, height: 44, class: 'tmMod' });
  add('text', { x: 542, y: 244, class: 'tmT', 'text-anchor': 'middle' }, 'ECM');
  add('path', { d: 'M430 30 V226 H483', class: 'tmWire tmPos tmThin' });
  add('rect', { x: 424, y: 166, width: 12, height: 20, class: 'tmFuse' });
  // starter
  add('rect', { x: 498, y: 272, width: 96, height: 70, class: 'tmMod' });
  add('text', { x: 546, y: 316, class: 'tmT', 'text-anchor': 'middle' }, 'STARTER');
  // alternator
  add('circle', { cx: 712, cy: 236, r: 38, class: 'tmMod' });
  add('text', { x: 712, y: 240, class: 'tmT', 'text-anchor': 'middle' }, 'ALT');
  // ABS ECU and feed
  add('rect', { x: 820, y: 92, width: 120, height: 58, class: 'tmMod' });
  add('text', { x: 880, y: 126, class: 'tmT', 'text-anchor': 'middle' }, 'ABS ECU');
  add('path', { d: 'M430 30 V12 H840 V83', class: 'tmWire tmPos tmThin' });
  add('rect', { x: 772, y: 6, width: 20, height: 12, class: 'tmFuse' });
  add('path', { d: 'M920 159 V414', class: 'tmWire tmThin' });
  // 9-pin
  add('circle', { cx: 878, cy: 280, r: 42, class: 'tmMod' });
  add('text', { x: 878, y: 330, class: 'tmT', 'text-anchor': 'middle' }, '9-PIN');
  add('path', { d: 'M856 262 V246 H790 V414', class: 'tmWire tmThin' });
  // big cables (clamp targets)
  for (const c of CABLES) {
    const sel = M.mode === 'amps';
    add('path', { d: c.d, class: `tmCable${sel ? ' tmClampable' : ''}${M.clamp === c.id ? ' tmClamped' : ''}`, 'data-clamp': c.id });
    if (sel) add('path', { d: c.d, class: 'tmHitC', 'data-clamp': c.id });
  }
  add('path', { d: 'M640 382 V382', class: 'tmCable' });
  if (M.mode === 'amps' && M.clamp) {
    const lab: Record<TruckClamp, [number, number]> = { batCable: [436, 22], starterCable: [492, 170], altCable: [600, 70], strap: [662, 404] };
    add('text', { x: lab[M.clamp][0], y: lab[M.clamp][1], class: 'tmT tmClampT', 'text-anchor': 'middle' }, 'CLAMP');
  }
  // points
  for (const p of TRUCK_POINTS) {
    const [x, y] = P[p.id];
    const g = el('g', { class: `tmPt${M.red === p.id ? ' r' : ''}${M.black === p.id ? ' b' : ''}${M.mode === 'amps' ? ' off' : ''}`, 'data-pt': p.id, tabindex: 0, role: 'button', 'aria-label': p.name });
    g.appendChild(el('circle', { cx: x, cy: y, r: 13, class: 'tmHit' }));
    g.appendChild(el('circle', { cx: x, cy: y, r: 6.5, class: 'tmDot' }));
    const lbl: Partial<Record<TruckPoint, string>> = { bp: 'BANK +', bn: 'BANK −', sb: 'B+', sg: 'HOUSING', ab: 'B+', ag: 'CASE', fr: 'FRAME', ep: 'PWR', eg: 'GND', xp: 'PWR', xg: 'GND', nA: 'A', nB: 'B', nC: 'C', nD: 'D', b1: '+', b2: '+', b3: '+', b4: '+' };
    const net = /^n/.test(p.id);
    const dx = net ? 0 : p.id === 'bn' ? -12 : 12;
    const dy = net ? (p.id === 'nA' || p.id === 'nB' ? -12 : 22) : p.id === 'bn' ? 22 : -10;
    g.appendChild(el('text', { x: x + dx, y: y + dy, class: 'tmPl', 'text-anchor': dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle' }, lbl[p.id] ?? ''));
    svg.appendChild(g);
  }
}

// ---------------- reading ----------------
const cranking = () => performance.now() < M.crankUntil;
function condText(): string {
  const s = eng().state;
  if (M.isolated) return 'Batteries disconnected';
  if (cranking()) return 'Cranking (fuel disabled)';
  if (s.running) return `Running · ${Math.round(s.rpm)} rpm`;
  return s.key === 'off' ? 'Key off' : s.key === 'on' ? 'Key on, engine off' : 'Key on, engine not running';
}
function read() {
  const e = eng();
  return truckMeasure(e.state, e.faults, M.mode, {
    cranking: cranking(),
    isolated: M.isolated,
    net: (r, b, mode) => e.meter.measure({ circuit: 'net', red: r, black: b, mode }),
  }, M.red ?? undefined, M.black ?? undefined, M.clamp ?? undefined);
}
function where(): string {
  if (M.mode === 'amps') return M.clamp ? `Clamp on ${CL_NAME[M.clamp].toLowerCase()}` : '';
  return M.red && M.black ? `${PT_NAME[M.red]} (+) to ${PT_NAME[M.black]} (−)` : '';
}
function renderReading(): void {
  const r = read();
  wt3.setMeter({ mode: M.mode, red: M.red, black: M.black, clamp: M.clamp, isolated: M.isolated, cranking: cranking(), text: r.text });
  $('tmLcd').textContent = r.text;
  $('tmLcdMode').textContent = MODES.find((m) => m[0] === M.mode)![1];
  $('tmNote').innerHTML = r.note ?? '';
  $('tmCond').innerHTML = `<span class="lab" style="margin:0">Now</span> ${condText()}`;
  const w = where();
  if (!w || r.value === null) return;
  const sig = `${M.mode}|${w}|${condText().replace(/ · \d+ rpm/, '')}|${r.text}`;
  if (sig === M.logSig) return;
  M.logSig = sig;
  M.log.unshift({ cond: condText(), mode: MODES.find((m) => m[0] === M.mode)![1], where: w, v: r.text });
  M.log = M.log.slice(0, 14);
  if (shop.jobOpen() && !M.charged) {
    M.charged = true;
    shop.addLabor('Multimeter', 'Meter on the starting, charging and power circuits', 5, `First reading: ${w}: ${r.text} (${condText().toLowerCase()}).`);
  }
  renderLog();
}
function renderLog(): void {
  $('tmLog').innerHTML = M.log.length
    ? `<table class="tdTable"><thead><tr><th>Truck</th><th>Mode</th><th>Where</th><th>Reading</th></tr></thead><tbody>${M.log.map((l) => `<tr><td>${l.cond}</td><td class="mono">${l.mode}</td><td>${l.where}</td><td class="mono">${l.v}</td></tr>`).join('')}</tbody></table>`
    : '<div class="muted small">Readings appear here as you take them.</div>';
}
function renderLeads(): void {
  $('tmLeads').innerHTML = M.mode === 'amps'
    ? `<div><span class="lab" style="margin:0">Clamp</span> ${M.clamp ? CL_NAME[M.clamp] : '<span class="muted">click a thick cable</span>'}</div>`
    : `<div><i class="tmLed r"></i>${M.red ? PT_NAME[M.red] : '<span class="muted">red lead: click a point</span>'}</div><div><i class="tmLed b"></i>${M.black ? PT_NAME[M.black] : '<span class="muted">black lead: click a point</span>'}</div>`;
  document.querySelectorAll('#tmMode button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.m === M.mode));
  const k = eng().state.key;
  document.querySelectorAll('#tmKey button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.k === k));
  ($('tmIso') as HTMLInputElement).checked = M.isolated;
  ($('tmCrank') as HTMLButtonElement).textContent = cranking() ? 'Cranking…' : 'Crank it · fuel disabled';
}
function renderAll(): void {
  draw();
  renderLeads();
  renderReading();
  renderLog();
}

// ---------------- events ----------------
function setKey(k: 'off' | 'on' | 'run'): void {
  if (k !== 'off' && M.isolated) {
    $('tmNote').textContent = 'Reconnect the batteries first.';
    return;
  }
  const b = document.querySelector(`#keySeg button[data-k="${k}"]`) as HTMLButtonElement | null;
  if (b) b.click();
  else eng().dispatch({ type: 'setKey', key: k });
  if (k === 'off') eng().state.speedMph = 0;
  if (k === 'run') {
    const e = eng();
    const mph = document.getElementById('mphSlider') as HTMLInputElement | null;
    if (mph) {
      mph.value = '0';
      mph.dispatchEvent(new Event('input'));
      mph.dispatchEvent(new Event('change'));
    }
    e.dispatch({ type: 'setTargetSpeed', mph: 0 });
  }
  setTimeout(renderAll, 300);
}
function pickPoint(id: TruckPoint): void {
  if (M.red === id) M.red = null;
  else if (M.black === id) M.black = null;
  else if (!M.red) M.red = id;
  else if (!M.black) M.black = id;
  else {
    M.red = id;
    M.black = null;
  }
  renderAll();
}
function pickClamp(id: TruckClamp): void {
  M.clamp = id;
  renderAll();
}
const CLAMP_IDS = TRUCK_CLAMPS.map((c) => c.id) as string[];
// clicks on the 3D truck: a test point, or a cable while on the amp clamp
wt3.onPick((id) => {
  if (document.body.dataset.tab !== 'meter') return false;
  const m = /^(pt|el):(\w+)$/.exec(id);
  if (!m) return false;
  if (m[1] === 'pt' && M.mode !== 'amps') {
    pickPoint(m[2] as TruckPoint);
    return true;
  }
  if (m[1] === 'el' && M.mode === 'amps' && CLAMP_IDS.includes(m[2])) {
    pickClamp(m[2] as TruckClamp);
    return true;
  }
  return false;
});
$('tmWrap').addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  const kb = t.closest('#tmKey button') as HTMLElement | null;
  if (kb) return setKey(kb.dataset.k as 'off' | 'on' | 'run');
  const mb = t.closest('#tmMode button') as HTMLElement | null;
  if (mb) {
    M.mode = mb.dataset.m as TruckMeterMode;
    M.logSig = '';
    return renderAll();
  }
  const c = t.closest('[data-clamp]') as Element | null;
  if (c && M.mode === 'amps') return pickClamp(c.getAttribute('data-clamp') as TruckClamp);
  const p = t.closest('[data-pt]') as Element | null;
  if (p && M.mode !== 'amps') return pickPoint(p.getAttribute('data-pt') as TruckPoint);
  switch (t.id) {
    case 'tmSwap':
      [M.red, M.black] = [M.black, M.red];
      return renderAll();
    case 'tmClear':
      M.red = M.black = M.clamp = null;
      return renderAll();
    case 'tmCrank': {
      const why = canCrank(eng().state, { isolated: M.isolated });
      if (why) {
        $('tmNote').textContent = why;
        return;
      }
      M.crankUntil = performance.now() + 3500;
      if (shop.jobOpen()) shop.addLabor('Multimeter', 'Crank with the fuel disabled for a reading', 1, `${where() || 'No leads on'}: cranking.`);
      renderAll();
      setTimeout(renderAll, 3600);
      return;
    }
  }
});
$('tmWrap').addEventListener('change', (ev) => {
  const t = ev.target as HTMLInputElement;
  if (t.id !== 'tmIso') return;
  if (t.checked) {
    if (eng().state.key !== 'off') setKey('off');
    M.isolated = true;
    if (shop.jobOpen()) shop.addLabor('Multimeter', 'Disconnect the battery links and main cables', 5, 'Batteries isolated: each one can be read alone, and resistance can be measured.');
  } else M.isolated = false;
  renderAll();
});
$('tmWrap').addEventListener('keydown', (ev) => {
  const t = (ev.target as HTMLElement).closest('[data-pt]') as HTMLElement | null;
  if (t && (ev.key === 'Enter' || ev.key === ' ')) {
    ev.preventDefault();
    t.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
shop.onJobChange(() => {
  if (shop.jobId() !== M.jobId) {
    M.jobId = shop.jobId();
    M.charged = false;
    M.isolated = false;
    M.log = [];
    M.logSig = '';
    renderAll();
  }
});
setInterval(() => {
  if (document.body.dataset.tab !== 'meter' || !eng()) return;
  if (M.isolated && eng().state.key !== 'off') {
    M.isolated = false;
    draw();
  }
  renderLeads();
  renderReading();
}, 400);
window.addEventListener('tek:tab', (ev) => {
  if ((ev as CustomEvent).detail === 'meter') renderAll();
});
M.jobId = shop.jobId();
renderAll();
