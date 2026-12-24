// Shift lever for the power flow diagram: the gate pattern from above, and the knob seen from the driver's left with its
// range lever (front, up = high) and splitter button (side, forward = high). It only shows and reports; trans-flow.ts shifts.
import { mainGear, type MainGearId, type Range, type Split, type Transmission } from '../engine/data/transmissions';
import { K, SIGNAL } from '../design/palette';

const GX = [56, 140, 224], GT = 62, GM = 108, GB = 154;
const MONO = "font-family=\"'IBM Plex Mono', monospace\"";
const LIVE = SIGNAL.blue.base;

export interface KnobEvents { gate(m: MainGearId): void; range(): void; split(): void }

export function makeShiftKnob(host: HTMLElement, on: KnobEvents) {
  let t: Transmission;
  let at = { x: GX[1], y: GM };
  let anim: Animation | null = null;
  const q = (s: string) => host.querySelector(s) as SVGElement;

  function build(tr: Transmission) {
    t = tr;
    anim?.cancel();
    anim = null;
    at = { x: GX[1], y: GM };
    const txt = (x: number, y: number, s: string, size = 11, fill: string = K[11], anchor = 'middle') => `<text x="${x}" y="${y}" ${MONO} font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;
    const slots = `M${GX[0]} ${GM}H${GX[2]}` + GX.map((x) => `M${x} ${GT}V${GB}`).join('');
    host.innerHTML = `<svg viewBox="0 0 280 440" role="img" aria-label="Shift pattern and shift knob">
      ${txt(140, 20, 'SHIFT PATTERN · FROM ABOVE', 11, K[10])}
      <path d="${slots}" fill="none" stroke="${K[5]}" stroke-width="16" stroke-linecap="round"/>
      <path d="${slots}" fill="none" stroke="${K[0]}" stroke-width="10" stroke-linecap="round"/>
      ${t.gate.map((pair, i) => pair.map((m, j) => `<g class="skGate" data-m="${m}"><rect x="${GX[i] - 34}" y="${j ? GB - 14 : GT - 36}" width="68" height="50" fill="transparent"/>${txt(GX[i], j ? GB + 26 : GT - 16, mainGear(t, m).lever, 14, K[12])}</g>`).join('')).join('')}
      <circle class="skDot" cx="0" cy="0" r="11" fill="${K[14]}" stroke="${LIVE}" stroke-width="3" style="transform:translate(${at.x}px,${at.y}px)"/>
      <line x1="16" x2="264" y1="198" y2="198" stroke="${K[4]}"/>
      ${txt(140, 220, 'KNOB · FROM THE LEFT', 11, K[10])}
      ${txt(16, 430, '◂ front', 10, K[10], 'start')}
      <g class="skStick">
        <path d="M143 440L148 352H172L177 440Z" fill="${K[5]}"/>
        <path d="M112 256Q116 238 146 236H182Q214 240 214 276Q214 318 186 344L180 356H140L132 342Q108 318 108 284Z" fill="${K[3]}" stroke="${K[8]}" stroke-width="2"/>
        <g class="skHit" data-k="range">
          <rect x="60" y="248" width="52" height="108" fill="transparent"/>
          <rect x="94" y="262" width="14" height="72" fill="${K[1]}" stroke="${K[6]}"/>
          <rect class="skRange" x="82" y="288" width="34" height="20" fill="${K[8]}" stroke="${K[14]}" stroke-width="1.5"/>
        </g>
        ${txt(76, 276, 'HIGH', 11, K[10], 'end').replace('<text', '<text class="skHi"')}
        ${txt(76, 330, 'LOW', 11, K[10], 'end').replace('<text', '<text class="skLo"')}
        ${t.id === '10' ? '' : `<g class="skHit" data-k="split">
          <rect x="128" y="264" width="80" height="46" fill="transparent"/>
          <rect x="134" y="278" width="68" height="22" fill="${K[1]}" stroke="${K[6]}"/>
          <rect class="skSplit" x="155" y="275" width="26" height="28" fill="${K[8]}" stroke="${K[14]}" stroke-width="1.5"/>
        </g>
        ${txt(142, 268, 'H', 11, K[10]).replace('<text', '<text class="skH"')}
        ${txt(194, 268, 'L', 11, K[10]).replace('<text', '<text class="skL"')}
        ${txt(168, 322, 'SPLITTER', 9, K[10])}`}
        ${txt(76, 304, 'RANGE', 9, K[10], 'end')}
      </g></svg>`;
  }

  /** Where the lever sits for a main box gear; null = the middle of the neutral gate. */
  function spot(m: MainGearId | null) {
    const i = t.gate.findIndex((p) => p.includes(m!));
    return i < 0 ? null : { x: GX[i], y: t.gate[i][0] === m ? GT : GB };
  }

  function set(m: MainGearId | null, range: Range, split: Split | null) {
    // neutral keeps the lever in the gate it came out of, so the next move goes across and in
    const to = spot(m) ?? { x: at.x, y: GM };
    if (to.x !== at.x || to.y !== at.y) {
      const css = (p: { x: number; y: number }) => ({ transform: `translate(${p.x}px,${p.y}px)` });
      const dot = q('.skDot');
      // follow the slots: back to the neutral line, across, then into the gate
      const path = to.x === at.x ? [at, to] : [at, { x: at.x, y: GM }, { x: to.x, y: GM }, to];
      anim?.cancel();
      dot.style.transform = css(to).transform;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) anim = dot.animate(path.map(css), { duration: to.x === at.x ? 350 : 650, easing: 'ease-in-out' });
      at = to;
    }
    const lean = to.y === GT ? -7 : to.y === GB ? 7 : 0;
    q('.skStick').style.transform = `rotate(${lean}deg)`;
    q('.skRange').style.transform = `translateY(${range === 'high' ? -24 : 24}px)`;
    const lamp = (sel: string, yes: boolean) => q(sel)?.setAttribute('fill', yes ? SIGNAL.blue.lt : K[8]);
    lamp('.skHi', range === 'high');
    lamp('.skLo', range === 'low');
    if (split) {
      q('.skSplit').style.transform = `translateX(${split === 'high' ? -19 : 19}px)`;
      lamp('.skH', split === 'high');
      lamp('.skL', split === 'low');
    }
    host.querySelectorAll<SVGElement>('.skGate').forEach((g) => g.querySelector('text')!.setAttribute('fill', g.dataset.m === m ? SIGNAL.blue.lt : K[12]));
  }

  host.addEventListener('click', (ev) => {
    const e = ev.target as Element;
    const gate = e.closest<SVGElement>('.skGate');
    const hit = e.closest<SVGElement>('.skHit');
    if (gate) on.gate(gate.dataset.m as MainGearId);
    else if (hit?.dataset.k === 'range') on.range();
    else if (hit) on.split();
  });
  return { build, set };
}
