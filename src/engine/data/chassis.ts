// Suspension, steering and undercarriage teaching data: the faults the lab, the instructor panel and the
// whole-truck jobs can put on the truck (as part modifiers on the physics in physics/chassis.ts).
import type { FaultSpec } from '../faults';

export interface ChassisComponent {
  id: string;
  name: string;
  what: string;
}

/** Short names used in tags and the whole-truck model. Full text lives with the 3D lab (src/chassis/info.ts). */
export const CHASSIS_COMPONENTS: ChassisComponent[] = [
  { id: 'steeringGear', name: 'Steering gear', what: 'Integral hydraulic power steering gear on the left frame rail.' },
  { id: 'pitman', name: 'Pitman arm', what: 'Turns with the gear output (sector) shaft and moves the drag link.' },
  { id: 'dragLink', name: 'Drag link', what: 'Connects the pitman arm to the left steering arm.' },
  { id: 'tieRod', name: 'Tie rod (cross tube)', what: 'Connects the two knuckles through the tie rod arms; sets toe.' },
  { id: 'kingpin', name: 'Kingpins and knuckles', what: 'The steering knuckles pivot on kingpins through the axle beam.' },
  { id: 'psPump', name: 'Power steering pump', what: 'Engine-driven vane pump with a flow control and relief valve.' },
  { id: 'leafSpring', name: 'Front leaf springs', what: 'Taper-leaf springs between the frame hangers and the steer axle.' },
  { id: 'shock', name: 'Shock absorbers', what: 'Damp spring motion so the truck does not keep bouncing.' },
  { id: 'airSpring', name: 'Air springs', what: 'Rubber bellows that carry the drive axle load on compressed air.' },
  { id: 'hcv', name: 'Height control (leveling) valve', what: 'Fills or exhausts the air springs to hold ride height.' },
  { id: 'trailingArm', name: 'Trailing arms', what: 'Locate each drive axle fore and aft; the axle is clamped to them with U-bolts.' },
  { id: 'uBolt', name: 'U-bolts', what: 'Clamp the axle to the spring or trailing arm seat.' },
  { id: 'torqueRod', name: 'Torque rods', what: 'Hold the axle in place sideways and against twisting under drive and braking.' },
  { id: 'frame', name: 'Frame rails and crossmembers', what: 'The backbone everything bolts to.' },
  { id: 'fifthWheel', name: 'Fifth wheel', what: 'Couples the trailer kingpin to the tractor and lets it pivot.' },
];

export interface ChassisFault {
  id: string;
  label: string;
  complaint: string;
  faults: FaultSpec[];
  /** How the checks find it. */
  found: string;
}

export const CHASSIS_FAULTS: ChassisFault[] = [
  { id: 'toeOut', label: 'Front toe out of adjustment (toe-out)', complaint: 'Truck wanders on the highway and both steer tires are wearing fast.',
    faults: [{ part: 'mech.toe', kind: 'drift', value: -0.25 }], found: 'Both steer tires are feathered. The alignment rack shows 1/4 in toe-out (spec 1/16 in toe-in). Everything else is tight; reset toe at the tie rod.' },
  { id: 'casterSplit', label: 'Caster shim in backwards (left side)', complaint: 'Pulls to the left ever since the front springs were replaced.',
    faults: [{ part: 'mech.caster.lf', kind: 'drift', value: 1.5 }], found: 'Linkage and tires are fine. The rack shows about 2.5° caster on the left and 4.25° on the right: the truck pulls toward the side with less caster. The left caster shim went in thick end forward.' },
  { id: 'camberBent', label: 'Right spindle bent (too much camber)', complaint: 'Pulls right and the right steer tire is wearing on its outside edge. It hit a curb last month.',
    faults: [{ part: 'mech.camber.rf', kind: 'drift', value: 1.5 }], found: 'Outside shoulder wear on the right steer tire; the rack shows +1.75° camber on the right (spec +0.25° ± 0.5°). Camber is not adjustable on a beam axle: the bent knuckle is replaced.' },
  { id: 'kingpin', label: 'Left kingpin bushings worn', complaint: 'Wanders, shakes at 50 mph after bumps, and the steer tires have odd wear.',
    faults: [{ part: 'mech.kingpin.lf', kind: 'damaged' }], found: 'Dry park shows the left knuckle rocking on its kingpin. The dial indicator reads 0.032 in bushing play (limit 0.010 in) and 0.041 in end play (limit 0.025 in).' },
  { id: 'tieRodEnd', label: 'Right tie rod end worn', complaint: 'Clunk in the front over bumps, a little shimmy, and the steering feels loose.',
    faults: [{ part: 'mech.tieRodEnd.rf', kind: 'damaged' }], found: 'The right tie rod end moves up and down in its socket on the dry park check. The play also lets the wheels toe out on the road (feathered tires).' },
  { id: 'dragLink', label: 'Drag link sockets worn', complaint: 'Lots of play in the steering wheel and the truck darts on rough roads.',
    faults: [{ part: 'mech.dragLink', kind: 'damaged' }], found: 'Lash is about 1.9 in. The dry park check shows the drag link sockets clunking before the steering arm moves.' },
  { id: 'gearWorn', label: 'Steering gear worn inside (internal leakage)', complaint: 'Steering gets heavy once the truck is warmed up, and there is play in the wheel.',
    faults: [{ part: 'mech.steeringGear', kind: 'damaged' }], found: 'The pump makes full flow and relief pressure, but the gear can\'t build pressure at the stops and runs hot: it is leaking inside. Its input shaft also turns before the pitman arm moves (lash).' },
  { id: 'gearMount', label: 'Steering gear mounting bolts loose', complaint: 'Steering wheel play came on suddenly and there is a clunk when turning parked.',
    faults: [{ part: 'mech.gearMount', kind: 'damaged' }], found: 'Lash is over 2 in. On the dry park check the whole gear moves on the frame rail before the pitman arm does; the bolts are loose with fretting rust. Inspect the rail for cracks before torquing them.' },
  { id: 'psPump', label: 'Power steering pump worn', complaint: 'Hard to steer when parking or at idle; better at higher rpm.',
    faults: [{ part: 'mech.psPump', kind: 'damaged' }], found: 'The flow and pressure tester shows low flow at idle and a relief of only 1,300 psi: the pump. The gear and fluid are fine.' },
  { id: 'psFluid', label: 'Power steering fluid low (leak)', complaint: 'Whine from the engine compartment when turning; steering is jerky.',
    faults: [{ part: 'mech.psFluid', kind: 'leak' }], found: 'The reservoir is low and foamy; a hose fitting at the gear is wet. Fill, bleed and fix the leak before condemning the pump.' },
  { id: 'leafBroken', label: 'Left front spring leaf broken', complaint: 'Front left corner sits low and it pulls left.',
    faults: [{ part: 'mech.leafSpring.lf', kind: 'damaged' }], found: 'The left front frame height is about an inch lower; a broken leaf ahead of the axle seat. The axle has rolled back on that side, so caster there is lower too.' },
  { id: 'shockFront', label: 'Right front shock worn out', complaint: 'Front end bounces after bumps and the steering wheel jiggles.',
    faults: [{ part: 'mech.shock.rf', kind: 'damaged' }], found: 'The right front shock is oily and stays cold after a drive; the right steer tire is cupped.' },
  { id: 'airSpring', label: 'Left drive air spring leaking', complaint: 'Rear of the truck sits low in the morning; air hiss at the rear.',
    faults: [{ part: 'mech.airSpring.lr', kind: 'leak', value: 40 }], found: 'Soapy water bubbles at a crack in the left forward-rear air spring. Engine off it bleeds down overnight; running, the leveling valve keeps refilling it.' },
  { id: 'hcvStuck', label: 'Leveling valve stuck exhausting', complaint: 'Rear sits on the bump stops and rides very rough; constant air hiss near the drive axles.',
    faults: [{ part: 'mech.levelingValve', kind: 'stuck', value: -1 }], found: 'Air reaches the leveling valve, but it exhausts in every arm position and never fills. The valve is stuck: replace it and set ride height.' },
  { id: 'uBolts', label: 'Forward-rear U-bolts loose', complaint: 'Clunk from the rear on take-off, tires wearing odd, and the truck dog-tracks.',
    faults: [{ part: 'mech.uBolt.lr', kind: 'damaged' }], found: 'The U-bolt nuts turn at about 120 lb-ft (spec 450). The axle has walked back on the left: it is 1/2 in out of square and the thrust angle is off. Realign the axle and torque the U-bolts.' },
  { id: 'torqueRod', label: 'Torque rod bushings worn', complaint: 'Clunk from the rear when pulling away and braking.',
    faults: [{ part: 'mech.torqueRod', kind: 'damaged' }], found: 'The forward-rear transverse torque rod moves about 3/8 in when pried: its bushing is split.' },
  { id: 'frameCrack', label: 'Left frame rail cracked at the steering gear', complaint: 'Creak from the front left over bumps, and the steering wheel has some play.',
    faults: [{ part: 'mech.frameRail', kind: 'damaged' }], found: 'A crack runs up the left rail web from a bolt hole behind the steering gear mounting; the rail flexes on the dry park check.' },
  { id: 'crossmember', label: 'Crossmember loose (sheared rivets)', complaint: 'Clunks and creaks from under the truck between the drive axles.',
    faults: [{ part: 'mech.crossmember', kind: 'damaged' }], found: 'The crossmember between the drive axles has sheared rivets and moves against the rails.' },
  { id: 'fifthWheel', label: 'Fifth wheel lock out of adjustment', complaint: 'Hard bang behind the cab every time the truck starts, shifts or brakes with a trailer on.',
    faults: [{ part: 'mech.fifthWheel', kind: 'damaged' }], found: 'With the trailer brakes set, rocking the tractor shows about 3/4 in of slack at the kingpin (over 1/2 in is out of service). The lock jaw is worn and out of adjustment.' },
];
