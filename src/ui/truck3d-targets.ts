// Where each fault is on the whole-truck 3D model (src/ui/truck3d.ts): a fault's part address -> the model's part
// ids to light up, a name for its tag, and the cylinder or wheel it sits at. No DOM or three.js here, so the
// mapping is unit-tested against every whole-truck fault (tests/truck3d-targets.test.ts).
// Ids: eng:<engine component>, sn:<engine sensor circuit>, el:<electrical part>, or a driveline / air part id.
const SENSOR_CIRCUITS = ['map', 'oilp', 'rail', 'ect', 'crank', 'cam', 'thr', 'egr', 'vgt'];
export const CIRCUIT_NAME: Record<string, string> = {
  map: 'Boost (MAP) sensor', oilp: 'Oil pressure sensor', rail: 'Rail pressure sensor', ect: 'Coolant temp sensor', crank: 'Crank sensor', cam: 'Cam sensor',
  thr: 'Intake throttle', egr: 'EGR valve', vgt: 'VGT actuator', abspwr: 'ABS power feed', net: 'CAN network', airp: 'Primary air pressure sensor', airs: 'Secondary air pressure sensor',
  iss: 'Input speed sensor', oss: 'Output speed sensor', tot: 'Transmission oil temp', range: 'Range sensor', clutch: 'Clutch switch', app: 'Accelerator pedal',
  batt: 'Battery voltage sense', fuel: 'Fuel level', def: 'DEF level', deft: 'DEF temp', dpf: 'DPF pressure', noxin: 'NOx sensor (in)', noxout: 'NOx sensor (out)', maf: 'Mass air flow', amb: 'Ambient temp',
  sup1: '5 V supply 1', sup2: '5 V supply 2',
};

export interface Tgt { ids: string[]; name: string; cyl?: number; wheel?: 'lf' | 'rf' | 'lr' | 'rr' }
/** Where a fault (by its part address) is on the truck. */
export function targetOf(part: string): Tgt | null {
  const m = /^mech\.(\w+?)(\d)?(?:\.(lf|rf|lr|rr))?$/.exec(part);
  if (m) {
    const [, p, n, w] = m;
    const cyl = n ? +n : undefined;
    const wheel = w as Tgt['wheel'];
    const T = (ids: string[], name: string): Tgt => ({ ids, name, cyl, wheel });
    switch (p) {
      case 'alternator': return T(['eng:alternator', 'el:altCable'], 'Alternator');
      case 'beltDrive': return T(['eng:belt', 'eng:alternator', 'eng:waterPump'], 'Accessory belt');
      case 'batteries': return T(['el:batt4'], 'Battery 4');
      case 'groundStrap': return T(['el:strap'], 'Engine ground strap');
      case 'rings': return T(['eng:pistons'], 'Piston rings');
      case 'piston': return T(['eng:pistons'], `Piston, cylinder ${n}`);
      case 'headGasket': return T(['eng:headGasket'], 'Head gasket');
      case 'exhValve': return T(['eng:valves'], `Exhaust valve, cylinder ${n}`);
      case 'valveLash': return T(['eng:rockers'], `Valve lash, cylinder ${n}`);
      case 'camLobe': return T(['eng:camshaft'], `Cam lobe, cylinder ${n}`);
      case 'mainBearings': return T(['eng:mainBearings'], 'Main bearings');
      case 'injector': return T(['eng:injectors'], `Injector, cylinder ${n}`);
      case 'lube': return T(['eng:oilPump', 'eng:oilPan'], 'Lubrication');
      case 'coolant': return T(['eng:waterPump'], 'Cooling system');
      case 'thermostat': return T(['eng:waterPump'], 'Thermostat');
      case 'airFilter': return T(['eng:intakeManifold'], 'Air filter / intake');
      case 'turbo': return T(['eng:turbo'], 'Turbocharger');
      case 'compressor': return T(['eng:airComp', 'compressor'], 'Air compressor');
      case 'governor': return T(['governor', 'eng:airComp'], 'Governor');
      case 'airDryer': case 'airDryerPurge': return T(['dryer'], 'Air dryer');
      case 'airSupply': return T(['supply'], 'Supply tank');
      case 'airPrimary': return T(['primary'], 'Primary circuit');
      case 'airSecondary': return T(['secondary'], 'Secondary circuit');
      case 'parkValve': return T(['park'], 'Park control valve');
      case 'brakeLine': return T(['hoses'], 'Brake line');
      case 'slack': return T(['slack'], 'Slack adjuster');
      case 'springChamber': return T(['springCh'], 'Spring brake chamber');
      case 'wheelBearing': return T(['wheelend'], 'Wheel bearing');
      case 'axleShaft': return T(['axleshaft'], 'Axle shaft');
      case 'clutch': return T(['clutch'], 'Clutch');
      case 'transFluid': return T(['mainbox'], 'Transmission fluid');
      case 'rangeCylinder': return T(['range'], 'Range cylinder');
      case 'driveshaftPhase': return T(['driveshaft'], 'Driveshaft phasing');
      case 'ujoint': return T(['ujoint'], 'U-joint');
      case 'carrierBearing': return T(['carrier'], 'Carrier bearing');
      case 'pinionBearing': return T(['ringpinion'], 'Pinion bearing');
      case 'iadLock': return T(['iad'], 'Inter-axle differential lock');
      case 'axleFluid': return T(['diff', 'ringpinion'], 'Axle oil');
      // aftertreatment: the exhaust leaves the engine at the turbo outlet (the whole-truck model has no exhaust can yet)
      case 'doc': return T(['eng:turbo'], 'Diesel oxidation catalyst');
      case 'hcDoser': return T(['eng:turbo'], '7th injector (HC doser)');
      case 'dpf': return T(['eng:turbo'], 'Diesel particulate filter');
      case 'dpfHose': return T(['eng:turbo'], 'DPF delta-P sensor hose');
      case 'defDoser': return T(['eng:turbo'], 'DEF doser');
      case 'defFluid': return T(['eng:turbo'], 'DEF tank fluid');
      case 'scr': return T(['eng:turbo'], 'SCR catalyst');
      // suspension, steering and undercarriage (src/chassis/model3d.ts parts, tagged ch:<id> on the truck)
      case 'airSpring': return T(['ch:airSpring'], 'Air spring');
      case 'levelingValve': return T(['ch:hcv'], 'Leveling valve');
      case 'suspPpv': return T(['ch:ppv'], 'Suspension pressure protection valve');
      case 'shock': return T(['ch:shock'], 'Shock absorber');
      case 'leafSpring': return T(['ch:leafSpring'], 'Front leaf spring');
      case 'kingpin': return T(['ch:knuckle'], 'Kingpin');
      case 'tieRodEnd': return T(['ch:tieRod'], 'Tie rod end');
      case 'dragLink': return T(['ch:dragLink'], 'Drag link');
      case 'steeringGear': return T(['ch:steeringGear'], 'Steering gear');
      case 'gearMount': return T(['ch:steeringGear'], 'Steering gear mounting');
      case 'psPump': return T(['ch:psPump'], 'Power steering pump');
      case 'psFluid': return T(['ch:psPump'], 'Power steering fluid');
      case 'toe': return T(['ch:tieRod'], 'Toe (tie rod)');
      case 'camber': return T(['ch:knuckle'], 'Camber (knuckle)');
      case 'caster': return T(['ch:leafSpring'], 'Caster (axle shim)');
      case 'uBolt': return T(['ch:uBolt'], 'U-bolts');
      case 'torqueRod': return T(['ch:torqueRod'], 'Torque rod');
      case 'frameRail': return T(['ch:steeringGear', 'ch:frameCrack'], 'Frame rail crack at the gear mount');
      case 'crossmember': return T(['ch:crossmember'], 'Crossmember');
      case 'fifthWheel': return T(['ch:fifthWheel'], 'Fifth wheel lock');
      default: return T(['eng:block'], p);
    }
  }
  const c = /^(\w+?)(\d)?\./.exec(part);
  if (!c) return null;
  const [, cid, n] = c;
  if (cid === 'inj') return { ids: ['eng:injectors'], name: `Injector ${n ?? ''} circuit`, cyl: n ? +n : undefined };
  if (SENSOR_CIRCUITS.includes(cid)) return { ids: ['sn:' + cid], name: CIRCUIT_NAME[cid] + ' circuit' };
  if (cid === 'abspwr') return { ids: ['el:absFuse', 'el:absPlug'], name: 'ABS power feed' };
  if (cid === 'can') {
    if (part === 'can.termR') return { ids: ['el:canTermRear'], name: 'CAN terminator (rear)' };
    if (part === 'can.termL') return { ids: ['el:canTermEng'], name: 'CAN terminator (engine)' };
    const st = /^can\.stub\.(\w+)$/.exec(part);
    if (st) return { ids: [{ tcm: 'el:canStubTcm', abs: 'el:canStubAbs', ecm: 'el:canStubEcm' }[st[1]] ?? 'el:canBus', 'mainbox'], name: `CAN stub (${st[1].toUpperCase()})` };
    return { ids: ['el:canBus'], name: 'CAN backbone' };
  }
  if (['airp', 'airs'].includes(cid)) return { ids: [cid === 'airp' ? 'primary' : 'secondary'], name: CIRCUIT_NAME[cid] + ' circuit' };
  if (['iss', 'oss', 'tot', 'range'].includes(cid)) return { ids: ['mainbox'], name: CIRCUIT_NAME[cid] + ' circuit' };
  return { ids: ['eng:ecm'], name: (CIRCUIT_NAME[cid] ?? cid) + ' circuit' };
}
