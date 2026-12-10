// Concept models for the suspension and steering lessons (2D, Tek drafting style). They are built on the
// Suspension & steering lab page and moved into their lessons by src/ui/flow.ts (LESSON_MODELS):
//   chSteerPanel  steering linkage from the top: pitman arm, drag link, tie rod, Ackermann and lash
//   chHcvPanel    how a leveling valve holds ride height: load, fill / hold / exhaust, time delay, linkage
//   chAlignPanel  caster, camber and toe: what each looks like and what it does to the truck and the tires
import { K, SIGNAL } from '../design/palette';

const NS = 'http://www.w3.org/2000/svg';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const R = Math.PI / 180;
type P = [number, number];
/** rotate v by a (radians) as the eye sees it on screen: + = counter-clockwise (y points down) */
const rot = ([x, y]: P, a: number): P => [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f1 = (n: number) => n.toFixed(1);
function bisect(f: (x: number) => number, lo: number, hi: number): number {
  let flo = f(lo);
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2, fm = f(m);
    if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m;
  }
  return (lo + hi) / 2;
}
const line = (a: P, b: P, col: string, w = 2, dash = '') => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`;
const dot = (p: P, r: number, col: string) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${col}"/>`;
const text = (p: P, t: string, col: string = K[11], anchor = 'middle', size = 12) => `<text x="${f1(p[0])}" y="${f1(p[1])}" fill="${col}" font-family="IBM Plex Mono, monospace" font-size="${size}" text-anchor="${anchor}">${esc(t)}</text>`;
/** a tire seen from above, centred at c, heading a (radians, + = turned left) */
function tireTop(c: P, a: number, col: string, w = 22, l = 74) {
  const pts: P[] = [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]].map((p) => add(c, rot(p as P, a)));
  return `<polygon points="${pts.map((p) => p.map(f1).join(',')).join(' ')}" fill="${K[3]}" stroke="${col}" stroke-width="2"/>`;
}
function dots(w: number, h: number) {
  return `<defs><pattern id="chDots${w}${h}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${K[4]}"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#chDots${w}${h})"/>`;
}

// =====================================================================================================
// 1. Steering linkage (top view)
// =====================================================================================================
function steerPanel(): HTMLElement {
  const el = document.createElement('section');
  el.className = 'panel';
  el.id = 'chSteerPanel';
  el.style.setProperty('--c', 'var(--violet)');
  el.innerHTML = `<h2>Steering linkage from above · Ackermann and lash</h2>
  <div class="chc">
    <svg viewBox="0 0 640 440" role="img" aria-label="Top view of the steering linkage"></svg>
    <div>
      <span class="lab">Steering wheel <b data-k="sw">0°</b></span>
      <input type="range" data-k="in" min="-600" max="600" step="5" value="0" aria-label="Steering wheel angle">
      <span class="lab">Free play (lash) at the rim <b data-k="lv">0.75 in</b></span>
      <input type="range" data-k="lash" min="0.25" max="4" step="0.25" value="0.75" aria-label="Lash">
      <div class="seg" style="margin-top:10px"><button data-k="wig">Rock the wheel (dry park)</button></div>
      <p class="chc-out" data-k="out"></p>
      <p class="chc-k">Gear on the left rail · <b style="color:${SIGNAL.violet.base}">pitman arm and drag link</b> · <b style="color:${SIGNAL.blue.base}">tie rod</b> · dashed: each front spindle's line, extended to the rear axle line. When they meet on it, both wheels roll around one centre (Ackermann).</p>
    </div>
  </div>`;
  const svg = el.querySelector('svg')!;
  const q = (k: string) => el.querySelector(`[data-k="${k}"]`) as HTMLInputElement;
  const KPL: P = [220, 110], KPR: P = [420, 110], REAR = 400;
  const armL: P = [0.326 * 48, 0.945 * 48], armR: P = [-0.326 * 48, 0.945 * 48];
  const TIE = dist(add(KPL, armL), add(KPR, armR));
  const steerArm: P = [34, -26]; // left knuckle, forward and inboard
  const GP: P = [150, 64]; // pitman pivot
  const PIT = 42;
  const pit0: P = [0, PIT];
  const DRAG = dist(add(GP, pit0), add(KPL, steerArm));
  let road = 0; // left road wheel angle (degrees) actually reached, with lash
  let wig = 0;
  function draw() {
    const input = Number(q('in').value) + wig;
    const lash = Number(q('lash').value);
    const lashDeg = (lash / (Math.PI * 20)) * 360; // at the rim, degrees
    const target = input / 20;
    const band = lashDeg / 2 / 20;
    if (target - road > band) road = target - band;
    else if (road - target > band) road = target + band;
    const aL = road * R;
    const eL = add(KPL, rot(armL, aL));
    const aR = bisect((a) => dist(eL, add(KPR, rot(armR, a))) - TIE, -1.2, 1.2);
    const eR = add(KPR, rot(armR, aR));
    const sa = add(KPL, rot(steerArm, aL));
    const pa = bisect((a) => dist(add(GP, rot(pit0, a)), sa) - DRAG, -1.4, 1.4);
    const pe = add(GP, rot(pit0, pa));
    // spindle lines to the rear axle line: perpendicular to the wheel heading, toward the inside of the turn
    const sp = (kp: P, a: number): [P, number] => {
      const d = rot([-1, 0], a); // spindle direction pointing left of the wheel
      if (Math.abs(d[1]) < 1e-4) return [[kp[0] - 900, kp[1]], NaN];
      const t = (REAR - kp[1]) / d[1];
      return [add(kp, [d[0] * t, d[1] * t]), kp[0] + d[0] * t];
    };
    const turning = Math.abs(road) > 0.5;
    let svgs = dots(640, 440);
    // frame rails, rear axle
    svgs += `<rect x="190" y="20" width="12" height="420" fill="${K[2]}" stroke="${K[6]}"/><rect x="438" y="20" width="12" height="420" fill="${K[2]}" stroke="${K[6]}"/>`;
    svgs += line([120, REAR], [520, REAR], K[7], 8);
    svgs += text([536, REAR + 4], 'REAR AXLE LINE', K[8], 'start', 11);
    svgs += line(KPL, KPR, K[7], 10);
    if (turning) {
      const [pL, xL] = sp(KPL, aL), [pR, xR] = sp(KPR, aR);
      const inside = road > 0 ? 'l' : 'r';
      svgs += line(KPL, pL, inside === 'l' ? SIGNAL.green.base : K[9], 1.4, '5 5') + line(KPR, pR, inside === 'r' ? SIGNAL.green.base : K[9], 1.4, '5 5');
      if (isFinite(xL) && isFinite(xR)) {
        svgs += dot([xL, REAR], 4, SIGNAL.green.base) + dot([xR, REAR], 4, K[10]);
      }
    }
    // wheels
    svgs += tireTop(add(KPL, rot([-30, 0], aL)), aL, K[11]) + tireTop(add(KPR, rot([30, 0], aR)), aR, K[11]);
    svgs += tireTop([190, REAR], 0, K[6], 22, 70) + tireTop([450, REAR], 0, K[6], 22, 70);
    // knuckle arms and tie rod
    svgs += line(KPL, eL, SIGNAL.blue.base, 5) + line(KPR, eR, SIGNAL.blue.base, 5) + line(eL, eR, SIGNAL.blue.base, 5) + dot(eL, 5, SIGNAL.blue.lt) + dot(eR, 5, SIGNAL.blue.lt);
    // steering gear, pitman arm, drag link, steering arm
    svgs += `<rect x="128" y="44" width="44" height="40" fill="${K[4]}" stroke="${K[9]}"/>` + text([150, 36], 'GEAR', K[9], 'middle', 11);
    svgs += line(KPL, sa, SIGNAL.violet.base, 5) + line(GP, pe, SIGNAL.violet.base, 6) + line(pe, sa, SIGNAL.violet.lt, 4) + dot(pe, 5, SIGNAL.violet.lt) + dot(sa, 5, SIGNAL.violet.lt);
    svgs += dot(KPL, 6, K[13]) + dot(KPR, 6, K[13]);
    // angle readouts
    const dL = road, dR = aR / R;
    svgs += text([KPL[0] - 34, 40], `L ${dL.toFixed(1)}°`, K[14]) + text([KPR[0] + 34, 40], `R ${dR.toFixed(1)}°`, K[14]);
    svgs += text([320, 432], 'FRONT ▲', K[8], 'middle', 11);
    svg.innerHTML = svgs;
    q('sw').textContent = `${Math.round(input)}°${input > 2 ? ' left' : input < -2 ? ' right' : ''}`;
    q('lv').textContent = `${lash.toFixed(2)} in`;
    const out = el.querySelector('[data-k="out"]')!;
    const over = lash > 2.5;
    out.className = 'chc-out' + (over ? ' bad' : '');
    const inner = Math.max(Math.abs(dL), Math.abs(dR)), outer = Math.min(Math.abs(dL), Math.abs(dR));
    out.innerHTML = (turning ? `Inside wheel <b>${inner.toFixed(1)}°</b>, outside wheel <b>${outer.toFixed(1)}°</b>: the tie rod arms angle in toward the rear axle, so the inside wheel always turns more and both spindle lines head for the same turning centre. ` : 'Turn the wheel: watch the drag link push the left knuckle and the tie rod carry the right one with it. ')
      + `The rim moves <b>${(lashDeg).toFixed(0)}°</b> (${lash.toFixed(2)} in) before the road wheels follow. ${over ? '<b>Over the 2 1/2 in limit for a 20 in wheel</b> (49 CFR 393.209): find the loose joint with a dry park check.' : 'Limit for a 20 in wheel: 2 1/2 in.'}`;
  }
  el.addEventListener('input', draw);
  q('wig').addEventListener('click', () => {
    let t = 0;
    const id = setInterval(() => { t += 1; wig = Math.sin(t / 3) * 25; draw(); if (t > 60) { clearInterval(id); wig = 0; draw(); } }, 40);
  });
  draw();
  return el;
}

// =====================================================================================================
// 2. Leveling valve (side view)
// =====================================================================================================
function hcvPanel(): HTMLElement {
  const el = document.createElement('section');
  el.className = 'panel';
  el.id = 'chHcvPanel';
  el.style.setProperty('--c', 'var(--blue)');
  el.innerHTML = `<h2>How the leveling valve holds ride height</h2>
  <div class="chc">
    <svg viewBox="0 0 640 380" role="img" aria-label="Side view of an air spring and its leveling valve"></svg>
    <div>
      <span class="lab">Load on the drive axles <b data-k="lv">Loaded</b></span>
      <input type="range" data-k="load" min="0" max="100" value="100" aria-label="Load">
      <div class="seg" style="margin-top:10px"><button data-k="bump">Hit a bump</button><button data-k="link" aria-pressed="false">Link 1 in too short</button><button data-k="air" aria-pressed="true">Supply air on</button></div>
      <p class="chc-out" data-k="out"></p>
      <p class="chc-k">The valve is on the frame; its arm is linked to the axle. <b style="color:${SIGNAL.blue.base}">Blue</b>: air going in from the supply tank. <b style="color:${SIGNAL.amber.base}">Amber</b>: air exhausting. Time runs at real speed.</p>
    </div>
  </div>`;
  const svg = el.querySelector('svg')!;
  const q = (k: string) => el.querySelector(`[data-k="${k}"]`) as HTMLElement;
  const DESIGN = 8.5;
  let air = 78 * DESIGN; // psi·in
  let bumpT = -1, timer = 0, want = 'hold', mode = 'hold';
  let linkShort = false, supply = true;
  let last = performance.now();
  function step(dt: number) {
    const loadPct = Number((q('load') as HTMLInputElement).value);
    const need = 28 + (78 - 28) * (loadPct / 100);
    let h = Math.max(4, Math.min(11.5, air / need));
    let bump = 0;
    if (bumpT >= 0) { bumpT += dt; bump = 2.2 * Math.exp(-2.2 * bumpT) * Math.sin(2 * Math.PI * 1.4 * bumpT); if (bumpT > 4) bumpT = -1; }
    const sensed = h + bump - (linkShort ? 1 : 0);
    const err = sensed - DESIGN;
    const w = err < -0.15 ? 'fill' : err > 0.15 ? 'exhaust' : 'hold';
    if (w !== want) { want = w; timer = 0; } else timer += dt;
    mode = w === 'hold' || timer >= 3 ? w : mode === w ? w : 'hold';
    if (mode === 'fill' && supply) air += need * 0.5 * dt;
    if (mode === 'exhaust') air = Math.max(0, air - need * 0.5 * dt);
    h = Math.max(4, Math.min(11.5, air / need));
    return { h, bump, need, psi: air / h, err, loadPct };
  }
  function draw(st: ReturnType<typeof step>) {
    const px = 14; // px per inch
    const axleY = 300;
    const frameBot = axleY - 40 - (st.h + st.bump) * px; // bag sits on a 40 px piston
    const fy = frameBot;
    let s = dots(640, 380);
    s += line([20, 352], [620, 352], K[6], 2);
    // wheel and axle
    s += `<circle cx="330" cy="${axleY}" r="52" fill="${K[2]}" stroke="${K[7]}" stroke-width="10"/><circle cx="330" cy="${axleY}" r="14" fill="${K[6]}"/>`;
    // frame rail (moves)
    s += `<rect x="40" y="${f1(fy - 46)}" width="560" height="46" fill="${K[3]}" stroke="${K[9]}"/>` + text([60, fy - 18], 'FRAME RAIL', K[9], 'start', 11);
    // hanger, trailing arm from hanger pivot under the axle to the bag
    const piv: P = [140, fy + 54];
    const tail: P = [470, axleY - 30];
    s += `<rect x="128" y="${f1(fy)}" width="24" height="60" fill="${K[4]}" stroke="${K[8]}"/>`;
    s += line(piv, [330, axleY + 18], K[10], 14) + line([330, axleY + 18], tail, K[10], 14) + dot(piv, 7, K[12]);
    // air spring (bellows) from piston top to frame bottom
    const bTop = fy, bBot = tail[1] - 18;
    const glow = Math.min(0.8, st.psi / 110);
    const bh = bBot - bTop;
    const bw = 56 + Math.max(0, 120 - bh) * 0.25;
    s += `<rect x="${470 - bw / 2}" y="${f1(bTop)}" width="${bw}" height="${f1(Math.max(4, bh))}" rx="22" fill="${SIGNAL.blue.base}" fill-opacity="${glow.toFixed(2)}" stroke="${K[12]}" stroke-width="2"/>`;
    s += `<rect x="${470 - 30}" y="${f1(bBot)}" width="60" height="18" fill="${K[5]}" stroke="${K[8]}"/>`;
    s += text([470, bTop + bh / 2 + 4], `${Math.round(st.psi)} psi`, K[15], 'middle', 13);
    // leveling valve on the frame, arm and link to the trailing arm
    const vx = 250, vy = fy + 10;
    const armLen = 48;
    const armA = Math.max(-0.5, Math.min(0.5, -st.err * 0.12));
    const armEnd: P = [vx + armLen * Math.cos(armA), vy - armLen * Math.sin(armA)];
    const lb: P = [vx + armLen, piv[1] + ((axleY + 18) - piv[1]) * ((vx + armLen - 140) / (330 - 140))];
    s += `<rect x="${vx - 22}" y="${f1(vy - 14)}" width="44" height="28" fill="${K[5]}" stroke="${K[11]}"/>` + text([vx, vy - 20], 'LEVELING VALVE', K[11], 'middle', 11);
    s += line([vx, vy], armEnd, K[13], 4) + line(armEnd, lb, linkShort ? SIGNAL.amber.base : K[12], 3) + dot(armEnd, 4, K[14]) + dot(lb, 4, K[14]);
    // air paths
    const col = mode === 'fill' && supply ? SIGNAL.blue.base : mode === 'exhaust' ? SIGNAL.amber.base : K[7];
    const t = (performance.now() / 600) % 1;
    s += `<path d="M ${vx + 22} ${f1(vy)} L 440 ${f1(vy)} L 440 ${f1(bTop + 6)}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="10 8" stroke-dashoffset="${mode === 'fill' ? -t * 36 : mode === 'exhaust' ? t * 36 : 0}"/>`;
    s += `<path d="M ${vx - 22} ${f1(vy)} L 60 ${f1(vy)}" fill="none" stroke="${supply ? SIGNAL.blue.base : K[6]}" stroke-width="4"/>` + text([62, vy - 8], supply ? 'FROM SUPPLY TANK (PPV)' : 'NO SUPPLY AIR', supply ? SIGNAL.blue.lt : K[8], 'start', 10);
    if (mode === 'exhaust') for (let i = 0; i < 5; i++) { const k = ((t + i / 5) % 1); s += dot([vx + Math.sin(i * 2.3) * 8 * k, vy + 16 + k * 40], 3 * (1 - k) + 1, SIGNAL.amber.base); }
    // ride height dimension
    s += line([560, fy], [560, axleY], K[9], 1) + line([550, fy], [570, fy], K[9], 1) + line([550, axleY], [570, axleY], K[9], 1);
    s += text([576, (fy + axleY) / 2], `${(st.h + st.bump).toFixed(1)} in`, K[14], 'start', 13);
    s += text([576, (fy + axleY) / 2 + 16], `design ${DESIGN}`, K[8], 'start', 10);
    svg.innerHTML = s;
    q('lv').textContent = st.loadPct < 15 ? 'Bobtail' : st.loadPct > 85 ? 'Loaded' : `${Math.round(st.loadPct)}%`;
    const out = q('out');
    const wait = want !== 'hold' && mode === 'hold' ? ` Waiting out the time delay (${Math.max(0, 3 - timer).toFixed(1)} s) before it acts.` : '';
    out.className = 'chc-out' + (Math.abs(st.h - DESIGN) > 0.4 && mode === 'hold' ? ' bad' : '');
    out.innerHTML = (mode === 'fill' ? (supply ? '<b>Filling</b>: the frame is below ride height, the link pushes the arm up and the valve sends supply air into the air spring.' : '<b>Wants to fill but there is no air</b>: below the pressure protection valve\'s opening pressure the suspension gets nothing, so the frame settles.')
      : mode === 'exhaust' ? '<b>Exhausting</b>: the frame is above ride height, the arm is down and the valve lets air out of the spring.'
      : '<b>Holding</b>: arm centred, both ports closed.') + wait
      + ` Spring pressure follows the load (${Math.round(st.psi)} psi now); the height comes back to the same place.`
      + (linkShort ? ' <b>With the link too short the valve thinks the frame is an inch lower than it is</b>, so it holds the truck an inch HIGH: wrong driveline angles and a vibration.' : '');
  }
  function loop(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (el.offsetParent) draw(step(dt));
    requestAnimationFrame(loop);
  }
  q('bump').addEventListener('click', () => { bumpT = 0; });
  q('link').addEventListener('click', () => { linkShort = !linkShort; q('link').setAttribute('aria-pressed', String(linkShort)); });
  q('air').addEventListener('click', () => { supply = !supply; q('air').setAttribute('aria-pressed', String(supply)); q('air').textContent = supply ? 'Supply air on' : 'Supply air off'; });
  requestAnimationFrame(loop);
  draw(step(0));
  return el;
}

// =====================================================================================================
// 3. Alignment angles
// =====================================================================================================
function alignPanel(): HTMLElement {
  const el = document.createElement('section');
  el.className = 'panel';
  el.id = 'chAlignPanel';
  el.style.setProperty('--c', 'var(--amber)');
  el.innerHTML = `<h2>Caster, camber and toe · what each one does</h2>
  <div class="chc">
    <svg viewBox="0 0 900 340" role="img" aria-label="Caster from the side, camber from the front and toe from above"></svg>
    <div>
      <span class="chc-k">Set the LEFT wheel; the right stays at spec (caster +4.25°, camber +0.25°). Angles are drawn 4× so you can see them.</span>
      <span class="lab">Caster (left) <b data-k="cv"></b></span><input type="range" data-k="caster" min="-1" max="7" step="0.25" value="4">
      <span class="lab">Camber (left) <b data-k="mv"></b></span><input type="range" data-k="camber" min="-1.5" max="2.5" step="0.25" value="0.25">
      <span class="lab">Total toe <b data-k="tv"></b></span><input type="range" data-k="toe" min="-0.5" max="0.5" step="0.03125" value="0.0625">
      <div class="seg" style="margin-top:10px"><button data-k="spec">Back to spec</button></div>
      <p class="chc-out" data-k="out"></p>
    </div>
  </div>`;
  const svg = el.querySelector('svg')!;
  const q = (k: string) => el.querySelector(`[data-k="${k}"]`) as HTMLInputElement;
  const frac = (n: number) => { const x = Math.round(Math.abs(n) * 32); if (!x) return '0'; let a = x, b = 32; while (a % 2 === 0 && b > 1) { a /= 2; b /= 2; } const w = Math.floor(a / b), r = a % b; return `${n < 0 ? '−' : ''}${w ? w + (r ? ' ' : '') : ''}${r ? `${r}/${b}` : ''}`; };
  function draw() {
    const cas = Number(q('caster').value), cam = Number(q('camber').value), toe = Number(q('toe').value);
    const X = 4;
    let s = dots(900, 340);
    // panel frames
    for (const [x, t] of [[10, 'SIDE · CASTER'], [310, 'FRONT · CAMBER'], [610, 'TOP · TOE']] as [number, string][]) s += `<rect x="${x}" y="10" width="280" height="320" fill="none" stroke="${K[5]}"/>` + text([x + 10, 30], t, K[10], 'start', 11);
    // ---- caster: wheel from the side, kingpin axis tilted back at the top, its line hits the ground ahead of the tire patch
    {
      const c: P = [150, 200], r = 90, gy = c[1] + r;
      s += line([30, gy], [270, gy], K[7], 2) + `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${K[2]}" stroke="${K[9]}" stroke-width="10"/>`;
      const a = cas * X * R;
      // the kingpin line, top leaning rearward (front is to the right), meets the road ahead of the tire patch
      const tt = (gy - c[1]) / Math.cos(a);
      const topPt: P = [c[0] - Math.sin(a) * 110, c[1] - Math.cos(a) * 110];
      const hitPt: P = [c[0] + Math.sin(a) * tt, gy];
      s += line(topPt, hitPt, SIGNAL.amber.base, 3) + line([c[0], c[1] - 120], [c[0], gy], K[8], 1, '4 4');
      s += dot(hitPt, 5, SIGNAL.amber.base) + dot([c[0], gy], 5, K[12]);
      s += text([150, 320], `caster ${cas >= 0 ? '+' : ''}${cas.toFixed(2)}°  ·  FRONT ▶`, K[13], 'middle', 12);
    }
    // ---- camber: tire from the front, top leaning out (to the left of the picture = outboard for the left wheel)
    {
      const c: P = [450, 190], gy = 290;
      s += line([330, gy], [570, gy], K[7], 2);
      const a = cam * X * R;
      const pts: P[] = [[-22, -95], [22, -95], [22, 95], [-22, 95]].map((p) => add(c, rot(p as P, a)));
      s += `<polygon points="${pts.map((p) => p.map(f1).join(',')).join(' ')}" fill="${K[2]}" stroke="${K[9]}" stroke-width="3"/>`;
      s += line([c[0], 70], [c[0], gy], K[8], 1, '4 4') + line(add(c, rot([0, -110], a)), add(c, rot([0, 100], a)), SIGNAL.amber.base, 3);
      // wear stripe on the loaded shoulder
      const heavy = cam > 0.75 ? -1 : cam < -0.5 ? 1 : 0;
      if (heavy) s += line(add(c, rot([heavy * 20, 60], a)), add(c, rot([heavy * 20, 95], a)), SIGNAL.red.base, 6);
      s += text([360, 70], '◀ OUTBOARD', K[8], 'start', 10) + text([450, 320], `camber ${cam >= 0 ? '+' : ''}${cam.toFixed(2)}°`, K[13], 'middle', 12);
    }
    // ---- toe: both front tires from above
    {
      const half = Math.atan2(toe / 2, 22.5) * X * 2; // radians, exaggerated
      const cl: P = [700, 170], cr: P = [800, 170];
      s += line([750, 50], [750, 300], K[8], 1, '4 4') + text([750, 46], 'FRONT ▲', K[8], 'middle', 10);
      // toe-in: fronts of the tires point inward: left tire turned right (clockwise), right tire turned left
      s += tireTop(cl, -half, toe < -0.01 ? SIGNAL.red.base : K[11], 26, 110) + tireTop(cr, half, toe < -0.01 ? SIGNAL.red.base : K[11], 26, 110);
      s += line(add(cl, rot([0, -55], -half)), add(cl, rot([0, -110], -half)), SIGNAL.amber.base, 2) + line(add(cr, rot([0, -55], half)), add(cr, rot([0, -110], half)), SIGNAL.amber.base, 2);
      s += text([750, 320], `toe ${frac(toe)} in ${toe >= 0 ? 'toe-in' : 'TOE-OUT'}`, K[13], 'middle', 12);
    }
    svg.innerHTML = s;
    q('cv').textContent = `${cas >= 0 ? '+' : ''}${cas.toFixed(2)}°`;
    q('mv').textContent = `${cam >= 0 ? '+' : ''}${cam.toFixed(2)}°`;
    q('tv').textContent = `${frac(toe)} in ${toe >= 0 ? 'toe-in' : 'toe-out'}`;
    // effects
    const fx: string[] = [];
    const split = 4.25 - cas;
    if (cas < 2.5) fx.push('<b>Low caster</b>: the wheel doesn\'t want to come back to centre and the truck wanders.');
    else if (cas > 6) fx.push('<b>High caster</b>: heavy steering and a strong return; it can shimmy at speed.');
    else fx.push('Caster makes the tire trail behind the point where the kingpin line meets the road, like a shopping cart wheel: the truck tracks straight and the wheel returns after a turn.');
    if (split > 0.5) fx.push(`<b>Caster split ${split.toFixed(1)}°</b>: the truck pulls toward the side with LESS caster (left).`);
    else if (split < -0.5) fx.push(`<b>Caster split ${(-split).toFixed(1)}°</b>: the truck pulls toward the side with less caster (right).`);
    if (cam > 0.75) fx.push('<b>Too much positive camber</b>: the left tire runs on its outside shoulder (wears it) and the truck pulls left, toward the side with more camber.');
    else if (cam < -0.5) fx.push('<b>Negative camber</b>: wears the inside shoulder; the truck pulls toward the other side.');
    else fx.push('Camber is close to zero loaded so the tread sits flat. On a beam axle it is not adjustable: too much means a bent spindle or axle.');
    if (toe < -0.01) fx.push('<b>Toe-out</b>: both tires scrub sideways (feathered edges), and the truck wanders: each wheel tries to steer away from the other.');
    else if (toe > 0.125) fx.push('<b>Too much toe-in</b>: both tires scrub and feather from the outside in; fuel economy suffers.');
    else fx.push('A little toe-in (1/16 in) takes up the play in the linkage so the wheels run straight when rolling. Toe is the one angle you adjust on a beam axle: turn the tie rod tube.');
    const out = el.querySelector('[data-k="out"]')!;
    out.className = 'chc-out' + (fx.some((x) => x.startsWith('<b>')) ? ' bad' : '');
    out.innerHTML = fx.join(' ');
  }
  el.addEventListener('input', draw);
  el.querySelector('[data-k="spec"]')!.addEventListener('click', () => { q('caster').value = '4'; q('camber').value = '0.25'; q('toe').value = '0.0625'; draw(); });
  draw();
  return el;
}

/** Build the three concept panels (they are moved into their lessons by the learning-path wiring). */
export function mountConcepts(into: HTMLElement): void {
  into.append(steerPanel(), hcvPanel(), alignPanel());
}
