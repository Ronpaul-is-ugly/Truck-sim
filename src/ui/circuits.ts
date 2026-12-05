// Circuits page (#circuits): Ohm's law, series/parallel, voltage drop and electrical components on a bench of
// small truck circuits. The student changes values, opens switches, probes with the multimeter (DC volts, ohms,
// diode test, amp clamp), answers measured questions and hunts hidden faults. All the electrical behaviour comes
// from the headless solver in src/engine/circuits; this file only draws and handles clicks.
import './circuits.css';
import { circuits as C } from '../engine';
import { PARTS, partSymbol } from './circuit-parts';
import { mountOhmBench } from './ohm-bench';

type Part = C.Part;
const $ = (id: string) => document.getElementById(id)!;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n: number, d = 2) => (Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(d));

const MODES: [C.CircuitMeterMode, string][] = [['dcv', 'V ⎓'], ['ohm', 'Ω'], ['diode', '→|'], ['amps', 'A clamp']];

const S = {
  id: 'ohm',
  p: {} as Record<string, number>,
  t: {} as Record<string, boolean>,
  connected: true,
  fault: null as C.BenchFault | null,
  mystery: null as null | { fault: C.BenchFault | null; readings: number; answered: string | null },
  state: C.freshState(),
  mode: 'dcv' as C.CircuitMeterMode,
  red: null as string | null,
  black: null as string | null,
  clamp: null as string | null,
  flow: true,
  answers: false,
  log: [] as { where: string; mode: string; v: string; cond: string }[],
  logSig: '',
  note: '',
  // capacitor bench: simulated time and trace
  rc: { t: 0, trace: [] as [number, number][], last: 0 },
  // practice
  pr: { kind: '' as '' | C.ProblemKind, seed: Math.floor(Math.random() * 1e6), cur: null as C.Problem | null, shown: false, msg: '', right: 0, tried: 0, streak: 0 },
  part: PARTS[0].id,
};

const circ = () => C.benchById.get(S.id)!;
const parts = (): Part[] => C.circuitParts(circ(), S.p, S.t, S.mystery ? S.mystery.fault : S.fault, S.connected);
function solved() {
  const s = C.solve(parts(), { state: S.state, dt: S.id === 'rc' ? 1e-6 : undefined });
  return s;
}

// ---------------- markup ----------------
const sec = $('sec-circuits');
sec.innerHTML = `
<nav class="egJump"><span>On this page</span>
  <a href="#ck-laws">The laws</a><a href="#ck-ohm">E-I-R workbench</a><a href="#ck-bench">Circuit bench</a><a href="#ck-parts">Components</a><a href="#ck-practice">Practice problems</a><a href="#learn" data-lesson="elec-ohm">Course lessons</a>
</nav>
<section class="panel" style="--c:var(--amber)" id="ck-laws">
  <h2>Ohm's law, Watt's law and the circuit rules · 12 V and 24 V truck systems</h2>
  <div class="ckLaws">
    <div class="ckLaw"><div class="ckBig">E = I × R</div><p><b>Ohm's law.</b> Voltage (E, volts) pushes current (I, amps) through resistance (R, ohms). Know any two and you have the third: I = E ÷ R, R = E ÷ I.</p></div>
    <div class="ckLaw"><div class="ckBig">P = E × I</div><p><b>Watt's law.</b> Power (P, watts) is the rate a load turns electrical energy into light, motion or heat. Also P = I² × R and P = E² ÷ R.</p></div>
    <div class="ckLaw"><div class="ckBig">Σ E = 0</div><p><b>Kirchhoff's voltage law.</b> Around any loop the voltage drops add up to the source. In a series circuit the loads share the battery voltage.</p></div>
    <div class="ckLaw"><div class="ckBig">Σ I = 0</div><p><b>Kirchhoff's current law.</b> Current into a junction equals current out. In a parallel circuit the branch currents add up in the fuse.</p></div>
  </div>
  <div class="ckRules">
    <div><span class="lab">Series</span>One path · same current everywhere · Rt = R1 + R2 + … · drops add to the source · one open kills it all</div>
    <div><span class="lab">Parallel</span>Own path per load · full voltage on each · currents add · 1/Rt = 1/R1 + 1/R2 + … · Rt is below the smallest branch</div>
    <div><span class="lab">Series-parallel</span>Reduce the parallel groups to one resistance, add the series parts, find total current, then work back out</div>
    <div><span class="lab">Truck rule of thumb</span>A 12 V circuit that loses more than about 0.1 V per connection or 0.5 V on a whole side under load has a problem: find it with a voltage drop test</div>
  </div>
</section>

<section class="panel" style="--c:var(--k-14)" id="ck-bench">
  <h2>Circuit bench · build, measure and break ten truck circuits</h2>
  <div class="ckPick" id="ckPick"></div>
  <p class="ckIntro" id="ckIntro"></p>
  <div class="ckGrid">
    <div>
      <svg id="ckSvg" class="tek-screen" viewBox="0 0 800 380" role="img" aria-label="Circuit schematic: click a point to place a meter lead, a switch to flip it, or a part to clamp it"></svg>
      <div class="ckOut" id="ckOut"></div>
      <div id="ckRc" class="ckRc" hidden><svg id="ckRcSvg" viewBox="0 0 800 170"></svg></div>
    </div>
    <div class="ckSide">
      <div class="lab">Power</div>
      <div class="bar"><span class="seg" id="ckConn"><button data-c="1">Battery connected</button><button data-c="0">Disconnected</button></span></div>
      <div id="ckCtl" class="ckCtl"></div>
      <div class="lab" style="margin-top:14px">Multimeter</div>
      <div class="seg" id="ckMode">${MODES.map(([m, l]) => `<button data-m="${m}">${l}</button>`).join('')}</div>
      <div class="lcd ckLcd"><span id="ckLcdMode"></span><span><b id="ckLcd">- - - -</b> <small id="ckLcdU"></small></span></div>
      <div class="ckLeads" id="ckLeads"></div>
      <div class="bar" style="margin-top:6px"><button id="ckSwap">Swap leads</button><button id="ckClear">Clear leads</button><button id="ckReset">Replace blown parts</button></div>
      <div class="small ckNote" id="ckNote"></div>
      <label class="small ckChk"><input type="checkbox" id="ckFlow" checked> Show current flow</label>
      <label class="small ckChk"><input type="checkbox" id="ckAns"> Show every value (answer key)</label>
    </div>
  </div>
  <div class="row r2" style="margin-top:14px">
    <div>
      <h3>Try this</h3><ol class="ckTry" id="ckTry"></ol>
      <h3>Measure and answer</h3><div id="ckQs"></div>
    </div>
    <div>
      <h3>Faults</h3>
      <div class="box" style="margin-top:0" id="ckFaults"></div>
      <h3>Readings log</h3><div id="ckLog" class="ckLog"></div>
      <div id="ckKey"></div>
    </div>
  </div>
</section>

<section class="panel" style="--c:var(--blue)" id="ck-parts">
  <h2>Electrical components · what each one does, how it fails, how to test it</h2>
  <div class="ckPartGrid"><div class="ckPartList" id="ckPartList"></div><div class="ckPartCard" id="ckPartCard"></div></div>
</section>

<section class="panel" style="--c:var(--green)" id="ck-practice">
  <h2>Practice problems · unlimited, with worked solutions</h2>
  <div class="ckKinds" id="ckKinds"></div>
  <div class="ckProb" id="ckProb"></div>
</section>`;

mountOhmBench($('ck-laws'));

// ---------------- drawing ----------------
const NS = 'http://www.w3.org/2000/svg';
function el(tag: string, a: Record<string, string | number>, text?: string): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
const shortName = (id: string) => (circ().names[id] || '').replace(/ \(.*\)$/, '');

/** Draw one part's symbol between its two node positions. Returns svg markup. */
function symbol(p: Part, s: C.Solution): string {
  const c = circ();
  const A = c.pos[p.a], B = p.b === 'g' ? A : c.pos[p.b];
  if (!A || !B) return '';
  const [x1, y1] = A, [x2, y2] = B;
  if (p.kind === 'wire' && p.b === 'g') return `<path class="ckW" d="M${x1} ${y1} v12 M${x1 - 10} ${y1 + 12} h20 M${x1 - 6} ${y1 + 16} h12 M${x1 - 2} ${y1 + 20} h4"/>`;
  const hor = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const live = Math.abs(s.parts[p.id]?.i ?? 0) > 1e-3;
  const failed = S.state.failed.includes(p.id);
  const blown = S.state.blown.includes(p.id);
  const lead = (h: number) => `<path class="ckW${live ? ' on' : ''}" d="M${-len / 2} 0 H${-h} M${h} 0 H${len / 2}"/>`;
  let body = '';
  if (p.kind === 'wire') {
    body = `<path class="ckW${live ? ' on' : ''}" d="M${-len / 2} 0 H${len / 2}"/>`;
  } else if (p.kind === 'battery') {
    const v = S.connected ? '' : ' off';
    body = lead(10) + `<g class="ckBat${v}"><path d="M-10 -18 v36 M-3 -10 v20 M4 -18 v36 M11 -10 v20"/></g>`;
    const plusAtA = true;
    body += `<text class="ckSym" x="${plusAtA ? -18 : 18}" y="-14" text-anchor="middle">+</text>`;
  } else if (p.kind === 'res') {
    const hot = s.hot.includes(p.id);
    const z = Array.from({ length: 7 }, (_, k) => `L${-18 + k * 6 + 3} ${k % 2 ? 7 : -7}`).join(' ');
    body = lead(18) + `<path class="ckR${hot ? ' hot' : ''}${failed ? ' dead' : ''}" d="M-18 0 ${z} L18 0"/>` + (failed ? '<path class="ckX" d="M-8 -8 L8 8 M8 -8 L-8 8"/>' : '');
  } else if (p.kind === 'lamp') {
    const br = Math.max(0, Math.min(1.2, s.output[p.id] || 0));
    body = lead(13) + `<circle r="22" class="ckGlow" style="opacity:${(br * 0.55).toFixed(2)}"/><circle r="13" class="ckLamp${failed ? ' dead' : ''}" style="fill-opacity:${(0.15 + br * 0.85).toFixed(2)}"/><path class="ckLampX" d="M-9 -9 L9 9 M9 -9 L-9 9"/>`;
  } else if (p.kind === 'switch' || p.kind === 'contact') {
    const closed = p.kind === 'switch' ? p.closed : (s.output[p.coil] ? !p.nc : !!p.nc);
    const h = Math.min(18, len / 2 - 2);
    body = lead(h) + `<circle cx="${-h}" r="2.5" class="ckDot"/><circle cx="${h}" r="2.5" class="ckDot"/><path class="ckBlade${closed ? ' on' : ''}" d="M${-h} 0 L${closed ? h : h - 6} ${closed ? 0 : -14}"/>`;
  } else if (p.kind === 'fuse') {
    body = lead(14) + `<rect x="-14" y="-6" width="28" height="12" class="ckFuse${blown ? ' blown' : s.hot.includes(p.id) ? ' hot' : ''}"/>` + (blown ? '<path class="ckX" d="M-4 -9 L4 9"/>' : '<path class="ckW" d="M-14 0 H14"/>');
  } else if (p.kind === 'diode' || p.kind === 'led') {
    const br = p.kind === 'led' ? Math.min(1, s.output[p.id] || 0) : 0;
    body = lead(9) + (p.kind === 'led' ? `<circle r="20" class="ckGlow led" style="opacity:${(br * 0.7).toFixed(2)}"/>` : '') + `<path class="ckDi${failed ? ' dead' : ''}${br > 0.05 ? ' lit' : ''}" d="M-9 -9 L9 0 L-9 9 Z M9 -9 V9"/>` + (p.kind === 'led' ? '<path class="ckDi" d="M2 -12 l6 -7 M7 -10 l6 -7"/>' : '');
  } else if (p.kind === 'motor') {
    const spd = s.output[p.id] || 0;
    body = lead(16) + `<circle r="16" class="ckMot"/><g class="ckRot" style="animation-duration:${spd > 0.02 ? (0.25 / spd).toFixed(2) : 0}s;animation-play-state:${spd > 0.02 ? 'running' : 'paused'}"><path d="M0 -11 V11 M-11 0 H11" class="ckMotX"/></g><text class="ckSym" y="${-22}" text-anchor="middle" transform="rotate(${-ang})">M</text>`;
  } else if (p.kind === 'coil') {
    const on = !!s.output[p.id];
    body = lead(16) + `<rect x="-16" y="-8" width="32" height="16" class="ckCoil${on ? ' on' : ''}"/><path class="ckW" d="M-16 8 L16 -8"/>`;
  } else if (p.kind === 'cap') {
    body = lead(4) + '<path class="ckCap" d="M-4 -14 V14 M4 -14 V14"/>';
  }
  const lab = shortName(p.id);
  const left = !hor && (c.labLeft || []).includes(p.id);
  const isW = p.kind === 'wire';
  const off = isW ? 10 : 24;
  const lx = hor ? mx : left ? mx - off : mx + off, ly = hor ? (isW ? my + 16 : my - 22) : my + 4;
  const showLab = lab ? `<text class="ckPl${isW ? ' dim' : ''}" x="${lx}" y="${ly}" text-anchor="${hor ? 'middle' : left ? 'end' : 'start'}">${esc(lab)}</text>` : '';
  const flow = S.flow && live ? flowPath(x1, y1, x2, y2, s.parts[p.id].i) : '';
  const clampable = S.mode === 'amps';
  const toggle = p.kind === 'switch' && c.toggles.some((t) => t.id === p.id || (S.id === 'rc' && t.id === 'charge'));
  const hit = `<path class="ckHit${clampable ? ' clamp' : ''}${toggle && !clampable ? ' tog' : ''}${S.clamp === p.id && clampable ? ' sel' : ''}" d="M${x1} ${y1} L${x2} ${y2}" data-part="${p.id}"/>`;
  return `<g transform="translate(${mx} ${my}) rotate(${ang})">${body}</g>${flow}${showLab}${hit}`;
}
function flowPath(x1: number, y1: number, x2: number, y2: number, i: number): string {
  const [a, b] = i > 0 ? [[x1, y1], [x2, y2]] : [[x2, y2], [x1, y1]];
  const dur = Math.max(0.25, Math.min(4, 1.6 / Math.log10(10 + Math.abs(i) * 200)));
  return `<path class="ckFlow" d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" style="animation-duration:${dur.toFixed(2)}s"/>`;
}

function draw(s: C.Solution): void {
  const c = circ();
  const built = c.build(S.p, S.t);
  let h = '';
  (c.boxes || []).forEach(([x, y, w, hh, t]) => { h += `<rect class="ckBox" x="${x}" y="${y}" width="${w}" height="${hh}"/><text class="ckBoxT" x="${x + 6}" y="${y + hh - 6}">${esc(t)}</text>`; });
  built.forEach((p) => { h += symbol(p, s); });
  if (!S.connected) {
    const bat = built.find((p) => c.sources.includes(p.id));
    if (bat) { const [x, y] = c.pos[bat.a]; h += `<text class="ckWarn" x="${x + 14}" y="${y + 30}">DISCONNECTED</text>`; }
  }
  // probe points
  c.points.forEach((pt) => {
    const [x, y] = c.pos[pt.node];
    const cls = `ckPt${S.red === pt.node ? ' r' : ''}${S.black === pt.node ? ' b' : ''}${S.mode === 'amps' ? ' off' : ''}`;
    h += `<g class="${cls}" data-pt="${pt.node}" tabindex="0" role="button" aria-label="${esc(pt.tag)}"><circle cx="${x}" cy="${y}" r="12" class="ckPtHit"/><circle cx="${x}" cy="${y}" r="5.5" class="ckPtDot"/><text class="ckPtT" x="${x + 9}" y="${y - 9}">${esc(pt.tag)}</text></g>`;
  });
  $('ckSvg').innerHTML = h;
}

// ---------------- readings ----------------
const ptTag = (n: string) => circ().points.find((p) => p.node === n)?.tag || n;
function reading(): C.CircuitReading {
  return C.measure(parts(), S.mode, { red: S.red, black: S.black, clamp: S.clamp, state: S.state, dt: S.id === 'rc' ? 1e-6 : undefined });
}
function where(): string {
  if (S.mode === 'amps') return S.clamp ? `Clamp on ${(circ().names[S.clamp] || 'wire segment').toLowerCase()}` : '';
  return S.red && S.black ? `${ptTag(S.red)} (red) to ${ptTag(S.black)} (black)` : '';
}
function cond(): string {
  const c = circ();
  const sw = c.toggles.map((t) => `${t.label}: ${S.t[t.id] ? t.on : t.off}`).join(', ');
  return `${S.connected ? 'Battery on' : 'Battery off'}${sw ? ' · ' + sw : ''}`;
}

function renderMeter(): void {
  const r = reading();
  const f = C.formatReading(r);
  $('ckLcd').textContent = f.num;
  $('ckLcdU').textContent = r.value === null && f.num !== 'OL' ? '' : f.unit;
  $('ckLcdMode').textContent = MODES.find((m) => m[0] === S.mode)![1];
  const notes: string[] = [];
  if (r.note) notes.push(r.note);
  if (S.note) notes.push(S.note);
  $('ckNote').innerHTML = notes.map(esc).join('<br>');
  $('ckLeads').innerHTML = S.mode === 'amps'
    ? `<div><span class="lab" style="margin:0">Clamp</span> ${S.clamp ? esc(circ().names[S.clamp] || 'Wire segment') : '<span class="muted">click a wire or part on the drawing</span>'}</div>`
    : `<div><i class="tmLed r"></i>${S.red ? esc(ptTag(S.red)) : '<span class="muted">red lead: click a point</span>'}</div><div><i class="tmLed b"></i>${S.black ? esc(ptTag(S.black)) : '<span class="muted">black lead: click a point</span>'}</div>`;
  document.querySelectorAll('#ckMode button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.m === S.mode));
  document.querySelectorAll('#ckConn button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.c === (S.connected ? '1' : '0')));
  const w = where();
  if (!w || (r.value === null && r.text !== 'OL')) return;
  const txt = `${f.num} ${f.unit}`;
  const sig = `${S.id}|${S.mode}|${w}|${cond()}|${txt}`;
  if (sig === S.logSig) return;
  S.logSig = sig;
  S.log.unshift({ where: w, mode: MODES.find((m) => m[0] === S.mode)![1], v: txt, cond: cond() });
  S.log = S.log.slice(0, 16);
  if (S.mystery && !S.mystery.answered) S.mystery.readings++;
  renderLog();
  renderFaults();
}
function renderLog(): void {
  $('ckLog').innerHTML = S.log.length
    ? `<table class="tdTable"><thead><tr><th>Mode</th><th>Where</th><th>Reading</th><th>Circuit</th></tr></thead><tbody>${S.log.map((l) => `<tr><td class="mono">${l.mode}</td><td>${esc(l.where)}</td><td class="mono">${esc(l.v)}</td><td class="small muted">${esc(l.cond)}</td></tr>`).join('')}</tbody></table>`
    : '<div class="muted small">Readings appear here as you take them.</div>';
}

/** What the circuit is doing: lamp brightness, motor speed, what the ECM reads. */
function renderOut(s: C.Solution): void {
  const c = circ();
  const bits: string[] = [];
  const built = c.build(S.p, S.t);
  built.forEach((p) => {
    const n = shortName(p.id);
    if (p.kind === 'lamp') bits.push(`<span><b>${S.state.failed.includes(p.id) ? 'burned out' : Math.round(Math.min(1.5, s.output[p.id] || 0) * 100) + ' %'}</b>${esc(n)} brightness</span>`);
    if (p.kind === 'led') bits.push(`<span><b>${S.state.failed.includes(p.id) ? 'burned out' : fmt(Math.max(0, s.parts[p.id]?.i || 0) * 1000, 1) + ' mA'}</b>${esc(n)}</span>`);
    if (p.kind === 'motor') bits.push(`<span><b>${Math.round((s.output[p.id] || 0) * 100)} %</b>${esc(n)} speed</span>`);
    if (p.kind === 'fuse') bits.push(`<span><b class="${S.state.blown.includes(p.id) ? 'bad' : ''}">${S.state.blown.includes(p.id) ? 'BLOWN' : 'OK'}</b>${esc(n)}</span>`);
    if (p.kind === 'res' && p.watts && s.hot.includes(p.id)) bits.push(`<span><b class="bad">${fmt(s.parts[p.id].p, 1)} W</b>${esc(n || 'resistor')} over its ${p.watts} W rating: smoking</span>`);
  });
  if (S.id === 'sensor') {
    const vc = s.v.sig - s.v.vg, va = s.v.aps - s.v.vg;
    const tc = C.ctsFromVolts(vc);
    const cts = vc > 4.9 ? '<b class="bad">SPN 110 FMI 3</b>Coolant temp: signal high (open)' : vc < 0.1 ? '<b class="bad">SPN 110 FMI 4</b>Coolant temp: signal low (short)' : `<b>${tc === null ? '—' : Math.round(tc) + ' °C'}</b>ECM coolant temp (${fmt(vc)} V)`;
    const aps = va > 4.75 ? '<b class="bad">SPN 91 FMI 3</b>Pedal signal high' : va < 0.25 ? '<b class="bad">SPN 91 FMI 4</b>Pedal signal low' : `<b>${Math.round(Math.max(0, Math.min(100, ((va - 0.5) / 4) * 100)))} %</b>ECM pedal position (${fmt(va)} V)`;
    bits.push(`<span>${cts}</span>`, `<span>${aps}</span>`);
  }
  if (S.id === 'rc') bits.push(`<span><b>${fmt(s.parts.c?.v ?? 0)} V</b>capacitor</span><span><b>${fmt(S.p.r * S.p.c / 1000, 2)} s</b>τ = R × C</span><span><b>${fmt(S.rc.t, 1)} s</b>since switching</span>`);
  if (S.id === 'bank') bits.push(`<span><b>${fmt(Math.abs(s.parts.load?.v ?? 0))} V</b>at the load</span><span><b>${fmt(Math.abs(s.parts.b1?.i ?? 0))} A</b>battery 1</span><span><b>${fmt(Math.abs(s.parts.b2?.i ?? 0))} A</b>battery 2 ${(s.parts.b2?.i ?? 0) > 0.05 ? '(being charged)' : ''}</span>`);
  $('ckOut').innerHTML = bits.join('');
  // answer key
  $('ckKey').innerHTML = S.answers
    ? `<h3>Answer key · every part</h3><table class="tdTable"><thead><tr><th>Part</th><th>Volts across</th><th>Amps</th><th>Watts</th></tr></thead><tbody>${built.filter((p) => c.names[p.id]).map((p) => {
      const r = s.parts[p.id] || { v: 0, i: 0, p: 0 };
      return `<tr><td>${esc(c.names[p.id])}</td><td class="mono">${fmt(r.v, 3)} V</td><td class="mono">${fmt(r.i, 3)} A</td><td class="mono">${fmt(r.p, 2)} W</td></tr>`;
    }).join('')}</tbody></table>${S.mystery && !S.mystery.answered ? '<p class="small muted">The answer key also shows the mystery fault\'s effect. Turn it off for a fair test.</p>' : ''}`
    : '';
}

function renderCtl(): void {
  const c = circ();
  $('ckCtl').innerHTML = c.params.map((p) => `<div class="ckP"><div class="lab">${esc(p.label)} <b id="ckV_${p.id}">${fmt(S.p[p.id])} ${p.unit}</b></div>
    <input type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${S.p[p.id]}" data-p="${p.id}" aria-label="${esc(p.label)}">
    ${p.presets ? `<div class="bar">${p.presets.map(([v, l]) => `<button class="sm" data-pre="${p.id}" data-v="${v}">${esc(l)}</button>`).join('')}</div>` : ''}</div>`).join('')
    + c.toggles.map((t) => `<div class="ckP"><div class="lab">${esc(t.label)}</div><span class="seg" data-tg="${t.id}"><button data-v="1" class="${S.t[t.id] ? 'on' : ''}">${esc(t.on)}</button><button data-v="0" class="${S.t[t.id] ? '' : 'on'}">${esc(t.off)}</button></span></div>`).join('');
}
function renderPick(): void {
  $('ckPick').innerHTML = C.BENCH.map((c, i) => `<button data-c="${c.id}" class="${c.id === S.id ? 'on' : ''}"><small>${String(i + 1).padStart(2, '0')}</small>${esc(c.short)}</button>`).join('');
  const c = circ();
  $('ckIntro').innerHTML = `<b>${esc(c.title)}.</b> ${esc(c.intro)} <a href="#learn" data-lesson="${c.lesson}">Read the lesson ▸</a>`;
  $('ckTry').innerHTML = c.tryThis.map((t) => `<li>${esc(t)}</li>`).join('');
}
const qState: Record<string, { msg: string; ok: boolean }> = {};
function renderQs(): void {
  const c = circ();
  $('ckQs').innerHTML = c.questions.map((q, i) => {
    const k = `${c.id}:${i}`, st = qState[k];
    return `<div class="ckQ"><div>${i + 1}. ${esc(q.q)}</div><div class="bar"><input type="number" step="any" id="ckQ${i}" aria-label="Your answer"><span class="muted small">${esc(q.unit)}</span><button data-q="${i}">Check</button></div>${st ? `<div class="small ${st.ok ? 'ok' : 'bad'}">${esc(st.msg)}</div>` : ''}</div>`;
  }).join('') + '<p class="small muted">Answers are checked against the live circuit, so change a value and the answer changes with it. Within 5 % counts.</p>';
}
function renderFaults(): void {
  const c = circ();
  if (!c.faults.length) { $('ckFaults').innerHTML = '<div class="small muted">No faults on this bench: it is for watching a capacitor charge and discharge.</div>'; return; }
  const m = S.mystery;
  let h = `<div class="lab">Instructor · set a visible fault</div><select id="ckFaultSel" ${m ? 'disabled' : ''}><option value="">No fault (healthy circuit)</option>${c.faults.map((f) => `<option value="${f.id}" ${S.fault?.id === f.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}</select>`;
  if (S.fault && !m) h += `<div class="small" style="margin-top:6px"><span class="lab" style="margin:0">What you should find</span> ${esc(S.fault.tell)}</div>`;
  h += '<div class="lab" style="margin-top:12px">Student · mystery fault</div>';
  if (!m) h += '<div class="bar"><button id="ckMyst" class="dark">Hide a fault in this circuit</button></div><div class="small muted">One of the faults above (or none at all) is hidden. Measure, then say what is wrong.</div>';
  else if (!m.answered) h += `<div class="small">A fault may be hidden in this circuit. Readings taken: <b>${m.readings}</b>.</div><div class="bar" style="margin-top:6px"><select id="ckGuess"><option value="">What is wrong?</option><option value="none">Nothing: the circuit is healthy</option>${c.faults.map((f) => `<option value="${f.id}">${esc(f.label)}</option>`).join('')}</select><button id="ckGuessGo">Submit diagnosis</button><button id="ckGiveUp">Give up</button></div>`;
  else {
    const right = (m.fault?.id || 'none') === m.answered;
    h += `<div class="small ${right ? 'ok' : 'bad'}"><b>${right ? 'Correct' : 'Not quite'}.</b> The circuit had: <b>${esc(m.fault ? m.fault.label : 'no fault')}</b>${m.fault ? '. ' + esc(m.fault.tell) : '.'} You took ${m.readings} reading${m.readings === 1 ? '' : 's'}.</div><div class="bar" style="margin-top:6px"><button id="ckMyst" class="dark">Another one</button><button id="ckMystEnd">Back to a healthy circuit</button></div>`;
  }
  $('ckFaults').innerHTML = h;
}

let raf = 0;
function render(): void {
  const s = solved();
  if (s.blewNow.length || s.failedNow.length) {
    const c = circ();
    const what = [...s.blewNow.map((id) => `${c.names[id] || 'A fuse'} blew`), ...s.failedNow.map((id) => `${c.names[id] || 'A part'} burned out`)];
    S.note = `${what.join('. ')}. Find the cause, then press Replace blown parts.`;
  }
  S.state = s.state;
  draw(s);
  renderOut(s);
  renderMeter();
  if (S.id === 'rc') { $('ckRc').hidden = false; drawRc(); } else $('ckRc').hidden = true;
}
function renderAll(): void {
  renderPick();
  renderCtl();
  renderQs();
  renderFaults();
  renderLog();
  render();
}

// ---------------- capacitor bench: simulated time ----------------
function stepRc(now: number): void {
  raf = 0;
  if (S.id !== 'rc' || document.body.dataset.tab !== 'circuits') return;
  const dtReal = Math.min(0.1, (now - (S.rc.last || now)) / 1000);
  S.rc.last = now;
  const n = 10, dt = dtReal / n;
  if (dt > 0) {
    let st = S.state;
    for (let k = 0; k < n; k++) st = C.solve(parts(), { state: st, dt }).state;
    S.state = st;
    S.rc.t += dtReal;
    S.rc.trace.push([S.rc.t, st.capV.c || 0]);
    if (S.rc.trace.length > 2000) S.rc.trace.shift();
    render();
  }
  raf = requestAnimationFrame(stepRc);
}
function drawRc(): void {
  const tau = (S.p.r * S.p.c) / 1000, span = tau * 6, V = S.p.v;
  const t0 = Math.max(0, S.rc.t - span);
  const X = (t: number) => 50 + ((t - t0) / span) * 730, Y = (v: number) => 150 - (v / Math.max(V, 1)) * 130;
  let h = `<rect x="50" y="20" width="730" height="130" class="ckRcBg"/>`;
  for (let k = 1; k <= 5; k++) h += `<path class="ckRcGrid" d="M${X(t0 + k * tau)} 20 V150"/><text class="ckRcT" x="${X(t0 + k * tau)}" y="164" text-anchor="middle">${k}τ</text>`;
  [0.632, 0.368].forEach((f) => { h += `<path class="ckRcGrid dash" d="M50 ${Y(V * f)} H780"/><text class="ckRcT" x="46" y="${Y(V * f) + 3}" text-anchor="end">${Math.round(f * 100)}%</text>`; });
  h += `<text class="ckRcT" x="46" y="24" text-anchor="end">${fmt(V, 1)} V</text><text class="ckRcT" x="46" y="153" text-anchor="end">0</text>`;
  const pts = S.rc.trace.filter(([t]) => t >= t0).map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  if (pts) h += `<polyline class="ckRcLine" points="${pts}"/>`;
  h += `<text class="ckRcT" x="780" y="14" text-anchor="end">CAPACITOR VOLTAGE · τ = ${fmt(tau, 2)} s · gridlines every τ from the left edge</text>`;
  $('ckRcSvg').innerHTML = h;
}
function startRc(): void {
  if (S.id === 'rc' && !raf && document.body.dataset.tab === 'circuits') { S.rc.last = 0; raf = requestAnimationFrame(stepRc); }
}

// ---------------- events ----------------
function pickCircuit(id: string): void {
  S.id = id;
  const d = C.defaults(circ());
  S.p = d.p; S.t = d.t; S.fault = null; S.mystery = null; S.state = C.freshState();
  S.red = null; S.black = null; S.clamp = null; S.note = ''; S.connected = true;
  S.rc = { t: 0, trace: [], last: 0 };
  renderAll();
  startRc();
}
function pickPoint(n: string): void {
  if (S.red === n) S.red = null;
  else if (S.black === n) S.black = null;
  else if (!S.red) S.red = n;
  else if (!S.black) S.black = n;
  else { S.red = n; S.black = null; }
  render();
}

$('ckPick').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-c]') as HTMLElement | null;
  if (b) pickCircuit(b.dataset.c!);
});
$('ckSvg').addEventListener('click', (e) => {
  const t = e.target as Element;
  const pt = t.closest('[data-pt]');
  if (pt && S.mode !== 'amps') { pickPoint(pt.getAttribute('data-pt')!); return; }
  const pa = t.closest('[data-part]');
  if (!pa) return;
  const id = pa.getAttribute('data-part')!;
  if (S.mode === 'amps') { S.clamp = id; render(); return; }
  const c = circ();
  const tg = c.toggles.find((x) => x.id === id) || (S.id === 'rc' && (id === 's1' || id === 's2') ? c.toggles[0] : undefined);
  if (tg) { S.t[tg.id] = !S.t[tg.id]; onSwitch(); }
});
$('ckSvg').addEventListener('keydown', (e) => {
  const ke = e as KeyboardEvent;
  if (ke.key !== 'Enter' && ke.key !== ' ') return;
  const pt = (e.target as Element).closest('[data-pt]');
  if (pt) { e.preventDefault(); pickPoint(pt.getAttribute('data-pt')!); }
});
function onSwitch(): void {
  if (S.id === 'rc') { S.rc.t = 0; S.rc.trace = []; }
  S.note = '';
  renderCtl();
  render();
}
$('ckCtl').addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  if (!t.dataset.p) return;
  S.p[t.dataset.p] = +t.value;
  const p = circ().params.find((x) => x.id === t.dataset.p)!;
  $(`ckV_${p.id}`).textContent = `${fmt(S.p[p.id])} ${p.unit}`;
  render();
});
$('ckCtl').addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const pre = t.closest('button[data-pre]') as HTMLElement | null;
  if (pre) { S.p[pre.dataset.pre!] = +pre.dataset.v!; renderCtl(); render(); return; }
  const tg = t.closest('[data-tg] button') as HTMLElement | null;
  if (tg) { S.t[(tg.parentElement as HTMLElement).dataset.tg!] = tg.dataset.v === '1'; onSwitch(); }
});
$('ckConn').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-c]') as HTMLElement | null;
  if (b) { S.connected = b.dataset.c === '1'; S.note = ''; render(); }
});
$('ckMode').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-m]') as HTMLElement | null;
  if (b) { S.mode = b.dataset.m as C.CircuitMeterMode; render(); }
});
$('ckSwap').addEventListener('click', () => { [S.red, S.black] = [S.black, S.red]; render(); });
$('ckClear').addEventListener('click', () => { S.red = null; S.black = null; S.clamp = null; render(); });
$('ckReset').addEventListener('click', () => { S.state = { ...C.freshState(), capV: S.state.capV }; S.note = ''; render(); });
$('ckFlow').addEventListener('change', (e) => { S.flow = (e.target as HTMLInputElement).checked; render(); });
$('ckAns').addEventListener('change', (e) => { S.answers = (e.target as HTMLInputElement).checked; render(); });
$('ckQs').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-q]') as HTMLElement | null;
  if (!b) return;
  const i = +b.dataset.q!, c = circ(), q = c.questions[i];
  const inp = $(`ckQ${i}`) as HTMLInputElement;
  const val = parseFloat(inp.value);
  const s = solved();
  const r = { i: (id: string) => s.parts[id]?.i ?? 0, v: (n: string) => s.v[n] ?? 0, vd: (id: string) => s.parts[id]?.v ?? 0, pw: (id: string) => s.parts[id]?.p ?? 0 };
  const ans = q.calc(r, S.p);
  const ok = Number.isFinite(val) && Math.abs(val - ans) <= Math.max(Math.abs(ans) * (q.tol ?? 0.05), 0.005);
  qState[`${c.id}:${i}`] = { ok, msg: !Number.isFinite(val) ? 'Enter a number first.' : ok ? `Correct: ${fmt(ans, 3)} ${q.unit}.` : `Not quite. Check your hook-up and your maths, then try again.` };
  renderQs();
  ($(`ckQ${i}`) as HTMLInputElement).value = inp.value;
});
$('ckFaults').addEventListener('change', (e) => {
  const t = e.target as HTMLSelectElement;
  if (t.id === 'ckFaultSel') { S.fault = circ().faults.find((f) => f.id === t.value) || null; S.state = C.freshState(); S.note = ''; renderFaults(); render(); }
});
$('ckFaults').addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const c = circ();
  if (t.id === 'ckMyst') {
    const pool: (C.BenchFault | null)[] = [...c.faults, null];
    S.mystery = { fault: pool[Math.floor(Math.random() * pool.length)], readings: 0, answered: null };
    S.fault = null; S.state = C.freshState(); S.note = ''; S.answers = false; ($('ckAns') as HTMLInputElement).checked = false;
    S.log = []; renderLog(); renderFaults(); render();
  } else if (t.id === 'ckGuessGo' || t.id === 'ckGiveUp') {
    const g = t.id === 'ckGiveUp' ? '__giveup' : ($('ckGuess') as HTMLSelectElement).value;
    if (!g) return;
    S.mystery!.answered = g; renderFaults();
  } else if (t.id === 'ckMystEnd') {
    S.mystery = null; S.state = C.freshState(); renderFaults(); render();
  }
});

// ---------------- components ----------------
function renderParts(): void {
  $('ckPartList').innerHTML = PARTS.map((p) => `<button data-part="${p.id}" class="${p.id === S.part ? 'on' : ''}"><svg viewBox="0 0 120 60" aria-hidden="true">${partSymbol(p.id)}</svg><span>${esc(p.name)}</span></button>`).join('');
  const p = PARTS.find((x) => x.id === S.part)!;
  $('ckPartCard').innerHTML = `<div class="ckPartHead"><svg viewBox="0 0 120 60" aria-hidden="true">${partSymbol(p.id)}</svg><div><h3>${esc(p.name)}</h3><p class="lnLead" style="margin:0">${esc(p.what)}</p></div></div>
    <h4>How it works</h4>${p.how.map((x) => `<p>${esc(x)}</p>`).join('')}
    <h4>On the truck</h4><ul>${p.truck.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h4>How to test it</h4><ol>${p.test.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <h4>How it fails</h4><ul>${p.fails.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    ${p.specs?.length ? `<table class="syFacts">${p.specs.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}
    ${p.bench ? `<div class="bar" style="margin-top:12px"><button class="dark" data-bench="${p.bench}">Try it on the circuit bench ▸</button></div>` : ''}`;
}
$('ckPartList').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-part]') as HTMLElement | null;
  if (b) { S.part = b.dataset.part!; renderParts(); }
});
$('ckPartCard').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-bench]') as HTMLElement | null;
  if (b) { pickCircuit(b.dataset.bench!); $('ck-bench').scrollIntoView({ block: 'start' }); }
});

// ---------------- practice ----------------
function newProblem(): void {
  S.pr.seed = (S.pr.seed * 1103515245 + 12345) >>> 0;
  S.pr.cur = C.makeProblem(S.pr.seed, S.pr.kind || undefined);
  S.pr.shown = false; S.pr.msg = '';
  renderPractice();
}
function renderPractice(): void {
  $('ckKinds').innerHTML = `<button data-k="" class="${S.pr.kind === '' ? 'on' : ''}">Mixed</button>` + C.PROBLEM_KINDS.map(([k, l]) => `<button data-k="${k}" class="${S.pr.kind === k ? 'on' : ''}">${esc(l)}</button>`).join('');
  const p = S.pr.cur!;
  $('ckProb').innerHTML = `<div class="lnTask">${esc(p.topic)}</div><p class="ckProbQ">${esc(p.q)}</p>
    <div class="bar"><input type="number" step="any" id="ckPrIn" aria-label="Your answer"><span class="muted">${esc(p.unit)}</span><button id="ckPrGo" class="dark">Check</button><button id="ckPrShow">Show the working</button><button id="ckPrNext">Next problem ▸</button></div>
    ${S.pr.msg ? `<div class="small ${S.pr.msg.startsWith('Correct') ? 'ok' : 'bad'}" style="margin-top:8px">${esc(S.pr.msg)}</div>` : ''}
    ${S.pr.shown ? `<ol class="ckSteps">${p.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    <div class="ckScore"><span><b>${S.pr.right}</b>right</span><span><b>${S.pr.tried}</b>tried</span><span><b>${S.pr.streak}</b>streak</span></div>`;
}
$('ckKinds').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-k]') as HTMLElement | null;
  if (b) { S.pr.kind = b.dataset.k as C.ProblemKind | ''; newProblem(); }
});
$('ckProb').addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t.id === 'ckPrNext') newProblem();
  else if (t.id === 'ckPrShow') { S.pr.shown = true; renderPractice(); }
  else if (t.id === 'ckPrGo') {
    const v = parseFloat(($('ckPrIn') as HTMLInputElement).value);
    if (!Number.isFinite(v)) { S.pr.msg = 'Enter a number first.'; renderPractice(); return; }
    const ok = C.checkAnswer(S.pr.cur!, v);
    S.pr.tried++;
    if (ok) { S.pr.right++; S.pr.streak++; } else S.pr.streak = 0;
    S.pr.msg = ok ? `Correct: ${fmt(S.pr.cur!.answer, 3)} ${S.pr.cur!.unit}.` : 'Not quite. Try again, or show the working.';
    const keep = ($('ckPrIn') as HTMLInputElement).value;
    renderPractice();
    ($('ckPrIn') as HTMLInputElement).value = keep;
  }
});
$('ckProb').addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' && (e.target as HTMLElement).id === 'ckPrIn') $('ckPrGo').click(); });

// links into the course open the right lesson
sec.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a[data-lesson]') as HTMLElement | null;
  if (!a) return;
  window.dispatchEvent(new CustomEvent('tek:lesson', { detail: a.dataset.lesson }));
});
window.addEventListener('tek:tab', (e) => { if ((e as CustomEvent).detail === 'circuits') startRc(); });

pickCircuit('ohm');
renderParts();
newProblem();
