// Ohm's law workbench on the Circuits page: a "know any two" E-I-R-P calculator that shows its working, and an
// E–I graph with what-if buttons that shows why current follows voltage in a resistor but not in a lamp filament.
// All maths comes from src/engine/circuits/ohm.ts.
import { circuits as C } from '../engine';

type K = C.OhmKey;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Prefix choices per quantity: [label, multiplier]. */
const PREFIX: Record<K, [string, number][]> = {
  E: [['V', 1], ['mV', 1e-3], ['kV', 1e3]],
  I: [['A', 1], ['mA', 1e-3]],
  R: [['Ω', 1], ['mΩ', 1e-3], ['kΩ', 1e3], ['MΩ', 1e6]],
  P: [['W', 1], ['mW', 1e-3], ['kW', 1e3]],
};
const KEYS: K[] = ['E', 'I', 'R', 'P'];
const SUB: Record<K, string> = { E: 'volts · electromotive force', I: 'amps · current', R: 'ohms · resistance', P: 'watts · power' };

/** Truck examples for the calculator: two known values each, in base units. */
const PRESETS: { label: string; v: Partial<Record<K, [number, number]>> }[] = [
  { label: '55 W headlamp at 12.8 V', v: { E: [12.8, 1], P: [55, 1] } },
  { label: 'Relay coil 85 Ω on 12.6 V', v: { E: [12.6, 1], R: [85, 1] } },
  { label: 'Starter: 9.6 V cranking, 600 A', v: { E: [9.6, 1], I: [600, 1] } },
  { label: '24 V glow plug, 2.2 Ω', v: { E: [24, 1], R: [2.2, 1] } },
  { label: 'Corroded ground: 0.8 V at 15 A', v: { E: [0.8, 1], I: [15, 1] } },
  { label: 'Sensor: 5 V ref, 2 mA', v: { E: [5, 1], I: [2, 1e-3] } },
  { label: 'Starter cable: 1.5 mΩ at 600 A', v: { R: [1.5, 1e-3], I: [600, 1] } },
  { label: '1,500 W block heater on 120 V', v: { E: [120, 1], P: [1500, 1] } },
];

const G = { E: 12.6, R: 6, lamp: true, msg: '' };
const LAMP_W = 55, LAMP_V = 12.8;

export function mountOhmBench(after: HTMLElement): void {
  const sec = document.createElement('section');
  sec.className = 'panel';
  sec.id = 'ck-ohm';
  sec.style.setProperty('--c', 'var(--amber)');
  sec.innerHTML = `
  <h2>Ohm's law workbench · E, I, R and P</h2>
  <p class="ckIntro">Ohm's law is written <b>E = I × R</b>. <b>E</b> is voltage, from <i>electromotive force</i>, the push a battery or alternator makes; its unit is the volt (V). <b>I</b> is current, from <i>intensity</i>, in amps (A). <b>R</b> is resistance in ohms (Ω). Add <b>P</b>, power in watts (W), and any two of the four give you the other two.</p>
  <div class="row r2">
    <div>
      <h3>Know any two, find the rest</h3>
      <div class="ckWh" id="ckWh">${KEYS.map((k) => `<div class="ckWhK" data-k="${k}"><div class="ckWhL"><b>${k}</b><small>${SUB[k]}</small></div>
        <div class="bar"><input type="number" inputmode="decimal" min="0" step="any" id="ckWh_${k}" aria-label="${C.OHM_NAMES[k]}"><select id="ckWhU_${k}" aria-label="${C.OHM_NAMES[k]} unit">${PREFIX[k].map(([l, m]) => `<option value="${m}">${l}</option>`).join('')}</select></div>
        <div class="ckWhV" id="ckWhV_${k}">—</div></div>`).join('')}</div>
      <div class="bar" style="margin-top:8px"><button id="ckWhClr">Clear</button><select id="ckWhPre" aria-label="Truck example"><option value="">Truck examples…</option>${PRESETS.map((p, i) => `<option value="${i}">${esc(p.label)}</option>`).join('')}</select></div>
      <div class="ckWhOut" id="ckWhOut"></div>
    </div>
    <div>
      <h3>E–I graph · current follows voltage</h3>
      <svg id="ckGr" class="tek-screen" viewBox="0 0 480 290" role="img" aria-label="Graph of current against voltage for the chosen resistance"></svg>
      <div class="ckCtl">
        <div class="ckP"><div class="lab">E · voltage <b id="ckGrE"></b></div><input type="range" id="ckGrEi" min="0" max="30" step="0.1"></div>
        <div class="ckP"><div class="lab">R · resistance <b id="ckGrR"></b></div><input type="range" id="ckGrRi" min="0.5" max="24" step="0.1"></div>
      </div>
      <div class="bar" style="margin-top:8px" id="ckGrWhat"><span class="lab" style="margin-right:4px">What if</span><button data-w="E2">E × 2</button><button data-w="Eh">E ÷ 2</button><button data-w="R2">R × 2</button><button data-w="Rh">R ÷ 2</button></div>
      <div class="ckOut" id="ckGrOut"></div>
      <div class="small ckNote" id="ckGrMsg"></div>
      <label class="small ckChk"><input type="checkbox" id="ckGrLamp" checked> Show a real 55 W headlamp filament (not a straight line)</label>
    </div>
  </div>`;
  after.insertAdjacentElement('afterend', sec);

  const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
  // ---------- calculator ----------
  function solve(): void {
    const known: Partial<Record<K, number>> = {};
    for (const k of KEYS) {
      const raw = $(`ckWh_${k}`).value.trim();
      if (raw !== '') known[k] = Number(raw) * Number($(`ckWhU_${k}`).value);
    }
    const n = Object.keys(known).length;
    const out = document.getElementById('ckWhOut')!;
    const r = C.ohmSolve(known);
    for (const k of KEYS) {
      const box = document.getElementById(`ckWhV_${k}`)!;
      const given = known[k] !== undefined;
      box.textContent = r ? C.eng(r[k], C.OHM_UNITS[k]) : given ? C.eng(known[k]!, C.OHM_UNITS[k]) : '—';
      box.className = 'ckWhV' + (r && !given ? ' new' : '');
    }
    if (n < 2) { out.innerHTML = `<p class="small">Type any two values. ${n ? 'One more to go.' : ''}</p>`; return; }
    if (n > 2) { out.innerHTML = '<p class="small ckNote">Give exactly two values: clear the others.</p>'; return; }
    if (!r) { out.innerHTML = '<p class="small ckNote">Values must be greater than zero.</p>'; return; }
    const hot = r.P > 0 ? heatNote(r) : '';
    out.innerHTML = `<ol class="ckSteps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>${hot}`;
  }
  function heatNote(r: C.OhmResult): string {
    const i12 = r.E > 0 && r.E < 16 ? `On a 24 V system the same resistance would draw ${C.eng((r.E * 2) / r.R, 'A')} and make ${C.eng((4 * r.E * r.E) / r.R, 'W')}: twice the current, four times the heat.` : '';
    return i12 ? `<p class="small" style="margin-top:8px">${esc(i12)}</p>` : '';
  }
  const wh = document.getElementById('ckWh')!;
  wh.addEventListener('input', solve);
  wh.addEventListener('change', solve);
  document.getElementById('ckWhClr')!.addEventListener('click', () => { KEYS.forEach((k) => { $(`ckWh_${k}`).value = ''; $(`ckWhU_${k}`).value = '1'; }); ($('ckWhPre') as unknown as HTMLSelectElement).value = ''; solve(); });
  $('ckWhPre').addEventListener('change', () => {
    const p = PRESETS[Number($('ckWhPre').value)];
    if (!p) return;
    for (const k of KEYS) {
      const v = p.v[k];
      $(`ckWh_${k}`).value = v ? String(v[0]) : '';
      $(`ckWhU_${k}`).value = String(v ? v[1] : 1);
    }
    solve();
  });
  solve();

  // ---------- graph ----------
  const X0 = 52, X1 = 466, Y0 = 250, Y1 = 30, EMAX = 30;
  function niceMax(v: number): number {
    const steps = [1, 2, 2.5, 5, 10];
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    return (steps.find((s) => s * p >= v) || 10) * p;
  }
  function graph(): void {
    const { E, R } = G;
    const I = E / R, P = E * I;
    const imax = niceMax(Math.max(EMAX / R, G.lamp ? 5 : 1));
    const x = (e: number) => X0 + (e / EMAX) * (X1 - X0);
    const y = (i: number) => Y0 - (Math.min(i, imax) / imax) * (Y0 - Y1);
    let h = '';
    for (let k = 0; k <= 6; k++) {
      const e = k * 5;
      h += `<path class="ckRcGrid${k ? ' dash' : ''}" d="M${x(e)} ${Y0} V${Y1}"/><text class="ckRcT" x="${x(e)}" y="${Y0 + 14}" text-anchor="middle">${e}</text>`;
    }
    for (let k = 0; k <= 4; k++) {
      const i = (imax * k) / 4;
      h += `<path class="ckRcGrid${k ? ' dash' : ''}" d="M${X0} ${y(i)} H${X1}"/><text class="ckRcT" x="${X0 - 6}" y="${y(i) + 3}" text-anchor="end">${Number(i.toPrecision(3))}</text>`;
    }
    h += `<text class="ckRcT" x="${X1}" y="${Y0 + 30}" text-anchor="end">E · volts</text><text class="ckRcT" x="${X0 - 40}" y="${Y1 - 14}">I · amps</text>`;
    h += `<rect class="ckGrSys" x="${x(11.5)}" y="${Y1}" width="${x(14.6) - x(11.5)}" height="${Y0 - Y1}"/><rect class="ckGrSys" x="${x(23)}" y="${Y1}" width="${x(29.2) - x(23)}" height="${Y0 - Y1}"/>`;
    h += `<text class="ckRcT" x="${x(13)}" y="${Y0 - 8}" text-anchor="middle">12 V</text><text class="ckRcT" x="${x(26.1)}" y="${Y0 - 8}" text-anchor="middle">24 V</text>`;
    const line = (r: number, cls: string, lab: string, at: number) => {
      const eEnd = Math.min(EMAX, imax * r);
      const lx = x(eEnd), ly = y(eEnd / r), tx = x(eEnd * at), ty = y((eEnd * at) / r);
      return `<path class="${cls}" d="M${x(0)} ${y(0)} L${lx} ${ly}"/><text class="ckGrLab ${cls}" x="${tx + 7}" y="${ty + 12}">${lab}</text>`;
    };
    h += line(R * 2, 'ckGrGhost', `${fmtR(R * 2)} Ω`, 0.9) + line(R / 2, 'ckGrGhost', `${fmtR(R / 2)} Ω`, 0.9);
    if (G.lamp) {
      let d = '';
      for (let e = 0; e <= 14.4; e += 0.3) d += `${d ? 'L' : 'M'}${x(e).toFixed(1)} ${y(C.lampAmps(e, LAMP_W, LAMP_V)).toFixed(1)} `;
      h += `<path class="ckGrLamp" d="${d}"/><text class="ckGrLab ckGrLamp" x="${x(14.6)}" y="${y(C.lampAmps(14.4, LAMP_W, LAMP_V)) - 6}">lamp</text>`;
    }
    h += line(R, 'ckGrMain', `R = ${fmtR(R)} Ω`, 0.7);
    h += `<path class="ckGrDrop" d="M${x(E)} ${Y0} V${y(I)} H${X0}"/><circle class="ckGrPt" cx="${x(E)}" cy="${y(I)}" r="5"/>`;
    if (I > imax) h += `<text class="ckWarn" x="${X1}" y="${Y1 + 26}" text-anchor="end">I = ${C.eng(I, 'A')} · off scale</text>`;
    document.getElementById('ckGr')!.innerHTML = h;
    document.getElementById('ckGrE')!.textContent = `${E.toFixed(1)} V`;
    document.getElementById('ckGrR')!.textContent = `${fmtR(R)} Ω`;
    $('ckGrEi').value = String(E);
    $('ckGrRi').value = String(R);
    const lampI = C.lampAmps(E, LAMP_W, LAMP_V);
    document.getElementById('ckGrOut')!.innerHTML = `<span><b>${C.eng(E, 'V')}</b>E</span><span><b>${C.eng(I, 'A')}</b>I = E ÷ R</span><span><b>${C.eng(R, 'Ω')}</b>R</span><span><b class="${P > 300 ? 'bad' : ''}">${C.eng(P, 'W')}</b>P = E × I</span>`
      + (G.lamp && E > 0 && E <= 14.4 ? `<span><b>${C.eng(lampI, 'A')}</b>lamp at ${E.toFixed(1)} V · ${C.eng(E / lampI, 'Ω')}</span>` : '');
    document.getElementById('ckGrMsg')!.textContent = G.msg;
  }
  const fmtR = (r: number) => Number(r.toPrecision(3)).toString();
  $('ckGrEi').addEventListener('input', () => { G.E = Number($('ckGrEi').value); G.msg = ''; graph(); });
  $('ckGrRi').addEventListener('input', () => { G.R = Number($('ckGrRi').value); G.msg = ''; graph(); });
  $('ckGrLamp').addEventListener('change', () => { G.lamp = $('ckGrLamp').checked; graph(); });
  document.getElementById('ckGrWhat')!.addEventListener('click', (e) => {
    const w = (e.target as HTMLElement).closest('button')?.dataset.w as 'E2' | 'Eh' | 'R2' | 'Rh' | undefined;
    if (!w) return;
    const r = C.whatIf(G.E, G.R, w);
    const nE = Math.min(30, Math.max(0, r.E)), nR = Math.min(24, Math.max(0.5, r.R));
    if (nE !== r.E || nR !== r.R) { G.msg = `That would take ${nE !== r.E ? 'E' : 'R'} off the slider. Try the opposite change first.`; graph(); return; }
    const x = (v: number) => (v >= 1 ? `× ${Number(v.toPrecision(3))}` : `÷ ${Number((1 / v).toPrecision(3))}`);
    const what = { E2: 'E doubled', Eh: 'E halved', R2: 'R doubled', Rh: 'R halved' }[w];
    G.E = nE; G.R = nR;
    G.msg = `${what}: current ${x(r.iRatio)}, power ${x(r.pRatio)}. ${w[0] === 'E' ? 'Same resistance, so current follows voltage and power follows its square.' : 'Same voltage, so current and power move opposite to resistance.'}`;
    graph();
  });
  graph();
}
