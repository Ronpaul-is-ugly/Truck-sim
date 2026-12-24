// Aftertreatment system: the DOC, DPF, DEF dosing, SCR and ASC model (aftertreatment-chem.ts) running inside
// the shared truck, fed by the engine's exhaust stream and pushing back on it.
//
// Reads:   engine speed, load (road + accessories), exhaust flow (powertrain), ambient, road speed,
//          part faults (mech.doc, mech.hcDoser, mech.dpf, mech.dpfHose, mech.defDoser, mech.defFluid, mech.scr,
//          noxin.sensor drift), the DEF level and DPF loading the instructor sets, and a parked regen request
//          from the ACM (outputs.acm.regenActiveSinceMs).
// Writes:  s.exhaust (temperatures, soot, back pressure, regen), the NOx the sensors see, the DPF delta-P the
//          sensor sees, the DEF level, and s.conditions.dpf (normal / soot / plugged) from the real soot load.
// Pushes back: the powertrain reads the back pressure (pumping work = more load and fuel) and holds high
//          idle during a parked regen.
//
// The chemistry steps every 100 ms of truck time. A parked regen is time-compressed (PARKED_TIME_X) like the
// batteries in the charging system, so a student watches a 30-minute regen in under a minute.
import type { System, SimContext } from '../system';
import type { TruckState, DpfLoading } from '../state';
import type { FaultSet } from '../faults';
import { AftertreatmentModel, exhaustFlow, SOOT_LIMITS, type AtFault, type EngineIn } from './aftertreatment-chem';

export const AT_SPEC = {
  stepMs: 100,
  /** Truck seconds per real second while a parked regen burns. */
  parkedTimeX: 60,
  /** Soot load set by the instructor's DPF conditions, g/L. */
  sootFor: { normal: 2.2, soot: 8.6, plugged: 11.5 } as Record<DpfLoading, number>,
} as const;

/** Faults on the truck's parts, and the aftertreatment model's name for each. */
export const AT_PARTS: { part: string; kind: 'damaged' | 'stuck' | 'leak' | 'drift'; at: AtFault }[] = [
  { part: 'mech.doc', kind: 'damaged', at: 'docFace' },
  { part: 'mech.hcDoser', kind: 'stuck', at: 'hcDoser' },
  { part: 'mech.dpf', kind: 'damaged', at: 'dpfCrack' },
  { part: 'mech.dpfHose', kind: 'leak', at: 'dpHose' },
  { part: 'mech.defDoser', kind: 'stuck', at: 'doserStuck' },
  { part: 'mech.defFluid', kind: 'damaged', at: 'defQuality' },
  { part: 'mech.scr', kind: 'damaged', at: 'scrAged' },
  { part: 'noxin.sensor', kind: 'drift', at: 'noxInDrift' },
];

/** Which DPF condition the real soot load amounts to. */
export function dpfLoading(sootGL: number): DpfLoading {
  return sootGL > SOOT_LIMITS.severe ? 'plugged' : sootGL > SOOT_LIMITS.parked ? 'soot' : 'normal';
}

function engineIn(s: TruckState): EngineIn {
  const run = s.running;
  return { running: run, rpm: run ? s.rpm : 0, load: run ? s.load : 0, mdot: run ? Math.max(0.02, s.exhaust.mdotKgS) : 0, ambientC: s.ambientC, mph: s.speedMph, noxK: s.egr.noxK, pmK: s.egr.pmK };
}

export class AftertreatmentSystem implements System {
  id = 'aftertreatment';
  /** After the engine and air (they set the flow and load), before the sensors and modules read it. */
  order = 230;
  readonly model = new AftertreatmentModel();
  private acc = 0;
  private lastDpf: DpfLoading | null = null;
  private lastDef: number | null = null;

  init(ctx: SimContext): void {
    const s = ctx.state, m = this.model;
    // start in equilibrium with how the truck starts (a truck at 62 mph has hot bricks; one parked cold doesn't)
    s.exhaust.mdotKgS = exhaustMdot(s);
    this.syncFaults(ctx.faults);
    const T = s.ambientC;
    m.Tpipe = m.Tdoc = m.Tdpf = m.Tmix = m.Tscr = m.Tasc = T;
    m.defLevel = s.conditions.defLevelPct;
    for (let i = 0; i < 900; i++) m.step(1, engineIn(s));
    m.regen = 'none';
    m.regenMsg = '';
    m.setSoot(AT_SPEC.sootFor[s.conditions.dpf]);
    m.defLevel = s.conditions.defLevelPct;
    m.codesLatched.clear();
    this.lastDpf = s.conditions.dpf;
    this.lastDef = s.conditions.defLevelPct;
    this.write(s);
  }

  step(ctx: SimContext): void {
    const s = ctx.state, m = this.model, o = ctx.outputs.acm;
    // instructor changed a condition: the parts follow it
    if (s.conditions.dpf !== this.lastDpf) m.setSoot(AT_SPEC.sootFor[s.conditions.dpf]);
    if (s.conditions.defLevelPct !== this.lastDef) m.defLevel = s.conditions.defLevelPct;
    this.syncFaults(ctx.faults);
    // the ACM accepted a parked regen request from the service tool
    if (o.regenActiveSinceMs !== null && m.regen !== 'parked') {
      m.requestParked();
      if ((m.regen as string) !== 'parked') o.regenActiveSinceMs = null;
    }
    this.acc += ctx.dtMs;
    while (this.acc >= AT_SPEC.stepMs) {
      this.acc -= AT_SPEC.stepMs;
      const dt = AT_SPEC.stepMs / 1000;
      if (m.regen === 'parked') for (let i = 0; i < AT_SPEC.parkedTimeX / 5; i++) m.step(dt * 5, engineIn(s));
      else m.step(dt, engineIn(s));
    }
    if (o.regenActiveSinceMs !== null && m.regen !== 'parked') o.regenActiveSinceMs = null;
    this.write(s);
  }

  private syncFaults(F: FaultSet): void {
    const f = this.model.faults;
    for (const p of AT_PARTS) {
      const on = !!F.has(p.part, p.kind);
      if (on && !f.has(p.at)) f.add(p.at);
      else if (!on && f.has(p.at)) {
        f.delete(p.at);
        if (p.at === 'docFace' || p.at === 'hcDoser') this.model.codesLatched.delete('doc');
      }
    }
  }

  /** Publish what the aftertreatment is doing into the shared truck state. */
  private write(s: TruckState): void {
    const m = this.model, x = s.exhaust, sen = m.sensors, run = s.running;
    x.turboOutC = m.st[0].T;
    x.docOutC = m.st[1].T;
    x.dpfOutC = m.st[2].T;
    x.scrInC = m.st[3].T;
    x.tailpipeC = m.st[5].T;
    x.sootGL = m.soot;
    x.ashGL = m.ash;
    x.dpKpa = m.dp;
    x.regen = m.regen;
    x.regenMsg = m.regenMsg;
    x.defMlMin = m.defMlMin;
    x.scrEff = m.eff.scr;
    // what the sensors are exposed to (their own element faults are applied by the sensor devices)
    s.noxInPpm = run ? m.st[0].nox : 0;
    s.noxOutPpm = run ? m.st[5].nox + 0.9 * m.st[5].nh3 : 0;
    s.dpfDeltaPKpa = run ? sen.dp : 0;
    s.defLevelPct = m.defLevel;
    s.conditions.defLevelPct = m.defLevel;
    s.conditions.dpf = dpfLoading(m.soot);
    this.lastDpf = s.conditions.dpf;
    this.lastDef = m.defLevel;
  }
}

/** Exhaust mass flow from the engine's air flow and fuel, kg/s. */
export function exhaustMdot(s: TruckState): number {
  if (!s.running) return 0;
  return s.mafKgh > 0 ? (s.mafKgh + s.fuelRateLph * 0.84) / 3600 : exhaustFlow(s.rpm, s.load);
}
