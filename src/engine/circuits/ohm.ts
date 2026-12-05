// Ohm's law and Watt's law worked out from any two known values, in E, I, R, P notation (E = voltage, from
// electromotive force). Used by the Ohm's law workbench on the Circuits page and checked by the tests. Also a
// simple model of a real lamp filament's current against voltage, for the E–I graph: unlike a resistor, its
// resistance climbs as it heats, so the curve bends over.

export type OhmKey = 'E' | 'I' | 'R' | 'P';
export interface OhmResult { E: number; I: number; R: number; P: number; steps: string[] }

export const OHM_UNITS: Record<OhmKey, string> = { E: 'V', I: 'A', R: 'Ω', P: 'W' };
export const OHM_NAMES: Record<OhmKey, string> = { E: 'Voltage', I: 'Current', R: 'Resistance', P: 'Power' };

/** Engineering format: 0.0123 → "12.3 m", 4700 → "4.7 k". */
export function eng(n: number, unit: string, sig = 3): string {
  if (!Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  const [k, p] = a === 0 ? [1, ''] : a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'k'] : a >= 1 ? [1, ''] : a >= 1e-3 ? [1e-3, 'm'] : [1e-6, 'µ'];
  const v = n / k;
  const s = Number(v.toPrecision(sig)).toString();
  return `${s} ${p}${unit}`;
}

const f = (n: number) => Number(n.toPrecision(4)).toString();

/**
 * Solve the other two of E, I, R, P from exactly two known positive values. Returns null when fewer or more than
 * two are given or a value is not positive. Each step names the formula used, so the page can show the working.
 */
export function ohmSolve(known: Partial<Record<OhmKey, number>>): OhmResult | null {
  const k = (Object.keys(known) as OhmKey[]).filter((x) => known[x] !== undefined && Number.isFinite(known[x]!));
  if (k.length !== 2 || k.some((x) => !(known[x]! > 0))) return null;
  const has = (a: OhmKey, b: OhmKey) => k.includes(a) && k.includes(b);
  let { E, I, R, P } = known as Record<OhmKey, number>;
  const steps: string[] = [];
  if (has('E', 'I')) {
    R = E / I; P = E * I;
    steps.push(`R = E ÷ I = ${f(E)} ÷ ${f(I)} = ${eng(R, 'Ω')}`, `P = E × I = ${f(E)} × ${f(I)} = ${eng(P, 'W')}`);
  } else if (has('E', 'R')) {
    I = E / R; P = (E * E) / R;
    steps.push(`I = E ÷ R = ${f(E)} ÷ ${f(R)} = ${eng(I, 'A')}`, `P = E² ÷ R = ${f(E)}² ÷ ${f(R)} = ${eng(P, 'W')}`);
  } else if (has('I', 'R')) {
    E = I * R; P = I * I * R;
    steps.push(`E = I × R = ${f(I)} × ${f(R)} = ${eng(E, 'V')}`, `P = I² × R = ${f(I)}² × ${f(R)} = ${eng(P, 'W')}`);
  } else if (has('E', 'P')) {
    I = P / E; R = (E * E) / P;
    steps.push(`I = P ÷ E = ${f(P)} ÷ ${f(E)} = ${eng(I, 'A')}`, `R = E² ÷ P = ${f(E)}² ÷ ${f(P)} = ${eng(R, 'Ω')}`);
  } else if (has('I', 'P')) {
    E = P / I; R = P / (I * I);
    steps.push(`E = P ÷ I = ${f(P)} ÷ ${f(I)} = ${eng(E, 'V')}`, `R = P ÷ I² = ${f(P)} ÷ ${f(I)}² = ${eng(R, 'Ω')}`);
  } else {
    E = Math.sqrt(P * R); I = Math.sqrt(P / R);
    steps.push(`E = √(P × R) = √(${f(P)} × ${f(R)}) = ${eng(E, 'V')}`, `I = √(P ÷ R) = √(${f(P)} ÷ ${f(R)}) = ${eng(I, 'A')}`);
  }
  return { E, I, R, P, steps };
}

/**
 * Approximate current of a tungsten lamp rated `watts` at `ratedV` with `e` volts across it. A filament's
 * resistance rises steeply with temperature, so current grows roughly as E^0.55 rather than in proportion to E.
 * A teaching approximation: good to within about 10 % from a quarter of rated voltage up to rated voltage.
 */
export function lampAmps(e: number, watts: number, ratedV: number): number {
  if (e <= 0) return 0;
  return (watts / ratedV) * Math.pow(e / ratedV, 0.55);
}

/** Before and after a change to E or R at fixed other value: the ratios of the new I and P to the old. */
export function whatIf(E: number, R: number, change: 'E2' | 'Eh' | 'R2' | 'Rh'): { E: number; R: number; iRatio: number; pRatio: number } {
  const nE = change === 'E2' ? E * 2 : change === 'Eh' ? E / 2 : E;
  const nR = change === 'R2' ? R * 2 : change === 'Rh' ? R / 2 : R;
  const i0 = E / R, i1 = nE / nR;
  return { E: nE, R: nR, iRatio: i1 / i0, pRatio: (nE * i1) / (E * i0) };
}
