// Whole-truck diagnosis: one view across the engine, charging/electrical, air brakes and ABS, powertrain,
// aftertreatment and the J1939 network of the same SimEngine.
//
//   truckCodes()     every code the scan tool can read, from every module, tagged with the truck system
//   truckStatus()    what each system shows right now (readings and symptoms a technician can see)
//   truckLinks()     where one system is pulling another down right now (cross-system effects)
//   TRUCK_FAULTS     the whole-truck job list: every system's faults plus the ones that cross systems
//   scoreTruckJob()  root cause scoring that knows the difference between a cause and a victim
//
// Everything here is read from what a technician could observe (the truck state, the scan tool's view of
// the bus, module responses). Only scoreTruckJob() knows which fault was put on the truck.
import type { SimEngine } from './engine';
import type { FaultSpec } from './faults';
import type { Conditions } from './state';
import { C, ECUS, type EcuKey } from './data/catalog';
import { ENGINE_FAULTS } from './data/engine';
import { AIR_FAULTS } from './data/airbrakes';
import { DRIVETRAIN_FAULTS } from './data/drivetrain';
import { CHASSIS_FAULTS } from './data/chassis';
import { CHASSIS_SPEC } from './physics/chassis';
import { AIR_SPEC } from './physics/airbrakes';
import { POWER_SPEC } from './physics/charging';
import { BACKPRESSURE } from './physics/powertrain';
import { AT_PARTS } from './physics/aftertreatment';
import { FAULTS as AT_FAULT_LIST } from './physics/aftertreatment-chem';

export type SystemId = 'engine' | 'electrical' | 'brakes' | 'powertrain' | 'aftertreatment' | 'network' | 'chassis';

export const SYSTEMS: { id: SystemId; name: string; short: string; what: string }[] = [
  { id: 'electrical', name: 'Charging & electrical', short: 'Electrical', what: 'Batteries, alternator, belt, starter, cables, grounds, module power' },
  { id: 'engine', name: 'Engine', short: 'Engine', what: 'Base engine, fuel, air, cooling, lube, ECM and its sensors' },
  { id: 'brakes', name: 'Air brakes & ABS', short: 'Brakes', what: 'Compressor, tanks, valves, chambers, ABS ECU and wheel sensors' },
  { id: 'powertrain', name: 'Powertrain', short: 'Powertrain', what: 'Clutch, transmission, TCM, driveshaft, axles' },
  { id: 'aftertreatment', name: 'Aftertreatment', short: 'Aftertreatment', what: 'DPF, SCR, DEF, NOx sensors, ACM' },
  { id: 'network', name: 'J1939 network', short: 'Network', what: 'CAN backbone, stubs, terminators, module communication' },
  { id: 'chassis', name: 'Suspension & steering', short: 'Chassis', what: 'Steering gear and linkage, alignment, springs, air ride, frame, fifth wheel' },
];
export const SYSTEM_NAME = Object.fromEntries(SYSTEMS.map((s) => [s.id, s.name])) as Record<SystemId, string>;

const MODULE_SYSTEM: Record<string, SystemId> = { ecm: 'engine', tcm: 'powertrain', abs: 'brakes', acm: 'aftertreatment', clu: 'electrical' };
const CID_SYSTEM: Record<string, SystemId> = { batt: 'electrical', abspwr: 'electrical', sup1: 'electrical', sup2: 'electrical', net: 'network', airp: 'brakes', airs: 'brakes', fuel: 'engine', amb: 'engine' };

/** Which truck system a code points at (by the circuit that set it, else by the module). */
export function systemOfCode(ecu: string, spn: number): SystemId {
  if (spn === 639) return 'network';
  if (spn >= 651 && spn <= 656) return 'engine';
  const c = C.find((x) => x.spn === spn);
  if (c && CID_SYSTEM[c.id]) return CID_SYSTEM[c.id];
  return MODULE_SYSTEM[ecu] ?? 'electrical';
}
function spnText(spn: number): string {
  if (spn === 639) return 'J1939 network (lost communication / bus errors)';
  if (spn >= 651 && spn <= 656) return `Injector cylinder ${spn - 650}`;
  const c = C.find((x) => x.spn === spn);
  return c ? c.name : `SPN ${spn}`;
}
const FMI_TEXT: Record<number, string> = {
  0: 'above normal (most severe)', 1: 'below normal (most severe)', 2: 'erratic / intermittent', 3: 'voltage high / shorted high', 4: 'voltage low / shorted low',
  5: 'current low / open circuit', 6: 'current high / grounded', 7: 'mechanical system not responding', 8: 'abnormal frequency or pulse', 9: 'abnormal update rate (lost communication)',
  12: 'bad device', 13: 'out of calibration', 14: 'special instructions', 15: 'above normal (least severe)', 16: 'above normal (moderately severe)', 17: 'below normal (least severe)', 18: 'below normal (moderately severe)',
  19: 'received network data in error', 20: 'drifted high', 21: 'drifted low', 31: 'condition exists',
};

export interface TruckCode {
  ecu: EcuKey;
  module: string;
  system: SystemId;
  spn: number;
  fmi: number;
  oc: number;
  lamps: string;
  text: string;
  fmiText: string;
}

/** Every active code the scan tool hears, from every module, tagged with the system it points at. */
export function truckCodes(e: SimEngine): TruckCode[] {
  return e.scan.activeCodes().map((c) => ({
    ecu: c.ecu, module: ECUS[c.ecu].name, system: systemOfCode(c.ecu, c.spn), spn: c.spn, fmi: c.fmi, oc: c.oc, lamps: c.lamps,
    text: spnText(c.spn), fmiText: FMI_TEXT[c.fmi] ?? `FMI ${c.fmi}`,
  }));
}

/** Modules the scan tool should hear but can't (no power, no bus, or browned out). */
export function silentModules(e: SimEngine): { ecu: EcuKey; name: string }[] {
  if (e.state.key === 'off') return [];
  return (['ecm', 'tcm', 'abs', 'acm', 'clu'] as EcuKey[]).filter((k) => !e.scan.responding(ECUS[k].sa)).map((k) => ({ ecu: k, name: ECUS[k].name }));
}

export type Level = 'ok' | 'warn' | 'fault' | 'off';
export interface SystemStatus {
  id: SystemId;
  name: string;
  level: Level;
  readings: [string, string][];
  symptoms: string[];
  codes: number;
}

const F = (c: number) => Math.round(c * 1.8 + 32);

/** What each system shows right now: readings off the truck and its gauges, and the symptoms you'd notice. */
export function truckStatus(e: SimEngine): SystemStatus[] {
  const s = e.state;
  const p = s.power;
  const codes = truckCodes(e);
  const silent = silentModules(e);
  const n = (id: SystemId) => codes.filter((c) => c.system === id).length;
  const out: SystemStatus[] = [];
  const keyOff = s.key === 'off';

  // ---- electrical ----
  {
    const sym: string[] = [];
    const charging = s.running && p.batteryPostV >= 13.2 && p.batteryPostV <= 15;
    if (s.running && p.batteryPostV < 13.2) sym.push('Battery (charge) lamp on: system voltage below charging voltage');
    if (p.batteryPostV > 15) sym.push('Voltage too high: lamps very bright, batteries gassing');
    if (p.socPct < 60) sym.push(`Batteries running down (about ${Math.round(p.socPct)} % charged)`);
    if (p.crank === 'slow' && !s.running) sym.push('Starter cranks slowly');
    if (p.noStart && s.key === 'run') sym.push(p.ecmReset ? 'Engine quit: the ECM lost power' : 'Engine cranks but won\'t start (the ECM resets while cranking)');
    if (s.key === 'run' && !s.running && !p.noStart) sym.push('Engine not running');
    if (silent.length && !keyOff) sym.push(`No power to: ${silent.map((m) => m.name).join(', ')}`);
    const level: Level = keyOff ? 'off' : p.noStart || p.moduleV < 10.5 || p.batteryPostV > 15.5 ? 'fault' : (s.running && !charging) || p.socPct < 80 ? 'warn' : 'ok';
    out.push({ id: 'electrical', name: SYSTEM_NAME.electrical, level, codes: n('electrical'), symptoms: sym, readings: [
      ['System voltage', `${s.batteryV.toFixed(1)} V`], ['Alternator', `${Math.round(p.altA)} A`], ['Batteries', `${Math.round(p.socPct)} %`],
    ] });
  }
  // ---- engine ----
  {
    const sym: string[] = [];
    const o = e.outputs.ecm;
    if (s.key === 'run' && !s.running) sym.push('Engine not running');
    if (s.running && s.coolantC >= 105) sym.push(`Running hot: ${F(s.coolantC)} °F coolant`);
    if (s.running && s.oilKpa < 100) sym.push('Low oil pressure');
    if (s.running && (o.protect || o.powerLoss || o.limp)) sym.push(`Engine derated: road speed held to ${o.speedCapMph} mph${o.limp ? ' (limp home)' : ''}`);
    if (s.running && s.cylinderContribution.some((c) => c < 0.5)) sym.push('Misfire / rough running');
    if (s.running && s.engineMech.smoke !== 'clear') sym.push(`${s.engineMech.smoke} exhaust smoke`);
    const level: Level = keyOff ? 'off' : (s.key === 'run' && !s.running) || o.protect || o.limp ? 'fault' : sym.length || n('engine') ? 'warn' : 'ok';
    out.push({ id: 'engine', name: SYSTEM_NAME.engine, level, codes: n('engine'), symptoms: sym, readings: [
      ['Engine', s.running ? `${Math.round(s.rpm)} rpm` : 'stopped'], ['Coolant', `${F(s.coolantC)} °F`], ['Oil', s.running ? `${Math.round(s.oilKpa * 0.145)} psi` : '0 psi'],
      ['Load', s.running ? `${Math.round(s.load * 100)} %` : '0 %'], ['Fuel', `${(s.fuelRateLph / 3.785).toFixed(1)} gal/h`],
      ['Accessories', s.running ? `${Math.round(s.accessories.totalNm)} N·m${s.accessories.fanEngaged ? ' · fan on' : ''}` : '0 N·m'],
    ] });
  }
  // ---- brakes ----
  {
    const sym: string[] = [];
    const lo = Math.min(s.airPrimaryPsi, s.airSecondaryPsi);
    if (lo < AIR_SPEC.lowAirWarningPsi) sym.push(`Low air warning: ${Math.round(lo)} psi`);
    if (s.running && !s.air.compressorLoaded && s.air.supplyPsi < AIR_SPEC.governorCutOut - AIR_SPEC.governorSpread - 5) sym.push('Compressor not building air');
    if (!s.running && s.key !== 'off' && s.air.supplyPsi < 100) sym.push('No air being made: the compressor only turns with the engine');
    if (s.air.springApply > 0.5 && s.air.parkPopped) sym.push('Spring brakes applied on their own (park knob popped out)');
    if (s.key !== 'off' && !e.outputs.abs.absEnabled) sym.push('ABS lamp on: ABS switched off');
    if (s.air.safetyVenting) sym.push('Safety valve blowing off');
    const level: Level = keyOff ? 'off' : lo < AIR_SPEC.lowAirWarningPsi || s.air.parkPopped ? 'fault' : sym.length || n('brakes') ? 'warn' : 'ok';
    out.push({ id: 'brakes', name: SYSTEM_NAME.brakes, level, codes: n('brakes'), symptoms: sym, readings: [
      ['Primary', `${Math.round(s.airPrimaryPsi)} psi`], ['Secondary', `${Math.round(s.airSecondaryPsi)} psi`], ['ABS', e.outputs.abs.absEnabled ? 'ready' : 'OFF'],
      ['Compressor', s.air.compressorLoaded && s.running ? `pumping · ${Math.round(s.accessories.compressorNm)} N·m` : 'unloaded'],
      ...(s.air.trailer.connected ? [['Trailer tank', `${Math.round(s.air.trailer.tankPsi)} psi`] as [string, string]] : []),
    ] });
  }
  // ---- powertrain ----
  {
    const sym: string[] = [];
    const d = s.drivetrain;
    if (d.rangeMissed) sym.push('Won\'t shift into high range: stuck in gears 1–5');
    if (e.outputs.tcm.holdGear && s.running) sym.push('Transmission holding one gear (no shifts)');
    if (d.clutchSlipPct > 2) sym.push(`Clutch slipping ${Math.round(d.clutchSlipPct)} %`);
    if (s.transOilC > 120) sym.push('Transmission oil hot');
    const felt = d.vibration.filter((v) => v.ips >= 0.2);
    if (felt.length) sym.push('Vibration you can feel in the cab');
    const level: Level = keyOff ? 'off' : d.rangeMissed || (e.outputs.tcm.holdGear && s.running) ? 'fault' : sym.length || n('powertrain') ? 'warn' : 'ok';
    out.push({ id: 'powertrain', name: SYSTEM_NAME.powertrain, level, codes: n('powertrain'), symptoms: sym, readings: [
      ['Gear', s.gear ? String(s.gear) : 'N'], ['Road speed', `${Math.round(s.speedMph)} mph`], ['Range', d.rangeMissed ? 'stuck low' : d.range],
    ] });
  }
  // ---- aftertreatment ----
  {
    const sym: string[] = [];
    if (s.conditions.dpf !== 'normal') sym.push(s.conditions.dpf === 'plugged' ? 'DPF plugged: derate' : 'DPF loaded with soot: regen needed');
    if (s.defLevelPct < 10) sym.push('DEF low');
    if (e.outputs.acm.inducementCapMph < 100) sym.push(`Inducement: speed limited to ${e.outputs.acm.inducementCapMph} mph`);
    const x = s.exhaust;
    if (x.regen !== 'none') sym.push(x.regen === 'parked' ? 'Parked regen running' : 'Active regen running');
    if (s.running && x.scrInC > 260 && s.noxInPpm > 100 && s.noxOutPpm > s.noxInPpm * 0.5) sym.push('NOx going through the SCR');
    const level: Level = keyOff ? 'off' : s.conditions.dpf === 'plugged' || e.outputs.acm.inducementCapMph < 100 ? 'fault' : sym.length || n('aftertreatment') ? 'warn' : 'ok';
    out.push({ id: 'aftertreatment', name: SYSTEM_NAME.aftertreatment, level, codes: n('aftertreatment'), symptoms: sym, readings: [
      ['DPF ΔP', `${s.dpfDeltaPKpa.toFixed(1)} kPa`], ['DEF', `${Math.round(s.defLevelPct)} %`], ['NOx in / out', `${Math.round(s.noxInPpm)} / ${Math.round(s.noxOutPpm)} ppm`],
      ['DOC out', `${Math.round(x.docOutC)} °C`], ['Soot', `${x.sootGL.toFixed(1)} g/L`],
    ] });
  }
  // ---- suspension, steering, frame ----
  {
    const sym: string[] = [];
    const c = s.chassis;
    const moving = s.speedMph > 20;
    if (moving && Math.abs(c.pullDeg) > 4) sym.push(`Pulls to the ${c.pullDeg > 0 ? 'right' : 'left'}`);
    if (moving && c.wander > 0.3) sym.push('Wanders: constant steering correction');
    if (moving && c.shimmy > 0.25) sym.push('Steering wheel shimmy');
    if (c.lashIn > CHASSIS_SPEC.maxLashIn) sym.push(`Steering wheel free play ${c.lashIn.toFixed(1)} in (over the ${CHASSIS_SPEC.maxLashIn} in limit)`);
    if (s.running && c.effortLb > 15) sym.push('Hard steering');
    if (c.psFluidPct < 80 && s.running) sym.push('Power steering pump whine');
    if (c.springsFlat) sym.push('Rear sitting on the air spring bumpers');
    else if (c.rideErrIn < -0.5) sym.push('Rear sits low');
    else if (c.rideErrIn > 0.5) sym.push('Rear sits high');
    if (Math.abs(c.leanDeg) > 0.4) sym.push(`Leans to the ${c.leanDeg > 0 ? 'left' : 'right'}`);
    if (moving && Math.min(c.damping.lf, c.damping.rf, c.damping.lr, c.damping.rr) < 0.5) sym.push('Bounces after bumps');
    if (moving && Math.abs(c.thrustDeg) > CHASSIS_SPEC.thrustMaxDeg) sym.push('Dog-tracking');
    if (c.fifthSlackIn > CHASSIS_SPEC.fifthSlackMaxIn && s.driver.load !== 'bobtail' && s.speedMph > 0.5) sym.push('Trailer slams the fifth wheel on starts and stops');
    if (c.airUseScfm > 0.4) sym.push('Air hiss at the rear suspension');
    const level: Level = keyOff ? 'off' : c.lashIn > CHASSIS_SPEC.maxLashIn || c.springsFlat || (s.running && c.effortLb > 25) ? 'fault' : sym.length ? 'warn' : 'ok';
    out.push({ id: 'chassis', name: SYSTEM_NAME.chassis, level, codes: 0, symptoms: sym, readings: [
      ['Ride height', `${c.rideHeightIn.toFixed(1)} in`], ['Air springs', `${Math.round((c.springPsi.l + c.springPsi.r) / 2)} psi`], ['Steering lash', `${c.lashIn.toFixed(1)} in`],
    ] });
  }
  // ---- network ----
  {
    const sym: string[] = [];
    const lost = codes.filter((c) => c.spn === 639);
    if (silent.length && !keyOff) sym.push(`Silent on the bus: ${silent.map((m) => m.name).join(', ')}`);
    if (lost.length) sym.push(`${lost.length} module${lost.length > 1 ? 's' : ''} logging lost communication (SPN 639)`);
    if (e.bus.health !== 'ok' && !keyOff) sym.push(`Bus ${e.bus.health}`);
    const level: Level = keyOff ? 'off' : e.bus.health === 'shorted' || silent.length > 1 ? 'fault' : sym.length ? 'warn' : 'ok';
    out.push({ id: 'network', name: SYSTEM_NAME.network, level, codes: n('network'), symptoms: sym, readings: [
      ['Modules heard', `${5 - silent.length} of 5`], ['Bus', e.bus.health], ['Codes on bus', String(codes.length)],
    ] });
  }
  return out;
}

export interface Link {
  from: SystemId;
  to: SystemId;
  /** What one system is doing to the other, in words a technician would use. */
  text: string;
}

/**
 * Where one system is dragging another down right now. Every rule reads things you can observe, so the
 * map can be shown to a student: it says what is affecting what, not which part failed.
 */
export function truckLinks(e: SimEngine): Link[] {
  const s = e.state;
  const p = s.power;
  const L: Link[] = [];
  if (s.key === 'off') return L;
  const silent = silentModules(e);
  const lowV = p.moduleV < POWER_SPEC.brownoutV.clu + POWER_SPEC.brownoutHystV;
  const browned = (k: EcuKey) => e.module(k as 'ecm').browned;

  // electrical → everything that runs on it
  if (browned('tcm') || browned('abs') || browned('clu') || browned('acm')) L.push({ from: 'electrical', to: 'network', text: `Module supply ${p.moduleV.toFixed(1)} V: ${(['tcm', 'abs', 'clu', 'acm'] as EcuKey[]).filter(browned).map((k) => ECUS[k].name).join(', ')} reset and dropped off the bus` });
  if (p.ecmReset || (browned('ecm'))) L.push({ from: 'electrical', to: 'engine', text: 'The ECM lost power: no injection, the engine quit' });
  else if (p.noStart && s.key === 'run') L.push({ from: 'electrical', to: 'engine', text: `Cranking voltage ${p.lastCrankV?.toFixed(1) ?? '?'} V: the ECM resets while cranking, so the engine won't start` });
  else if (s.running && s.batteryV < 12.0) L.push({ from: 'electrical', to: 'engine', text: `ECM sees ${s.batteryV.toFixed(1)} V (low system voltage code)` });
  if (browned('abs')) L.push({ from: 'electrical', to: 'brakes', text: 'ABS ECU has no power: ABS off, wheels can lock' });
  else if (s.batteryV < 10.6 && !e.outputs.abs.absEnabled) L.push({ from: 'electrical', to: 'brakes', text: `ABS supply ${s.batteryV.toFixed(1)} V: ABS switched itself off` });
  if (browned('tcm')) L.push({ from: 'electrical', to: 'powertrain', text: 'TCM has no power: the transmission stays in the gear it was in' });
  if (browned('acm')) L.push({ from: 'electrical', to: 'aftertreatment', text: 'ACM has no power: no DEF dosing or NOx readings' });
  if (lowV && !silent.length && s.key === 'run') L.push({ from: 'electrical', to: 'network', text: `Supply ${p.moduleV.toFixed(1)} V, close to where modules reset` });

  // engine → its passengers
  if (s.key === 'run' && !p.beltTurning) {
    if (s.running) L.push({ from: 'engine', to: 'electrical', text: 'The alternator isn\'t turning (accessory belt drive): nothing is charging' });
    else L.push({ from: 'engine', to: 'electrical', text: 'Engine stopped: nothing turns the alternator' });
  }
  if (s.key === 'run' && !s.running) L.push({ from: 'engine', to: 'brakes', text: 'Engine stopped: the gear-driven air compressor can\'t build air' });
  const o = e.outputs.ecm;
  if (s.running && (o.protect || o.powerLoss || o.limp) && o.speedCapMph < 75) L.push({ from: 'engine', to: 'powertrain', text: `ECM derate holds road speed to ${o.speedCapMph} mph` });
  if (s.running && s.coolantC >= 105 && p.coolantRiseC > 3) L.push({ from: 'electrical', to: 'engine', text: 'The water pump isn\'t turning with the alternator (same belt): coolant climbing' });

  // brakes → powertrain
  if (s.drivetrain.rangeMissed && s.air.supplyPsi < 70) L.push({ from: 'brakes', to: 'powertrain', text: `Supply tank ${Math.round(s.air.supplyPsi)} psi: not enough air to make the range shift` });
  if (s.air.springApply > 0.5 && s.air.parkPopped) L.push({ from: 'brakes', to: 'powertrain', text: 'Spring brakes applied by low air: the truck is held stopped' });

  // brakes ↔ suspension: the air springs live on the supply tank, behind the pressure protection valve
  if (!s.chassis.suspFed && s.air.supplyPsi < CHASSIS_SPEC.ppvOpenPsi) L.push({ from: 'brakes', to: 'chassis', text: `Supply tank ${Math.round(s.air.supplyPsi)} psi: the pressure protection valve has shut the air suspension off, the rear is settling` });
  if (s.running && s.chassis.airUseScfm > 0.4) L.push({ from: 'chassis', to: 'brakes', text: `The leveling valve keeps refilling the air springs (${s.chassis.airUseScfm.toFixed(1)} scfm): the compressor loads far more often` });
  // suspension → powertrain: ride height sets the drive axle pinion angles
  if (s.speedMph > 15 && Math.abs(s.chassis.rideErrIn) > 0.4) L.push({ from: 'chassis', to: 'powertrain', text: `Ride height ${s.chassis.rideErrIn > 0 ? 'high' : 'low'} by ${Math.abs(s.chassis.rideErrIn).toFixed(1)} in: the drive axle pinion angles no longer match the transmission, a 2nd-order driveline vibration` });

  // powertrain → engine / brakes
  if (s.drivetrain.clutchSlipPct > 2) L.push({ from: 'powertrain', to: 'engine', text: `Clutch slipping: engine rpm flares ${Math.round(s.drivetrain.clutchSlipPct)} % above input shaft speed` });
  const wss = truckCodes(e).some((c) => c.ecu === 'abs' && [904, 905, 906, 907, 908, 789, 790, 791, 792].includes(c.spn)) && !browned('abs');
  if (wss && !e.outputs.abs.absEnabled) L.push({ from: 'brakes', to: 'powertrain', text: 'Wheel speed fault: ABS and traction control switched off' });

  // aftertreatment → engine
  if (s.running && (s.conditions.dpf === 'plugged' || e.outputs.acm.inducementCapMph < 100)) L.push({ from: 'aftertreatment', to: 'engine', text: e.outputs.acm.inducementCapMph < 100 ? `Inducement: speed limited to ${e.outputs.acm.inducementCapMph} mph` : 'DPF plugged: the ECM derates the engine' });

  else if (s.running && s.exhaust.dpKpa > BACKPRESSURE.freeKpa + 2) L.push({ from: 'aftertreatment', to: 'engine', text: `Exhaust back pressure ${s.exhaust.dpKpa.toFixed(1)} kPa across the DPF: the engine works harder and burns more fuel` });
  if (s.exhaust.regen === 'parked') L.push({ from: 'aftertreatment', to: 'engine', text: 'Parked regen: the ACM holds the engine at high idle and doses fuel to heat the DOC' });

  // brakes → engine: a loaded compressor or other accessories pulling on the crankshaft
  if (s.running && s.accessories.extraNm > 15) {
    const a = s.accessories, big = [['air compressor', a.compressorNm - 3], ['alternator', a.altNm - 25], ['fan clutch', a.fanEngaged ? a.fanNm : 0], ['A/C', a.acNm], ['PTO', a.ptoNm]] as [string, number][];
    const top = big.sort((x, y) => y[1] - x[1])[0];
    if (top[0] === 'alternator') L.push({ from: 'electrical', to: 'engine', text: `The alternator is putting out ${Math.round(s.power.altA)} A and dragging the engine (${Math.round(a.altNm)} N·m)` });
    else if (top[0] === 'air compressor' && top[1] > 15 && s.air.supplyPsi < AIR_SPEC.governorCutOut - 25) L.push({ from: 'brakes', to: 'engine', text: `The air compressor is loaded at ${Math.round(s.air.supplyPsi)} psi and can't catch up: a steady extra load on the engine` });
  }

  // network → a module that has power but can't be heard
  if (!lowV) for (const m of silent) if (!browned(m.ecu)) L.push({ from: 'network', to: MODULE_SYSTEM[m.ecu] ?? 'electrical', text: `${m.name} not heard on the bus although the supply voltage is fine` });

  // network → modules that need each other's data
  if (e.bus.health !== 'ok') L.push({ from: 'network', to: 'engine', text: `Bus ${e.bus.health}: modules can't share data, lost-communication codes everywhere` });
  return L;
}

// ---------------- whole-truck jobs ----------------

export interface TruckFault {
  id: string;
  /** The system the root cause is in. */
  system: SystemId;
  label: string;
  complaint: string;
  faults: FaultSpec[];
  conditions?: Partial<Conditions>;
  /** Catalog presets (component/fault) to apply. */
  presets?: { cid: string; key: string }[];
  /** Systems that show symptoms even though nothing is wrong with them. */
  victims: SystemId[];
  /** What a good diagnosis finds. */
  found: string;
  /** Crosses systems: the symptoms show up somewhere other than the cause. */
  cross: boolean;
  /** Start the job with the truck stopped (it has to pull away, e.g. to need a range shift). */
  fromStop?: boolean;
}

const CROSS: TruckFault[] = [
  { id: 'altDead', system: 'electrical', cross: true, label: 'Alternator not charging', victims: ['engine', 'brakes', 'powertrain', 'network'],
    complaint: 'On the highway the battery light came on. A few minutes later the ABS lamp lit, the gauges flickered, the transmission stopped shifting and the engine died. It won\'t restart.',
    faults: [{ part: 'mech.alternator', kind: 'open' }],
    found: 'The charging test shows 0 A from the alternator with the belt turning it, so the batteries carried the whole truck until they ran flat. As the voltage fell, the ECM logged low voltage (SPN 168 FMI 18), the cluster, TCM and ABS reset in turn and dropped off the network (lost-communication codes in the others), then the ECM itself reset and the engine quit. ABS, transmission and engine were all victims.' },
  { id: 'altWeak', system: 'electrical', cross: true, label: 'Alternator weak (open diodes)', victims: ['engine', 'network'],
    complaint: 'Fine on the highway, but at the job site where it idles for hours the battery light flickers and the batteries go flat.',
    faults: [{ part: 'mech.alternator', kind: 'damaged', value: 0.5 }],
    found: 'At cruise it just keeps up. At idle the charging test shows the batteries discharging; the full-load test only reaches about half of the 160 A rating with high AC ripple: open diodes or a stator winding.' },
  { id: 'beltBroken', system: 'electrical', cross: true, label: 'Accessory belt broken (alternator and water pump)', victims: ['engine', 'brakes', 'powertrain', 'network'],
    complaint: 'The battery light and the temperature gauge came up at the same time. Then the engine lost power and wouldn\'t go over 45 mph.',
    faults: [{ part: 'mech.beltDrive', kind: 'damaged' }],
    found: 'One belt turns both the alternator and the water pump. With it gone the coolant climbs until the ECM derates (engine protection, SPN 110) and nothing charges, so the batteries run down. Two systems failing together point to the part they share.' },
  { id: 'weakBattery', system: 'electrical', cross: true, label: 'Bad battery in the bank', victims: ['engine'],
    complaint: 'Ran all day. After lunch it cranked very slowly, the dash went dark while cranking and it wouldn\'t start. With a jump it runs fine. (Shut it off and try a restart.)',
    faults: [{ part: 'mech.batteries', kind: 'damaged', value: 2.5 }],
    found: 'The charging test is good, so the alternator isn\'t the problem. The load test fails with the bank fully charged and one battery drops far below the others. Cranking voltage collapses under the starter load, the ECM resets, and the engine can\'t start.' },
  { id: 'groundStrap', system: 'electrical', cross: true, label: 'Corroded engine ground strap', victims: ['engine'],
    complaint: 'Slow crank, no start. The fleet already put in new batteries and it still does it. (Shut it off and try a restart.)',
    faults: [{ part: 'mech.groundStrap', kind: 'addedOhms', value: 0.006 }],
    found: 'The batteries pass a load test and are fully charged, yet cranking voltage collapses. The voltage-drop test puts more than 3 V across the ground path (0.5 V allowed): the engine-to-frame ground strap is corroded. A new battery would never have fixed it.' },
  { id: 'airLowRange', system: 'brakes', cross: true, label: 'Supply tank drain valve stuck open (big leak)', victims: ['powertrain'],
    complaint: 'Truck won\'t go over about 20 mph, and there\'s an air hiss under the cab. Another shop already replaced the range valve on the transmission.',
    faults: [{ part: 'mech.airSupply', kind: 'leak', value: 1000 }], fromStop: true,
    found: 'The transmission is fine: the range shift is done with supply-tank air, and the supply tank is losing air through its drain as fast as the compressor builds it. Fix the air leak and the range shift works again.' },
  { id: 'abspwrFuse', system: 'electrical', cross: true, label: 'ABS power feed corroded (high resistance)', victims: ['brakes', 'powertrain'],
    complaint: 'ABS lamp on, and the traction control doesn\'t work. A wheel sensor was replaced already.',
    faults: [], presets: [{ cid: 'abspwr', key: 'low' }],
    found: 'The ABS ECU sees low supply voltage (SPN 627 FMI 4) while the truck\'s system voltage is fine everywhere else. ABS and traction control shut off. A voltage-drop test on the ABS power feed finds the bad fuse terminal or connector.' },
  { id: 'tcmStub', system: 'network', cross: true, label: 'TCM CAN stub wire broken', victims: ['powertrain', 'engine'],
    complaint: 'Transmission lamp, the gear display is blank and the scan tool can\'t find the transmission. The ECM has a communication code.',
    faults: [], presets: [{ cid: 'net', key: 'tcm' }],
    found: 'The TCM has power (its fuse and supply check good) but nothing from it reaches the bus, and the ECM logs SPN 639 FMI 9 (lost communication). Resistance from the TCM connector\'s CAN pins to the backbone is open: the stub wiring is broken. A new TCM would not have helped.' },
  { id: 'canTerm', system: 'network', cross: true, label: 'CAN terminating resistor missing', victims: ['engine', 'brakes', 'powertrain', 'aftertreatment'],
    complaint: 'Every module has codes, the gauges act up and the scan tool connects only now and then. Started after a cab repair.',
    faults: [], presets: [{ cid: 'net', key: 'term' }],
    found: 'Every module logs network codes, none of them for its own sensors. With the key off, the resistance between CAN-H and CAN-L reads about 120 Ω instead of 60 Ω: one terminator is missing or open.' },
  { id: 'hcvLink', system: 'chassis', cross: true, label: 'Leveling valve linkage misadjusted (ride height low)', victims: ['powertrain'],
    complaint: 'Driveline vibration under load since the shop replaced the air springs. Another shop already balanced the driveshaft and replaced the U-joints.',
    faults: [{ part: 'mech.levelingValve', kind: 'drift', value: -1.0 }],
    found: 'The driveline parts are fine. The ride height is about an inch low because the leveling valve link was put back too long, so the valve thinks the truck is high and lets air out. Low ride height tips the drive axle pinions up, so the U-joint angles no longer cancel: a vibration at twice driveshaft speed under load. Set ride height and the vibration goes away.' },
  { id: 'bagBlown', system: 'chassis', cross: true, label: 'Drive axle air spring leaking badly', victims: ['brakes'],
    complaint: 'The compressor seems to run all the time and the air dryer purges every few minutes. A new compressor governor didn\'t help. Rear of the truck is low every morning.',
    faults: [{ part: 'mech.airSpring.rr', kind: 'leak', value: 160 }],
    found: 'The brakes are fine: the leveling valve keeps refilling a leaking air spring from the supply tank, so the compressor loads over and over. The pressure protection valve keeps the brakes safe. Soap test finds the cracked right air spring.' },
  { id: 'dpfPlugged', system: 'aftertreatment', cross: true, label: 'DPF plugged', victims: ['engine', 'powertrain'],
    complaint: 'Lost power: truck won\'t go over 45 mph. Check engine lamp.',
    faults: [], conditions: { dpf: 'plugged' },
    found: 'High DPF differential pressure: the ACM reports the filter plugged and the ECM derates the engine. The engine itself is fine; clean or regenerate the DPF.' },
];

/** Aftertreatment jobs: the parts of the exhaust system the aftertreatment model knows (AT_PARTS). */
const AT_JOBS: Record<string, { complaint: string; victims: SystemId[] }> = {
  docFace: { complaint: 'Regen lamp keeps coming back and the truck smells of raw fuel at the stack.', victims: ['engine'] },
  hcDoser: { complaint: 'DPF lamp on. A parked regen runs for a while, then quits on its own.', victims: [] },
  dpfCrack: { complaint: 'Black soot around the tailpipe, and a DPF pressure code. It drives normally.', victims: [] },
  dpHose: { complaint: 'DPF pressure code. The truck never seems to regen any more.', victims: [] },
  doserStuck: { complaint: 'Check engine lamp, SCR code. The DEF level hardly goes down.', victims: [] },
  defQuality: { complaint: 'SCR efficiency code a week after the driver topped up the DEF at a farm stand.', victims: [] },
  scrAged: { complaint: 'SCR efficiency code. The DPF had an uncontrolled regen last month.', victims: [] },
  noxInDrift: { complaint: 'Ammonia smell at the stack and an inlet NOx code.', victims: [] },
};
const AT_FAULTS: TruckFault[] = AT_FAULT_LIST.map((f) => {
  const p = AT_PARTS.find((x) => x.at === f.id)!;
  return {
    id: 'at.' + f.id, system: 'aftertreatment' as SystemId, cross: AT_JOBS[f.id].victims.length > 0, label: f.name,
    complaint: AT_JOBS[f.id].complaint, faults: [{ part: p.part, kind: p.kind, value: p.kind === 'drift' ? 1.45 : undefined }],
    victims: AT_JOBS[f.id].victims, found: f.does,
  };
});

/** All the truck's faults as whole-truck jobs: the cross-system ones above plus every system's own list. */
export const TRUCK_FAULTS: TruckFault[] = [
  ...CROSS,
  ...ENGINE_FAULTS.map((f) => ({ id: 'eng.' + f.id, system: 'engine' as SystemId, cross: false, label: f.label, complaint: f.complaint, faults: f.faults, victims: [] as SystemId[], found: f.found })),
  ...AIR_FAULTS.map((f) => ({ id: 'air.' + f.id, system: 'brakes' as SystemId, cross: false, label: f.label, complaint: f.complaint, faults: f.faults, victims: [] as SystemId[], found: f.found })),
  ...DRIVETRAIN_FAULTS.map((f) => ({ id: 'dt.' + f.id, system: 'powertrain' as SystemId, cross: false, label: f.label, complaint: f.complaint, faults: f.faults, victims: [] as SystemId[], found: f.found })),
  ...AT_FAULTS,
  ...CHASSIS_FAULTS.map((f) => ({ id: 'ch.' + f.id, system: 'chassis' as SystemId, cross: false, label: f.label, complaint: f.complaint, faults: f.faults, victims: [] as SystemId[], found: f.found })),
];

/** Put a whole-truck fault on the engine. Returns the fault ids (for the instructor view). */
export function applyTruckFault(e: SimEngine, id: string, opts: { severity?: number } = {}): string[] {
  const t = TRUCK_FAULTS.find((x) => x.id === id);
  if (!t) return [];
  const ids: string[] = [];
  // severity only makes a leak or a high resistance worse (never milder, so the symptoms always show)
  const sev = Math.max(1, opts.severity ?? 1);
  for (const f of t.faults) {
    const worse = sev > 1 && f.value !== undefined && (f.kind === 'leak' || f.kind === 'addedOhms');
    ids.push(e.dispatch({ type: 'injectFault', fault: worse ? { ...f, value: f.value! * sev } : f }).faultId!);
  }
  for (const p of t.presets ?? []) ids.push(...(e.dispatch({ type: 'applyPreset', cid: p.cid, key: p.key }).faultIds ?? []));
  if (t.conditions) e.dispatch({ type: 'setCondition', conditions: t.conditions });
  // job setup, not a student action: the truck is waiting at a stop with the driver about to pull away
  if (t.fromStop) e.state.speedMph = 0;
  return ids;
}

export interface TruckScore {
  score: number;
  verdict: 'correct' | 'right system' | 'victim' | 'wrong';
  text: string;
}

/** Score a whole-truck diagnosis: the root cause, not the system that complained loudest. */
export function scoreTruckJob(answerId: string, picked: string, laborMin = 0, budgetMin = 90): TruckScore {
  const a = TRUCK_FAULTS.find((x) => x.id === answerId)!;
  const p = TRUCK_FAULTS.find((x) => x.id === picked);
  const over = Math.max(0, laborMin - budgetMin);
  const pen = Math.min(30, Math.round(over / 3));
  if (picked === answerId) return { score: 100 - pen, verdict: 'correct', text: `Correct: ${a.label}.${pen ? ` (${pen} points off for going ${over} min over the flat rate.)` : ''}` };
  if (p && p.system === a.system) return { score: Math.max(0, 40 - pen), verdict: 'right system', text: `Right system (${SYSTEM_NAME[a.system]}), wrong part. It was: ${a.label}.` };
  if (p && a.victims.includes(p.system)) return { score: 0, verdict: 'victim', text: `${SYSTEM_NAME[p.system]} was a victim, not the cause. Its symptoms came from the ${SYSTEM_NAME[a.system].replace(/^[A-Z][a-z]/, (m) => m.toLowerCase())}: ${a.label}. Replacing ${p.label.toLowerCase()} would not have fixed the truck.` };
  return { score: 0, verdict: 'wrong', text: `Not it. The root cause was in the ${SYSTEM_NAME[a.system].replace(/^[A-Z][a-z]/, (m) => m.toLowerCase())}: ${a.label}.` };
}
