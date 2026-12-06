// The Air brakes page's own truck (window.simEngine) seen through the AirView shape, so the anatomical
// model shows the same air the gauges, codes and tests use. Flows are worked out from how fast each
// volume's pressure changes; the trailer side (not in the engine) runs on stepTrailer.
import { AIR_SPEC } from '../engine/physics/airbrakes';
import type { SimEngine } from '../engine';
import { stepTrailer, springFrom, strokeFrom, type AirView, type FaultId, type WheelId } from './air-model';

const ATM = 14.7;
const SCFM = 1728 / 60;

export class EngineAir implements AirView {
  rpm = 0; crank = 0; loaded = false; purgeT = 0; safetyOpen = false;
  supply = 0; pri = 0; sec = 0; water = 0.15; drain = false;
  pedal = 0; ctlR = 0; svcF = 0; svcR = 0; dash = 0; hold = 0;
  parkIn = false; trailerIn = false; trailerSup = 0; trailerSvc = 0;
  tTank = 0; tHold = 0; tSvc = 0;
  ch: Record<WheelId, number> = { lf: 0, rf: 0, lr: 0, rr: 0, tl: 0, tr: 0 };
  ho: Record<WheelId, number> = { lf: 0, rf: 0, lr: 0, rr: 0, tl: 0, tr: 0 };
  flow: Record<string, number> = {};
  vent: Record<string, number> = {};
  private strokes: Record<string, number> = {};
  private first = true;

  constructor(private eng: () => SimEngine) {}

  get lowAir() { return Math.min(this.pri, this.sec) < AIR_SPEC.lowAirWarningPsi; }
  hasFault(_id: FaultId) { return false; }
  springAt(w: WheelId) { return w[1] === 'f' ? 0 : w[0] === 't' ? springFrom(this.ho[w]) : springFrom(this.ho[w]); }
  stroke(w: WheelId) { return this.strokes[w] ?? strokeFrom(w, this.ch[w], this.springAt(w)); }

  step(dt: number) {
    const e = this.eng();
    if (!e) return;
    const s = e.state, a = s.air;
    const prev = { svcF: this.svcF, ctlR: this.ctlR, svcR: this.svcR, hold: this.hold, ts: this.trailerSup, tv: this.trailerSvc, pri: this.pri, sec: this.sec };
    this.flow = {};
    this.vent = {};
    this.rpm = s.running ? s.rpm : 0;
    this.crank += ((this.rpm / 60) * 2 * Math.PI * dt) / 20;
    this.loaded = s.running && a.compressorLoaded;
    this.purgeT = a.purging ? 1 : 0;
    this.safetyOpen = a.safetyVenting;
    this.supply = a.supplyPsi;
    this.pri = s.airPrimaryPsi;
    this.sec = s.airSecondaryPsi;
    this.pedal = s.driver.brakePedalPct / 100;
    this.ctlR = a.appPrimaryPsi;
    this.svcF = a.appSecondaryPsi;
    this.svcR = Math.max(a.chamberPsi.lr, a.chamberPsi.rr);
    this.dash = Math.max(this.pri, this.sec);
    this.hold = a.holdoffPsi;
    this.parkIn = !s.driver.parkBrake;
    this.trailerIn = s.driver.trailerSupply;
    this.trailerSup = a.trailerSupplyPsi;
    this.trailerSvc = a.trailerServicePsi;
    for (const w of ['lf', 'rf', 'lr', 'rr'] as const) { this.ch[w] = a.chamberPsi[w]; this.strokes[w] = a.strokeIn[w]; }
    this.ho.lr = this.ho.rr = this.hold;
    if (this.first) { this.first = false; this.tTank = this.trailerSup; this.tHold = this.trailerSup > 60 ? this.trailerSup : 0; return; }
    if (dt <= 0) return;

    const f = (k: string, v: number) => { this.flow[k] = (this.flow[k] ?? 0) + v; };
    const vt = (k: string, v: number) => { if (v > 0) this.vent[k] = (this.vent[k] ?? 0) + v; };
    const rate = (now: number, was: number, vol: number) => ((now - was) * vol) / ATM / dt;

    const deliv = this.loaded ? a.compressorScfm * SCFM : 0;
    f('disch', deliv); f('dryerOut', deliv);
    if (this.loaded) { f('wetPri', deliv * 0.55); f('wetSec', deliv * 0.45); }
    if (a.purging) vt('purge', 900);
    if (a.safetyVenting) vt('safety', 900);
    const front = rate(this.svcF, prev.svcF, 110);
    if (front > 0) { f('secFoot', front); f('footQR', front); f('qrL', front / 2); f('qrR', front / 2); }
    else if (front < 0) { vt('qr', -front); f('qrL', front / 2); f('qrR', front / 2); }
    const ctl = rate(this.ctlR, prev.ctlR, 18);
    if (ctl > 0) { f('priFoot', ctl); f('footRelay', ctl); } else if (ctl < 0) { vt('foot', -ctl); f('footRelay', ctl); }
    const rear = rate(this.svcR, prev.svcR, 160);
    if (rear > 0) { f('priRelay', rear); f('relayL', rear / 2); f('relayR', rear / 2); }
    else if (rear < 0) { vt('relay', -rear); f('relayL', rear / 2); f('relayR', rear / 2); }
    const hold = rate(this.hold, prev.hold, AIR_SPEC.volume.holdoff * 2);
    const tank = this.pri >= this.sec ? 'priDC' : 'secDC';
    if (hold > 0) { f(tank, hold); f('dcDash', hold); f('dashP', hold); f('park', hold); f('sbL', hold / 2); f('sbR', hold / 2); }
    else if (hold < 0) { vt('sbqr', -hold); f('sbL', hold / 2); f('sbR', hold / 2); }
    const ts = rate(this.trailerSup, prev.ts, 1600);
    if (ts > 0) { f(tank, ts); f('dcDash', ts); f('dashT', ts); f('tSup', ts); f('ghSup', ts); f('hoseSup', ts); }
    else if (ts < 0) { vt('trailerSup', -ts * 0.25); f('tSup', ts * 0.3); f('ghSup', ts * 0.3); f('hoseSup', ts * 0.3); }
    const tv = rate(this.trailerSvc, prev.tv, 90);
    if (tv !== 0) { f('tSvc', tv); f('ghSvc', tv); f('hoseSvc', tv); }
    stepTrailer(this, dt);
  }
}
