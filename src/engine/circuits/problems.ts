// Practice problem generator for the Circuits page: Ohm's law, Watt's law, series, parallel, series-parallel,
// voltage drop, fuse sizing and sensor dividers, framed as truck jobs. Seeded, so a problem set can be repeated
// (and tested). Each problem carries its answer, a tolerance and a worked solution.
import { Rng } from '../rng';

export type ProblemKind = 'ohm' | 'watt' | 'series' | 'parallel' | 'seriesParallel' | 'vdrop' | 'fuse' | 'divider' | 'bank';

export interface Problem {
  kind: ProblemKind;
  topic: string;
  q: string;
  answer: number;
  unit: string;
  /** Accepted error as a fraction of the answer. */
  tol: number;
  steps: string[];
  /** Values a test can feed to the circuit solver to check the answer. */
  given: Record<string, number>;
}

export const PROBLEM_KINDS: [ProblemKind, string][] = [
  ['ohm', "Ohm's law"], ['watt', "Watt's law"], ['series', 'Series'], ['parallel', 'Parallel'], ['seriesParallel', 'Series-parallel'],
  ['vdrop', 'Voltage drop'], ['fuse', 'Fuse sizing'], ['divider', 'Sensor divider'], ['bank', 'Batteries'],
];

const pick = <T>(r: Rng, a: readonly T[]) => r.pick(a);
const fmt = (n: number, d = 2) => {
  const a = Math.abs(n);
  const s = a >= 100 ? n.toFixed(0) : a >= 10 ? n.toFixed(1) : n.toFixed(d);
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
};
const SYS = [12, 12.6, 13.8, 24, 27.6] as const;
const STD_FUSES = [5, 7.5, 10, 15, 20, 25, 30, 40];

function ohm(r: Rng): Problem {
  const which = pick(r, ['I', 'R', 'V'] as const);
  const V = pick(r, SYS), R = pick(r, [0.5, 1.2, 2, 2.4, 3, 4, 6, 8, 12, 24, 48, 85, 120]);
  const I = V / R;
  const load = R <= 1.2 ? 'a starter solenoid pull-in winding' : R <= 4 ? 'a headlamp' : R >= 80 ? 'a relay coil' : 'a heater element';
  if (which === 'I') return { kind: 'ohm', topic: "Ohm's law", q: `${load[0].toUpperCase() + load.slice(1)} has a resistance of ${fmt(R)} Ω and is fed ${fmt(V)} V. What current does it draw?`, answer: I, unit: 'A', tol: 0.03, steps: ['I = V ÷ R', `I = ${fmt(V)} ÷ ${fmt(R)}`, `I = ${fmt(I, 3)} A`], given: { V, R } };
  if (which === 'R') return { kind: 'ohm', topic: "Ohm's law", q: `With ${fmt(V)} V applied, ${load} draws ${fmt(I, 3)} A. What is its resistance?`, answer: R, unit: 'Ω', tol: 0.03, steps: ['R = V ÷ I', `R = ${fmt(V)} ÷ ${fmt(I, 3)}`, `R = ${fmt(R)} Ω`], given: { V, R } };
  return { kind: 'ohm', topic: "Ohm's law", q: `${fmt(I, 3)} A flows through a ${fmt(R)} Ω resistance. What voltage is across it?`, answer: V, unit: 'V', tol: 0.03, steps: ['V = I × R', `V = ${fmt(I, 3)} × ${fmt(R)}`, `V = ${fmt(V)} V`], given: { V, R } };
}

function watt(r: Rng): Problem {
  const which = pick(r, ['I', 'P', 'R'] as const);
  const V = pick(r, [12, 12.8, 13.5, 24, 28]);
  const W = pick(r, [5, 21, 27, 35, 55, 70, 100, 150, 300, 1500]);
  const I = W / V, R = (V * V) / W;
  const what = W >= 1000 ? 'An engine block heater element' : W >= 150 ? 'A cab heater fan' : W >= 50 ? 'A halogen headlamp' : W >= 20 ? 'A stop lamp bulb' : 'A marker lamp';
  if (which === 'I') return { kind: 'watt', topic: "Watt's law", q: `${what} is rated ${W} W at ${fmt(V)} V. What current does it draw?`, answer: I, unit: 'A', tol: 0.03, steps: ['P = V × I, so I = P ÷ V', `I = ${W} ÷ ${fmt(V)}`, `I = ${fmt(I, 3)} A`], given: { V, W } };
  if (which === 'R') return { kind: 'watt', topic: "Watt's law", q: `${what} is rated ${W} W at ${fmt(V)} V. What is its hot (operating) resistance?`, answer: R, unit: 'Ω', tol: 0.03, steps: ['P = V² ÷ R, so R = V² ÷ P', `R = ${fmt(V)}² ÷ ${W} = ${fmt(V * V)} ÷ ${W}`, `R = ${fmt(R, 3)} Ω`], given: { V, W } };
  return { kind: 'watt', topic: "Watt's law", q: `A load on a ${fmt(V)} V circuit draws ${fmt(I, 3)} A. How much power does it use?`, answer: W, unit: 'W', tol: 0.03, steps: ['P = V × I', `P = ${fmt(V)} × ${fmt(I, 3)}`, `P = ${fmt(W)} W`], given: { V, W } };
}

function series(r: Rng): Problem {
  const V = pick(r, [12, 24]);
  const R = [pick(r, [1, 2, 3]), pick(r, [2, 4, 5, 6]), pick(r, [3, 6, 8, 10])];
  const Rt = R[0] + R[1] + R[2], I = V / Rt;
  const which = pick(r, ['I', 'V2', 'Rt'] as const);
  const q0 = `Three resistances are in series across a ${V} V supply: R1 = ${R[0]} Ω, R2 = ${R[1]} Ω, R3 = ${R[2]} Ω.`;
  if (which === 'Rt') return { kind: 'series', topic: 'Series', q: `${q0} What is the total resistance?`, answer: Rt, unit: 'Ω', tol: 0.02, steps: ['Series: Rt = R1 + R2 + R3', `Rt = ${R[0]} + ${R[1]} + ${R[2]} = ${Rt} Ω`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
  if (which === 'I') return { kind: 'series', topic: 'Series', q: `${q0} What current flows?`, answer: I, unit: 'A', tol: 0.03, steps: [`Rt = ${R[0]} + ${R[1]} + ${R[2]} = ${Rt} Ω`, `I = V ÷ Rt = ${V} ÷ ${Rt}`, `I = ${fmt(I, 3)} A (the same through every resistor)`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
  return { kind: 'series', topic: 'Series', q: `${q0} What voltage is dropped across R2?`, answer: I * R[1], unit: 'V', tol: 0.03, steps: [`Rt = ${Rt} Ω, I = ${V} ÷ ${Rt} = ${fmt(I, 3)} A`, `V2 = I × R2 = ${fmt(I, 3)} × ${R[1]}`, `V2 = ${fmt(I * R[1])} V`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
}

function parallel(r: Rng): Problem {
  const V = pick(r, [12, 12.6, 24]);
  const R = [pick(r, [2, 3, 4, 6]), pick(r, [4, 6, 8, 12]), pick(r, [6, 12, 24])];
  const Rt = 1 / (1 / R[0] + 1 / R[1] + 1 / R[2]);
  const which = pick(r, ['Rt', 'It', 'I2'] as const);
  const q0 = `Three loads are in parallel on a ${V} V circuit: ${R[0]} Ω, ${R[1]} Ω and ${R[2]} Ω.`;
  if (which === 'Rt') return { kind: 'parallel', topic: 'Parallel', q: `${q0} What is the total resistance?`, answer: Rt, unit: 'Ω', tol: 0.03, steps: ['1/Rt = 1/R1 + 1/R2 + 1/R3', `1/Rt = 1/${R[0]} + 1/${R[1]} + 1/${R[2]} = ${fmt(1 / Rt, 4)}`, `Rt = ${fmt(Rt, 3)} Ω (less than the smallest branch)`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
  if (which === 'I2') return { kind: 'parallel', topic: 'Parallel', q: `${q0} What current flows in the ${R[1]} Ω branch?`, answer: V / R[1], unit: 'A', tol: 0.03, steps: ['Each parallel branch has the full supply voltage', `I2 = ${V} ÷ ${R[1]}`, `I2 = ${fmt(V / R[1], 3)} A`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
  return { kind: 'parallel', topic: 'Parallel', q: `${q0} What total current does the fuse carry?`, answer: V / Rt, unit: 'A', tol: 0.03, steps: [`Branch currents: ${V}÷${R[0]} = ${fmt(V / R[0], 3)} A, ${V}÷${R[1]} = ${fmt(V / R[1], 3)} A, ${V}÷${R[2]} = ${fmt(V / R[2], 3)} A`, `It = sum of branches = ${fmt(V / Rt, 3)} A`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
}

function seriesParallel(r: Rng): Problem {
  const V = pick(r, [12, 24]);
  const R1 = pick(r, [1, 2, 3, 4]);
  const R2 = pick(r, [4, 6, 8, 12]), R3 = pick(r, [4, 6, 12, 24]);
  const Rp = (R2 * R3) / (R2 + R3), Rt = R1 + Rp, I = V / Rt;
  const which = pick(r, ['Rt', 'I', 'Vp'] as const);
  const q0 = `R1 = ${R1} Ω is in series with a parallel pair, R2 = ${R2} Ω and R3 = ${R3} Ω, across ${V} V.`;
  const s0 = [`Parallel pair: Rp = (R2 × R3) ÷ (R2 + R3) = (${R2} × ${R3}) ÷ ${R2 + R3} = ${fmt(Rp, 3)} Ω`, `Rt = R1 + Rp = ${R1} + ${fmt(Rp, 3)} = ${fmt(Rt, 3)} Ω`];
  if (which === 'Rt') return { kind: 'seriesParallel', topic: 'Series-parallel', q: `${q0} What is the total resistance?`, answer: Rt, unit: 'Ω', tol: 0.03, steps: s0, given: { V, R1, R2, R3 } };
  if (which === 'I') return { kind: 'seriesParallel', topic: 'Series-parallel', q: `${q0} What current flows through R1?`, answer: I, unit: 'A', tol: 0.03, steps: [...s0, `I = V ÷ Rt = ${V} ÷ ${fmt(Rt, 3)} = ${fmt(I, 3)} A`], given: { V, R1, R2, R3 } };
  return { kind: 'seriesParallel', topic: 'Series-parallel', q: `${q0} What voltage is across the parallel pair?`, answer: I * Rp, unit: 'V', tol: 0.03, steps: [...s0, `I = ${V} ÷ ${fmt(Rt, 3)} = ${fmt(I, 3)} A`, `Vp = I × Rp = ${fmt(I, 3)} × ${fmt(Rp, 3)} = ${fmt(I * Rp)} V`], given: { V, R1, R2, R3 } };
}

function vdrop(r: Rng): Problem {
  const which = pick(r, ['R', 'V', 'lamp'] as const);
  const I = pick(r, [4, 5, 8, 10, 15, 20, 150, 400]);
  const big = I >= 100;
  if (which === 'V') {
    const R = big ? pick(r, [0.001, 0.002, 0.003]) : pick(r, [0.05, 0.1, 0.2, 0.3]);
    return { kind: 'vdrop', topic: 'Voltage drop', q: `A ${big ? 'starter ground cable' : 'corroded connector'} has ${fmt(R * 1000)} mΩ of resistance and carries ${I} A. What voltage does it drop?`, answer: I * R, unit: 'V', tol: 0.03, steps: ['V = I × R', `V = ${I} × ${R}`, `V = ${fmt(I * R, 3)} V`], given: { I, R } };
  }
  if (which === 'R') {
    const Vd = big ? pick(r, [0.3, 0.5, 0.8, 1.2]) : pick(r, [0.4, 0.8, 1.5, 2.2]);
    return { kind: 'vdrop', topic: 'Voltage drop', q: `During a test the ${big ? 'positive cable to the starter' : 'ground side of a work lamp'} drops ${Vd} V while carrying ${I} A. How much resistance is in that path? (answer in ohms)`, answer: Vd / I, unit: 'Ω', tol: 0.03, steps: ['R = V ÷ I', `R = ${Vd} ÷ ${I}`, `R = ${fmt(Vd / I, 4)} Ω (${fmt((Vd / I) * 1000)} mΩ)`], given: { Vd, I } };
  }
  const Vs = 12.6, Rl = pick(r, [2.4, 3, 4]), Rbad = pick(r, [0.3, 0.5, 0.8, 1]);
  const It = Vs / (Rl + Rbad);
  return { kind: 'vdrop', topic: 'Voltage drop', q: `A ${Rl} Ω lamp is fed from a ${Vs} V battery through a ground connection that has corroded to ${Rbad} Ω. What voltage does the lamp actually get?`, answer: It * Rl, unit: 'V', tol: 0.03, steps: [`Series: Rt = ${Rl} + ${Rbad} = ${fmt(Rl + Rbad)} Ω`, `I = ${Vs} ÷ ${fmt(Rl + Rbad)} = ${fmt(It, 3)} A`, `Lamp V = I × R = ${fmt(It, 3)} × ${Rl} = ${fmt(It * Rl)} V (the ground drops the other ${fmt(It * Rbad)} V)`], given: { Vs, Rl, Rbad } };
}

function fuse(r: Rng): Problem {
  const V = pick(r, [12, 24]);
  const loads = [pick(r, [55, 65]), pick(r, [27, 35]), pick(r, [5, 10, 21])];
  const n = pick(r, [2, 3]);
  const used = loads.slice(0, n);
  const P = used.reduce((a, b) => a + b, 0), I = P / V;
  // common practice: about 125 % of continuous load, next standard size up
  const need = I * 1.25, size = STD_FUSES.find((f) => f >= need) || 40;
  return { kind: 'fuse', topic: 'Fuse sizing', q: `A ${V} V circuit feeds ${used.map((w) => `a ${w} W lamp`).join(' and ')} in parallel. What is the total current? (A fuse is then chosen at about 125 % of this: here the ${size} A size.)`, answer: I, unit: 'A', tol: 0.03, steps: [`Total power = ${used.join(' + ')} = ${P} W`, `I = P ÷ V = ${P} ÷ ${V} = ${fmt(I, 3)} A`, `125 % = ${fmt(need, 3)} A, next standard fuse = ${size} A. The fuse protects the wire, so the wire must also be rated for it.`], given: { V, P } };
}

function divider(r: Rng): Problem {
  const Rp = pick(r, [1000, 2490, 4700, 10000]);
  const Rs = pick(r, [200, 470, 1000, 2490, 4700, 10000]);
  const Vs = (5 * Rs) / (Rp + Rs);
  return { kind: 'divider', topic: 'Sensor divider', q: `An ECM feeds 5 V through a ${fmt(Rp)} Ω pull-up resistor to a temperature sensor that reads ${fmt(Rs)} Ω to ground right now. What signal voltage does the ECM see?`, answer: Vs, unit: 'V', tol: 0.03, steps: ['Voltage divider: Vsig = Vref × Rsensor ÷ (Rpull-up + Rsensor)', `Vsig = 5 × ${Rs} ÷ (${Rp} + ${Rs})`, `Vsig = ${fmt(Vs, 3)} V. A hotter engine lowers Rsensor (NTC) and the voltage.`], given: { Rp, Rs } };
}

function bank(r: Rng): Problem {
  const n = pick(r, [2, 3, 4]);
  const ah = pick(r, [100, 120, 160]);
  const cca = pick(r, [800, 925, 1000, 1150]);
  const which = pick(r, ['ser', 'cca'] as const);
  if (which === 'ser') return { kind: 'bank', topic: 'Batteries', q: `Two 12.6 V batteries are wired in series for a 24 V starting system. Each is rated ${ah} Ah. What voltage does the pair give?`, answer: 25.2, unit: 'V', tol: 0.02, steps: ['Series: voltages add, capacity (Ah) stays the same', '12.6 + 12.6 = 25.2 V, still ' + ah + ' Ah'], given: { n: 2 } };
  return { kind: 'bank', topic: 'Batteries', q: `${n} identical 12 V batteries rated ${cca} CCA each are connected in parallel. What cold cranking amps does the bank give?`, answer: n * cca, unit: 'A', tol: 0.01, steps: ['Parallel: voltage stays 12 V, current capacity adds', `${n} × ${cca} = ${n * cca} CCA`], given: { n, cca } };
}

const GEN: Record<ProblemKind, (r: Rng) => Problem> = { ohm, watt, series, parallel, seriesParallel, vdrop, fuse, divider, bank };

/** One problem of the given kind (or any kind) from a seed. */
export function makeProblem(seed: number, kind?: ProblemKind): Problem {
  const r = new Rng(seed);
  const k = kind || r.pick(PROBLEM_KINDS.map((x) => x[0]));
  return GEN[k](r);
}

/** Check a student's answer within the problem's tolerance (relative, so milliohm answers work too). */
export function checkAnswer(p: Problem, given: number): boolean {
  if (!Number.isFinite(given)) return false;
  return Math.abs(given - p.answer) <= Math.max(p.tol * Math.abs(p.answer), 1e-6);
}
