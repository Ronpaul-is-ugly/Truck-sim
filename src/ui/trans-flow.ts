// Power flow diagram for 10, 13 and 18 speed twin-countershaft transmissions (Powertrain lab).
// A cutaway seen from above with both countershafts in view. Pick a gear and the path the torque takes lights up.
// Gear sizes and speeds come from src/engine/data/transmissions.ts, so meshed teeth always move together.
import './trans-flow.css';
import {
  TRANSMISSIONS, auxPath, auxRatio, gearSizes, mainGear, powerSteps, shiftSteps, speeds, whatMoves,
  type AuxGearId, type GearPair, type MainGearId, type Range, type ShiftStep, type Split, type TransGear, type TransId, type Transmission,
} from '../engine/data/transmissions';
import { K, SIGNAL } from '../design/palette';
import { makeShiftKnob } from './shift-knob';

const NS = 'http://www.w3.org/2000/svg';
const W = 1000, H = 500;
const YC = 236; // main shaft
const SPAN = 132; // main shaft to countershaft
const YT = YC - SPAN, YB = YC + SPAN;
const GW = 30; // gear face width
const PITCH = 9; // tooth spacing on the drawing
const LIVE = SIGNAL.blue.base;
/** Time for each step of a shift. */
const STEP_MS = 900;
const TORQUE_IN = 1000, RPM_IN = 1500;

// where each part sits, front (engine) on the left
const MX: Record<MainGearId, number> = { drive: 150, od: 232, g1: 292, g2: 374, g3: 434, rev: 516 };
const AX: Record<AuxGearId, number> = { auxDrive: 640, splitter: 722, reduction: 826 };
const XIN = 34, XOUT = 966;
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export function mountTransFlow(host: HTMLElement) {
  host.innerHTML = `
  <div class="tfTop">
    <span class="seg" id="tfType" role="group" aria-label="Transmission">${(['10', '13', '18'] as TransId[]).map((t) => `<button data-t="${t}">${t}-speed</button>`).join('')}</span>
    <span class="small muted" id="tfModel"></span>
  </div>
  <p class="small" id="tfHow"></p>
  <div class="tfStage">
    <div class="tfScroll"><svg id="tfSvg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tfCap"></svg></div>
    <div class="tfKnob"><div id="tfKnob"></div><p class="small" id="tfSay" aria-live="polite"></p></div>
  </div>
  <div class="tfGears" id="tfGears"></div>
  <div class="bar tfNav"><button id="tfPrev">◂ Downshift</button><button id="tfNext">Upshift ▸</button><button id="tfPlay" class="dark">Play through the gears</button></div>
  <div class="tfOut">
    <div><h3 id="tfCap" aria-live="polite"></h3><ol class="tfSteps" id="tfSteps"></ol></div>
    <div><table class="sct" id="tfNums"></table><p class="small muted" id="tfShift"></p></div>
  </div>
  <p class="note">The blue path is the torque. A thick line carries all of it and a thin line carries half. Outlined gears turn without carrying power. Gear sizes are worked back from the ratios, not measured from the parts, and the reverse idlers are drawn in line so you can see them. Ratios are published figures for the model named; other models with the same number of speeds differ. The truck in this lab is an automated 10-speed whose range section is a planetary gearset instead of auxiliary countershafts. It does the same job, and its computer moves the clutches instead of a lever.</p>`;
  const $ = <T extends Element = HTMLElement>(id: string) => host.querySelector('#' + id) as unknown as T;
  const svg = $<SVGSVGElement>('tfSvg');
  const S = { t: '10' as TransId, gear: '1' as string | null, play: 0, run: null as TransGear | null, range: 'low' as Range, split: null as Split | null };
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const trans = (): Transmission => TRANSMISSIONS[S.t];
  const gear = (): TransGear | null => trans().gears.find((g) => g.id === S.gear) ?? null;
  const forward = () => trans().gears.filter((g) => !g.reverse);

  function el(tag: string, attrs: Record<string, string | number>, parent: Element = svg): SVGElement {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    parent.appendChild(e);
    return e;
  }
  function label(x: number, y: number, s: string, attrs: Record<string, string | number> = {}) {
    el('text', { x, y, fill: K[11], 'font-size': 12, 'text-anchor': 'middle', 'font-family': "'IBM Plex Mono', monospace", ...attrs }).textContent = s;
  }

  // ---- drawing ----
  interface Wheel { key: string; body: SVGElement; teeth: SVGElement; r: number; pos: number }
  let wheels: Wheel[] = [];
  let collars: Record<string, SVGElement> = {};
  let flow: SVGElement;

  function wheel(key: string, x: number, y: number, r: number, w = GW) {
    const id = 'tfT-' + key.replace(/[^a-z0-9]/gi, '');
    const teeth = el('pattern', { id, width: w, height: PITCH, patternUnits: 'userSpaceOnUse' }, svg.querySelector('defs')!);
    el('line', { x1: 0, x2: w, y1: PITCH / 2, y2: PITCH / 2, stroke: K[7], 'stroke-width': 2 }, teeth);
    el('rect', { x: x - w / 2, y: y - r, width: w, height: 2 * r, fill: K[2] });
    el('rect', { x: x - w / 2, y: y - r, width: w, height: 2 * r, fill: `url(#${id})` });
    const body = el('rect', { x: x - w / 2, y: y - r, width: w, height: 2 * r, fill: 'none', stroke: K[7], 'stroke-width': 1.5 });
    wheels.push({ key, body, teeth, r, pos: 0 });
  }
  const shaft = (x1: number, x2: number, y: number) => el('rect', { x: x1, y: y - 5, width: x2 - x1, height: 10, fill: K[5] });
  /** A sliding clutch between two gears; it moves toward the one it locks. */
  function collar(key: string, x: number) {
    const g = el('g', { class: 'tfCollar' });
    el('rect', { x: x - 9, y: YC - 17, width: 18, height: 34, fill: K[8], stroke: K[13], 'stroke-width': 1.5 }, g);
    el('line', { x1: x, x2: x, y1: YC - 17, y2: YC + 17, stroke: K[2], 'stroke-width': 3 }, g);
    collars[key] = g;
  }

  function build() {
    const t = trans();
    const z = gearSizes(t);
    svg.innerHTML = '<defs></defs>';
    wheels = [];
    collars = {};
    // the two cases
    el('rect', { x: 104, y: 12, width: 452, height: 446, fill: 'none', stroke: K[6], 'stroke-dasharray': '3 5' });
    el('rect', { x: 584, y: 12, width: 300, height: 446, fill: 'none', stroke: K[6], 'stroke-dasharray': '3 5' });
    label(330, 484, 'MAIN BOX');
    label(734, 484, t.id === '10' ? 'AUXILIARY: RANGE' : 'AUXILIARY: SPLITTER + RANGE');
    for (const y of [YT, YB]) {
      shaft(118, 542, y);
      shaft(604, 866, y);
    }
    shaft(XIN, MX.drive, YC);
    shaft(MX.drive + 20, t.id === '10' ? AX.auxDrive : AX.splitter - 20, YC);
    shaft(t.id === '10' ? AX.auxDrive + 20 : AX.splitter + 20, XOUT, YC);
    const set = (k: string, x: number, p: GearPair, idler = 0) => {
      wheel(k, x, YC, p.main * SPAN);
      for (const [side, y] of [['T', YT], ['B', YB]] as const) {
        wheel(`${k}:c${side}`, x, y, p.counter * SPAN);
        if (idler) wheel(`${k}:i${side}`, x, y < YC ? YT + (p.counter + idler) * SPAN : YB - (p.counter + idler) * SPAN, idler * SPAN, 20);
      }
    };
    for (const m of t.main) set(m.id, MX[m.id], z.main[m.id], m.id === 'rev' ? z.idler : 0);
    for (const k of Object.keys(z.aux) as AuxGearId[]) set(k, AX[k], z.aux[k]!);
    collar('front', (MX.drive + MX.od) / 2);
    collar('mid', (MX.g1 + MX.g2) / 2);
    collar('rear', (MX.g3 + MX.rev) / 2);
    if (t.id !== '10') collar('split', (AX.auxDrive + AX.splitter) / 2);
    collar('range', ((t.id === '10' ? AX.auxDrive : AX.splitter) + AX.reduction) / 2);
    flow = el('g', {});
    // names sit on dark plates so they stay readable over the teeth
    const tag = (x: number, s: string) => {
      const w = s.length * 7 + 8;
      el('rect', { x: x - w / 2, y: YC - 9, width: w, height: 18, fill: K[0], stroke: K[6] });
      label(x, YC + 4, s, { fill: K[14], 'font-size': 11 });
    };
    for (const m of t.main) tag(MX[m.id], m.id === 'drive' ? 'IN' : m.lever.replace(/ /g, ''));
    tag(AX.auxDrive, 'DRIVE');
    if (t.id !== '10') tag(AX.splitter, 'SPLIT');
    tag(AX.reduction, 'LOW');
    label(XIN + 6, YC - 14, 'ENGINE', { 'text-anchor': 'start', 'font-size': 11 });
    label(XOUT, YC - 14, 'OUTPUT', { 'text-anchor': 'end', 'font-size': 11 });
    for (const y of [YT, YB]) {
      label(573, y - 3, 'counter-', { 'font-size': 11, fill: K[10] });
      label(573, y + 11, 'shafts', { 'font-size': 11, fill: K[10] });
    }

    $('tfModel').textContent = `Ratios: ${t.model}`;
    $('tfHow').textContent = t.how;
    host.querySelectorAll<HTMLElement>('#tfType button').forEach((b) => {
      b.classList.toggle('on', b.dataset.t === S.t);
      b.setAttribute('aria-pressed', String(b.dataset.t === S.t));
    });
    const row = (name: string, gs: TransGear[]) => `<div><span class="lab">${name}</span>${gs.map((g) => `<button data-g="${g.id}">${g.id}</button>`).join('')}</div>`;
    $('tfGears').innerHTML = row('Low range', forward().filter((g) => g.range === 'low')) + row('High range', forward().filter((g) => g.range === 'high')) +
      `<div><span class="lab">Other</span><button data-g="">Neutral</button>${t.gears.filter((g) => g.reverse).map((g) => `<button data-g="${g.id}">${g.id}</button>`).join('')}</div>`;
  }

  /** Put the sliding clutches where this step has them and light the path if torque is flowing. */
  function mech(st: ShiftStep) {
    const t = trans();
    const g = st.power ? gear() : null;
    // before the last step of a shift the box is still in the gear it is leaving
    const lit = st.power ? (t.gears.find((q) => q.main === st.lever && q.range === st.box.range && q.split === st.box.split) ?? g) : null;
    S.run = st.lever ? (t.gears.find((q) => q.main === st.lever && q.range === st.box.range && q.split === st.box.split) ?? null) : null;
    flow.innerHTML = '';
    const live = new Set<string>();
    const line = (pts: number[][], half: boolean) => {
      const d = 'M' + pts.map((p) => p.join(' ')).join(' L');
      el('path', { d, fill: 'none', stroke: K[0], 'stroke-width': half ? 9 : 14, 'stroke-linejoin': 'round' }, flow);
      el('path', { d, fill: 'none', stroke: SIGNAL.blue.dk, 'stroke-width': half ? 5 : 10, 'stroke-linejoin': 'round' }, flow);
      el('path', { d, fill: 'none', stroke: LIVE, 'stroke-width': half ? 5 : 10, 'stroke-linejoin': 'round', class: 'tfFlow' }, flow);
    };
    const split = (k1: string, x1: number, k2: string, x2: number) => {
      for (const [side, y] of [['T', YT], ['B', YB]] as const) {
        line([[x1, YC], [x1, y], [x2, y], [x2, YC]], true);
        live.add(`${k1}:c${side}`).add(`${k2}:c${side}`);
        if (k2 === 'rev') live.add(`rev:i${side}`);
      }
      live.add(k1).add(k2);
    };
    if (lit) {
      let x = MX.drive;
      line([[XIN, YC], [x, YC]], false);
      live.add('drive');
      if (lit.main !== 'drive') {
        split('drive', MX.drive, lit.main, MX[lit.main]);
        x = MX[lit.main];
      }
      const { from, to } = auxPath(lit);
      line([[x, YC], [AX[from], YC]], false);
      if (from !== to) split(from, AX[from], to, AX[to]);
      live.add(from).add(to);
      line([[AX[to], YC], [XOUT, YC]], false);
    }
    for (const w of wheels) {
      const on = live.has(w.key);
      w.body.setAttribute('stroke', on ? LIVE : K[7]);
      w.body.setAttribute('stroke-width', on ? '2.5' : '1.5');
      w.teeth.firstElementChild!.setAttribute('stroke', on ? SIGNAL.blue.dk : K[5]);
    }
    const slide = (k: string, dir: number, dist: number) => {
      if (collars[k]) collars[k].style.transform = `translateX(${dir * dist}px)`;
    };
    const at = (a: MainGearId, b: MainGearId) => (st.lever === a ? -1 : st.lever === b ? 1 : 0);
    slide('front', at('drive', 'od'), 17);
    slide('mid', at('g1', 'g2'), 17);
    slide('rear', at('g3', 'rev'), 17);
    slide('split', st.box.split === 'high' ? 1 : -1, 17);
    slide('range', st.box.range === 'high' ? -1 : 1, t.id === '10' ? 69 : 28);
    S.range = st.knob.range;
    S.split = st.knob.split;
    knob.set(st.lever, S.range, S.split);
    $('tfSay').textContent = st.say;
  }

  let timers: number[] = [];
  /** Make the shift from the gear shown now to the one asked for, step by step. */
  function shiftTo(id: string | null) {
    timers.forEach(clearTimeout);
    timers = [];
    const from = S.run;
    S.gear = id;
    const g = gear();
    const knobNow = { range: S.range, split: S.split };
    const steps: ShiftStep[] = g
      ? (from === g ? shiftSteps(trans(), from, g).slice(-1) : shiftSteps(trans(), from, g))
      : [{ lever: null, knob: knobNow, box: knobNow, power: false, say: 'Lever in neutral. No torque past the countershafts.' }];
    if (still.matches) steps.splice(0, steps.length - 1);
    words();
    mech(steps[0]);
    steps.slice(1).forEach((st, i) => timers.push(window.setTimeout(() => mech(st), STEP_MS * (i + 1))));
  }

  /** The words and numbers for the chosen gear. */
  function words() {
    const t = trans();
    const g = gear();
    host.querySelectorAll<HTMLElement>('#tfGears button').forEach((b) => {
      const on = b.dataset.g === (S.gear ?? '');
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const f = forward();
    const i = g ? f.indexOf(g) : -1;
    ($('tfPrev') as HTMLButtonElement).disabled = i <= 0;
    ($('tfNext') as HTMLButtonElement).disabled = i === f.length - 1;
    if (!g) {
      $('tfCap').textContent = 'Neutral';
      $('tfSteps').innerHTML = '<li>The input shaft turns both countershafts, and they turn every main shaft gear.</li><li>No sliding clutch is engaged, so no gear is locked to the main shaft. No torque goes further.</li>';
      $('tfNums').innerHTML = '';
      $('tfShift').textContent = 'The main shaft gears turn whenever the engine clutch is engaged. Picking a gear only chooses which one is locked to the shaft.';
      return;
    }
    $('tfCap').textContent = g.reverse ? `Reverse, ${g.id.slice(2).replace('low', 'low range').replace('high', 'high range').replace(/ L$/, ', low split').replace(/ H$/, ', high split')}` : `Gear ${g.id}${t.id === '10' ? '' : ` · number ${i + 1} of ${f.length}`}`;
    $('tfSteps').innerHTML = powerSteps(t, g).map((s) => `<li>${s}</li>`).join('');
    const m = mainGear(t, g.main);
    const r = (a: string, b: string) => `<tr><td>${a}</td><td class="mono">${b}</td></tr>`;
    $('tfNums').innerHTML = r('Lever position', m.lever) + r('Range', g.range === 'low' ? 'Low' : 'High') +
      (g.split ? r('Splitter', g.split === 'low' ? 'Low (L)' : 'High (H)') : '') +
      r('Main box × auxiliary', `${m.ratio.toFixed(2)} × ${auxRatio(t, g).toFixed(2)}`) +
      r('Overall ratio', `<b>${g.ratio.toFixed(2)}:1</b>`) +
      r(`${fmt(RPM_IN)} rpm in`, `${fmt(RPM_IN / g.ratio)} rpm out`) +
      r(`${fmt(TORQUE_IN)} lb-ft in`, `${fmt(TORQUE_IN * g.ratio)} lb-ft out, before losses`);
    const from = f[i - 1];
    const moved = from ? whatMoves(from, g) : [];
    $('tfShift').textContent = from
      ? `Upshift from ${from.id}: move the ${moved.length > 1 ? moved.slice(0, -1).join(', ') + ' and ' + moved[moved.length - 1] : moved[0]}. Engine speed drops ${Math.round((1 - g.ratio / from.ratio) * 100)}% at the same road speed.`
      : '';
  }

  // ---- controls ----
  const stop = () => {
    clearInterval(S.play);
    S.play = 0;
    $('tfPlay').textContent = 'Play through the gears';
  };
  const step = (d: number) => {
    const f = forward();
    const n = f[f.findIndex((g) => g.id === S.gear) + d];
    if (n) {
      shiftTo(n.id);
    }
    return !!n;
  };
  $('tfType').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-t]');
    if (!b) return;
    stop();
    S.t = b.dataset.t as TransId;
    start();
  });
  $('tfGears').addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-g]');
    if (!b) return;
    stop();
    shiftTo(b.dataset.g || null);
  });
  $('tfPrev').addEventListener('click', () => { stop(); step(-1); });
  $('tfNext').addEventListener('click', () => { stop(); step(1); });
  $('tfPlay').addEventListener('click', () => {
    if (S.play) return stop();
    shiftTo(forward()[0].id);
    $('tfPlay').textContent = 'Stop';
    S.play = window.setInterval(() => { if (!step(1)) stop(); }, STEP_MS * 2 + 1800);
  });
  const say = (s: string) => { $('tfSay').textContent = s; };
  // the knob works too: preselect the range, press the splitter, or put the lever in a gate
  const knob = makeShiftKnob($('tfKnob'), {
    gate(m) {
      stop();
      const t = trans();
      const fits = t.gears.filter((g) => g.main === m && g.range === S.range);
      const g = fits.find((q) => q.split === S.split) ?? fits[0];
      if (g) shiftTo(g.id);
      else say('LO is a low range gear. Push the range lever down first.');
    },
    range() {
      stop();
      settle();
      S.range = S.range === 'low' ? 'high' : 'low';
      if (S.t === '13' && S.range === 'low') S.split = 'low';
      knob.set(S.run?.main ?? null, S.range, S.split);
      say(`Range lever ${S.range === 'high' ? 'up: high' : 'down: low'} range is preselected. It shifts when the lever passes neutral, so pick a lever position.`);
    },
    split() {
      stop();
      settle();
      const want: Split = S.split === 'low' ? 'high' : 'low';
      const g = S.run;
      if (S.t === '13' && S.range === 'low' && want === 'high') return say('A 13-speed only splits in high range. Leave the button back in low range.');
      const next = g && g.range === S.range ? trans().gears.find((q) => q.main === g.main && q.range === g.range && q.split === want) : undefined;
      if (next) return shiftTo(next.id);
      S.split = want;
      knob.set(g?.main ?? null, S.range, S.split);
      say(`Splitter ${want === 'high' ? 'forward' : 'back'}: preselected for the next lever position.`);
    },
  });
  /** Finish a shift that is still under way. */
  function settle() {
    if (timers.length) shiftNow();
  }
  function shiftNow() {
    timers.forEach(clearTimeout);
    timers = [];
    const g = gear();
    words();
    if (g) mech(shiftSteps(trans(), g, g).slice(-1)[0]);
  }
  function start() {
    build();
    knob.build(trans());
    S.gear = forward()[0].id;
    shiftNow();
  }

  start();

  // ---- motion: teeth and the path dashes ----
  let last = 0;
  function speedOf(key: string, v: ReturnType<typeof speeds>): number {
    const [k, part] = key.split(':');
    const aux = k in AX;
    if (!part) return aux ? v.aux[k as AuxGearId]! : v.main[k as MainGearId];
    const c = aux ? v.auxCounter : v.counter;
    if (part[0] === 'c') return c;
    const z = gearSizes(trans());
    return (-c * z.main.rev.counter) / z.idler;
  }
  function loop(now: number) {
    requestAnimationFrame(loop);
    const dt = Math.min(100, now - last) / 1000;
    last = now;
    if (still.matches || !svg.getClientRects().length) return;
    const v = speeds(trans(), S.run);
    for (const w of wheels) {
      // surface speed, so meshed teeth stay together; one input turn takes about 9 s
      w.pos = (w.pos + speedOf(w.key, v) * w.r * 0.7 * dt) % PITCH;
      w.teeth.setAttribute('patternTransform', `translate(0 ${w.pos.toFixed(2)})`);
    }
  }
  requestAnimationFrame(loop);
}
