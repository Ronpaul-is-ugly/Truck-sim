// Diagnostic coach for whole-truck jobs, rule-based (no AI):
//   makeJob()     a random job: fault, severity, level, unit details and a repair history that may mislead
//   PROOF         for every whole-truck fault, the tests that prove it (what a good technician runs)
//   jobSteps()    the diagnostic process, ticked off from what the student has done
//   nextHint()    a three-rung hint ladder: process, then the system, then the proving test
//   debrief()     the score and a written review of how the job was worked
// The UI records what the student does as step refs ('drive', 'scan', 'meter', 'compress', '<group>.<check>')
// and passes them in. Nothing here touches the engine: the simulator stays the source of every reading.
import { TRUCK_FAULTS, SYSTEM_NAME, scoreTruckJob, type SystemId, type TruckFault, type TruckScore } from './diagnosis';
/** 'the charging system', but 'the J1939 network' keeps its capitals. */
const sysName = (s: SystemId) => SYSTEM_NAME[s].replace(/^[A-Z][a-z]/, (m) => m.toLowerCase());
import { ENGINE_CHECKS } from './physics/enginemech';
import { AIR_CHECKS } from './physics/airbrakes';
import { DRIVETRAIN_CHECKS } from './physics/drivetrain';
import { ELECTRICAL_CHECKS } from './physics/charging';
import { CHASSIS_CHECKS } from './physics/chassis';

export type CheckGroup = 'electrical' | 'engine' | 'brakes' | 'powertrain' | 'chassis';
export const CHECK_GROUPS: Record<CheckGroup, { id: string; label: string; minutes: number }[]> = {
  electrical: ELECTRICAL_CHECKS,
  engine: ENGINE_CHECKS,
  brakes: AIR_CHECKS,
  powertrain: DRIVETRAIN_CHECKS,
  chassis: CHASSIS_CHECKS,
};

/** A thing the student did: drove it, the scan tool, the multimeter, the compression tester, or a hands-on check. */
export type StepRef = 'drive' | 'scan' | 'meter' | 'compress' | `${CheckGroup}.${string}`;

const TOOL_LABEL: Record<string, string> = {
  drive: 'Drive it the way the driver described',
  scan: 'Scan tool: read every module (codes and live data)',
  meter: 'Multimeter on the truck (Multimeter tab)',
  compress: 'Compression tester, cylinder by cylinder (Compression tab)',
};
export function stepLabel(ref: StepRef): string {
  if (TOOL_LABEL[ref]) return TOOL_LABEL[ref];
  const [g, id] = ref.split('.') as [CheckGroup, string];
  const c = CHECK_GROUPS[g]?.find((x) => x.id === id);
  return c ? `${c.label} (${SYSTEM_NAME[g]} checks)` : ref;
}
/** The system a step tests, or null for steps that read the whole truck (driving, the scan tool). */
export function stepSystem(ref: StepRef): SystemId | null {
  if (ref === 'drive' || ref === 'scan') return null;
  if (ref === 'meter') return 'electrical';
  if (ref === 'compress') return 'engine';
  return ref.split('.')[0] as SystemId;
}

/** The tests that prove each fault. Running any one of them counts as proving it. */
export const PROOF: Record<string, StepRef[]> = {
  altDead: ['electrical.chargingTest', 'meter'],
  altWeak: ['electrical.chargingTest', 'meter'],
  beltBroken: ['electrical.belt'],
  weakBattery: ['electrical.batteryTest', 'meter'],
  groundStrap: ['electrical.voltageDrop', 'meter'],
  airLowRange: ['brakes.masterGauge', 'brakes.listen', 'powertrain.rangeTest'],
  abspwrFuse: ['meter'],
  tcmStub: ['meter'],
  canTerm: ['meter'],
  hcvLink: ['chassis.rideHeight', 'chassis.hcvTest'],
  bagBlown: ['chassis.airSpringLeak'],
  dpfPlugged: ['scan'],
  'eng.exhValve3': ['compress', 'engine.leakdown'],
  'eng.injector5': ['compress', 'engine.leakdown'],
  'eng.ringsWorn': ['engine.blowby', 'compress', 'engine.oilAnalysis'],
  'eng.piston4': ['compress', 'engine.leakdown', 'engine.blowby'],
  'eng.headGasket': ['engine.coolant', 'engine.leakdown'],
  'eng.bearings': ['engine.oilPressure', 'engine.oilAnalysis'],
  'eng.fuelDilution': ['engine.oilAnalysis', 'engine.oilPressure'],
  'eng.lashTight6': ['engine.valveLash'],
  'eng.lashLoose2': ['engine.valveLash'],
  'eng.camLobe1': ['engine.valveLash'],
  'eng.airFilter': ['engine.intakeRestriction'],
  'eng.turboSeals': ['engine.blowby', 'engine.smoke'],
  'eng.thermostat': ['engine.coolant'],
  'air.primaryLeak': ['brakes.masterGauge', 'brakes.soap'],
  'air.secondaryLeak': ['brakes.masterGauge', 'brakes.soap'],
  'air.supplyDrain': ['brakes.masterGauge', 'brakes.listen'],
  'air.springChamber': ['brakes.masterGauge', 'brakes.listen'],
  'air.appliedLeak': ['brakes.listen', 'brakes.soap'],
  'air.wornCompressor': ['brakes.masterGauge'],
  'air.governorHigh': ['brakes.masterGauge'],
  'air.governorNoCutOut': ['brakes.masterGauge'],
  'air.governorLow': ['brakes.masterGauge'],
  'air.purgeStuck': ['brakes.listen', 'brakes.masterGauge'],
  'air.dryerSaturated': ['brakes.drainTanks'],
  'air.parkValveLow': ['brakes.masterGauge'],
  'air.slackRear': ['brakes.stroke'],
  'air.slackFront': ['brakes.stroke'],
  'air.gaugeHigh': ['brakes.masterGauge'],
  'dt.clutchWorn': ['powertrain.clutchTest'],
  'dt.rangeLeak': ['powertrain.rangeTest'],
  'dt.transLow': ['powertrain.transFluid'],
  'dt.ujoint': ['powertrain.driveshaft', 'powertrain.vibration'],
  'dt.phase': ['powertrain.angles', 'powertrain.vibration'],
  'dt.carrier': ['powertrain.driveshaft'],
  'dt.pinion': ['powertrain.pinion', 'powertrain.axleFluid'],
  'dt.axleLow': ['powertrain.irTemp', 'powertrain.axleFluid'],
  'dt.iadStuck': ['powertrain.diffLocks'],
  'dt.wheelBearing': ['powertrain.wheelEnd'],
  'dt.axleShaft': ['powertrain.diffLocks', 'powertrain.listen'],
  'at.docFace': ['scan'],
  'at.hcDoser': ['scan'],
  'at.dpfCrack': ['scan'],
  'at.dpHose': ['scan'],
  'at.doserStuck': ['scan'],
  'at.defQuality': ['scan'],
  'at.scrAged': ['scan'],
  'at.noxInDrift': ['scan'],
  'ch.toeOut': ['chassis.alignment'],
  'ch.casterSplit': ['chassis.alignment'],
  'ch.camberBent': ['chassis.alignment'],
  'ch.kingpin': ['chassis.kingpin', 'chassis.dryPark'],
  'ch.tieRodEnd': ['chassis.dryPark'],
  'ch.dragLink': ['chassis.dryPark', 'chassis.lash'],
  'ch.gearWorn': ['chassis.psTest'],
  'ch.gearMount': ['chassis.dryPark', 'chassis.frame'],
  'ch.psPump': ['chassis.psTest'],
  'ch.psFluid': ['chassis.psFluid'],
  'ch.leafBroken': ['chassis.springs', 'chassis.rideHeight'],
  'ch.shockFront': ['chassis.shocks'],
  'ch.airSpring': ['chassis.airSpringLeak'],
  'ch.hcvStuck': ['chassis.hcvTest'],
  'ch.uBolts': ['chassis.uBolts', 'chassis.axleSquare'],
  'ch.torqueRod': ['chassis.torqueRods'],
  'ch.frameCrack': ['chassis.frame'],
  'ch.crossmember': ['chassis.frame'],
  'ch.fifthWheel': ['chassis.fifthWheel'],
};

// ---------------- random jobs ----------------
export type JobLevel = 'apprentice' | 'tech' | 'master';
export const JOB_LEVELS: { id: JobLevel; name: string; what: string; budgetMin: number }[] = [
  { id: 'apprentice', name: 'Apprentice', what: 'One system, the fault is where the symptoms are. 120 min flat rate.', budgetMin: 120 },
  { id: 'tech', name: 'Technician', what: 'Any fault on the truck, sometimes after a wrong repair elsewhere. 90 min.', budgetMin: 90 },
  { id: 'master', name: 'Master tech', what: 'Faults that cross systems, always after a wrong repair. 75 min.', budgetMin: 75 },
];

/** Parts a shop commonly throws at a system's symptoms (the wrong repair in a job's history). */
const WRONG_PARTS: Record<SystemId, string[]> = {
  engine: ['the injectors', 'the turbo', 'a fuel filter and the lift pump', 'the ECM', 'the oil pressure sensor', 'a thermostat'],
  electrical: ['both batteries', 'the starter', 'the alternator', 'the main fuse block'],
  brakes: ['the governor', 'the air dryer cartridge', 'a brake chamber', 'the foot valve'],
  powertrain: ['the range valve', 'the clutch', 'the U-joints', 'the TCM'],
  aftertreatment: ['the NOx sensors', 'the DEF pump', 'the DPF'],
  network: ['the cluster', 'the ECM'],
  chassis: ['the shocks', 'the steering gear', 'the front tires'],
};
const VOCATION = ['Regional haul', 'Long haul', 'Dump truck', 'Municipal', 'Construction mixer', 'Refrigerated', 'Logging', 'Fuel hauler'];

export interface JobPlan {
  faultId: string;
  level: JobLevel;
  /** 1 = as written; above 1 makes a leak or a high resistance worse. */
  severity: number;
  unit: string;
  history: string | null;
  budgetMin: number;
}

/** True for faults that suit a level. */
export function levelPool(level: JobLevel): TruckFault[] {
  if (level === 'apprentice') return TRUCK_FAULTS.filter((f) => !f.cross && f.victims.length === 0);
  if (level === 'master') return TRUCK_FAULTS.filter((f) => f.cross);
  return TRUCK_FAULTS;
}

/** Make a random job. `rand` returns [0, 1) (the page passes its own; tests a seeded one). `avoid` skips recent faults. */
export function makeJob(level: JobLevel, rand: () => number, avoid: string[] = []): JobPlan {
  const pick = <T,>(a: T[]): T => a[Math.floor(rand() * a.length) % a.length];
  const all = levelPool(level);
  const fresh = all.filter((f) => !avoid.includes(f.id));
  const f = pick(fresh.length ? fresh : all);
  const lv = JOB_LEVELS.find((l) => l.id === level)!;
  const severity = level === 'apprentice' ? 1 : Math.round((1 + rand() * 0.4) * 100) / 100;
  const miles = Math.round((80 + rand() * 820) * 1000);
  const unit = `Unit ${Math.floor(1000 + rand() * 8999)} · ${miles.toLocaleString('en-US')} mi · ${pick(VOCATION)}`;
  // a wrong repair already done: aimed at the system that shows the symptoms, never the real cause
  const already = /already|replaced|another shop/i.test(f.complaint);
  const wantHistory = !already && (level === 'master' || (level === 'tech' && rand() < 0.45));
  let history: string | null = null;
  if (wantHistory) {
    const sys = f.victims.length ? pick(f.victims) : f.system;
    const parts = WRONG_PARTS[sys];
    history = `Repair history: ${pick(parts)} replaced at another shop ${2 + Math.floor(rand() * 20)} days ago for the same complaint. It didn't fix it.`;
  }
  return { faultId: f.id, level, severity, unit, history, budgetMin: lv.budgetMin };
}

// ---------------- the process ----------------
export interface JobStep {
  id: 'verify' | 'scan' | 'test' | 'prove' | 'name';
  label: string;
  done: boolean;
}
const HANDS_ON = (r: StepRef) => r !== 'drive' && r !== 'scan';

/** The diagnostic process as the student works the job. `prove` is only judged in the debrief, so live it shows open. */
export function jobSteps(plan: JobPlan, did: StepRef[], submitted: boolean): JobStep[] {
  const proof = PROOF[plan.faultId] ?? [];
  return [
    { id: 'verify', label: 'Verify the complaint: drive it the way the driver did', done: did.includes('drive') || did.some((r) => /\.(roadTest|listen)$/.test(r)) },
    { id: 'scan', label: 'Read every module with the scan tool', done: did.includes('scan') },
    { id: 'test', label: 'Test the system you suspect, hands on', done: did.some(HANDS_ON) },
    { id: 'prove', label: 'Prove the cause with a test before naming a part', done: submitted && did.some((r) => proof.includes(r)) },
    { id: 'name', label: 'Name the root cause', done: submitted },
  ];
}

// ---------------- hints ----------------
export const HINT_COST = 10;
export interface Hint {
  rung: 1 | 2 | 3;
  title: string;
  text: string;
}
/** The next rung of the hint ladder. Rung 1 points at the process, rung 2 at the system, rung 3 at the proving test. */
export function nextHint(plan: JobPlan, did: StepRef[], used: number): Hint | null {
  const f = TRUCK_FAULTS.find((x) => x.id === plan.faultId)!;
  const rung = Math.min(3, used + 1) as 1 | 2 | 3;
  if (used >= 3) return null;
  if (rung === 1) {
    if (!jobSteps(plan, did, false)[0].done) return { rung, title: 'Start with the complaint', text: 'Drive it the way the driver did before testing anything: at speed, idling, from a stop, or a restart. Note what happens first and what follows. Use the Drive it buttons at the top of the page.' };
    if (!did.includes('scan')) return { rung, title: 'Read every module', text: 'Open the Scan tool tab and read every module, not just the engine. Codes in several modules at once usually share one cause; a module that won\'t answer is a clue too.' };
    if (f.victims.length) return { rung, title: 'Follow the arrows upstream', text: 'More than one system is complaining. Look at the effects map at the top of the Diagnosis tab: the amber arrows run from the system causing trouble to the systems suffering. Power, ground and network problems show up everywhere at once.' };
    return { rung, title: 'Stay where the symptoms are', text: 'The symptoms all point at one system. Before reaching for a part, pick the hands-on test that tells two likely causes apart.' };
  }
  if (rung === 2) {
    const victims = f.victims.length ? ` ${f.victims.map((v) => SYSTEM_NAME[v]).join(', ')} only show symptoms: nothing is wrong in them.` : '';
    return { rung, title: 'Where to look', text: `The root cause is in this system: ${SYSTEM_NAME[f.system]}.${victims}` };
  }
  const proof = (PROOF[plan.faultId] ?? []).map(stepLabel);
  return { rung, title: 'The test that proves it', text: `Run ${proof.length > 1 ? 'one of these' : 'this'}: ${proof.join('; or ')}. Read the result against the spec before you name the part.` };
}

// ---------------- debrief ----------------
export interface Debrief extends TruckScore {
  /** Score after hint deductions (the time penalty is already in TruckScore.score). */
  final: number;
  steps: JobStep[];
  proved: boolean;
  /** Hands-on tests in systems that had nothing to do with the job. */
  offTrail: string[];
  lines: string[];
}
export function debrief(plan: JobPlan, did: StepRef[], picked: string, laborMin: number, hintsUsed: number): Debrief {
  const f = TRUCK_FAULTS.find((x) => x.id === plan.faultId)!;
  const r = scoreTruckJob(f.id, picked, laborMin, plan.budgetMin);
  const steps = jobSteps(plan, did, true);
  const proof = PROOF[f.id] ?? [];
  const proved = did.some((x) => proof.includes(x));
  const related = new Set<SystemId>([f.system, ...f.victims]);
  // power and ground checks are always fair game when several systems complain
  if (f.victims.length) related.add('electrical');
  const offTrail = [...new Set(did.filter(HANDS_ON).filter((x) => {
    const s = stepSystem(x);
    return s && !related.has(s);
  }))].map(stepLabel);
  const lines: string[] = [];
  if (!steps[0].done) lines.push('You didn\'t verify the complaint first. Driving it the way the driver did shows when the fault appears, and often which system goes first.');
  if (!steps[1].done) lines.push('You never read the modules with the scan tool. The codes in every module, and the modules that don\'t answer, are the fastest map of a whole-truck problem.');
  if (r.verdict === 'correct' && proved) lines.push(`Good work: you proved it with ${did.filter((x) => proof.includes(x)).map(stepLabel).join(' and ')} before naming the part.`);
  if (r.verdict === 'correct' && !proved) lines.push(`Right answer, but you didn't run the test that proves it (${proof.map(stepLabel).join('; or ')}). On a real truck that's a guess, and a guess that's wrong costs a part and a comeback.`);
  if (r.verdict !== 'correct') lines.push(`The test that would have found it: ${proof.map(stepLabel).join('; or ')}.`);
  if (r.verdict === 'victim') lines.push('The system you named was a victim. When a repair "didn\'t fix it", look at what that system depends on: power, ground, air supply, the belt, the bus.');
  if (plan.history && r.verdict !== 'correct') lines.push(`The earlier repair (${plan.history.replace(/^Repair history: /, '').split(' replaced')[0]}) was a clue that the obvious part wasn't it.`);
  if (offTrail.length) lines.push(`Tests that had nothing to do with this truck's problem: ${offTrail.join('; ')}. Each one cost labor time.`);
  if (laborMin > plan.budgetMin) lines.push(`You went ${laborMin - plan.budgetMin} min over the ${plan.budgetMin} min flat rate.`);
  else if (r.verdict === 'correct') lines.push(`Done in ${laborMin} of ${plan.budgetMin} flat-rate minutes.`);
  if (hintsUsed && r.score > 0) lines.push(`${hintsUsed} hint${hintsUsed > 1 ? 's' : ''} used: ${hintsUsed * HINT_COST} points off.`);
  const final = Math.max(0, r.score - (r.score > 0 ? hintsUsed * HINT_COST : 0));
  return { ...r, final, steps, proved, offTrail, lines };
}
