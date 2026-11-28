// Drivetrain teaching data: what each part does, and the faults the mystery mode and the instructor panel
// can put on the truck (as part modifiers on the physics in physics/drivetrain.ts).
import type { FaultSpec } from '../faults';

export interface DrivetrainComponent {
  id: string;
  name: string;
  what: string;
  /** What a technician checks or measures on it. */
  check: string;
  /** How it typically fails and what that feels like. */
  fails: string;
}

export const DRIVETRAIN_COMPONENTS: DrivetrainComponent[] = [
  { id: 'clutch', name: 'Clutch (twin plate)', what: 'Two friction discs clamped between the flywheel, an intermediate plate and the pressure plate. It connects the engine to the transmission input shaft and lets the truck start from a stop. On an automated transmission an air or electric actuator works it, not the driver\'s foot.',
    check: 'Clutch slip under a heavy pull (engine rpm against input shaft rpm on the service tool), free travel or actuator position, and friction wear through the inspection cover.', fails: 'Worn or oil-soaked discs slip: engine rpm flares under load, the clutch smells hot and the truck pulls poorly on grades.' },
  { id: 'input', name: 'Input shaft', what: 'Splined into the clutch discs and carrying the main drive gear. Its speed sensor (ISS) tells the TCM how fast the transmission is turning, so the TCM can compare it with engine speed.', check: 'Input shaft speed (SPN 161) against engine speed (SPN 190).', fails: 'Worn splines rattle at idle; a bad ISS sensor sets a TCM speed sensor code.' },
  { id: 'mainbox', name: 'Main box and twin countershafts', what: 'Five forward ratios. The input gear drives two countershafts that share the load; sliding clutch collars lock the chosen main-shaft gear to the main shaft. Gears 1–5 use these ratios in low range, gears 6–10 use them again in high range.', check: 'Oil level at the fill plug, oil condition and the magnetic plug for metal.', fails: 'Low oil overheats it (hot trans oil code, burnt smell). Chipped teeth or worn collars cause noise or jumping out of gear.' },
  { id: 'range', name: 'Range section (planetary)', what: 'A planetary gearset behind the main box. Low range reduces speed about 4.9:1; high range locks it 1:1. An air piston moves the range synchronizer, using regulated air from the truck\'s supply tank.', check: 'Air pressure at the range valve and on each range port while shifting.', fails: 'Low air or a leaking range piston: the transmission won\'t go past 5th and the truck tops out around 20 mph. The TCM sets a range code (SPN 768 FMI 7 here).' },
  { id: 'output', name: 'Output shaft and speed sensor', what: 'Carries the output yoke for the driveshaft. The output shaft speed sensor (OSS) is where road speed comes from for the ECM, cluster and TCM.', check: 'OSS signal (AC voltage or scope) and the yoke nut and seal.', fails: 'A bad OSS makes the TCM hold a gear and the speedometer drop out.' },
  { id: 'driveshaft', name: 'Driveshaft and slip yoke', what: 'A tube with a universal joint at each end. The slip yoke lets the shaft get longer and shorter as the suspension moves. The two yokes on one shaft must be in phase (lined up) so the speed changes of the two joints cancel.', check: 'Play at the slip yoke, phasing of the yokes, operating angles with an inclinometer.', fails: 'Yokes out of phase or unequal angles: a buzzing vibration at twice driveshaft speed, worst under load.' },
  { id: 'ujoint', name: 'Universal joints', what: 'A cross with four needle-bearing caps that lets the driveshaft turn through an angle. A U-joint running at an angle speeds up and slows down twice per turn; a second joint at the same angle cancels it.', check: 'Pry on each joint: any visible movement is too much. Purge new grease through every cap at service.', fails: 'Worn caps: a clunk when you get on and off the throttle and a shake at driveshaft speed that grows with road speed. Rust-colored powder at the cap seals.' },
  { id: 'carrier', name: 'Center carrier bearing', what: 'A ball bearing in a rubber cushion that holds the middle of a two-piece driveshaft to the frame.', check: 'Rubber cracks, bearing roughness and play when you move the shaft by hand.', fails: 'A rumble and a vibration at driveshaft speed.' },
  { id: 'iad', name: 'Inter-axle differential (power divider)', what: 'On the forward-rear axle. It splits torque between the two drive axles and lets them turn at slightly different speeds (tire wear, turns). The lockout (IAD lock) is an air-shifted collar that locks both axles together for slippery ground.', check: 'Engage and release the lockout and watch the indicator.', fails: 'Lock stuck engaged: driveline wind-up on dry pavement, tire scrub, hot axles, hard steering. Lock not engaging: the truck gets stuck when one axle loses grip.' },
  { id: 'ringpinion', name: 'Ring and pinion', what: 'The final drive: the pinion (11 teeth here) drives the ring gear (37 teeth), a 3.36:1 reduction, and turns the drive 90° to the axle shafts.', check: 'Backlash at the ring gear with a dial indicator, pinion bearing play, the contact pattern.', fails: 'A loose pinion bearing or worn gears whine: loud pulling, quieter coasting. Low oil makes it howl and run hot.' },
  { id: 'diff', name: 'Wheel differential (spider gears)', what: 'Lets the left and right wheels turn at different speeds in a turn. An open differential always sends the same torque to both wheels, so if one wheel is on ice, the other gets almost none. The wheel diff lock locks them together.', check: 'Engage the diff lock at low speed and confirm both wheels drive.', fails: 'A spinning wheel and a truck that won\'t move. Engaged at speed, the truck pushes straight in turns.' },
  { id: 'axleshaft', name: 'Axle shafts', what: 'Splined into the differential side gears and bolted to the wheel hubs. They carry the full torque to each wheel.', check: 'Twist and look for cracks; check the flange nuts and the splines.', fails: 'A broken axle shaft: with open differentials the whole drivetrain spins the broken side and the truck doesn\'t move. Locking the inter-axle differential lets the other axle drive you out.' },
  { id: 'wheelend', name: 'Drive wheel ends', what: 'The hub turns on two tapered roller bearings on the axle spindle. Bearing adjustment sets endplay; the ABS tone ring is on the hub and the wheel speed sensor sits in a clamping sleeve against it.', check: 'Endplay with a dial indicator: 0.001–0.005". Hub oil level and temperature.', fails: 'A loose or worn bearing growls with road speed, runs hot, and lets the hub push the ABS sensor back: an ABS wheel speed sensor code.' },
];

export interface DrivetrainFault {
  id: string;
  label: string;
  complaint: string;
  faults: FaultSpec[];
  /** How the checks find it. */
  found: string;
}

export const DRIVETRAIN_FAULTS: DrivetrainFault[] = [
  { id: 'clutchWorn', label: 'Worn clutch (slips under heavy load)', complaint: 'Engine revs up on hills but the truck doesn\'t speed up. Smells hot.',
    faults: [{ part: 'mech.clutch', kind: 'damaged', value: 0.6 }], found: 'Pulling the grade, engine rpm runs well above input shaft rpm (clutch slip on the service tool) and the TCM sets the clutch slip code. Fluids, driveline and axles are fine.' },
  { id: 'rangeLeak', label: 'Range piston O-ring leaking', complaint: 'Truck won\'t go faster than about 20 mph; air hiss near the transmission.',
    faults: [{ part: 'mech.rangeCylinder', kind: 'leak', value: 6 }], found: 'The TCM sets the range code. Air at the range valve is fine, but the high-range port won\'t hold pressure and air blows out of the transmission breather. The air gauges also bleed down a little faster.' },
  { id: 'transLow', label: 'Transmission low on oil', complaint: 'Transmission temperature warning after a long pull.',
    faults: [{ part: 'mech.transFluid', kind: 'leak' }], found: 'Hot trans oil code from the TCM; the oil is below the fill plug and smells burnt.' },
  { id: 'ujoint', label: 'Worn rear U-joint on the main driveshaft', complaint: 'Clunk on take-off, shake that gets worse with speed.',
    faults: [{ part: 'mech.ujoint', kind: 'damaged' }], found: 'The vibration analyzer shows a big peak at driveshaft speed (1st order). The joint has visible play and rust-colored powder at the caps.' },
  { id: 'phase', label: 'Driveshaft yokes out of phase', complaint: 'Buzz through the cab when pulling, mostly gone when coasting. Started after a clutch job.',
    faults: [{ part: 'mech.driveshaftPhase', kind: 'drift', value: 90 }], found: 'The vibration peak is at twice driveshaft speed (2nd order) and grows with load. No play anywhere; the yokes are 90° out of phase.' },
  { id: 'carrier', label: 'Center carrier bearing worn', complaint: 'Rumble and vibration under the cab at highway speed.',
    faults: [{ part: 'mech.carrierBearing', kind: 'damaged' }], found: 'A 1st-order driveshaft peak like a U-joint, but the joints are tight: the carrier bearing is loose in its cushion and rough.' },
  { id: 'pinion', label: 'Forward-rear pinion bearing loose', complaint: 'Whine from the rear that is loud pulling and quiet coasting.',
    faults: [{ part: 'mech.pinionBearing', kind: 'damaged' }], found: 'Vibration at gear-mesh frequency (pinion speed × 11 teeth). The forward-rear axle runs hot, the magnet is covered in metal and the pinion yoke has play.' },
  { id: 'axleLow', label: 'Forward-rear axle low on gear oil', complaint: 'Rear axle howl that gets worse as the truck warms up.',
    faults: [{ part: 'mech.axleFluid', kind: 'leak' }], found: 'The infrared thermometer shows the forward-rear axle far hotter than the rear-rear. The oil is an inch low and the pinion seal is wet.' },
  { id: 'iadStuck', label: 'Inter-axle lockout stuck engaged', complaint: 'Tires scrubbing and hopping in turns; the axles are hot; the IAD lamp stays on.',
    faults: [{ part: 'mech.iadLock', kind: 'stuck' }], found: 'With the switch off, the lockout stays engaged. Both axles run hot on dry pavement from driveline wind-up.' },
  { id: 'wheelBearing', label: 'Left rear wheel bearing loose', complaint: 'Growl from the rear; ABS lamp came on.',
    faults: [{ part: 'mech.wheelBearing.lr', kind: 'damaged' }], found: 'Endplay 0.028" (limit 0.005"). The loose hub pushed the ABS sensor away from the tone ring, so the ABS sets a left rear wheel sensor code. Fixing only the sensor won\'t last.' },
  { id: 'axleShaft', label: 'Right rear axle shaft broken', complaint: 'Truck won\'t move. Engine revs, driveshaft turns, nothing happens.',
    faults: [{ part: 'mech.axleShaft.rr', kind: 'damaged' }], found: 'With open differentials all the torque goes out the broken side. Locking the inter-axle differential lets the rear-rear axle move the truck. The driveshaft spins while one wheel stays still.' },
];
