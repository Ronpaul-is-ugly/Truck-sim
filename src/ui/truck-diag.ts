// Whole truck page: one diagnosis across every system. Same SimEngine as every other page
// (window.simEngine). It shows the system map with the live cross-system effects, every code from every
// module in one list, what each system shows, hands-on checks from all systems in one place, and
// whole-truck jobs scored on the root cause. The logic lives in src/engine/diagnosis.ts; this file draws.
// The shop tools (scan tool, compression tester, multimeter, fault injection, code library) are tabs of this
// page: a job started here stays open across them, with one labor clock (see `shop` below).
import './truck-diag.css';
import {
  SYSTEMS, SYSTEM_NAME, TRUCK_FAULTS, DEFAULT_CONDITIONS, ENGINE_CHECKS, AIR_CHECKS, DRIVETRAIN_CHECKS, ELECTRICAL_CHECKS, CHASSIS_CHECKS,
  truckCodes, truckStatus, truckLinks, silentModules, applyTruckFault,
  JOB_LEVELS, HINT_COST, makeJob, jobSteps, nextHint, debrief,
  type SimEngine, type SystemId, type Link, type TruckFault, type JobPlan, type JobLevel, type StepRef, type Hint,
} from '../engine';

declare global {
  interface Window {
    simEngine: SimEngine;
  }
}

const $ = (id: string) => document.getElementById(id)!;
const eng = () => window.simEngine;
const NS = 'http://www.w3.org/2000/svg';
/** Flat-rate minutes of the open job (90 when there is none). */
const budget = () => U.job?.plan.budgetMin ?? 90;

type CheckGroup = 'electrical' | 'engine' | 'brakes' | 'powertrain' | 'chassis';
const CHECKS: Record<CheckGroup, { id: string; label: string; minutes: number }[]> = {
  electrical: ELECTRICAL_CHECKS,
  // compression is done with the compression tester tab (per cylinder, dry and wet)
  engine: ENGINE_CHECKS.filter((c) => c.id !== 'compression' && c.id !== 'wetCompression'),
  brakes: AIR_CHECKS,
  powertrain: DRIVETRAIN_CHECKS,
  chassis: CHASSIS_CHECKS,
};
const CHECK_ACTION: Record<CheckGroup, string> = { electrical: 'electricalCheck', engine: 'engineCheck', brakes: 'airCheck', powertrain: 'drivetrainCheck', chassis: 'chassisCheck' };

const U = {
  group: 'electrical' as CheckGroup,
  log: [] as { sys: string; label: string; text: string; t: number }[],
  minutes: 0,
  job: null as null | { fault: TruckFault; plan: JobPlan; ids: string[]; done: string | null; startT: number; wo: number; scanned: boolean; did: StepRef[]; hints: Hint[] },
  level: 'tech' as JobLevel,
  /** Recent job faults, so a run of jobs doesn't repeat. */
  recent: [] as string[],
  sig: '',
};

const jobListeners: (() => void)[] = [];
/** Shared with the tool tabs: one job, one labor clock, one log. */
export const shop = {
  /** A whole-truck job is open (not yet submitted). */
  jobOpen: () => !!U.job && !U.job.done,
  /** Job number, changes with each new job (tools reset their setup when it changes). */
  jobId: () => (U.job ? U.job.wo : 0),
  /** Fault ids of the open job: the 3D truck keeps them hidden (only their physical symptoms show) until it is submitted. */
  hiddenFaultIds: (): string[] => (U.job && !U.job.done ? U.job.ids : []),
  /** Record a step of the open job for the coach (step tracker, hints, debrief). */
  mark(ref: StepRef): void {
    if (!U.job || U.job.done) return;
    if (!U.job.did.includes(ref)) {
      U.job.did.push(ref);
      renderJob();
    }
  },
  addLabor(sys: string, label: string, minutes: number, text: string): void {
    const e = eng();
    if (sys === 'Multimeter') shop.mark('meter');
    if (sys === 'Compression tester') shop.mark('compress');
    e.dispatch({ type: 'labor', what: `${sys}:${label}`, minutes });
    U.minutes += minutes;
    U.log.unshift({ sys, label: `${label} · ${minutes} min`, text, t: e.timeMs });
    U.log = U.log.slice(0, 30);
    renderLog();
    renderJobBar();
  },
  onJobChange(cb: () => void): void {
    jobListeners.push(cb);
  },
};
function jobChanged(): void {
  renderJobBar();
  jobListeners.forEach((f) => f());
}

// ---------------- markup ----------------
const sec = $('sec-truck');
sec.innerHTML = `
<section class="panel" style="--c:var(--red)">
  <h2>The whole truck · one diagnosis</h2>
  <div class="tdTop">
    <div>
      <svg id="tdMap" viewBox="0 0 1110 340" role="img" aria-label="Map of the truck's systems and the effects passing between them"></svg>
      <p class="note">Seven systems, one truck. Thin lines are the physical ties between them: the belt, the power feeds, the compressor drive, the flywheel, the range air, the suspension air, the axle mounting, the exhaust and the CAN bus. When one system pulls another down, an <b style="color:var(--amber)">arrow</b> lights up from the cause side to the system that suffers. Follow the arrows upstream to find where it starts.</p>
    </div>
    <div>
      <div class="lab">Effects passing between systems right now</div>
      <ol class="tdLinks" id="tdLinks"></ol>
      <div class="lab" style="margin-top:14px">What the systems are doing to each other</div>
      <table class="tdLoads" id="tdLoads"></table>
      <div class="lab" style="margin-top:14px">Drive it</div>
      <div class="bar tdDrive">
        <button data-run="cruise">Highway cruise</button>
        <button data-run="idle">Stop and idle</button>
        <button data-run="off">Shut off</button>
        <button data-run="start">Start</button>
        <button data-run="grade">Pull the grade</button>
      </div>
      <div class="small muted" style="margin-top:6px">Some faults only show up a certain way: a weak alternator at idle, a starting fault on a restart, a range fault pulling away from a stop. The batteries are time-compressed, so a dead alternator flattens them in a few minutes instead of an hour.</div>
    </div>
  </div>
</section>
<section class="panel" style="--c:var(--blue)">
  <h2>The truck · 3D · every system on one model</h2>
  <div class="wt3Slot"></div>
  <p class="note">The Tier 4 engine in its mounts, the batteries, cables, ground strap, fuses, ECM and ABS feeds, the CAN backbone and the 9-pin, the air system from compressor to chambers, and the clutch, transmission, driveshaft and tandem axles. Every tool on this page works on this truck: the multimeter probes its terminals, the compression gauge goes in its cylinders, the scan tool plugs into its 9-pin. Faults set on the <a href="#faults">Fault injection</a> tab light up on their part; a job's own fault stays hidden until you submit it, but what you could see on a real truck (a missing belt, a green corroded strap) is there to find.</p>
</section>
<section class="panel" style="--c:var(--amber)">
  <h2>What each system shows</h2>
  <div class="tdCards" id="tdCards"></div>
</section>
<section class="panel" style="--c:var(--blue)">
  <h2>Every code on the truck <span class="sp"></span><button id="tdClear">Clear codes (DM11)</button></h2>
  <div id="tdCodes"></div>
  <p class="note">One list from the scan tool across every module (engine ECM, TCM, ABS, aftertreatment ACM and the cluster), tagged with the system each code points at. A module that has lost power or its bus connection can't report anything: look at which modules are silent as well as what the others say about them.</p>
</section>
<div class="row r2">
  <section class="panel" style="--c:var(--green)">
    <h2>Hands-on checks, every system</h2>
    <div class="seg" id="tdGroup">${(['electrical', 'engine', 'brakes', 'powertrain', 'chassis'] as CheckGroup[]).map((g) => `<button data-g="${g}">${SYSTEM_NAME[g]}</button>`).join('')}</div>
    <div class="bar" id="tdChecks" style="margin-top:10px"></div>
    <div class="small muted" id="tdToolHint" style="margin-top:8px"></div>
    <div class="tdLabor" id="tdLabor"></div>
    <div class="tdLog" id="tdLog"></div>
  </section>
  <section class="panel" style="--c:var(--violet)">
    <h2>Whole-truck job</h2>
    <div id="tdJob"></div>
    <p class="small muted" style="margin-top:14px">Instructor or self-study: put any fault on the truck openly from the <a href="#faults">Fault injection</a> tab, then find it with the tools.</p>
  </section>
</div>
<section class="panel" style="--c:var(--k-12)">
  <h2>How to diagnose a whole truck</h2>
  <ol class="tdHow">
    <li><b>Verify the complaint.</b> Drive it the way the driver did: at speed, idling, from a stop, a cold start. Note what happens first and what follows.</li>
    <li><b>Read every module, not just one.</b> Codes in several modules at once usually share a cause. A module that won't answer at all is a clue, not a dead end.</li>
    <li><b>Power, ground and network first.</b> Low-voltage and lost-communication codes in several modules point at the batteries, charging, a ground or the CAN bus, not at each module.</li>
    <li><b>Look for the part two systems share.</b> Alternator and water pump on one belt; the compressor on the engine; range shift on supply air; the ABS and TCM on the same power feed and the same bus.</li>
    <li><b>Prove it with a test before replacing anything.</b> A load test, a charging test, a voltage drop, a master gauge, a leak-down. A code tells you where to look, not what to replace.</li>
    <li><b>Fix the cause, then clear codes and re-test.</b> The victims should come back on their own. If they don't, there's a second fault.</li>
  </ol>
</section>`;

// ---------------- system map ----------------
const POS: Record<SystemId, [number, number]> = {
  electrical: [120, 80], engine: [410, 80], aftertreatment: [700, 80], chassis: [990, 80],
  network: [120, 260], brakes: [410, 260], powertrain: [700, 260],
};
const TIES: [SystemId, SystemId, string][] = [
  ['electrical', 'engine', 'belt · power'], ['engine', 'aftertreatment', 'exhaust'], ['electrical', 'network', 'module power'],
  ['engine', 'brakes', 'compressor'], ['engine', 'powertrain', 'flywheel'], ['brakes', 'powertrain', 'range air'],
  ['network', 'brakes', 'CAN'], ['electrical', 'brakes', 'ABS feed'],
  ['brakes', 'chassis', 'suspension air'], ['powertrain', 'chassis', 'axles · ride height'],
];
const NW = 210;
const NH = 104;
function el(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
function edgePoint(from: SystemId, to: SystemId, off: number): [number, number, number, number] {
  const [x1, y1] = POS[from];
  const [x2, y2] = POS[to];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  // leave each box at its border
  const tx = Math.abs(dx) > 1e-6 ? NW / 2 / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 1e-6 ? NH / 2 / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty) + 0.02;
  return [x1 + dx * t + nx * off, y1 + dy * t + ny * off, x2 - dx * t + nx * off, y2 - dy * t + ny * off];
}
function drawMap(links: Link[]): void {
  const svg = $('tdMap');
  svg.textContent = '';
  const defs = el('defs', {});
  const m = el('marker', { id: 'tdArr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  m.appendChild(el('path', { d: 'M0 0 L10 5 L0 10 z', fill: 'var(--amber)' }));
  defs.appendChild(m);
  svg.appendChild(defs);
  for (const [a, b, label] of TIES) {
    const [x1, y1, x2, y2] = edgePoint(a, b, 0);
    svg.appendChild(el('line', { x1, y1, x2, y2, class: 'tdTie' }));
    svg.appendChild(el('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 5, class: 'tdTieL', 'text-anchor': 'middle' }, label));
  }
  // active effects: one arrow per pair of systems (numbered like the list)
  const seen = new Map<string, number>();
  links.forEach((l, i) => {
    const key = `${l.from}>${l.to}`;
    if (seen.has(key) || l.from === l.to) return;
    seen.set(key, i + 1);
    const back = seen.has(`${l.to}>${l.from}`);
    const [x1, y1, x2, y2] = edgePoint(l.from, l.to, back ? 9 : 4);
    svg.appendChild(el('line', { x1, y1, x2, y2, class: 'tdArrow', 'marker-end': 'url(#tdArr)' }));
    const cx = x1 + (x2 - x1) * 0.42;
    const cy = y1 + (y2 - y1) * 0.42;
    svg.appendChild(el('circle', { cx, cy, r: 10, class: 'tdBadge' }));
    svg.appendChild(el('text', { x: cx, y: cy + 4, class: 'tdBadgeT', 'text-anchor': 'middle' }, String(i + 1)));
  });
  const st = truckStatus(eng());
  for (const s of st) {
    const [cx, cy] = POS[s.id];
    const g = el('g', { class: `tdNode lv-${s.level}`, transform: `translate(${cx - NW / 2},${cy - NH / 2})` });
    g.appendChild(el('rect', { width: NW, height: NH, class: 'tdBox' }));
    g.appendChild(el('rect', { width: 6, height: NH, class: 'tdStripe' }));
    g.appendChild(el('text', { x: 16, y: 22, class: 'tdName' }, (SYSTEMS.find((x) => x.id === s.id)!.short).toUpperCase()));
    if (s.codes) {
      g.appendChild(el('rect', { x: NW - 46, y: 9, width: 38, height: 18, class: 'tdCodeBox' }));
      g.appendChild(el('text', { x: NW - 27, y: 22, class: 'tdCodeT', 'text-anchor': 'middle' }, `${s.codes} DTC`));
    }
    // the map card has room for three; the rest are in the "what loads what" list beside it
    s.readings.slice(0, 3).forEach(([k, v], i) => {
      g.appendChild(el('text', { x: 16, y: 46 + i * 18, class: 'tdRk' }, k));
      g.appendChild(el('text', { x: NW - 10, y: 46 + i * 18, class: 'tdRv', 'text-anchor': 'end' }, v));
    });
    svg.appendChild(g);
  }
}

// ---------------- panels ----------------
const LV = { ok: 'Normal', warn: 'Check', fault: 'Fault', off: 'Key off' };
function renderCards(): void {
  $('tdCards').innerHTML = truckStatus(eng())
    .map((s) => `<div class="tdCard lv-${s.level}"><div class="tdCardH"><b>${s.name}</b><span>${LV[s.level]}${s.codes ? ` · ${s.codes} code${s.codes > 1 ? 's' : ''}` : ''}</span></div>
      ${s.symptoms.length ? `<ul>${s.symptoms.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<div class="small muted">${s.level === 'off' ? 'Key off.' : 'Nothing out of the ordinary.'}</div>`}</div>`)
    .join('');
}
/** Live couplings: the loads on the crankshaft, the exhaust the aftertreatment gets, the trailer's air. */
function renderLoads(): void {
  const s = eng().state, a = s.accessories, x = s.exhaust, run = s.running;
  const nm = (v: number) => `${Math.round(v)} N·m`;
  const rows: [string, string][] = run ? [
    ['Engine load', `${Math.round(s.load * 100)} % · ${(s.fuelRateLph / 3.785).toFixed(1)} gal/h`],
    ['Alternator', `${nm(a.altNm)} (${Math.round(s.power.altA)} A)`],
    ['Air compressor', `${nm(a.compressorNm)} · ${s.air.compressorLoaded ? 'pumping' : 'unloaded'}`],
    ['Fan clutch', `${nm(a.fanNm)} · ${a.fanEngaged ? 'engaged' : 'off'}`],
    ...(s.driver.acOn ? [['A/C', nm(a.acNm)] as [string, string]] : []),
    ...(s.driver.ptoOn ? [['PTO', nm(a.ptoNm)] as [string, string]] : []),
    ['Exhaust', `${Math.round(x.mdotKgS * 3600)} kg/h at ${Math.round(x.turboOutC)} °C`],
    ['DPF', `${x.sootGL.toFixed(1)} g/L soot · ${x.dpKpa.toFixed(1)} kPa back pressure${x.regen !== 'none' ? ` · ${x.regen} regen` : ''}`],
    ['SCR', `${Math.round(x.scrEff * 100)} % of the NOx converted`],
  ] : [['Engine', 'stopped: nothing is loading the crankshaft']];
  if (s.air.trailer.connected) rows.push(['Trailer air', `${Math.round(s.air.trailer.tankPsi)} psi${s.air.trailer.springApply > 0.5 ? ' · spring brakes on' : ''}`]);
  $('tdLoads').innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
}
function renderLinks(links: Link[]): void {
  $('tdLinks').innerHTML = links.length
    ? links.map((l) => `<li><span class="tdFrom">${SYSTEM_NAME[l.from]} → ${SYSTEM_NAME[l.to]}</span>${l.text}</li>`).join('')
    : '<li class="tdNone">None: every system is standing on its own. Any fault is inside one system.</li>';
}
function renderCodes(): void {
  const e = eng();
  const codes = truckCodes(e);
  const silent = silentModules(e);
  const rows = codes
    .map((c) => `<tr><td>${c.module}</td><td><span class="tdSys">${SYSTEM_NAME[c.system]}</span></td><td class="mono">${c.spn} / ${c.fmi}</td><td>${c.text} · <span class="muted">${c.fmiText}</span></td><td class="mono">${c.oc}</td><td class="mono">${c.lamps || '—'}</td></tr>`)
    .join('');
  const sil = silent.map((m) => `<tr class="tdSilent"><td>${m.name}</td><td colspan="5">Not answering on the bus: no power, no ground or no CAN connection</td></tr>`).join('');
  $('tdCodes').innerHTML = e.state.key === 'off'
    ? '<p class="muted small">Key off: the modules are asleep. Turn the key on to read codes.</p>'
    : rows || sil
      ? `<table class="tdTable"><thead><tr><th>Module</th><th>Points at</th><th>SPN / FMI</th><th>What</th><th>OC</th><th>Lamps</th></tr></thead><tbody>${rows}${sil}</tbody></table>`
      : '<p class="muted small">No active codes in any module, and every module is answering.</p>';
}
function renderChecks(): void {
  document.querySelectorAll('#tdGroup button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.g === U.group));
  $('tdChecks').innerHTML = CHECKS[U.group].map((c) => `<button data-c="${c.id}">${c.label} <span class="muted">${c.minutes} min</span></button>`).join('');
  $('tdToolHint').innerHTML = U.group === 'engine'
    ? 'Compression: use the <a href="#compress">compression tester</a> (cylinder by cylinder, dry and wet).'
    : U.group === 'electrical' ? 'Circuit and harness faults: use the <a href="#meter">multimeter</a>. Codes from every module: the <a href="#scan">scan tool</a>.' : '';
  renderLog();
}
function renderLog(): void {
  $('tdLabor').innerHTML = `Labor so far <b style="color:${U.minutes > budget() ? 'var(--red)' : 'var(--green)'}">${U.minutes} min</b>${U.job ? ` · flat rate ${budget()} min` : ''}`;
  $('tdLog').innerHTML = U.log.length
    ? U.log.map((l) => `<div><span class="tdSys">${l.sys}</span> <b>${l.label}</b><br>${l.text}</div>`).join('')
    : '<div class="muted small">Pick a system and run a check. Each one is charged at its book time.</div>';
}
function runCheck(id: string): void {
  const e = eng();
  const c = CHECKS[U.group].find((x) => x.id === id)!;
  const r = e.dispatch({ type: CHECK_ACTION[U.group], check: id } as never);
  shop.mark(`${U.group}.${id}` as StepRef);
  shop.addLabor(SYSTEM_NAME[U.group], c.label, c.minutes, r.text ?? '');
}

// ---------------- job bar: follows the job across the tool tabs ----------------
function renderJobBar(): void {
  const bar = $('tdJobBar');
  const j = U.job;
  if (!j) {
    bar.innerHTML = '';
    return;
  }
  const tab = document.body.dataset.tab;
  const tools: [string, string][] = [['truck', 'Diagnosis'], ['scan', 'Scan tool'], ['meter', 'Multimeter'], ['compress', 'Compression']];
  bar.innerHTML = `<div class="jbMain"><div class="lab">Work order ${j.wo}${j.done ? ' · closed' : ''}</div><div class="jbC">${j.fault.complaint}</div></div>
    <div class="jbLabor"><div class="lab">Labor · flat rate ${budget()} min</div><b style="color:${U.minutes > budget() ? 'var(--red)' : 'var(--green)'}">${U.minutes} min</b></div>
    <div class="jbTools">${tools.map(([t, l]) => `<a href="#${t}" class="${tab === t ? 'on' : ''}">${l}</a>`).join('')}${tab !== 'truck' && !j.done ? '<a href="#truck" class="jbGo">Name the root cause →</a>' : ''}</div>`;
}
window.addEventListener('tek:tab', (ev) => {
  const t = (ev as CustomEvent).detail as string;
  if (t === 'scan' && U.job && !U.job.done && !U.job.scanned) {
    U.job.scanned = true;
    shop.mark('scan');
    shop.addLabor('Scan tool', 'Connect to the 9-pin, read every module', 5, 'Scan tool connected. Codes and live data are on the Scan tool tab; the same codes, tagged by system, are on the Diagnosis tab.');
  }
  renderJobBar();
});

// ---------------- jobs ----------------
function answerOptions(): string {
  return SYSTEMS.map((s) => {
    const list = TRUCK_FAULTS.filter((f) => f.system === s.id);
    if (!list.length) return '';
    return `<optgroup label="${s.name}">${list.map((f) => `<option value="${f.id}">${f.label}</option>`).join('')}</optgroup>`;
  }).join('');
}
function renderJob(): void {
  const j = U.job;
  if (!j) {
    $('tdJob').innerHTML = `<p class="small">The truck comes in with a complaint. The fault could be anywhere: engine, charging, air brakes, powertrain, suspension and steering, aftertreatment or the network. Find the <b>root cause</b>. Naming a system that was only a victim of another one scores nothing.</p>
      <div class="lab">Level</div>
      <div class="seg" id="tdLevel">${JOB_LEVELS.map((l) => `<button data-lv="${l.id}" class="${U.level === l.id ? 'on' : ''}">${l.name}</button>`).join('')}</div>
      <div class="small muted" style="margin-top:6px">${JOB_LEVELS.find((l) => l.id === U.level)!.what} Every job is drawn at random: the fault, how bad it is, the truck and its repair history.</div>
      <div class="bar" style="margin-top:10px"><button class="dark" id="tdStart">Start a job</button></div>`;
    return;
  }
  const f = j.fault;
  const p = j.plan;
  const head = `<div class="egCard"><div class="lab">Driver complaint · ${JOB_LEVELS.find((l) => l.id === p.level)!.name}</div>${f.complaint}
    <div class="tdUnit">${p.unit}</div>${p.history ? `<div class="tdHist">${p.history}</div>` : ''}</div>`;
  if (!j.done) {
    const steps = jobSteps(p, j.did, false).filter((s) => s.id !== 'prove' && s.id !== 'name');
    const more = nextHint(p, j.did, j.hints.length);
    $('tdJob').innerHTML = `${head}
      <div class="lab">Your process</div>
      <ol class="tdProc">${steps.map((s) => `<li class="${s.done ? 'ok' : ''}">${s.label}</li>`).join('')}<li>Prove the cause with a test, then name it below</li></ol>
      <div class="tdHints">${j.hints.map((h) => `<div class="tdHint"><div class="lab">Hint ${h.rung} · ${h.title}</div>${h.text}</div>`).join('')}
        ${more ? `<button id="tdHint">${j.hints.length ? 'Another hint' : 'I\'m stuck: give me a hint'} (−${HINT_COST} points)</button>` : '<span class="small muted">No more hints.</span>'}</div>
      <p class="small muted">Drive it, read every module with the <a href="#scan">scan tool</a>, run checks on any system, put a <a href="#compress">compression tester</a> or the <a href="#meter">multimeter</a> on it, then name the root cause. The job and the labor clock follow you across the tool tabs.</p>
      <div class="lab">Root cause</div>
      <select id="tdAns" style="width:100%"><option value="">Choose the part that failed…</option>${answerOptions()}</select>
      <div class="bar" style="margin-top:10px"><button class="dark" id="tdSubmit">Submit diagnosis</button><button id="tdGiveUp">Show me</button></div>`;
    return;
  }
  const d = debrief(p, j.did, j.done, U.minutes, j.hints.length);
  const victims = f.victims.length ? `<p class="small"><b>Victims</b> (systems that showed symptoms with nothing wrong in them): ${f.victims.map((v) => SYSTEM_NAME[v]).join(', ')}.</p>` : '';
  $('tdJob').innerHTML = `<div class="egCard tdResult v-${d.verdict.replace(' ', '-')}"><div class="lab">Score ${d.final} / 100</div><b>${j.done === '(none)' ? `Shown: ${f.label}.` : d.text}</b></div>
    <p class="small"><b>Root cause:</b> ${f.label} (${SYSTEM_NAME[f.system]}).</p>
    <p class="small">${f.found}</p>${victims}
    <div class="lab">How you worked it</div>
    <ol class="tdProc">${d.steps.map((s) => `<li class="${s.done ? 'ok' : 'miss'}">${s.label}</li>`).join('')}</ol>
    <ul class="tdReview">${d.lines.map((l) => `<li>${l}</li>`).join('')}</ul>
    <div class="bar"><button class="dark" id="tdNext">Fix it and start the next job</button><button id="tdLevels">Change level</button></div>`;
}
function startJob(): void {
  const e = eng();
  const plan = makeJob(U.level, Math.random, U.recent);
  const f = TRUCK_FAULTS.find((x) => x.id === plan.faultId)!;
  U.recent = [plan.faultId, ...U.recent].slice(0, 8);
  resetAll();
  drive('cruise');
  const ids = applyTruckFault(e, f.id, { severity: plan.severity });
  U.job = { fault: f, plan, ids, done: null, startT: e.timeMs, wo: Math.floor(10000 + Math.random() * 89999), scanned: false, did: [], hints: [] };
  renderJob();
  renderLog();
  jobChanged();
}
function resetAll(): void {
  const b = document.getElementById('btnReset') as HTMLButtonElement | null;
  if (b) b.click();
  else eng().resetTruck();
  U.log = [];
  U.minutes = 0;
  U.job = null;
  jobChanged();
}

// ---------------- vehicle controls (drive the shared Vehicle control panel) ----------------
const vc = (sel: string) => document.querySelector(sel) as HTMLElement | null;
/** Push in the park knob and the red trailer supply knob (the trailer's spring brakes release with the red one). */
function releaseBrakes(e: SimEngine): void {
  if (e.state.driver.parkBrake) e.dispatch({ type: 'setParkBrake', applied: false });
  if (!e.state.driver.trailerSupply) e.dispatch({ type: 'setTrailerSupply', charged: true });
}
function setKey(k: 'off' | 'on' | 'run'): void {
  const e = eng();
  if (e.state.key === k) return;
  const b = vc(`#keySeg button[data-k="${k}"]`) as HTMLButtonElement | null;
  if (b) b.click();
  else e.dispatch({ type: 'setKey', key: k });
}
function setSelect(id: string, v: string): void {
  const s = vc(id) as HTMLSelectElement | null;
  if (s && s.value !== v) {
    s.value = v;
    s.dispatchEvent(new Event('change'));
  }
}
function setMph(mph: number): void {
  const s = vc('#mphSlider') as HTMLInputElement | null;
  if (s) {
    s.value = String(mph);
    s.dispatchEvent(new Event('input'));
    s.dispatchEvent(new Event('change'));
  }
  const e = eng();
  if (e.state.driver.setMph !== mph) e.dispatch({ type: 'setTargetSpeed', mph });
}
function drive(what: string): void {
  const e = eng();
  switch (what) {
    case 'cruise': setKey('run'); releaseBrakes(e); setSelect('#loadSel', 'loaded'); setMph(62); break;
    case 'grade': setKey('run'); releaseBrakes(e); setSelect('#loadSel', 'grade'); setMph(50); break;
    case 'idle': setKey('run'); setMph(0); break;
    case 'off': setMph(0); e.state.speedMph = 0; setKey('off'); break;
    case 'start': setKey('off'); setTimeout(() => setKey('run'), 400); break;
  }
}

// ---------------- events ----------------
$('tdGroup').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-g]') as HTMLElement | null;
  if (!b) return;
  U.group = b.dataset.g as CheckGroup;
  renderChecks();
});
$('tdChecks').addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-c]') as HTMLElement | null;
  if (b) runCheck(b.dataset.c!);
});
sec.querySelector('.tdDrive')!.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button[data-run]') as HTMLElement | null;
  if (!b) return;
  drive(b.dataset.run!);
  shop.mark('drive');
});
$('tdClear').addEventListener('click', () => {
  eng().scan.clearCodes();
  U.sig = '';
  renderCodes();
});
$('tdJob').addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  if (t.id === 'tdStart') startJob();
  if (t.id === 'tdNext') startJob();
  if (t.id === 'tdLevels') {
    resetAll();
    drive('cruise');
    renderJob();
    renderLog();
  }
  const lv = t.closest('button[data-lv]') as HTMLElement | null;
  if (lv) {
    U.level = lv.dataset.lv as JobLevel;
    renderJob();
  }
  if (t.id === 'tdHint' && U.job && !U.job.done) {
    const h = nextHint(U.job.plan, U.job.did, U.job.hints.length);
    if (h) U.job.hints.push(h);
    renderJob();
  }
  if (t.id === 'tdSubmit' && U.job) {
    const v = ($('tdAns') as HTMLSelectElement).value;
    if (!v) return;
    U.job.done = v;
    eng().dispatch({ type: 'submitDiagnosis', circuit: 'truck', location: TRUCK_FAULTS.find((x) => x.id === v)!.system, kind: v });
    renderJob();
    jobChanged();
  }
  if (t.id === 'tdGiveUp' && U.job) {
    U.job.done = '(none)';
    renderJob();
    jobChanged();
  }
});
// ---------------- fault injection: whole-truck faults, set openly on the one truck model ----------------
const applied = new Map<string, string[]>();
const ftop = document.createElement('section');
ftop.className = 'panel';
ftop.style.setProperty('--c', 'var(--red)');
$('sec-faults').prepend(ftop);
function renderInstr(): void {
  const on = [...applied.keys()].map((id) => TRUCK_FAULTS.find((f) => f.id === id)!).filter(Boolean);
  ftop.innerHTML = `<h2>Set a fault on the whole truck <span class="sp"></span><button id="tdRepairAll" ${on.length ? '' : 'disabled'}>Repair everything</button></h2>
    <p class="note" style="margin-top:0">Every system's faults on the same truck model. Set one or several (no scoring), then go find them: the <a href="#truck">Diagnosis</a> tab shows every code and the effects between systems, the <a href="#meter">Multimeter</a> probes the batteries, starter, alternator, grounds, power feeds and harnesses, the <a href="#compress">Compression tester</a> the cylinders. Amber-edged faults cross from one system into others. Some only show a certain way: a starting fault on a restart, a weak alternator at idle.</p>
    <div class="tdOn">${on.length ? `<span class="lab" style="margin:0">On the truck now</span> ${on.map((f) => `<button class="tdOnB" data-off="${f.id}" title="Repair this fault">${f.label} ✕</button>`).join('')}` : '<span class="muted small">Nothing set: the truck is healthy.</span>'}</div>
    <div class="tdFGrid">${SYSTEMS.map((s) => {
      const list = TRUCK_FAULTS.filter((f) => f.system === s.id);
      if (!list.length) return '';
      return `<div><div class="lab" style="margin-top:10px">${s.name}</div><div class="bar">${list.map((f) => `<button data-f="${f.id}" class="${f.cross ? 'tdX' : ''}${applied.has(f.id) ? ' on' : ''}">${f.label}</button>`).join('')}</div></div>`;
    }).join('')}</div>
    <details style="margin-top:12px"><summary class="small muted">Sensor, wiring and network faults by circuit (below)</summary><p class="small muted">The panels below set circuit faults (opens, shorts, high resistance) on any sensor, actuator or the J1939 backbone, and explain the code each one sets.</p></details>`;
}
function setTruckFault(id: string): void {
  const e = eng();
  if (applied.has(id)) return removeTruckFault(id);
  applied.set(id, applyTruckFault(e, id));
  renderInstr();
}
function removeTruckFault(id: string): void {
  const e = eng();
  for (const fid of applied.get(id) ?? []) e.dispatch({ type: 'removeFault', id: fid });
  const f = TRUCK_FAULTS.find((x) => x.id === id);
  if (f?.conditions) e.dispatch({ type: 'setCondition', conditions: Object.fromEntries(Object.keys(f.conditions).map((k) => [k, (DEFAULT_CONDITIONS as unknown as Record<string, unknown>)[k]])) as never });
  applied.delete(id);
  renderInstr();
}
ftop.addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  const b = t.closest('button[data-f]') as HTMLElement | null;
  if (b) return setTruckFault(b.dataset.f!);
  const o = t.closest('button[data-off]') as HTMLElement | null;
  if (o) return removeTruckFault(o.dataset.off!);
  if (t.id === 'tdRepairAll') {
    [...applied.keys()].forEach(removeTruckFault);
  }
});
// a reset of the truck (Vehicle control) or a new job takes every fault off
document.getElementById('btnReset')?.addEventListener('click', () => {
  applied.clear();
  renderInstr();
});

// ---------------- refresh ----------------
function refresh(): void {
  if (document.body.dataset.tab !== 'truck') return;
  const e = eng();
  if (!e) return;
  const links = truckLinks(e);
  drawMap(links);
  renderLoads();
  const sig = JSON.stringify([links.map((l) => l.text), truckStatus(e).map((s) => [s.level, s.symptoms, s.codes]), truckCodes(e).map((c) => `${c.ecu}${c.spn}/${c.fmi}/${c.oc}`), silentModules(e).length, e.state.key]);
  if (sig !== U.sig) {
    U.sig = sig;
    renderLinks(links);
    renderCards();
    renderCodes();
  }
}
renderChecks();
renderJob();
renderInstr();
setInterval(refresh, 500);
