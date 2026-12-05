// Practice problem generator for the Circuits page: Ohm's law, Watt's law, series, parallel, series-parallel,
// voltage drop, fuse sizing and sensor dividers, framed as truck jobs. Seeded, so a problem set can be repeated
// (and tested). Each problem carries its answer, a tolerance and a worked solution.
import { Rng } from '../rng';
import { ohmSolve, OHM_NAMES, OHM_UNITS, type OhmKey } from './ohm';

export type ProblemKind = 'ohm' | 'wheel' | 'ratio' | 'units' | 'diag' | 'watt' | 'series' | 'parallel' | 'seriesParallel' | 'vdrop' | 'fuse' | 'divider' | 'bank';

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
  ['ohm', "Ohm's law"], ['wheel', 'E-I-R-P wheel'], ['ratio', 'What if?'], ['units', 'mA, kΩ, mΩ'], ['diag', "Ohm's law diagnosis"], ['watt', "Watt's law"], ['series', 'Series'], ['parallel', 'Parallel'], ['seriesParallel', 'Series-parallel'],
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
  if (which === 'I') return { kind: 'ohm', topic: "Ohm's law", q: `${load[0].toUpperCase() + load.slice(1)} has a resistance of ${fmt(R)} Ω and is fed ${fmt(V)} V. What current does it draw?`, answer: I, unit: 'A', tol: 0.03, steps: ['I = E ÷ R', `I = ${fmt(V)} ÷ ${fmt(R)}`, `I = ${fmt(I, 3)} A`], given: { V, R } };
  if (which === 'R') return { kind: 'ohm', topic: "Ohm's law", q: `With ${fmt(V)} V applied, ${load} draws ${fmt(I, 3)} A. What is its resistance?`, answer: R, unit: 'Ω', tol: 0.03, steps: ['R = E ÷ I', `R = ${fmt(V)} ÷ ${fmt(I, 3)}`, `R = ${fmt(R)} Ω`], given: { V, R } };
  return { kind: 'ohm', topic: "Ohm's law", q: `${fmt(I, 3)} A flows through a ${fmt(R)} Ω resistance. What voltage is across it?`, answer: V, unit: 'V', tol: 0.03, steps: ['E = I × R', `E = ${fmt(I, 3)} × ${fmt(R)}`, `E = ${fmt(V)} V`], given: { V, R } };
}

function watt(r: Rng): Problem {
  const which = pick(r, ['I', 'P', 'R'] as const);
  const V = pick(r, [12, 12.8, 13.5, 24, 28]);
  const W = pick(r, [5, 21, 27, 35, 55, 70, 100, 150, 300, 1500]);
  const I = W / V, R = (V * V) / W;
  const what = W >= 1000 ? 'An engine block heater element' : W >= 150 ? 'A cab heater fan' : W >= 50 ? 'A halogen headlamp' : W >= 20 ? 'A stop lamp bulb' : 'A marker lamp';
  if (which === 'I') return { kind: 'watt', topic: "Watt's law", q: `${what} is rated ${W} W at ${fmt(V)} V. What current does it draw?`, answer: I, unit: 'A', tol: 0.03, steps: ['P = E × I, so I = P ÷ E', `I = ${W} ÷ ${fmt(V)}`, `I = ${fmt(I, 3)} A`], given: { V, W } };
  if (which === 'R') return { kind: 'watt', topic: "Watt's law", q: `${what} is rated ${W} W at ${fmt(V)} V. What is its hot (operating) resistance?`, answer: R, unit: 'Ω', tol: 0.03, steps: ['P = E² ÷ R, so R = E² ÷ P', `R = ${fmt(V)}² ÷ ${W} = ${fmt(V * V)} ÷ ${W}`, `R = ${fmt(R, 3)} Ω`], given: { V, W } };
  return { kind: 'watt', topic: "Watt's law", q: `A load on a ${fmt(V)} V circuit draws ${fmt(I, 3)} A. How much power does it use?`, answer: W, unit: 'W', tol: 0.03, steps: ['P = E × I', `P = ${fmt(V)} × ${fmt(I, 3)}`, `P = ${fmt(W)} W`], given: { V, W } };
}

function series(r: Rng): Problem {
  const V = pick(r, [12, 24]);
  const R = [pick(r, [1, 2, 3]), pick(r, [2, 4, 5, 6]), pick(r, [3, 6, 8, 10])];
  const Rt = R[0] + R[1] + R[2], I = V / Rt;
  const which = pick(r, ['I', 'V2', 'Rt'] as const);
  const q0 = `Three resistances are in series across a ${V} V supply: R1 = ${R[0]} Ω, R2 = ${R[1]} Ω, R3 = ${R[2]} Ω.`;
  if (which === 'Rt') return { kind: 'series', topic: 'Series', q: `${q0} What is the total resistance?`, answer: Rt, unit: 'Ω', tol: 0.02, steps: ['Series: Rt = R1 + R2 + R3', `Rt = ${R[0]} + ${R[1]} + ${R[2]} = ${Rt} Ω`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
  if (which === 'I') return { kind: 'series', topic: 'Series', q: `${q0} What current flows?`, answer: I, unit: 'A', tol: 0.03, steps: [`Rt = ${R[0]} + ${R[1]} + ${R[2]} = ${Rt} Ω`, `I = E ÷ Rt = ${V} ÷ ${Rt}`, `I = ${fmt(I, 3)} A (the same through every resistor)`], given: { V, R1: R[0], R2: R[1], R3: R[2] } };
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
  if (which === 'I') return { kind: 'seriesParallel', topic: 'Series-parallel', q: `${q0} What current flows through R1?`, answer: I, unit: 'A', tol: 0.03, steps: [...s0, `I = E ÷ Rt = ${V} ÷ ${fmt(Rt, 3)} = ${fmt(I, 3)} A`], given: { V, R1, R2, R3 } };
  return { kind: 'seriesParallel', topic: 'Series-parallel', q: `${q0} What voltage is across the parallel pair?`, answer: I * Rp, unit: 'V', tol: 0.03, steps: [...s0, `I = ${V} ÷ ${fmt(Rt, 3)} = ${fmt(I, 3)} A`, `Vp = I × Rp = ${fmt(I, 3)} × ${fmt(Rp, 3)} = ${fmt(I * Rp)} V`], given: { V, R1, R2, R3 } };
}

function vdrop(r: Rng): Problem {
  const which = pick(r, ['R', 'V', 'lamp'] as const);
  const I = pick(r, [4, 5, 8, 10, 15, 20, 150, 400]);
  const big = I >= 100;
  if (which === 'V') {
    const R = big ? pick(r, [0.001, 0.002, 0.003]) : pick(r, [0.05, 0.1, 0.2, 0.3]);
    return { kind: 'vdrop', topic: 'Voltage drop', q: `A ${big ? 'starter ground cable' : 'corroded connector'} has ${fmt(R * 1000)} mΩ of resistance and carries ${I} A. What voltage does it drop?`, answer: I * R, unit: 'V', tol: 0.03, steps: ['E = I × R', `E = ${I} × ${R}`, `E = ${fmt(I * R, 3)} V`], given: { I, R } };
  }
  if (which === 'R') {
    const Vd = big ? pick(r, [0.3, 0.5, 0.8, 1.2]) : pick(r, [0.4, 0.8, 1.5, 2.2]);
    return { kind: 'vdrop', topic: 'Voltage drop', q: `During a test the ${big ? 'positive cable to the starter' : 'ground side of a work lamp'} drops ${Vd} V while carrying ${I} A. How much resistance is in that path? (answer in ohms)`, answer: Vd / I, unit: 'Ω', tol: 0.03, steps: ['R = E ÷ I', `R = ${Vd} ÷ ${I}`, `R = ${fmt(Vd / I, 4)} Ω (${fmt((Vd / I) * 1000)} mΩ)`], given: { Vd, I } };
  }
  const Vs = 12.6, Rl = pick(r, [2.4, 3, 4]), Rbad = pick(r, [0.3, 0.5, 0.8, 1]);
  const It = Vs / (Rl + Rbad);
  return { kind: 'vdrop', topic: 'Voltage drop', q: `A ${Rl} Ω lamp is fed from a ${Vs} V battery through a ground connection that has corroded to ${Rbad} Ω. What voltage does the lamp actually get?`, answer: It * Rl, unit: 'V', tol: 0.03, steps: [`Series: Rt = ${Rl} + ${Rbad} = ${fmt(Rl + Rbad)} Ω`, `I = ${Vs} ÷ ${fmt(Rl + Rbad)} = ${fmt(It, 3)} A`, `Lamp E = I × R = ${fmt(It, 3)} × ${Rl} = ${fmt(It * Rl)} V (the ground drops the other ${fmt(It * Rbad)} V)`], given: { Vs, Rl, Rbad } };
}

function fuse(r: Rng): Problem {
  const V = pick(r, [12, 24]);
  const loads = [pick(r, [55, 65]), pick(r, [27, 35]), pick(r, [5, 10, 21])];
  const n = pick(r, [2, 3]);
  const used = loads.slice(0, n);
  const P = used.reduce((a, b) => a + b, 0), I = P / V;
  // common practice: about 125 % of continuous load, next standard size up
  const need = I * 1.25, size = STD_FUSES.find((f) => f >= need) || 40;
  return { kind: 'fuse', topic: 'Fuse sizing', q: `A ${V} V circuit feeds ${used.map((w) => `a ${w} W lamp`).join(' and ')} in parallel. What is the total current? (A fuse is then chosen at about 125 % of this: here the ${size} A size.)`, answer: I, unit: 'A', tol: 0.03, steps: [`Total power = ${used.join(' + ')} = ${P} W`, `I = P ÷ E = ${P} ÷ ${V} = ${fmt(I, 3)} A`, `125 % = ${fmt(need, 3)} A, next standard fuse = ${size} A. The fuse protects the wire, so the wire must also be rated for it.`], given: { V, P } };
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

// Any two of E, I, R, P on a truck part, find one of the other two.
function wheel(r: Rng): Problem {
  const jobs: [string, number, number][] = [
    ['A 24 V glow plug', 24, 2.2], ['A heated mirror element', 13.5, 3.2], ['A trailer marker lamp', 13, 54], ['A 12 V cab heater element', 13.2, 1.1],
    ['A 24 V fuel heater', 26, 1.9], ['An HVAC blower on high', 13.8, 0.62], ['A sleeper inverter load', 12.4, 0.45], ['A seat heater pad', 13.4, 2.6],
  ];
  const [what, E, R] = pick(r, jobs);
  const pairs: [OhmKey, OhmKey][] = [['E', 'I'], ['E', 'R'], ['I', 'R'], ['E', 'P'], ['I', 'P'], ['P', 'R']];
  const [a, b] = pick(r, pairs);
  const all = ohmSolve({ E, R })!;
  const round = (k: OhmKey) => Number(all[k].toPrecision(3));
  const known: Partial<Record<OhmKey, number>> = { [a]: round(a), [b]: round(b) };
  const res = ohmSolve(known)!;
  const want = pick(r, (['E', 'I', 'R', 'P'] as OhmKey[]).filter((k) => k !== a && k !== b));
  const given = `${OHM_NAMES[a].toLowerCase()} ${known[a]} ${OHM_UNITS[a]} and ${OHM_NAMES[b].toLowerCase()} ${known[b]} ${OHM_UNITS[b]}`;
  return {
    kind: 'wheel', topic: 'E-I-R-P wheel', q: `${what} has ${given}. What is its ${OHM_NAMES[want].toLowerCase()} (${want})?`,
    answer: res[want], unit: OHM_UNITS[want], tol: 0.03, steps: [`Known: ${a} and ${b}. Pick the wheel formula for ${want} that uses only those two.`, ...res.steps.filter((x) => x.startsWith(want))],
    given: { [a]: known[a]!, [b]: known[b]! },
  };
}

// Proportional reasoning: change one thing, what happens to current or power?
function ratio(r: Rng): Problem {
  const which = pick(r, ['Rk', 'E24', 'Ik'] as const);
  if (which === 'Rk') {
    const E = pick(r, [12.6, 13.8, 25.2]), I = pick(r, [4, 6, 8, 12, 15]), k = pick(r, [1.5, 2, 3, 4]);
    return { kind: 'ratio', topic: 'What if?', q: `A ${E} V lamp circuit draws ${I} A. A corroded terminal makes the total circuit resistance ${k} times higher. With the same voltage, what current flows now?`, answer: I / k, unit: 'A', tol: 0.03,
      steps: ['E stays the same, so I = E ÷ R falls in proportion as R rises', `New I = ${I} ÷ ${k} = ${fmt(I / k, 3)} A`, 'Low current with full battery voltage points to added resistance somewhere in the loop.'], given: { E, I, k } };
  }
  if (which === 'E24') {
    const W = pick(r, [21, 27, 55, 70]);
    return { kind: 'ratio', topic: 'What if?', q: `A 12 V, ${W} W lamp is fitted to a 24 V truck by mistake. If its hot resistance stayed the same, how much power would it try to make?`, answer: W * 4, unit: 'W', tol: 0.03,
      steps: ['Same R, so P = E² ÷ R grows with the square of E', `E doubles, so P × 2² = ${W} × 4 = ${W * 4} W`, 'Four times the rating: the filament burns open almost at once.'], given: { W } };
  }
  const I = pick(r, [5, 10, 20, 40]), P = pick(r, [0.5, 1, 2, 4]), k = pick(r, [2, 3]);
  return { kind: 'ratio', topic: 'What if?', q: `A crimped splice makes ${P} W of heat carrying ${I} A. A bigger load is added and the splice now carries ${I * k} A. How much heat does it make?`, answer: P * k * k, unit: 'W', tol: 0.03,
    steps: ['The splice resistance is unchanged, so heat = I² × R grows with the square of current', `Current × ${k}, so heat × ${k * k}: ${P} × ${k * k} = ${fmt(P * k * k)} W`], given: { I, P, k } };
}

// Ohm's law with milli and kilo prefixes, the way meters and spec sheets show them.
function units(r: Rng): Problem {
  const which = pick(r, ['mA', 'kOhm', 'mOhm', 'mV'] as const);
  if (which === 'mA') {
    const E = pick(r, [5, 12, 24]), kR = pick(r, [1, 2.2, 4.7, 10]);
    const mA = E / kR;
    return { kind: 'units', topic: 'mA, kΩ, mΩ', q: `A ${kR} kΩ resistor in a module input has ${E} V across it. What current flows, in milliamps (mA)?`, answer: mA, unit: 'mA', tol: 0.03,
      steps: [`${kR} kΩ = ${kR * 1000} Ω`, `I = E ÷ R = ${E} ÷ ${kR * 1000} = ${fmt(E / (kR * 1000), 4)} A`, `× 1000 = ${fmt(mA, 3)} mA (volts ÷ kilohms gives milliamps directly)`], given: { E, kR } };
  }
  if (which === 'kOhm') {
    const E = 5, mA = pick(r, [0.5, 1, 2, 2.5, 4]);
    return { kind: 'units', topic: 'mA, kΩ, mΩ', q: `A sensor circuit draws ${mA} mA from a ${E} V reference. What is the circuit resistance, in kilohms (kΩ)?`, answer: E / mA, unit: 'kΩ', tol: 0.03,
      steps: [`${mA} mA = ${mA / 1000} A`, `R = E ÷ I = ${E} ÷ ${mA / 1000} = ${fmt(E / (mA / 1000))} Ω`, `= ${fmt(E / mA, 3)} kΩ`], given: { E, mA } };
  }
  if (which === 'mOhm') {
    const mR = pick(r, [0.5, 1, 1.5, 2, 3]), I = pick(r, [300, 450, 600, 800]);
    return { kind: 'units', topic: 'mA, kΩ, mΩ', q: `A starter cable has ${mR} mΩ of resistance and carries ${I} A while cranking. What voltage does it drop, in volts?`, answer: (mR / 1000) * I, unit: 'V', tol: 0.03,
      steps: [`${mR} mΩ = ${mR / 1000} Ω`, `E = I × R = ${I} × ${mR / 1000} = ${fmt((mR / 1000) * I, 3)} V`, 'Milliohms matter when the current is hundreds of amps.'], given: { mR, I } };
  }
  const mV = pick(r, [50, 100, 150, 200, 300]), I = pick(r, [10, 20, 25, 40]);
  return { kind: 'units', topic: 'mA, kΩ, mΩ', q: `A voltage drop test across a fuse holder reads ${mV} mV with ${I} A flowing. What is its resistance, in milliohms (mΩ)?`, answer: mV / I, unit: 'mΩ', tol: 0.03,
    steps: [`${mV} mV = ${mV / 1000} V`, `R = E ÷ I = ${mV / 1000} ÷ ${I} = ${fmt(mV / 1000 / I, 4)} Ω`, `= ${fmt(mV / I, 3)} mΩ (millivolts ÷ amps gives milliohms directly)`], given: { mV, I } };
}

// Use readings and Ohm's law to say how much unwanted resistance a circuit has.
function diag(r: Rng): Problem {
  const which = pick(r, ['low', 'drop', 'short'] as const);
  if (which === 'low') {
    const E = pick(r, [12.6, 25.2]), W = pick(r, [55, 70, 100]), Iexp = W / E, Imeas = Number((Iexp * pick(r, [0.55, 0.65, 0.75, 0.8])).toFixed(2));
    const extra = E / Imeas - (E * E) / W;
    return { kind: 'diag', topic: "Ohm's law diagnosis", q: `A ${E} V work lamp circuit should draw about ${fmt(Iexp, 3)} A (a ${W} W lamp, so about ${fmt((E * E) / W)} Ω hot). With ${E} V at the battery the clamp reads only ${Imeas} A. About how much extra resistance is in the circuit?`, answer: extra, unit: 'Ω', tol: 0.05,
      steps: [`Actual total R = E ÷ I = ${E} ÷ ${Imeas} = ${fmt(E / Imeas, 3)} Ω`, `Expected R = E² ÷ P = ${fmt((E * E) / W, 3)} Ω`, `Extra = ${fmt(E / Imeas, 3)} − ${fmt((E * E) / W, 3)} = ${fmt(extra, 3)} Ω, in the wiring, a connection, a switch or the ground. Find it with voltage drop tests.`], given: { E, W, Imeas } };
  }
  if (which === 'drop') {
    const Eb = pick(r, [12.6, 12.4, 25.2]), El = Number((Eb - pick(r, [0.8, 1.2, 1.6, 2.4])).toFixed(1)), I = pick(r, [4, 8, 12, 16]);
    return { kind: 'diag', topic: "Ohm's law diagnosis", q: `A motor circuit has ${Eb} V at the battery but only ${El} V across the motor while it draws ${I} A. What is the total resistance of the feed and ground path?`, answer: (Eb - El) / I, unit: 'Ω', tol: 0.03,
      steps: [`Voltage lost in the path = ${Eb} − ${El} = ${fmt(Eb - El)} V`, `R = E ÷ I = ${fmt(Eb - El)} ÷ ${I} = ${fmt((Eb - El) / I, 3)} Ω`, 'Then voltage drop test the feed side and the ground side separately to find which side has it.'], given: { Eb, El, I } };
  }
  const E = pick(r, [12.6, 25.2]), F = pick(r, [10, 15, 20]), I = pick(r, [60, 90, 120, 180]);
  return { kind: 'diag', topic: "Ohm's law diagnosis", q: `A ${F} A fuse on a ${E} V circuit blows instantly. If the fault current was about ${I} A, what resistance did the short have (including wiring)?`, answer: E / I, unit: 'Ω', tol: 0.03,
    steps: [`R = E ÷ I = ${E} ÷ ${I} = ${fmt(E / I, 3)} Ω`, `A normal load on a ${F} A fuse is above ${fmt(E / F, 2)} Ω. A fraction of an ohm means bare wire touching ground.`], given: { E, F, I } };
}

const GEN: Record<ProblemKind, (r: Rng) => Problem> = { ohm, wheel, ratio, units, diag, watt, series, parallel, seriesParallel, vdrop, fuse, divider, bank };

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
