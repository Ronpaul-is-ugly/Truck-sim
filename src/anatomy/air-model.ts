// Air brake model behind the anatomical 3D view. Two sources share one shape (AirView):
//   AirModel   its own small sim (standalone preview and plumbing practice). It uses the same specs as the
//              simulator's air physics (AIR_SPEC) and knows which lines are disconnected, so an open
//              fitting blows air and whatever is downstream of it gets none.
//   EngineAir  (engine-air.ts) reads the shared truck engine on the Air brakes page.
// Pressures in psi gauge, volumes in in³, amounts of air in free-air in³.
import { AIR_SPEC } from '../engine/physics/airbrakes';

const ATM = 14.7;
const SCFM = 1728 / 60;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export type WheelId = 'lf' | 'rf' | 'lr' | 'rr' | 'tl' | 'tr';
export const WHEELS: WheelId[] = ['lf', 'rf', 'lr', 'rr', 'tl', 'tr'];

export type FaultId = 'govStuck' | 'purgeStuck' | 'priLeak' | 'springLeak' | 'slackLF';
export const FAULTS: { id: FaultId; name: string; tell: string }[] = [
  { id: 'govStuck', name: 'Governor stuck loaded', tell: 'The compressor never unloads. Pressure climbs past 125 psi until the safety valve on the supply tank blows off near 150.' },
  { id: 'purgeStuck', name: 'Dryer purge valve stuck open', tell: 'Air blows out of the dryer purge while the compressor is loaded, so build-up is slow and may never reach cut-out at idle.' },
  { id: 'priLeak', name: 'Primary tank leak', tell: 'The primary (green) needle falls while the secondary holds. Below 60 psi the low air warning comes on.' },
  { id: 'springLeak', name: 'Spring brake diaphragm leak (left rear)', tell: 'With the park brake released, hold-off air hisses out of the left rear spring chamber and the tanks keep feeding it.' },
  { id: 'slackLF', name: 'Left front slack adjuster out of adjustment', tell: 'The left front pushrod strokes about 1.9 in at a full application. The Type 20 limit is 1.75 in.' },
];

/** What the 3D model reads. */
export interface AirView {
  rpm: number; crank: number; loaded: boolean; purgeT: number; safetyOpen: boolean;
  supply: number; pri: number; sec: number; water: number; drain: boolean;
  pedal: number; ctlR: number; svcF: number; svcR: number; dash: number; hold: number;
  parkIn: boolean; trailerIn: boolean; trailerSup: number; trailerSvc: number;
  /** Trailer reservoir, trailer spring brake hold-off, trailer relay valve output. */
  tTank: number; tHold: number; tSvc: number;
  /** Service and hold-off pressure actually reaching each chamber. */
  ch: Record<WheelId, number>;
  ho: Record<WheelId, number>;
  flow: Record<string, number>;
  vent: Record<string, number>;
  readonly lowAir: boolean;
  /** Spring brake application at a wheel, 0 released .. 1 applied. */
  springAt(w: WheelId): number;
  /** Pushrod stroke in inches. */
  stroke(w: WheelId): number;
  hasFault(id: FaultId): boolean;
}

const SPEC: Record<WheelId, { stroke: number; max: number; limit: number }> = {
  lf: AIR_SPEC.chambers.lf, rf: AIR_SPEC.chambers.rf, lr: AIR_SPEC.chambers.lr, rr: AIR_SPEC.chambers.rr,
  tl: AIR_SPEC.chambers.lr, tr: AIR_SPEC.chambers.lr,
};
export const chamberSpec = (w: WheelId) => SPEC[w];
export const springFrom = (hold: number) =>
  clamp((AIR_SPEC.springReleasePsi - hold) / (AIR_SPEC.springReleasePsi - AIR_SPEC.springApplyPsi), 0, 1);
export function strokeFrom(w: WheelId, svc: number, spring: number, slackOut = false) {
  const c = SPEC[w];
  const set = slackOut ? 1.9 : c.stroke;
  const s = clamp(svc / 100, 0, 1.15) * set;
  const sp = w[1] === 'f' ? 0 : spring * set * 1.08;
  return Math.min(c.max, Math.max(s, sp));
}

const add = (o: Record<string, number>, k: string, v: number) => { o[k] = (o[k] ?? 0) + v; };

/** The trailer side, shared by both sources: a trailer reservoir charged through the spring brake valve
 * from the red line, spring brakes held off while the red line is charged, and a relay valve that
 * fills the trailer service chambers from the reservoir when the blue line carries a signal. */
export function stepTrailer(v: AirView, dt: number, ok: (id: string) => boolean = () => true) {
  if (dt <= 0) return;
  const follow = (cur: number, tgt: number, k: number) => cur + (tgt - cur) * Math.min(1, dt * k);
  const sup = ok('tSupT') ? v.trailerSup : 0;
  if (!ok('tSupT') && v.trailerSup > 3) add(v.vent, 'cut_tSupT', v.trailerSup * 4);
  // reservoir charges through the spring brake valve's internal check (it never flows back)
  if (sup > v.tTank + 0.05) {
    if (ok('tTank')) {
      const n = follow(v.tTank, sup, 0.5);
      const f = ((n - v.tTank) * 1600) / ATM / dt;
      add(v.flow, 'tTank', f); add(v.flow, 'tSupT', f);
      v.tTank = n;
    } else add(v.vent, 'cut_tTank', sup * 4);
  }
  // spring brake valve: red line above about 60 psi holds the springs off; below, it exhausts them
  const hTgt = sup >= AIR_SPEC.springReleasePsi - 5 ? Math.min(sup, v.tTank + 20) : 0;
  const nh = follow(v.tHold, hTgt, 5);
  if (nh < v.tHold - 0.05) add(v.vent, 'tsbv', ((v.tHold - nh) * 240) / ATM / dt);
  else if (nh > v.tHold + 0.05) { const f = ((nh - v.tHold) * 120) / ATM / dt; add(v.flow, 'tHoldL', f); add(v.flow, 'tHoldR', f); add(v.flow, 'tSupT', f); }
  v.tHold = nh;
  // relay valve: blue line signal -> reservoir air to the service chambers
  const ctl = ok('tSvcT') ? v.trailerSvc : 0;
  if (!ok('tSvcT') && v.trailerSvc > 3) add(v.vent, 'cut_tSvcT', v.trailerSvc * 3);
  if (!ok('tRelaySup') && v.tTank > 3) { add(v.vent, 'cut_tRelaySup', v.tTank * 4); v.tTank = Math.max(0, v.tTank - v.tTank * 0.4 * dt); }
  const sTgt = ok('tRelaySup') ? Math.min(ctl, v.tTank) : 0;
  const ns = follow(v.tSvc, sTgt, 9);
  if (ns > v.tSvc + 0.02) {
    const a = ((ns - v.tSvc) * 160) / ATM;
    v.tTank = Math.max(0, v.tTank - (a * ATM) / 1600);
    add(v.flow, 'tRelaySup', a / dt); add(v.flow, 'tRelayL', a / 2 / dt); add(v.flow, 'tRelayR', a / 2 / dt); add(v.flow, 'tSvcT', a / 8 / dt);
  } else if (ns < v.tSvc - 0.02) {
    const a = ((v.tSvc - ns) * 160) / ATM;
    add(v.vent, 'trelay', a / dt); add(v.flow, 'tRelayL', -a / 2 / dt); add(v.flow, 'tRelayR', -a / 2 / dt);
  }
  v.tSvc = ns;
  for (const [w, sideS, sideH] of [['tl', 'tRelayL', 'tHoldL'], ['tr', 'tRelayR', 'tHoldR']] as const) {
    v.ch[w] = ok(sideS) ? v.tSvc : 0;
    v.ho[w] = ok(sideH) ? v.tHold : 0;
    if (!ok(sideS) && v.tSvc > 3) add(v.vent, 'cut_' + sideS, v.tSvc * 3);
    if (!ok(sideH) && v.tHold > 3) add(v.vent, 'cut_' + sideH, v.tHold * 3);
  }
}

export class AirModel implements AirView {
  speed = 4;
  engine: 0 | 1 | 2 = 1;
  rpm = 0;
  crank = 0;
  supply = 0;
  pri = 0;
  sec = 0;
  ctlR = 0;
  svcF = 0;
  svcR = 0;
  dash = 0;
  hold = 0;
  trailerSup = 0;
  trailerSvc = 0;
  tTank = 0;
  tHold = 0;
  tSvc = 0;
  ch: Record<WheelId, number> = { lf: 0, rf: 0, lr: 0, rr: 0, tl: 0, tr: 0 };
  ho: Record<WheelId, number> = { lf: 0, rf: 0, lr: 0, rr: 0, tl: 0, tr: 0 };
  parkIn = false;
  trailerIn = false;
  pedal = 0;
  loaded = true;
  purgeT = 0;
  safetyOpen = false;
  drain = false;
  water = 0.35;
  faults = new Set<FaultId>();
  /** Lines that are not connected (plumbing practice). */
  cut = new Set<string>();
  msg = '';
  flow: Record<string, number> = {};
  vent: Record<string, number> = {};

  get lowAir() { return Math.min(this.pri, this.sec) < AIR_SPEC.lowAirWarningPsi; }
  get cutOut() { return this.faults.has('govStuck') || this.cut.has('govSig') ? 999 : AIR_SPEC.governorCutOut; }
  hasFault(id: FaultId) { return this.faults.has(id); }
  /** Rear tractor spring application (left rear). */
  get spring() { return this.springAt('lr'); }
  springAt(w: WheelId) { return w[1] === 'f' ? 0 : springFrom(this.ho[w]); }
  stroke(w: WheelId) { return strokeFrom(w, this.ch[w], this.springAt(w), w === 'lf' && this.faults.has('slackLF')); }
  ok = (id: string) => !this.cut.has(id);
  /** Dash valve supply through the two-way check, from whichever connected tank is higher. */
  dashNow() { return this.ok('dcDash') ? Math.max(this.ok('priDC') ? this.pri : 0, this.ok('secDC') ? this.sec : 0) : 0; }

  /** Empty every volume (plumbing practice starts from a dead system). */
  empty() {
    for (const k of ['supply', 'pri', 'sec', 'ctlR', 'svcF', 'svcR', 'dash', 'hold', 'trailerSup', 'trailerSvc', 'tTank', 'tHold', 'tSvc'] as const) this[k] = 0;
    for (const w of WHEELS) { this.ch[w] = 0; this.ho[w] = 0; }
    this.parkIn = false; this.trailerIn = false; this.pedal = 0; this.loaded = true; this.water = 0;
  }

  setPark(inPushed: boolean) {
    if (inPushed && !this.ok('dashP')) { this.msg = 'No air reaches the park control valve: its supply line is not connected.'; return; }
    if (inPushed && this.dashNow() < AIR_SPEC.parkHoldPsi) {
      this.msg = `The park knob won't stay in below ${AIR_SPEC.parkHoldPsi} psi. Build air first.`;
      return;
    }
    this.parkIn = inPushed;
    this.msg = inPushed ? 'Park knob in: hold-off air releases the spring brakes.' : 'Park knob out: hold-off air exhausts and the power springs apply the rear brakes.';
  }
  setTrailer(inPushed: boolean) {
    if (inPushed && !this.ok('dashT')) { this.msg = 'No air reaches the trailer supply valve: its supply line is not connected.'; return; }
    if (inPushed && this.dashNow() < AIR_SPEC.tpvClosePsi + 20) {
      this.msg = 'The trailer supply knob needs about 65 psi to stay in.';
      return;
    }
    this.trailerIn = inPushed;
    this.msg = inPushed ? 'Trailer supply in: the tractor protection valve opens and charges the trailer.' : 'Trailer supply out: the red line exhausts and the trailer spring brakes apply.';
  }

  private take(p: number, vol: number, amt: number) { return Math.max(0, p - (amt * ATM) / vol); }
  private give(p: number, vol: number, amt: number) { return p + (amt * ATM) / vol; }

  step(realDt: number) {
    this.vent = {};
    this.flow = {};
    this.dash = this.dashNow();
    const sub = 4;
    for (let i = 0; i < sub; i++) this.sub((realDt * this.speed) / sub, realDt / sub);
    for (const k in this.flow) this.flow[k] /= sub;
    for (const k in this.vent) this.vent[k] /= sub;
  }

  private addFlow(k: string, v: number) { add(this.flow, k, v); }
  private addVent(k: string, v: number) { if (v > 0) add(this.vent, k, v); }
  /** An open fitting on a tank: blow tank air out at the cut line's upstream end. */
  private blow(line: string, key: 'supply' | 'pri' | 'sec', vol: number, dt: number) {
    const p = this[key];
    if (p < 0.5 || dt <= 0) return;
    const a = Math.min((p * vol) / ATM, 260 * Math.sqrt(p) * dt);
    this[key] = this.take(p, vol, a);
    this.addVent('cut_' + line, a / dt);
  }

  private sub(dt: number, rdt: number) {
    if (dt <= 0) return;
    const V = AIR_SPEC.volume;
    const ok = this.ok;
    const rpmT = [0, 650, 1500][this.engine];
    this.rpm += (rpmT - this.rpm) * Math.min(1, dt * 1.5);
    if (this.rpm < 5) this.rpm = 0;
    this.crank += ((this.rpm / 60) * 2 * Math.PI * rdt) / 20; // shown at 1/20 speed

    // governor (no signal line: it never cuts out; no unloader line: the compressor can't unload)
    if (this.supply >= this.cutOut) {
      if (ok('unloader')) { if (this.loaded) this.purgeT = AIR_SPEC.purgeBurstMs / 1000; this.loaded = false; }
      else this.addVent('cut_unloader', 300);
    }
    if (this.supply <= this.cutOut - AIR_SPEC.governorSpread) this.loaded = true;
    if (this.purgeT > 0) { this.purgeT -= dt; this.addVent('purge', 900); }

    // compressor -> dryer -> supply tank
    let deliv = 0;
    if (this.rpm > 100 && this.loaded) {
      const scfm = AIR_SPEC.compressorScfmPerRpm * this.rpm * clamp(1 - this.supply / AIR_SPEC.compressorStallPsi, 0, 1);
      deliv = scfm * SCFM;
      if (this.faults.has('purgeStuck')) {
        const lost = Math.min(deliv, AIR_SPEC.purgeLeakScfmPerPsia * (this.supply + ATM) * SCFM * 0.35);
        this.addVent('purge', lost);
        deliv -= lost;
      }
      this.water = Math.min(1, this.water + dt * 0.0006);
    }
    if (!ok('disch')) { this.addVent('cut_disch', deliv); deliv = 0; }
    else if (!ok('dryerOut')) { this.addFlow('disch', deliv); this.addVent('cut_dryerOut', deliv); deliv = 0; }
    else { this.addFlow('disch', deliv); this.addFlow('dryerOut', deliv); }
    this.supply = this.give(this.supply, V.supply, deliv * dt);

    // safety valve
    if (this.supply > AIR_SPEC.safetyValvePsi) this.safetyOpen = true;
    if (this.supply < AIR_SPEC.safetyReseatPsi) this.safetyOpen = false;
    if (this.safetyOpen) { this.supply = this.take(this.supply, V.supply, 900 * dt); this.addVent('safety', 900); }

    // one-way checks into primary and secondary
    const xfer = (to: 'pri' | 'sec', vol: number, line: string) => {
      if (!ok(line)) { this.blow(line, 'supply', V.supply, dt); return; }
      const dp = this.supply - this[to];
      if (dp <= 0) return;
      const eq = (dp * V.supply * vol) / (V.supply + vol) / ATM;
      const a = Math.min(eq, 45 * dp * dt);
      this.supply = this.take(this.supply, V.supply, a);
      this[to] = this.give(this[to], vol, a);
      this.addFlow(line, a / dt);
    };
    xfer('pri', V.primary, 'wetPri');
    xfer('sec', V.secondary, 'wetSec');
    if (!ok('govSig')) this.blow('govSig', 'supply', V.supply, dt * 0.15);

    // leaks and drains
    if (this.faults.has('priLeak')) {
      this.pri = Math.max(0, this.pri - ((AIR_SPEC.defaultLeakPsiPerMin * 0.45) / 60) * (this.pri / 100) * dt);
      if (this.pri > 1) this.addVent('priLeak', 300);
    }
    if (this.drain) {
      for (const k of ['supply', 'pri', 'sec'] as const) {
        const p = this[k];
        this[k] = Math.max(0, p - p * 0.35 * dt);
        if (p > 1) this.addVent('drain_' + k, 400);
      }
      this.water = Math.max(0, this.water - dt * 0.25);
    }
    // open tank fittings (plumbing practice)
    if (!ok('priFoot')) this.blow('priFoot', 'pri', V.primary, dt);
    if (!ok('secFoot')) this.blow('secFoot', 'sec', V.secondary, dt);
    if (!ok('priRelay')) this.blow('priRelay', 'pri', V.primary, dt);
    if (!ok('priDC')) this.blow('priDC', 'pri', V.primary, dt * 0.5);
    if (!ok('secDC')) this.blow('secDC', 'sec', V.secondary, dt * 0.5);

    const ped = clamp(this.pedal, 0, 1) * AIR_SPEC.footValveMaxPsi;
    const follow = (cur: number, tgt: number, k = 9) => cur + (tgt - cur) * Math.min(1, dt * k);

    // front service: foot valve secondary -> quick release -> front chambers
    {
      const src = ok('secFoot') ? this.sec : 0;
      const nx = follow(this.svcF, Math.min(ped, src));
      const d = nx - this.svcF;
      const open = !ok('footQR');
      const vol = open ? 40 : 110;
      if (d > 0) { const a = (d * vol) / ATM; this.sec = this.take(this.sec, V.secondary, a); this.addFlow('secFoot', a / dt); if (!open) { this.addFlow('footQR', a / dt); this.addFlow('qrL', a / dt / 2); this.addFlow('qrR', a / dt / 2); } }
      else if (d < 0) { const a = (-d * vol) / ATM; if (!open) { this.addVent('qr', a / dt); this.addFlow('qrL', -a / dt / 2); this.addFlow('qrR', -a / dt / 2); } else this.addVent('foot', a / dt); }
      this.svcF = nx;
      if (open && this.svcF > 2) { const a = 150 * Math.sqrt(this.svcF); this.sec = this.take(this.sec, V.secondary, a * dt); this.addFlow('secFoot', a); this.addVent('cut_footQR', a); }
      const atQr = open ? 0 : this.svcF;
      for (const [w, line] of [['lf', 'qrL'], ['rf', 'qrR']] as const) {
        this.ch[w] = ok(line) ? atQr : 0;
        if (!ok(line) && atQr > 2) { const a = 100 * Math.sqrt(atQr); this.sec = this.take(this.sec, V.secondary, a * dt); this.addVent('cut_' + line, a); }
      }
    }
    // rear service: foot valve primary -> relay control; the relay fills the chambers from the primary tank
    {
      const src = ok('priFoot') ? this.pri : 0;
      const nx = follow(this.ctlR, Math.min(ped, src));
      const d = nx - this.ctlR;
      const open = !ok('footRelay');
      if (d > 0) { const a = (d * 18) / ATM; this.pri = this.take(this.pri, V.primary, a); this.addFlow('priFoot', a / dt); if (!open) this.addFlow('footRelay', a / dt); }
      else if (d < 0) { const a = (-d * 18) / ATM; this.addVent('foot', a / dt); if (!open) this.addFlow('footRelay', -a / dt); }
      this.ctlR = nx;
      if (open && this.ctlR > 2) { const a = 100 * Math.sqrt(this.ctlR); this.pri = this.take(this.pri, V.primary, a * dt); this.addFlow('priFoot', a); this.addVent('cut_footRelay', a); }
      const ctl = open ? 0 : this.ctlR;
      const relaySrc = ok('priRelay') ? this.pri : 0;
      const nr = follow(this.svcR, Math.min(ctl, relaySrc));
      const dr = nr - this.svcR;
      if (dr > 0) { const a = (dr * 160) / ATM; this.pri = this.take(this.pri, V.primary, a); this.addFlow('priRelay', a / dt); this.addFlow('relayL', a / dt / 2); this.addFlow('relayR', a / dt / 2); }
      else if (dr < 0) { const a = (-dr * 160) / ATM; this.addVent('relay', a / dt); this.addFlow('relayL', -a / dt / 2); this.addFlow('relayR', -a / dt / 2); }
      this.svcR = nr;
      for (const [w, line] of [['lr', 'relayL'], ['rr', 'relayR']] as const) {
        this.ch[w] = ok(line) ? this.svcR : 0;
        if (!ok(line) && this.svcR > 2) { const a = 125 * Math.sqrt(this.svcR); this.pri = this.take(this.pri, V.primary, a * dt); this.addFlow('priRelay', a); this.addVent('cut_' + line, a); }
      }
    }

    // two-way check valve -> dash valves
    const cands: ('pri' | 'sec')[] = [];
    if (ok('priDC')) cands.push('pri');
    if (ok('secDC')) cands.push('sec');
    const src = cands.sort((a, b) => this[b] - this[a])[0];
    const dcOut = src ? this[src] : 0;
    this.dash = ok('dcDash') ? dcOut : 0;
    const fromTank = (a: number) => {
      if (!src) return;
      const vol = src === 'pri' ? V.primary : V.secondary;
      this[src] = this.take(this[src], vol, a);
      this.addFlow(src === 'pri' ? 'priDC' : 'secDC', a / dt);
      this.addFlow('dcDash', a / dt);
    };
    if (!ok('dcDash') && dcOut > 2) { const a = 200 * Math.sqrt(dcOut) * dt; fromTank(a); this.addVent('cut_dcDash', a / dt); }

    // park control valve and spring brake hold-off
    if (this.parkIn && this.dash < AIR_SPEC.parkPopPsi) { this.parkIn = false; this.msg = `Park knob popped out below ${AIR_SPEC.parkPopPsi} psi: the spring brakes applied.`; }
    {
      const pv = ok('dashP') ? this.dash : 0;
      if (!ok('dashP') && this.dash > 2) { const a = 120 * Math.sqrt(this.dash) * dt; fromTank(a); this.addVent('cut_dashP', a / dt); }
      const open = !ok('park');
      const nx = follow(this.hold, this.parkIn && !open ? pv : 0);
      const d = nx - this.hold;
      const vol = V.holdoff * 2;
      if (d > 0) { const a = (d * vol) / ATM; fromTank(a); this.addFlow('dashP', a / dt); this.addFlow('park', a / dt); this.addFlow('sbL', a / dt / 2); this.addFlow('sbR', a / dt / 2); }
      else if (d < 0) { const a = (-d * vol) / ATM; this.addVent('sbqr', a / dt); this.addFlow('sbL', -a / dt / 2); this.addFlow('sbR', -a / dt / 2); this.addFlow('park', -a / dt * 0.2); }
      this.hold = nx;
      if (open && this.parkIn && pv > 2) { const a = 160 * Math.sqrt(pv) * dt; fromTank(a); this.addFlow('dashP', a / dt); this.addVent('cut_park', a / dt); }
      for (const [w, line] of [['lr', 'sbL'], ['rr', 'sbR']] as const) {
        this.ho[w] = ok(line) ? this.hold : 0;
        if (!ok(line) && this.hold > 2) { const a = 120 * Math.sqrt(this.hold) * dt; fromTank(a); this.addFlow('park', a / dt); this.addVent('cut_' + line, a / dt); }
      }
      if (this.faults.has('springLeak') && this.hold > 2) {
        const a = 60 * (this.hold / 100);
        this.addVent('springLeak', a);
        if (this.parkIn) { fromTank(a * dt); this.addFlow('dashP', a); this.addFlow('park', a); this.addFlow('sbL', a); }
        else this.hold = Math.max(0, this.hold - (a * dt * ATM) / vol);
      }
    }

    // trailer supply valve, tractor protection valve, gladhands, hoses
    if (this.trailerIn && this.dash < AIR_SPEC.tpvClosePsi) { this.trailerIn = false; this.msg = 'Trailer supply knob popped out: the tractor protection valve closed.'; }
    {
      const sv = ok('dashT') ? this.dash : 0;
      if (!ok('dashT') && this.dash > 2) { const a = 120 * Math.sqrt(this.dash) * dt; fromTank(a); this.addVent('cut_dashT', a / dt); }
      const reach = ['tSup', 'ghSup', 'hoseSup'];
      const firstCut = reach.find((l) => !ok(l));
      const tgt = this.trailerIn && !firstCut ? sv : 0;
      const nx = this.trailerSup + (tgt - this.trailerSup) * Math.min(1, dt * (tgt > this.trailerSup ? 0.6 : 3));
      const d = nx - this.trailerSup;
      if (d > 0) { const a = (d * 1600) / ATM; fromTank(a); this.addFlow('dashT', a / dt); for (const l of reach) this.addFlow(l, a / dt); }
      else if (d < 0) { const a = (-d * 400) / ATM; this.addVent('trailerSup', a / dt); for (const l of reach) this.addFlow(l, -a / dt * 0.3); }
      this.trailerSup = nx;
      if (firstCut && this.trailerIn && sv > 2) { const a = 200 * Math.sqrt(sv) * dt; fromTank(a); this.addFlow('dashT', a / dt); this.addVent('cut_' + firstCut, a / dt); }

      const sreach = ['tSvc', 'ghSvc', 'hoseSvc'];
      const sCut = sreach.find((l) => !ok(l));
      const open = this.trailerSup > AIR_SPEC.tpvClosePsi;
      const st = open && !sCut ? Math.max(this.svcF, this.ctlR) : 0;
      const ns = follow(this.trailerSvc, st);
      const ds = ns - this.trailerSvc;
      if (ds > 0) { const a = (ds * 90) / ATM; for (const l of sreach) this.addFlow(l, a / dt); }
      else if (ds < 0) { const a = (-ds * 90) / ATM; for (const l of sreach) this.addFlow(l, -a / dt); }
      this.trailerSvc = ns;
      if (sCut && open && Math.max(this.svcF, this.ctlR) > 2) this.addVent('cut_' + sCut, Math.max(this.svcF, this.ctlR) * 4);
    }
    stepTrailer(this, dt, ok);
  }
}
