// Aftertreatment ACM: smart NOx sensors (on their own CAN sub-network), DEF level and temperature, DPF ΔP.
import { ControlModule, SAMPLE_MS, TIMEOUT_MS, type ModuleEnv, type Periodic } from './module';
import type { Condition } from './dtc';
import type { Frame } from '../j1939/frames';
import type { MessageBus, TimedFrame } from '../j1939/bus';
import type { TruckState } from '../state';
import { dpfFlowK, sootFromDp, SOOT_LIMITS } from '../physics/aftertreatment-chem';

/** A real ACM watches SCR efficiency over a while before setting the code. */
const SCR_EFF_DELAY_MS = 20000;
const sig = (x: number) => 1 / (1 + Math.exp(-x));
/** Share of the NOx a healthy SCR converts at this inlet temperature: lights off near 220 °C, fades a little when very hot. */
const scrExpected = (T: number) => 0.95 * sig((T - 220) / 22) * (1 - 0.2 * sig((T - 490) / 35));

export const NOX_IDS = { noxin: 0x18f00e51, noxout: 0x18f00f52 } as const;

export class Acm extends ControlModule {
  protected periodic: Periodic[];
  get outputs() {
    return this.env.outputs.acm;
  }
  private nox = new Map<number, TimedFrame>();
  regenMsg = '';
  /** How long outlet NOx has tracked the inlet with a hot SCR (debounces the SCR efficiency code). */
  private lowEffMs = 0;
  constructor(env: ModuleEnv, private subnet: MessageBus) {
    super('acm', env, ['noxin', 'noxout', 'def', 'dpf', 'deft']);
    this.watch = [0x0cf00400];
    subnet.subscribe(0x3d, (f) => this.awake && this.nox.set(f.id, f));
    this.periodic = [
      { id: 0x18fe563d, period: 1000, build: () => this.at1t1i() },
      { id: 0x18feca3d, period: 1000, build: () => this.dm1() },
    ];
  }
  /** NOx value as reported by the smart sensor, or null if it is silent or reporting an error. */
  noxPpm(cid: 'noxin' | 'noxout'): number | null {
    const f = this.nox.get(NOX_IDS[cid]);
    if (!f || this.env.now() - f.t > TIMEOUT_MS) return null;
    return (f.bytes[0] | (f.bytes[1] << 8)) * 0.05 - 200;
  }
  protected checks(now: number, s: TruckState): Condition[] {
    const c: Condition[] = [];
    let lowEff = false;
    for (const cid of ['noxin', 'noxout'] as const) {
      const f = this.nox.get(NOX_IDS[cid]);
      const silent = !f || now - f.t > TIMEOUT_MS;
      if (silent) {
        if (now - this.wakeAt > TIMEOUT_MS) c.push(this.cond(cid, 9));
        continue;
      }
      if ((f!.bytes[5] & 31) === 12) c.push(this.cond(cid, 12));
      else if (s.running) {
        // what this sensor should read: engine-out NOx before the SCR; after it, what an SCR at this
        // temperature leaves (a cold SCR passes most of it)
        const engineOut = 150 + 600 * s.load;
        const model = cid === 'noxin' ? engineOut : Math.max(12 + 20 * s.load, engineOut * (1 - scrExpected(s.exhaust.scrInC)));
        const ppm = this.noxPpm(cid)!;
        if (ppm / model <= 2) continue;
        // high outlet NOx: either the SCR isn't converting (outlet tracks the inlet) or the outlet sensor is wrong
        const inlet = cid === 'noxout' ? this.noxPpm('noxin') : null;
        if (inlet !== null && ppm > inlet * 0.3 && ppm < inlet * 1.15 && s.exhaust.scrInC > 250) lowEff = true;
        else c.push(this.cond(cid, 20));
      }
    }
    this.lowEffMs = lowEff ? this.lowEffMs + SAMPLE_MS : Math.max(0, this.lowEffMs - SAMPLE_MS);
    if (this.lowEffMs > SCR_EFF_DELAY_MS) c.push(this.cond('scr', 18));
    const def = this.input('def').value;
    if (def !== null && def <= 1) c.push(this.cond('def', 1));
    else if (def !== null && def < 10) c.push(this.cond('def', 17));
    const soot = this.sootEstimate(s);
    if (s.running && soot !== null) {
      if (soot > SOOT_LIMITS.severe) c.push(this.cond('dpf', 0));
      else if (soot > SOOT_LIMITS.parked) c.push(this.cond('dpf', 16));
    }
    return c;
  }
  /** Soot load the ACM works out from the delta-P sensor and the exhaust flow, g/L. At low flow (idle) the
   *  reading is too small to trust, so it keeps its last estimate. */
  private lastSoot: number | null = null;
  sootEstimate(s: TruckState): number | null {
    const dp = this.input('dpf').value;
    if (dp === null) return null;
    const k = dpfFlowK(s.exhaust.mdotKgS, s.exhaust.dpfOutC);
    if (k > 0.15 && s.running) this.lastSoot = sootFromDp(dp, k, s.exhaust.ashGL);
    return this.lastSoot;
  }
  protected updateOutputs(): void {
    const o = this.env.outputs.acm;
    const def = this.input('def').value;
    o.inducementCapMph = def !== null && def <= 1 ? 5 : 999;
    const s = this.env.state();
    const soot = this.sootEstimate(s);
    o.dpfPlugged = s.running && soot !== null && soot > SOOT_LIMITS.severe;
  }
  /** Parked regen request from the service tool (5.5 runRegen). */
  protected onProprietary(f: TimedFrame): void {
    if (f.bytes[0] !== 0x02) return;
    const s = this.env.state();
    const soot = this.sootEstimate(s);
    let code = 0;
    if (soot !== null && soot > SOOT_LIMITS.severe) code = 2; // refused: too much soot
    else if (soot === null || soot <= SOOT_LIMITS.active || !s.running) code = 1; // not needed
    else if (s.speedMph > 1) code = 3; // refused: the truck is moving
    else this.env.outputs.acm.regenActiveSinceMs = this.env.now();
    this.regenMsg = [
      'Parked regen started: high idle, the 7th injector heats the DOC and the soot burns off (shown about 60× faster than real time).',
      'Parked regen not needed: DPF soot load is normal.',
      'Parked regen refused: soot load is too high for a safe regen. Remove the DPF for cleaning (follow OEM procedure).',
      'Parked regen refused: stop the truck and set the parking brake first.',
    ][code];
    this.send({ id: 0x18ef0000 | (f.sa << 8) | this.sa, sa: this.sa, pgn: 61184, acr: 'PropA', name: 'Parked regen response', period: 0, bytes: [0x02, code, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff], decode: this.regenMsg });
  }
  private at1t1i(): Frame {
    const d = this.input('def');
    const bad = !d.valid;
    return this.frame({ id: 0x18fe563d, acr: 'AT1T1I', name: 'Aftertreatment 1 DEF Tank 1 Info', period: 1000,
      bytes: [bad ? 0xfe : Math.round((d.value ?? 0) / 0.4), 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff],
      labels: ['SPN 1761 DEF tank volume (0.4 %/bit)', 'n/a', 'n/a', 'n/a', 'n/a', 'n/a', 'n/a', 'n/a'], hl: [0],
      decode: bad ? 'DEF level: ERROR indicator (0xFE)' : `DEF tank ${Math.round(d.value ?? 0)}%` });
  }
}
