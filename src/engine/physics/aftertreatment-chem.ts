// Part of the shared engine: physics/aftertreatment.ts runs this model every step from the engine's exhaust stream.
// Diesel aftertreatment model: DOC, DPF, DEF doser + mixer, SCR and ammonia slip catalyst, with the
// temperatures, gas make-up and reactions at each stage. Headless (no DOM, no three.js) so it is tested on
// its own and drives the 3D page.
//
// Units: temperatures °C, gases ppm (NOx, CO, HC as C1, NH3, N2O, urea as NH3-equivalent) or % by volume
// (O2, CO2, H2O), particulate mg/m³, exhaust flow kg/s, soot and ash g per litre of filter.
// Numbers are typical of a 13–15 L Tier 4 / EPA 2010+ heavy-duty diesel; makers differ, so the values are
// for learning the shape of the behaviour, not for checking a real truck against.

export const STATIONS = [
  { id: 'in', name: 'DOC inlet', short: 'DOC in' },
  { id: 'doc', name: 'DOC outlet', short: 'After DOC' },
  { id: 'dpf', name: 'DPF outlet', short: 'After DPF' },
  { id: 'scrIn', name: 'SCR inlet', short: 'After DEF mixer' },
  { id: 'scr', name: 'SCR outlet', short: 'After SCR' },
  { id: 'out', name: 'Tailpipe', short: 'After ASC' },
] as const;
export type StationId = (typeof STATIONS)[number]['id'];

export interface Gas {
  T: number;
  /** total NOx, ppm, and the share of it that is NO2 */
  nox: number; no2f: number;
  co: number; hc: number; pm: number;
  nh3: number; urea: number; n2o: number;
  o2: number; co2: number; h2o: number;
  /** nitrogen made from NOx and NH3 so far (ppm), on top of the nitrogen from the intake air */
  n2: number;
}
const gas0 = (T: number): Gas => ({ T, nox: 0, no2f: 0, co: 0, hc: 0, pm: 0, nh3: 0, urea: 0, n2o: 0, o2: 20.9, co2: 0.04, h2o: 1, n2: 0 });

/** What the engine is doing. */
export interface EngineIn {
  running: boolean;
  rpm: number;
  /** 0–1 */
  load: number;
  /** exhaust mass flow, kg/s (air + fuel) */
  mdot: number;
  ambientC: number;
  /** engine-out NOx and soot against healthy EGR (physics/egr.ts); 1 when left out */
  noxK?: number;
  pmK?: number;
  /** road speed, for the parked regen interlock */
  mph: number;
}

export type AtFault = 'docFace' | 'dpfCrack' | 'dpHose' | 'doserStuck' | 'defQuality' | 'scrAged' | 'noxInDrift' | 'hcDoser';
export const FAULTS: { id: AtFault; name: string; does: string }[] = [
  { id: 'docFace', name: 'DOC face-plugged / poisoned', does: 'The DOC front face is caked and the coating is poisoned. CO and HC slip, little NO2 is made, and an active regen cannot make its heat.' },
  { id: 'hcDoser', name: '7th injector (HC doser) stuck closed', does: 'No fuel reaches the DOC during a regen, so the DOC outlet never gets hot enough to burn soot.' },
  { id: 'dpfCrack', name: 'DPF cracked', does: 'Exhaust takes the crack instead of the walls: soot goes out the stack and the pressure drop reads low.' },
  { id: 'dpHose', name: 'Delta-P sensor hose split', does: 'The upstream hose leaks, so the sensor reads near zero. The ACM thinks the filter is clean and never regens it.' },
  { id: 'doserStuck', name: 'DEF doser crystallised shut', does: 'No DEF reaches the exhaust. No ammonia, so NOx goes straight through the SCR.' },
  { id: 'defQuality', name: 'Diluted DEF (16% urea)', does: 'Someone topped up with water. Half the ammonia per litre, so NOx conversion falls even though the doser works.' },
  { id: 'scrAged', name: 'SCR thermally aged', does: 'Overheated in an uncontrolled regen. The catalyst lights off later and converts less at any temperature.' },
  { id: 'noxInDrift', name: 'Inlet NOx sensor reads 45% high', does: 'The ACM doses for NOx that is not there. Extra ammonia slips, and the outlet NOx sensor sees ammonia as NOx.' },
];

export type RegenState = 'none' | 'active' | 'parked';

/** DPF pressure drop per g/L of loading at this exhaust flow (kg/s) and filter temperature (°C). */
export function dpfFlowK(mdot: number, dpfC: number) { return Math.pow(Math.max(0, mdot) / 0.2, 1.1) * ((dpfC + 273) / 600); }
/** The ACM's soot estimate (g/L) from the delta-P reading, normalised by flow (flowK from dpfFlowK). */
export function sootFromDp(dp: number, flowK: number, ash = 0.4) { return clamp((dp / flowK - 0.5 - 0.35 * ash) / 0.7, 0, 20); }
/** Soot loads (g/L) the ACM acts on: active regen while driving, parked regen needed, too full to regen. */
export const SOOT_LIMITS = { active: 5, parked: 8, severe: 10 } as const;

const sig = (x: number) => 1 / (1 + Math.exp(-x));
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const CP = 1100; // J/kg·K, exhaust gas
const MOL = 0.029; // kg/mol, exhaust
const DPF_L = 37; // litres of filter
const SOOT_ACTIVE = 5; // g/L that triggers an active regen
const O2_BURN_CAP = 0.012; // most soot oxygen can burn, g per litre per second
const SOOT_PARKED_MAX = 10; // above this a regen is refused
/** ppm of a species in the exhaust to mol/s of it */
const molPerS = (ppm: number, mdot: number) => (ppm * 1e-6 * mdot) / MOL;

export interface Reaction { id: string; where: 'doc' | 'dpf' | 'mix' | 'scr' | 'asc'; eq: string; name: string; rate: number }

export class AftertreatmentModel {
  // brick / pipe temperatures
  Tpipe = 20; Tdoc = 20; Tdpf = 20; Tmix = 20; Tscr = 20; Tasc = 20;
  /** soot and ash on the filter, g/L */
  soot = 2.2; ash = 0.4;
  /** NH3 stored on the SCR, g */
  nh3Store = 4;
  /** urea crystal deposits in the mixer, g */
  deposit = 0;
  defLevel = 65;
  regen: RegenState = 'none';
  regenMsg = '';
  regenT = 0;
  regenFail = 0;
  /** fuel dosing command for the 7th injector, ppm C1, and how long it has been dosing */
  doseCmd = 0; doseT = 0;
  /** DEF dosing adaptation: rises when the outlet NOx says conversion is low */
  adapt = 1;
  faults = new Set<AtFault>();
  st: Gas[] = STATIONS.map(() => gas0(20));
  eng: EngineIn = { running: false, rpm: 0, load: 0, mdot: 0, ambientC: 20, mph: 0 };
  /** commanded flows */
  defMlMin = 0; hcDosePpm = 0;
  /** filter pressure drop, kPa */
  dp = 0;
  /** soot burn rates, g/s */
  burnNO2 = 0; burnO2 = 0;
  eff = { co: 0, hc: 0, no2: 0, filt: 0, decomp: 0, scr: 0, asc: 0 };
  reactions: Reaction[] = [];
  t = 0;
  private sensorT: Record<string, number> = {};
  private lowEffT = 0;

  /** what the sensors report (a fault changes the reading, not the gas) */
  get sensors() {
    const s = this.st, f = this.faults;
    const noxIn = s[0].nox * (f.has('noxInDrift') ? 1.45 : 1);
    // NOx sensors are cross-sensitive to ammonia: NH3 slipping past the ASC reads as NOx
    const noxOut = s[5].nox + 0.9 * s[5].nh3;
    const dp = f.has('dpHose') ? Math.min(this.dp, 0.25) : this.dp;
    const flowK = this.flowK();
    const sootEst = flowK > 0.15 ? sootFromDp(dp, flowK, this.ash) : this.lastSootEst;
    this.lastSootEst = sootEst;
    return {
      noxIn: this.eng.running ? noxIn : 0, noxOut: this.eng.running ? noxOut : 0,
      tDocIn: this.sensorT.in ?? s[0].T, tDocOut: this.sensorT.doc ?? s[1].T, tDpfOut: this.sensorT.dpf ?? s[2].T,
      tScrIn: this.sensorT.scrIn ?? s[3].T, tScrOut: this.sensorT.scr ?? s[4].T,
      dp, sootEst, sootPct: (sootEst / SOOT_ACTIVE) * 100,
      scrEff: noxIn > 20 ? 1 - noxOut / noxIn : 0,
      defLevel: this.defLevel,
    };
  }
  private lastSootEst = 2.2;
  /** pressure drop per g/L of loading at the current flow and temperature */
  private flowK() { return dpfFlowK(this.eng.mdot, this.Tdpf); }

  /** Start a parked (stationary) regen from the service tool. Returns the reason if refused. */
  requestParked(): string {
    const e = this.eng, s = this.sensors;
    if (!e.running) return this.regenMsg = 'Parked regen refused: start the engine.';
    if (e.mph > 1) return this.regenMsg = 'Parked regen refused: stop the truck, set the parking brake and put it in neutral.';
    if (s.sootEst > SOOT_PARKED_MAX) return this.regenMsg = `Parked regen refused: soot load ${s.sootEst.toFixed(1)} g/L is too high to burn safely. Remove the DPF for cleaning.`;
    if (s.sootEst < 1.5) return this.regenMsg = 'Parked regen not needed: the DPF is nearly clean.';
    this.regen = 'parked'; this.regenT = 0; this.regenFail = 0; this.doseT = 0;
    return this.regenMsg = 'Parked regen started: high idle, intake throttle closing, 7th injector dosing fuel once the DOC is lit off.';
  }
  /** Set the filter's soot load (scenario / fast-forward); the ACM's estimate follows. */
  setSoot(gL: number) { this.soot = gL; this.lastSootEst = gL; this.dp = this.dpNow(); }
  private dpNow() { return this.eng.running ? (0.5 + 0.7 * this.soot + 0.35 * this.ash) * this.flowK() * (this.faults.has('dpfCrack') ? 0.35 : 1) : 0; }
  stopRegen(msg = 'Regen stopped.') { this.regen = 'none'; this.regenMsg = msg; }

  /** Engine and gas at the turbo outlet, before the 7th injector. */
  private engineOut(e: EngineIn): Gas {
    const g = gas0(e.ambientC);
    if (!e.running) return g;
    const L = clamp(e.load, 0, 1), rn = e.rpm / 1800;
    g.T = 105 + 95 * rn + 390 * L + 0.3 * (e.ambientC - 20);
    if (this.regen !== 'none') g.T += this.regen === 'parked' ? 120 : 90 * (1 - L); // intake throttling and late post injection raise exhaust heat
    g.nox = (150 + 600 * L) * (e.noxK ?? 1);
    g.no2f = 0.08;
    g.co = 120 + 260 * (1 - L) * (1 - L) + 500 * Math.max(0, L - 0.85);
    g.hc = 40 + 140 * (1 - L);
    g.pm = (6 + 22 * L * L + 10 * (1 - rn) * L) * (e.pmK ?? 1);
    g.o2 = 18.5 - 11 * L;
    g.co2 = 1.8 + 8.2 * L;
    g.h2o = 2.6 + 7.4 * L;
    return g;
  }

  step(dt: number, e: EngineIn) {
    // parked regen: the ACM takes over the engine at high idle
    if (this.regen === 'parked') {
      if (!e.running || e.mph > 1) this.stopRegen(e.running ? 'Parked regen aborted: the truck moved.' : 'Parked regen aborted: engine off.');
      else e = { ...e, rpm: 1400, load: 0.22, mdot: 0.105 };
    }
    this.eng = e;
    this.t += dt;
    const f = this.faults, m = e.running ? Math.max(0.01, e.mdot) : 0;
    const amb = e.ambientC;
    const S: Gas[] = [];

    // ---------------- engine out + 7th injector ----------------
    const g0 = this.engineOut(e);
    this.Tpipe += (g0.T - this.Tpipe) * (1 - Math.exp(-dt / (e.running ? 4 : 600)));
    g0.T = this.Tpipe;
    // regen control: dose fuel (ppm C1) for a DOC outlet of 600 °C once the DOC inlet is lit off
    if (this.regen !== 'none') {
      this.regenT += dt;
      if (g0.T > 250) {
        this.doseT += dt;
        this.doseCmd = clamp(this.doseCmd + (600 - this.Tdoc) * dt * (this.Tdoc > 600 ? 12 : 3), 0, 25000);
      } else this.doseCmd = Math.max(0, this.doseCmd - dt * 2000);
    } else this.doseCmd = 0;
    const dose = f.has('hcDoser') ? 0 : this.doseCmd;
    this.hcDosePpm += (dose - this.hcDosePpm) * (1 - Math.exp(-dt / 3));
    g0.hc += this.hcDosePpm;
    S.push(g0);

    // ---------------- DOC ----------------
    const docK = f.has('docFace') ? 0.25 : 1;
    const Td = this.Tdoc;
    this.eff.co = 0.995 * sig((Td - 190) / 16) * (f.has('docFace') ? 0.4 : 1);
    this.eff.hc = 0.993 * sig((Td - 235) / 18) * docK;
    const no2Target = clamp(0.58 * sig((Td - 225) / 22) * (1 - sig((Td - 420) / 45)) * docK, 0.08, 0.6);
    this.eff.no2 = no2Target;
    const g1: Gas = { ...g0 };
    const coC = g0.co * this.eff.co, hcC = g0.hc * this.eff.hc;
    g1.co = g0.co - coC;
    g1.hc = g0.hc - hcC;
    g1.no2f = Math.max(g0.no2f, no2Target);
    g1.pm = g0.pm * (Td > 250 ? 0.85 : 1); // the soluble (liquid) part of PM burns on the DOC
    g1.co2 += (coC + hcC) * 1e-4;
    g1.h2o += hcC * 0.9e-4;
    g1.o2 -= (coC * 0.5 + hcC * 1.45) * 1e-4;
    const exo = coC * 0.0089 + hcC * 0.0186; // °C of heat released into the gas
    this.Tdoc = brick(this.Tdoc, g0.T + exo, m, 6000, amb, dt);
    g1.T = this.Tdoc;
    S.push(g1);

    // ---------------- DPF ----------------
    const g2: Gas = { ...g1 };
    const Tf = this.Tdpf, sootG = this.soot * DPF_L;
    this.eff.filt = f.has('dpfCrack') ? 0.55 : this.soot > 0.6 ? 0.995 : 0.97;
    const trapped = (g1.pm * 1e-3 * m) / 1.29 * this.eff.filt; // g/s
    g2.pm = g1.pm * (1 - this.eff.filt);
    // passive: NO2 burns soot from about 250 °C (C + 2NO2 -> CO2 + 2NO)
    const no2Mol = molPerS(g1.nox * g1.no2f, m);
    const passive = sig((Tf - 265) / 22) * (1 - sig((Tf - 500) / 40)) * clamp(this.soot / 0.8, 0, 1);
    this.burnNO2 = (no2Mol / 2) * 12 * 0.45 * passive;
    // active: oxygen burns soot above about 550 °C (C + O2 -> CO2)
    // oxygen can only reach the soot so fast (diffusion through the cake), which keeps a well-loaded filter
    // from running away once it lights
    this.burnO2 = Math.min(sootG / Math.max(dt, 1e-3), 1.0e6 * Math.exp(-150000 / (8.314 * (Tf + 273))) * sootG * clamp(g1.o2 / 10, 0.2, 1.3), O2_BURN_CAP * DPF_L);
    if (!e.running) this.burnO2 *= 0.05; // no flow, no oxygen supply
    const burn = this.burnNO2 + this.burnO2;
    this.soot = Math.max(0, this.soot + ((trapped - burn) * dt) / DPF_L);
    this.ash = Math.min(3, this.ash + (trapped * dt * 0.002) / DPF_L);
    if (m > 0) {
      const usedNo2 = (this.burnNO2 / 12) * 2; // mol/s NO2 -> NO
      const no2ppm = Math.max(0, g1.nox * g1.no2f - (usedNo2 * MOL * 1e6) / m);
      g2.no2f = g1.nox > 0 ? no2ppm / g1.nox : 0;
      const co2ppm = ((burn / 12) * MOL * 1e6) / m;
      g2.co2 += co2ppm * 1e-4;
      g2.o2 -= ((this.burnO2 / 12) * MOL * 1e6) / m * 1e-4;
    }
    const sootExo = m > 0 ? (burn * 33e3) / (m * CP) : 0;
    this.Tdpf = brick(this.Tdpf, g1.T + sootExo, m, 16000, amb, dt, e.running ? 0 : (this.burnO2 * 33e3));
    g2.T = this.Tdpf;
    this.dp = this.dpNow();
    S.push(g2);

    // ---------------- DEF doser + mixer ----------------
    const g3: Gas = { ...g2 };
    this.Tmix = brick(this.Tmix, g2.T, m, 2500, amb, dt);
    const sens = this.sensorsNow(S);
    const canDose = e.running && this.Tmix > 200 && this.defLevel > 0.5;
    // the ACM doses for the NOx its inlet sensor reports, topped up to fill the SCR's ammonia store
    const cap = this.capacity(this.Tscr);
    let cmdNh3 = canDose ? sens.noxIn * 0.97 * this.adapt + clamp((cap * 0.7 - this.nh3Store) * 60, -200, 200) : 0;
    cmdNh3 = Math.max(0, cmdNh3);
    // mL/min of DEF for that much ammonia: 2 NH3 per urea, DEF is 32.5% urea, 1.09 g/mL
    const ureaMol = molPerS(cmdNh3, m) / 2;
    const defMl = ((ureaMol * 60) / 0.325 / 1.09) * 60;
    this.defMlMin = f.has('doserStuck') ? 0 : defMl;
    const purity = f.has('defQuality') ? 16 / 32.5 : 1;
    const nh3Made = f.has('doserStuck') ? 0 : cmdNh3 * purity;
    this.defLevel = Math.max(0, this.defLevel - (this.defMlMin * dt) / 60 / 1000 / 0.8); // 80 L tank, % per litre
    this.eff.decomp = sig((this.Tmix - 225) / 20) * (this.deposit > 30 ? 0.8 : 1);
    g3.nh3 = nh3Made * this.eff.decomp;
    g3.urea = nh3Made - g3.nh3;
    if (this.Tmix < 250 && nh3Made > 0) this.deposit += g3.urea * 2e-4 * dt * m * 10;
    else if (this.Tmix > 450) this.deposit = Math.max(0, this.deposit - dt * 0.02);
    g3.h2o += nh3Made * 2.6e-4; // DEF is two thirds water
    g3.co2 += nh3Made * 0.5e-4;
    const evapC = m > 0 ? ((this.defMlMin / 60) * 1.09 * 0.675 * 2300) / (m * CP) : 0;
    g3.T = this.Tmix - evapC;
    S.push(g3);

    // ---------------- SCR ----------------
    const g4: Gas = { ...g3 };
    const Ts = this.Tscr, aged = f.has('scrAged');
    const base = (aged ? 0.68 : 0.975) * sig((Ts - (aged ? 245 : 205)) / 22) * (1 - 0.15 * sig((Ts - 490) / 35));
    const fast = 1 - Math.min(1, Math.abs(g3.no2f - 0.5) * 2);
    const effT = Ts < 300 ? base + (1 - base) * 0.3 * fast * sig((Ts - 170) / 15) : base;
    // the SCR hydrolyses most of the urea that reached it
    const fromUrea = g3.urea * sig((Ts - 200) / 20) * 0.8;
    const nh3In = g3.nh3 + fromUrea;
    const capNow = this.capacity(Ts);
    const theta = clamp(this.nh3Store / capNow, 0, 1.5);
    const kG = m > 0 ? molPerS(1, m) * 17 : 0; // g/s per ppm NH3
    // NOx meets NH3 from the gas and from the store; when cool the store does most of the work
    const avail = clamp(theta * 2.5 + nh3In / (g3.nox + 1), 0, 1);
    let reduced = g3.nox * effT * avail;
    let gasLeft = nh3In - reduced;
    if (gasLeft < 0) {
      const fromStore = Math.min(-gasLeft, kG > 0 ? this.nh3Store / kG / Math.max(dt, 1e-3) : 0);
      reduced = nh3In + fromStore;
      this.nh3Store -= fromStore * kG * dt;
      gasLeft = 0;
    }
    const adsorb = clamp(1 - Math.pow(theta, 6), 0, 1);
    this.nh3Store += gasLeft * adsorb * kG * dt;
    const through = gasLeft * (1 - adsorb);
    let desorb = 0;
    if (this.nh3Store > capNow) desorb = (this.nh3Store - capNow) / 15;
    this.nh3Store = Math.max(0, this.nh3Store - desorb * dt);
    const desorbPpm = kG > 0 ? desorb / kG : 0;
    this.eff.scr = g3.nox > 0 ? reduced / g3.nox : 0;
    g4.nox = g3.nox - reduced;
    g4.no2f = clamp(g3.no2f - fast * 0.3, 0, 1);
    g4.nh3 = Math.max(0, through + desorbPpm);
    g4.urea = g3.urea - fromUrea;
    g4.n2 += reduced * 0.98;
    g4.n2o += reduced * 0.01 * (1 + sig((Ts - 400) / 30));
    g4.h2o += reduced * 1.5e-4;
    this.Tscr = brick(this.Tscr, g3.T, m, 20000, amb, dt);
    g4.T = this.Tscr;
    S.push(g4);

    // ---------------- ASC ----------------
    const g5: Gas = { ...g4 };
    this.eff.asc = 0.95 * sig((this.Tasc - 235) / 22);
    const ox = g4.nh3 * this.eff.asc;
    g5.nh3 = g4.nh3 - ox;
    g5.n2 += ox * 0.85 * 0.5; // 4NH3 -> 2N2
    g5.n2o += ox * 0.06;
    g5.nox += ox * 0.06 * sig((this.Tasc - 380) / 30);
    g5.h2o += ox * 1.5e-4;
    this.Tasc = brick(this.Tasc, g4.T, m, 4000, amb, dt);
    g5.T = this.Tasc;
    S.push(g5);

    this.st = S;
    for (const [k, i] of [['in', 0], ['doc', 1], ['dpf', 2], ['scrIn', 3], ['scr', 4]] as const) {
      const was = this.sensorT[k] ?? S[i].T;
      this.sensorT[k] = was + (S[i].T - was) * (1 - Math.exp(-dt / 2));
    }

    // ---------------- ACM decisions ----------------
    const s = this.sensors;
    // dosing adaptation from the outlet sensor (it cannot tell NH3 from NOx)
    if (canDose && this.Tscr > 260 && this.Tscr < 420 && s.noxIn > 100) {
      if (s.scrEff < 0.88) this.adapt = Math.min(1.35, this.adapt + dt * 0.002);
      else if (s.scrEff > 0.975) this.adapt = Math.max(0.95, this.adapt - dt * 0.001);
      this.lowEffT = s.scrEff < 0.6 ? this.lowEffT + dt : Math.max(0, this.lowEffT - dt);
    }
    // after a failed regen the ACM stops trying until the fault is repaired and the code cleared
    if (this.regen === 'none' && !this.codesLatched.has('doc') && e.running && e.load > 0.12 && s.sootEst >= SOOT_ACTIVE && s.sootEst <= SOOT_PARKED_MAX) {
      this.regen = 'active'; this.regenT = 0; this.regenFail = 0; this.doseT = 0;
      this.regenMsg = 'Active regen started while driving: soot load reached the trigger.';
    }
    if (this.regen !== 'none') {
      // no exotherm: dosing for 4 minutes without a hot DOC outlet, or never lit off in 10 minutes
      if ((this.doseT > 240 && this.Tdoc < 450) || (this.regenT > 600 && this.doseT === 0)) this.regenFail += dt; else this.regenFail = 0;
      if (this.regenFail > 20) {
        this.stopRegen('Regen aborted: the DOC outlet never got hot enough. Check the 7th injector and the DOC.');
        this.codesLatched.add('doc');
      } else if (s.sootEst < 1 || this.soot < 0.5) this.stopRegen(this.regen === 'parked' ? 'Parked regen complete: DPF clean.' : 'Active regen complete.');
    }
    this.reactions = this.computeReactions();
  }

  /** NH3 an SCR can hold (g): a lot when cool, little when hot. */
  capacity(T: number) { return clamp(9 * Math.exp(-(T - 200) / 85), 0.25, 14) * (this.faults.has('scrAged') ? 0.6 : 1); }

  private sensorsNow(S: Gas[]) { return { noxIn: S[0].nox * (this.faults.has('noxInDrift') ? 1.45 : 1) }; }

  codesLatched = new Set<string>();
  /** Codes the ACM would set now (J1939 SPN / FMI). */
  get codes(): { spn: number; fmi: number; text: string }[] {
    const c: { spn: number; fmi: number; text: string }[] = [];
    const s = this.sensors, e = this.eng;
    if (e.running && this.lowEffT > 60) c.push({ spn: 4364, fmi: 18, text: 'SCR conversion efficiency below the threshold' });
    if (e.running && e.mdot > 0.18 && s.dp < 0.4) c.push({ spn: 3251, fmi: 18, text: 'DPF differential pressure lower than expected for this flow' });
    if (s.sootEst > SOOT_PARKED_MAX) c.push({ spn: 3719, fmi: 0, text: 'DPF soot load severe: regen not allowed, service the filter' });
    else if (s.sootEst > 8) c.push({ spn: 3719, fmi: 16, text: 'DPF soot load high: parked regen needed' });
    if (this.codesLatched.has('doc')) c.push({ spn: 3556, fmi: 18, text: 'Regen temperature low: DOC outlet never got hot (no exotherm)' });
    if (this.faults.has('doserStuck') && this.Tmix > 220 && e.running) c.push({ spn: 3361, fmi: 7, text: 'DEF dosing unit not responding' });
    if (this.faults.has('defQuality')) c.push({ spn: 3364, fmi: 18, text: 'DEF quality low (tank sensor)' });
    if (this.defLevel < 10) c.push({ spn: 1761, fmi: this.defLevel <= 1 ? 1 : 17, text: 'DEF tank level low' });
    return c;
  }

  get lamps() {
    const s = this.sensors;
    return {
      dpf: s.sootEst > 6 && this.regen === 'none',
      hest: this.st[5].T > 450 && this.eng.mph < 5,
      def: this.defLevel < 10,
      mil: this.codes.some((c) => c.spn !== 1761),
    };
  }

  private computeReactions(): Reaction[] {
    const S = this.st, m = this.eng.mdot, R: Reaction[] = [];
    const r = (id: string, where: Reaction['where'], name: string, eq: string, rate: number) => R.push({ id, where, name, eq, rate: clamp(rate, 0, 1) });
    r('co', 'doc', 'CO oxidation', '2CO + O₂ → 2CO₂', this.eff.co * Math.min(1, S[0].co / 100));
    r('hc', 'doc', 'Hydrocarbon oxidation', 'CₓHᵧ + O₂ → CO₂ + H₂O', this.eff.hc * Math.min(1, S[0].hc / 60));
    r('no', 'doc', 'NO to NO₂', '2NO + O₂ ⇌ 2NO₂', (S[1].no2f - S[0].no2f) / 0.45 * (m > 0 ? 1 : 0));
    r('passive', 'dpf', 'Passive regen (NO₂)', 'C + 2NO₂ → CO₂ + 2NO', this.burnNO2 / 0.004);
    r('active', 'dpf', 'Active regen (O₂)', 'C + O₂ → CO₂', this.burnO2 / 0.15);
    r('trap', 'dpf', 'Soot trapped in the walls', 'PM → caught in the porous walls', m > 0 ? Math.min(1, S[1].pm / 15) * this.eff.filt : 0);
    r('thermo', 'mix', 'Urea thermolysis', '(NH₂)₂CO → NH₃ + HNCO', this.defMlMin > 0 ? this.eff.decomp : 0);
    r('hydro', 'mix', 'HNCO hydrolysis', 'HNCO + H₂O → NH₃ + CO₂', this.defMlMin > 0 ? this.eff.decomp * 0.9 : 0);
    r('std', 'scr', 'Standard SCR', '4NH₃ + 4NO + O₂ → 4N₂ + 6H₂O', this.eff.scr * (1 - S[3].no2f));
    r('fast', 'scr', 'Fast SCR', '2NH₃ + NO + NO₂ → 2N₂ + 3H₂O', this.eff.scr * Math.min(1, S[3].no2f * 2) * (this.Tscr < 320 ? 1 : 0.6));
    r('store', 'scr', 'NH₃ stored on the catalyst', 'NH₃ ⇌ NH₃ (adsorbed)', clamp(this.nh3Store / this.capacity(this.Tscr), 0, 1));
    r('asc', 'asc', 'NH₃ slip oxidation', '4NH₃ + 3O₂ → 2N₂ + 6H₂O', this.eff.asc * Math.min(1, S[4].nh3 / 10));
    r('n2o', 'asc', 'Side reaction (unwanted)', '2NH₃ + 2O₂ → N₂O + 3H₂O', this.eff.asc * Math.min(1, S[4].nh3 / 10) * 0.3);
    return R;
  }
}

/** A catalyst brick or pipe as one lump of heat: gas brings it toward the inlet temperature, a little leaks to the air. */
function brick(T: number, Tin: number, mdot: number, C: number, amb: number, dt: number, extraW = 0) {
  const h = 3.5;
  let t = T;
  const n = Math.max(1, Math.ceil(dt / 0.5));
  const d = dt / n;
  for (let i = 0; i < n; i++) t += ((mdot * CP * (Tin - t) - h * (t - amb) + extraW) / C) * d;
  return t;
}

/** Engine duties for the stand-alone page (no truck behind it). */
export const DUTIES = {
  off: { name: 'Engine off', rpm: 0, load: 0 },
  idle: { name: 'Idle', rpm: 650, load: 0.05 },
  city: { name: 'City', rpm: 1250, load: 0.3 },
  highway: { name: 'Highway', rpm: 1400, load: 0.5 },
  grade: { name: 'Heavy pull', rpm: 1650, load: 0.88 },
} as const;
export type DutyId = keyof typeof DUTIES;
export function dutyEngine(d: DutyId, ambientC = 20): EngineIn {
  const x = DUTIES[d];
  const running = d !== 'off';
  return { running, rpm: x.rpm, load: x.load, mdot: running ? exhaustFlow(x.rpm, x.load) : 0, ambientC, mph: d === 'highway' || d === 'grade' ? 62 : d === 'city' ? 25 : 0 };
}
/** kg/s of exhaust for a 13 L engine at this speed and load. */
export function exhaustFlow(rpm: number, load: number) { return (rpm / 1800) * (0.07 + 0.34 * clamp(load, 0, 1)) + 0.01; }
