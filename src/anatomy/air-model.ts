// Small air brake model for the anatomical preview. It uses the same specs as the simulator's
// air physics (AIR_SPEC) but runs on its own, so the preview page needs no engine instance.
// Pressures in psi gauge, volumes in in³, amounts of air in free-air in³.
import { AIR_SPEC } from '../engine/physics/airbrakes';

const ATM = 14.7;
const SCFM = 1728 / 60;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export type FaultId = 'govStuck' | 'purgeStuck' | 'priLeak' | 'springLeak' | 'slackLF';
export const FAULTS: { id: FaultId; name: string; tell: string }[] = [
  { id: 'govStuck', name: 'Governor stuck loaded', tell: 'The compressor never unloads. Pressure climbs past 125 psi until the safety valve on the supply tank blows off near 150.' },
  { id: 'purgeStuck', name: 'Dryer purge valve stuck open', tell: 'Air blows out of the dryer purge while the compressor is loaded, so build-up is slow and may never reach cut-out at idle.' },
  { id: 'priLeak', name: 'Primary tank leak', tell: 'The primary (green) needle falls while the secondary holds. Below 60 psi the low air warning comes on.' },
  { id: 'springLeak', name: 'Spring brake diaphragm leak (left rear)', tell: 'With the park brake released, hold-off air hisses out of the left rear spring chamber and the tanks keep feeding it.' },
  { id: 'slackLF', name: 'Left front slack adjuster out of adjustment', tell: 'The left front pushrod strokes about 1.9 in at a full application. The Type 20 limit is 1.75 in.' },
];

export interface Vent { [port: string]: number }

export class AirModel {
  speed = 4;
  engine: 0 | 1 | 2 = 1;
  rpm = 0;
  crank = 0;
  supply = 0;
  pri = 0;
  sec = 0;
  /** Foot valve deliveries: primary (rear relay control) and secondary (front service). */
  ctlR = 0;
  svcF = 0;
  /** Rear relay valve output to the rear service chambers. */
  svcR = 0;
  /** Dash valve supply (two-way check output). */
  dash = 0;
  hold = 0;
  trailerSup = 0;
  trailerSvc = 0;
  parkIn = false;
  trailerIn = false;
  pedal = 0;
  loaded = true;
  purgeT = 0;
  safetyOpen = false;
  drain = false;
  water = 0.35;
  faults = new Set<FaultId>();
  msg = '';
  /** Flow in each line this step (free-air in³/s, positive = toward the consumer). */
  flow: Record<string, number> = {};
  vent: Vent = {};

  get lowAir() { return Math.min(this.pri, this.sec) < AIR_SPEC.lowAirWarningPsi; }
  get cutOut() { return this.faults.has('govStuck') ? 999 : AIR_SPEC.governorCutOut; }
  /** Spring brake application, 0 = fully released, 1 = fully applied by the power spring. */
  get spring() { return clamp((AIR_SPEC.springReleasePsi - this.hold) / (AIR_SPEC.springReleasePsi - AIR_SPEC.springApplyPsi), 0, 1); }
  /** Pushrod stroke in inches for a wheel. */
  stroke(w: 'lf' | 'rf' | 'lr' | 'rr') {
    const c = AIR_SPEC.chambers[w];
    const set = w === 'lf' && this.faults.has('slackLF') ? 1.9 : c.stroke;
    const p = w[1] === 'f' ? this.svcF : this.svcR;
    const svc = clamp(p / 100, 0, 1.15) * set;
    const spr = w[1] === 'r' ? this.spring * set * 1.08 : 0;
    return Math.min(c.max, Math.max(svc, spr));
  }

  setPark(inPushed: boolean) {
    if (inPushed && Math.max(this.pri, this.sec) < AIR_SPEC.parkHoldPsi) {
      this.msg = `The park knob won't stay in below ${AIR_SPEC.parkHoldPsi} psi. Build air first.`;
      return;
    }
    this.parkIn = inPushed;
    this.msg = inPushed ? 'Park knob in: hold-off air releases the spring brakes.' : 'Park knob out: hold-off air exhausts and the power springs apply the rear brakes.';
  }
  setTrailer(inPushed: boolean) {
    if (inPushed && Math.max(this.pri, this.sec) < AIR_SPEC.tpvClosePsi + 20) {
      this.msg = 'The trailer supply knob needs about 65 psi to stay in.';
      return;
    }
    this.trailerIn = inPushed;
    this.msg = inPushed ? 'Trailer supply in: the tractor protection valve opens and charges the trailer.' : 'Trailer supply out: the red line exhausts and the trailer spring brakes apply.';
  }

  /** Move `amt` free-air in³ out of one volume (psi, vol) — returns the new pressure. */
  private take(p: number, vol: number, amt: number) { return Math.max(0, p - (amt * ATM) / vol); }
  private give(p: number, vol: number, amt: number) { return p + (amt * ATM) / vol; }

  step(realDt: number) {
    const V = AIR_SPEC.volume;
    const sub = 4;
    this.vent = {};
    this.flow = {};
    for (let i = 0; i < sub; i++) this.sub((realDt * this.speed) / sub, V, realDt / sub);
  }

  private addFlow(k: string, v: number, wt: number) { this.flow[k] = (this.flow[k] ?? 0) + v * wt; }
  private addVent(k: string, v: number, wt: number) { this.vent[k] = (this.vent[k] ?? 0) + v * wt; }

  private sub(dt: number, V: typeof AIR_SPEC.volume, rdt: number) {
    if (dt <= 0) return;
    const wt = 0.25; // averaging over the 4 sub-steps
    const rpmT = [0, 650, 1500][this.engine];
    this.rpm += (rpmT - this.rpm) * Math.min(1, dt * 1.5);
    if (this.rpm < 5) this.rpm = 0;
    // shown at one-twentieth of real crank speed so the piston can be followed
    this.crank += ((this.rpm / 60) * 2 * Math.PI * rdt) / 20;

    // governor
    if (this.supply >= this.cutOut) { if (this.loaded) this.purgeT = AIR_SPEC.purgeBurstMs / 1000; this.loaded = false; }
    if (this.supply <= this.cutOut - AIR_SPEC.governorSpread) this.loaded = true;
    if (this.purgeT > 0) { this.purgeT -= dt; this.addVent('purge', 900, wt); }

    // compressor
    let deliv = 0;
    if (this.rpm > 100 && this.loaded) {
      const scfm = AIR_SPEC.compressorScfmPerRpm * this.rpm * clamp(1 - this.supply / AIR_SPEC.compressorStallPsi, 0, 1);
      deliv = scfm * SCFM;
      if (this.faults.has('purgeStuck')) {
        const lost = Math.min(deliv, AIR_SPEC.purgeLeakScfmPerPsia * (this.supply + ATM) * SCFM * 0.35);
        this.addVent('purge', lost, wt);
        deliv -= lost;
      }
      this.water = Math.min(1, this.water + dt * 0.0006);
    }
    this.supply = this.give(this.supply, V.supply, deliv * dt);
    this.addFlow('disch', deliv, wt); this.addFlow('dryerOut', deliv, wt);

    // safety valve
    if (this.supply > AIR_SPEC.safetyValvePsi) this.safetyOpen = true;
    if (this.supply < AIR_SPEC.safetyReseatPsi) this.safetyOpen = false;
    if (this.safetyOpen) { const a = 900 * dt; this.supply = this.take(this.supply, V.supply, a); this.addVent('safety', 900, wt); }

    // one-way check valves into primary and secondary
    const xfer = (to: 'pri' | 'sec', vol: number, line: string) => {
      const dp = this.supply - this[to];
      if (dp <= 0) return;
      const eq = (dp * V.supply * vol) / (V.supply + vol) / ATM; // amount that would equalise
      const a = Math.min(eq, 45 * dp * dt);
      this.supply = this.take(this.supply, V.supply, a);
      this[to] = this.give(this[to], vol, a);
      this.addFlow(line, a / dt, wt);
    };
    xfer('pri', V.primary, 'wetPri');
    xfer('sec', V.secondary, 'wetSec');

    // leaks and drains
    if (this.faults.has('priLeak')) {
      const r = ((AIR_SPEC.defaultLeakPsiPerMin * 0.45) / 60) * (this.pri / 100) * dt;
      this.pri = Math.max(0, this.pri - r);
      if (this.pri > 1) this.addVent('priLeak', 300, wt);
    }
    if (this.drain) {
      for (const [k, vol] of [['supply', V.supply], ['pri', V.primary], ['sec', V.secondary]] as const) {
        const p = this[k];
        this[k] = Math.max(0, p - p * 0.35 * dt);
        if (p > 1) this.addVent('drain_' + k, 400, wt);
        void vol;
      }
      this.water = Math.max(0, this.water - dt * 0.25);
    }

    // foot valve: primary circuit to the rear relay control, secondary circuit to the front
    const ped = clamp(this.pedal, 0, 1) * AIR_SPEC.footValveMaxPsi;
    const follow = (cur: number, tgt: number) => cur + (tgt - cur) * Math.min(1, dt * 9);
    // front service (secondary) through the quick release valve
    {
      const tgt = Math.min(ped, this.sec);
      const nx = follow(this.svcF, tgt);
      const d = nx - this.svcF;
      const vol = 110;
      if (d > 0) { const a = (d * vol) / ATM; this.sec = this.take(this.sec, V.secondary, a); this.addFlow('secFoot', a / dt, wt); this.addFlow('footQR', a / dt, wt); this.addFlow('qrL', a / dt / 2, wt); this.addFlow('qrR', a / dt / 2, wt); }
      else if (d < 0) { const a = (-d * vol) / ATM; this.addVent('qr', a / dt, wt); this.addFlow('qrL', -a / dt / 2, wt); this.addFlow('qrR', -a / dt / 2, wt); this.addFlow('footQR', -a / dt * 0.15, wt); }
      this.svcF = nx;
    }
    // rear: foot primary delivers a small control signal; the relay valve fills the chambers from the primary tank
    {
      const tgt = Math.min(ped, this.pri);
      const nx = follow(this.ctlR, tgt);
      const d = nx - this.ctlR;
      const vol = 18;
      if (d > 0) { const a = (d * vol) / ATM; this.pri = this.take(this.pri, V.primary, a); this.addFlow('priFoot', a / dt, wt); this.addFlow('footRelay', a / dt, wt); }
      else if (d < 0) { const a = (-d * vol) / ATM; this.addVent('foot', a / dt, wt); this.addFlow('footRelay', -a / dt, wt); }
      this.ctlR = nx;
      const tgtR = Math.min(this.ctlR, this.pri);
      const nr = follow(this.svcR, tgtR);
      const dr = nr - this.svcR;
      const rv = 160;
      if (dr > 0) { const a = (dr * rv) / ATM; this.pri = this.take(this.pri, V.primary, a); this.addFlow('priRelay', a / dt, wt); this.addFlow('relayL', a / dt / 2, wt); this.addFlow('relayR', a / dt / 2, wt); }
      else if (dr < 0) { const a = (-dr * rv) / ATM; this.addVent('relay', a / dt, wt); this.addFlow('relayL', -a / dt / 2, wt); this.addFlow('relayR', -a / dt / 2, wt); }
      this.svcR = nr;
    }

    // two-way check valve: the dash valves are fed from whichever tank is higher
    const src: 'pri' | 'sec' = this.pri >= this.sec ? 'pri' : 'sec';
    this.dash = Math.max(this.pri, this.sec);
    const fromTank = (a: number) => {
      const vol = src === 'pri' ? V.primary : V.secondary;
      this[src] = this.take(this[src], vol, a);
      this.addFlow(src === 'pri' ? 'priDC' : 'secDC', a / dt, wt);
      this.addFlow('dcDash', a / dt, wt);
    };

    // park control valve and spring brake hold-off
    if (this.parkIn && this.dash < AIR_SPEC.parkPopPsi) { this.parkIn = false; this.msg = `Park knob popped out below ${AIR_SPEC.parkPopPsi} psi: the spring brakes applied.`; }
    {
      const tgt = this.parkIn ? this.dash : 0;
      const nx = follow(this.hold, tgt);
      const d = nx - this.hold;
      const vol = V.holdoff * 2;
      if (d > 0) { const a = (d * vol) / ATM; fromTank(a); this.addFlow('dashP', a / dt, wt); this.addFlow('park', a / dt, wt); this.addFlow('sbL', a / dt / 2, wt); this.addFlow('sbR', a / dt / 2, wt); }
      else if (d < 0) { const a = (-d * vol) / ATM; this.addVent('sbqr', a / dt, wt); this.addFlow('sbL', -a / dt / 2, wt); this.addFlow('sbR', -a / dt / 2, wt); this.addFlow('park', -a / dt * 0.2, wt); }
      this.hold = nx;
      if (this.faults.has('springLeak') && this.hold > 2) {
        const a = 60 * (this.hold / 100);
        this.addVent('springLeak', a, wt);
        if (this.parkIn) { fromTank(a * dt); this.addFlow('dashP', a, wt); this.addFlow('park', a, wt); this.addFlow('sbL', a, wt); }
        else this.hold = Math.max(0, this.hold - (a * dt * ATM) / vol);
      }
    }

    // trailer supply valve, tractor protection valve, trailer reservoirs
    if (this.trailerIn && this.dash < AIR_SPEC.tpvClosePsi) { this.trailerIn = false; this.msg = 'Trailer supply knob popped out: the tractor protection valve closed.'; }
    {
      const tgt = this.trailerIn ? this.dash : 0;
      const nx = this.trailerSup + (tgt - this.trailerSup) * Math.min(1, dt * 0.6);
      const d = nx - this.trailerSup;
      const vol = 1600;
      if (d > 0) { const a = (d * vol) / ATM; fromTank(a); this.addFlow('dashT', a / dt, wt); this.addFlow('tSup', a / dt, wt); this.addFlow('ghSup', a / dt, wt); }
      else if (d < 0) { const a = (-d * vol) / ATM; this.addVent('trailerSup', a / dt, wt); this.addFlow('tSup', -a / dt, wt); this.addFlow('ghSup', -a / dt, wt); }
      this.trailerSup = nx;
      const open = this.trailerSup > AIR_SPEC.tpvClosePsi;
      const st = open ? Math.max(this.svcF, this.ctlR) : 0;
      const ns = follow(this.trailerSvc, st);
      const ds = ns - this.trailerSvc;
      if (ds > 0) { const a = (ds * 90) / ATM; this.addFlow('tSvc', a / dt, wt); this.addFlow('ghSvc', a / dt, wt); }
      else if (ds < 0) { const a = (-ds * 90) / ATM; this.addFlow('tSvc', -a / dt, wt); this.addFlow('ghSvc', -a / dt, wt); }
      this.trailerSvc = ns;
    }
  }
}
