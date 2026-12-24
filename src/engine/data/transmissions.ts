// Power flow through Eaton Fuller style twin-countershaft range transmissions: 10, 13 and 18 speed.
// Ratios are the published ones for one common model of each. Power paths follow the service manual power flow
// descriptions (TRSM2400 for the 10-speed, TRSM0670 for the 13 and 18). Tooth counts are not used: gear sizes
// are worked back from the ratios so that the drawing turns at the right speeds.
//
// Front to rear, all three have the same main box: main drive gear, overdrive gear, three reduction gears, reverse.
// Auxiliary section:
//   10-speed   aux drive gear (splined to the main shaft) · range clutch · reduction gear
//   13 and 18  aux drive gear · splitter clutch · splitter gear · range clutch · reduction gear

export type TransId = '10' | '13' | '18';
export type Range = 'low' | 'high';
export type Split = 'low' | 'high';
/** 'drive' is direct: the front clutch locks the main shaft to the main drive gear. */
export type MainGearId = 'drive' | 'od' | 'g1' | 'g2' | 'g3' | 'rev';

export interface MainGear {
  id: MainGearId;
  /** Lever position as printed on the knob, e.g. "1 / 5". */
  lever: string;
  /** Reduction of the main box alone. */
  ratio: number;
}
export interface TransGear {
  /** Knob name: "3", "5L", "LO H", "R". */
  id: string;
  main: MainGearId;
  range: Range;
  /** Which way the splitter clutch sits; null on the 10-speed, which has none. */
  split: Split | null;
  /** Published overall ratio. */
  ratio: number;
  reverse?: boolean;
}
export interface Transmission {
  id: TransId;
  name: string;
  model: string;
  /** Main box gears in the order they sit on the shaft, front to rear. */
  main: MainGear[];
  aux: { lowLow: number; lowHigh?: number; highLow?: number };
  /** Shift pattern seen from above, front of the truck up: [top, bottom] for the left, middle and right gate. */
  gate: [MainGearId, MainGearId][];
  /** Forward gears in shift order, then reverse. */
  gears: TransGear[];
  how: string;
}

const g = (id: string, main: MainGearId, range: Range, split: Split | null, ratio: number, reverse = false): TransGear =>
  ({ id, main, range, split, ratio, ...(reverse ? { reverse } : {}) });

export const TRANSMISSIONS: Record<TransId, Transmission> = {
  10: {
    id: '10', name: '10-speed', model: 'Eaton Fuller FRO-16210C',
    main: [
      { id: 'drive', lever: '4 / 9', ratio: 1 },
      { id: 'od', lever: '5 / 10', ratio: 0.74 },
      { id: 'g1', lever: '3 / 8', ratio: 1.38 },
      { id: 'g2', lever: '2 / 7', ratio: 1.9 },
      { id: 'g3', lever: '1 / 6', ratio: 2.59 },
      { id: 'rev', lever: 'R', ratio: 2.81 },
    ],
    aux: { lowLow: 4.9 },
    gate: [['rev', 'g3'], ['g2', 'g1'], ['od', 'drive']],
    gears: [
      g('1', 'g3', 'low', null, 12.69), g('2', 'g2', 'low', null, 9.29), g('3', 'g1', 'low', null, 6.75), g('4', 'drive', 'low', null, 4.9), g('5', 'od', 'low', null, 3.62),
      g('6', 'g3', 'high', null, 2.59), g('7', 'g2', 'high', null, 1.9), g('8', 'g1', 'high', null, 1.38), g('9', 'drive', 'high', null, 1), g('10', 'od', 'high', null, 0.74),
      g('R low', 'rev', 'low', null, 13.75, true), g('R high', 'rev', 'high', null, 2.81, true),
    ],
    how: 'Five main box ratios, used twice. Low range sends them through the auxiliary countershafts (4.90:1). High range passes them straight to the output shaft. 5 × 2 = 10.',
  },
  13: {
    id: '13', name: '13-speed', model: 'Eaton Fuller RTLO-16913A',
    main: [
      { id: 'drive', lever: '3 / 7', ratio: 1 },
      { id: 'od', lever: '4 / 8', ratio: 0.73 },
      { id: 'g1', lever: '2 / 6', ratio: 1.38 },
      { id: 'g2', lever: '1 / 5', ratio: 1.95 },
      { id: 'g3', lever: 'LO', ratio: 2.78 },
      { id: 'rev', lever: 'R', ratio: 2.99 },
    ],
    aux: { lowLow: 4.43, highLow: 1.17 },
    gate: [['rev', 'g3'], ['g2', 'g1'], ['drive', 'od']],
    gears: [
      g('LO', 'g3', 'low', 'low', 12.31), g('1', 'g2', 'low', 'low', 8.64), g('2', 'g1', 'low', 'low', 6.11), g('3', 'drive', 'low', 'low', 4.43), g('4', 'od', 'low', 'low', 3.23),
      g('5L', 'g2', 'high', 'low', 2.29), g('5H', 'g2', 'high', 'high', 1.95), g('6L', 'g1', 'high', 'low', 1.62), g('6H', 'g1', 'high', 'high', 1.38),
      g('7L', 'drive', 'high', 'low', 1.17), g('7H', 'drive', 'high', 'high', 1), g('8L', 'od', 'high', 'low', 0.86), g('8H', 'od', 'high', 'high', 0.73),
      g('R low', 'rev', 'low', 'low', 13.22, true), g('R high', 'rev', 'high', 'low', 3.5, true),
    ],
    how: 'Five gears in low range with no splitting, then four lever positions in high range, each split in two. 5 + 4 × 2 = 13. The splitter stays in low split the whole time the transmission is in low range.',
  },
  18: {
    id: '18', name: '18-speed', model: 'Eaton Fuller RTLO-16918B',
    main: [
      { id: 'drive', lever: '3 / 7', ratio: 1 },
      { id: 'od', lever: '4 / 8', ratio: 0.73 },
      { id: 'g1', lever: '2 / 6', ratio: 1.38 },
      { id: 'g2', lever: '1 / 5', ratio: 1.95 },
      { id: 'g3', lever: 'LO', ratio: 3.29 },
      { id: 'rev', lever: 'R', ratio: 3.43 },
    ],
    aux: { lowLow: 4.38, lowHigh: 3.74, highLow: 1.17 },
    gate: [['rev', 'g3'], ['g2', 'g1'], ['drive', 'od']],
    gears: [
      g('LO L', 'g3', 'low', 'low', 14.4), g('LO H', 'g3', 'low', 'high', 12.29), g('1L', 'g2', 'low', 'low', 8.56), g('1H', 'g2', 'low', 'high', 7.3), g('2L', 'g1', 'low', 'low', 6.05), g('2H', 'g1', 'low', 'high', 5.16),
      g('3L', 'drive', 'low', 'low', 4.38), g('3H', 'drive', 'low', 'high', 3.74), g('4L', 'od', 'low', 'low', 3.2), g('4H', 'od', 'low', 'high', 2.73),
      g('5L', 'g2', 'high', 'low', 2.29), g('5H', 'g2', 'high', 'high', 1.95), g('6L', 'g1', 'high', 'low', 1.62), g('6H', 'g1', 'high', 'high', 1.38),
      g('7L', 'drive', 'high', 'low', 1.17), g('7H', 'drive', 'high', 'high', 1), g('8L', 'od', 'high', 'low', 0.86), g('8H', 'od', 'high', 'high', 0.73),
      g('R low L', 'rev', 'low', 'low', 15.06, true), g('R low H', 'rev', 'low', 'high', 12.85, true), g('R high L', 'rev', 'high', 'low', 4.03, true), g('R high H', 'rev', 'high', 'high', 3.43, true),
    ],
    how: 'Five lever positions in low range and four in high range, and the splitter works in both. (5 + 4) × 2 = 18.',
  },
};

export const mainGear = (t: Transmission, id: MainGearId) => t.main.find((m) => m.id === id)!;

/** Reduction of the auxiliary section alone. */
export function auxRatio(t: Transmission, gear: TransGear): number {
  if (gear.range === 'high') return gear.split === 'low' ? t.aux.highLow! : 1;
  return gear.split === 'high' ? t.aux.lowHigh! : t.aux.lowLow;
}

export type AuxGearId = 'auxDrive' | 'splitter' | 'reduction';
/** Which auxiliary gear takes power off the main shaft and which gives it to the output shaft. The same one = straight through. */
export function auxPath(gear: TransGear): { from: AuxGearId; to: AuxGearId } {
  const from: AuxGearId = gear.split === 'high' ? 'splitter' : 'auxDrive';
  if (gear.range === 'low') return { from, to: 'reduction' };
  return { from, to: gear.split === null ? 'auxDrive' : 'splitter' };
}

export interface GearPair { main: number; counter: number }
export interface GearSizes { main: Record<MainGearId, GearPair>; aux: Partial<Record<AuxGearId, GearPair>>; idler: number }

/** Gear radii as fractions of the shaft spacing, worked back from the ratios. */
export function gearSizes(t: Transmission): GearSizes {
  const pair = (ratio: number, room = 1): GearPair => ({ main: (room * ratio) / (1 + ratio), counter: room / (1 + ratio) });
  const head = 1.55; // countershaft drive gear over main drive gear
  const idler = 0.12;
  const main = {} as Record<MainGearId, GearPair>;
  for (const m of t.main) main[m.id] = m.id === 'drive' ? pair(1 / head) : pair(m.ratio / head, m.id === 'rev' ? 1 - 2 * idler : 1);
  const auxHead = t.id === '10' ? 1.45 : 1.3;
  const aux: GearSizes['aux'] = { auxDrive: pair(1 / auxHead), reduction: pair(t.aux.lowLow / auxHead) };
  if (t.aux.highLow) aux.splitter = pair(t.aux.highLow / auxHead);
  return { main, aux, idler };
}

export interface Speeds {
  counter: number;
  main: Record<MainGearId, number>;
  mainshaft: number;
  auxCounter: number;
  aux: Partial<Record<AuxGearId, number>>;
  output: number;
}
/** Speed of every member for one turn of the input shaft, from the gear sizes. Negative = turning against the engine. null = neutral. */
export function speeds(t: Transmission, gear: TransGear | null): Speeds {
  const z = gearSizes(t);
  const counter = -z.main.drive.main / z.main.drive.counter;
  const main = {} as Record<MainGearId, number>;
  for (const m of t.main) {
    const v = (-counter * z.main[m.id].counter) / z.main[m.id].main;
    main[m.id] = m.id === 'rev' ? -v : v; // the idler adds one more reversal
  }
  const mainshaft = gear ? main[gear.main] : 0;
  const p = gear ? auxPath(gear) : { from: 'auxDrive' as const, to: 'auxDrive' as const };
  const auxCounter = (-mainshaft * z.aux[p.from]!.main) / z.aux[p.from]!.counter;
  const aux: Speeds['aux'] = {};
  for (const k of Object.keys(z.aux) as AuxGearId[]) aux[k] = (-auxCounter * z.aux[k]!.counter) / z.aux[k]!.main;
  return { counter, main, mainshaft, auxCounter, aux, output: aux[p.to]! };
}

/** The power path in words, one step per part, engine end first. */
export function powerSteps(t: Transmission, gear: TransGear): string[] {
  const m = mainGear(t, gear.main);
  const out: string[] = ['Clutch to input shaft and main drive gear.'];
  if (gear.main === 'drive') {
    out.push('Direct: the front sliding clutch locks the main shaft to the main drive gear. The countershafts turn but carry no power.');
  } else {
    out.push('The main drive gear turns both countershafts. Each one carries half the torque.');
    if (gear.main === 'rev') out.push('Each countershaft drives a reverse idler, and the idlers drive the reverse gear. The extra gear in the train turns the main shaft backward.');
    else out.push(`Both countershafts drive the ${gear.main === 'od' ? 'overdrive' : m.lever} gear on the main shaft.`);
    out.push('The sliding clutch locks that gear to the main shaft. The other main shaft gears spin freely.');
  }
  const { from, to } = auxPath(gear);
  const name = { auxDrive: 'auxiliary drive gear', splitter: 'splitter gear', reduction: 'low range gear' };
  if (gear.split) out.push(`Splitter clutch ${gear.split === 'low' ? 'forward' : 'rearward'}: the main shaft drives the ${name[from]}.`);
  else out.push('The main shaft drives the auxiliary drive gear.');
  if (from === to) out.push(`Range clutch forward: it locks the ${name[to]} to the output shaft. Straight through, no power on the auxiliary countershafts.`);
  else {
    out.push(`The ${name[from]} turns both auxiliary countershafts, and they drive the ${name[to]}.`);
    out.push(`Range clutch ${gear.range === 'low' ? 'rearward' : 'forward'}: it locks the ${name[to]} to the output shaft.`);
  }
  out.push('Output shaft to the driveshaft.');
  return out;
}

/** What has to move to go from one gear to the next. */
export function whatMoves(a: TransGear, b: TransGear): string[] {
  const r: string[] = [];
  if (a.main !== b.main) r.push('lever');
  if (a.range !== b.range) r.push('range');
  if (a.split !== b.split) r.push('splitter');
  return r;
}

export interface ShiftStep {
  /** Where the lever is during this step; null = neutral. */
  lever: MainGearId | null;
  /** Range lever and splitter button on the knob. */
  knob: { range: Range; split: Split | null };
  /** Range and splitter clutches inside the auxiliary section. */
  box: { range: Range; split: Split | null };
  /** Torque is flowing. */
  power: boolean;
  say: string;
}
/**
 * One shift, step by step, the way it is made on the road: range and splitter are preselected on the knob while still
 * in gear, the auxiliary shifts when the lever passes through neutral (or when torque breaks on a splitter-only shift),
 * then the lever goes into the next position. The last step is the new gear under power.
 */
export function shiftSteps(t: Transmission, a: TransGear | null, b: TransGear): ShiftStep[] {
  const kb = { range: b.range, split: b.split };
  const pos = (g: TransGear) => mainGear(t, g.main).lever;
  const end: ShiftStep = { lever: b.main, knob: kb, box: kb, power: true, say: `In gear ${b.id}. Power is flowing.` };
  if (!a) return [{ lever: null, knob: kb, box: kb, power: false, say: 'Clutch in, truck stopped: set the knob.' }, { ...end, say: `Lever into ${pos(b)}. Clutch out: power is flowing.` }];
  const ka = { range: a.range, split: a.split };
  const rangeMoves = a.range !== b.range, splitMoves = a.split !== b.split;
  const words: string[] = [];
  if (rangeMoves) words.push(b.range === 'high' ? 'range lever up' : 'range lever down');
  if (splitMoves) words.push(b.split === 'high' ? 'splitter button forward' : 'splitter button back');
  const steps: ShiftStep[] = [];
  if (words.length) {
    const w = words.join(', ');
    steps.push({ lever: a.main, knob: kb, box: ka, power: true, say: `${w[0].toUpperCase()}${w.slice(1)}. ${a.main === b.main && !rangeMoves ? 'Nothing shifts until the torque breaks.' : 'Nothing shifts until the lever passes neutral.'}` });
  }
  if (a.main === b.main && !rangeMoves) {
    if (splitMoves) steps.push({ lever: a.main, knob: kb, box: kb, power: false, say: 'Off the throttle to break torque: the splitter clutch slides over. The lever stays put.' });
  } else {
    steps.push({ lever: null, knob: kb, box: kb, power: false, say: `Lever to neutral.${rangeMoves ? ' The range shifts now.' : splitMoves ? ' The splitter shifts now.' : ''} Match engine speed.` });
  }
  steps.push(end);
  return steps;
}
