// Part text for the chassis lab: what each piece is, how it works, and how a technician checks it.
// Ids match the parts built in model3d.ts.

export type ChSys = 'steer' | 'front' | 'air' | 'rear' | 'frame' | 'couple' | 'ref';
export const SYS: Record<ChSys, { name: string; col: string }> = {
  steer: { name: 'Steering', col: 'violet' },
  front: { name: 'Front suspension', col: 'amber' },
  air: { name: 'Air ride and its air', col: 'blue' },
  rear: { name: 'Rear axle mounting', col: 'green' },
  frame: { name: 'Frame', col: 'grey' },
  couple: { name: 'Coupling', col: 'red' },
  ref: { name: 'For reference', col: 'grey' },
};

export interface ChPart {
  n: number;
  name: string;
  short?: string;
  sys: ChSys;
  what: string;
  how: string[];
  check: string;
}

export const PARTS: Record<string, ChPart> = {
  steerWheel: {
    n: 1, name: 'Steering wheel and column', short: 'Steering wheel', sys: 'steer',
    what: 'A 20 in wheel on a column with two universal joints and a slip joint down to the steering gear. The amber mark shows how far it is turned.',
    how: ['About five turns lock to lock: an overall ratio near 20:1, so 20° at the rim moves the road wheels about 1°.', 'The slip joint lets the cab move on its mounts without pulling on the gear.'],
    check: 'Lash (free play) at the rim with the engine running: 2 1/2 in maximum on a 20 in wheel (49 CFR 393.209). Column U-joints must not move before the gear input does.',
  },
  column: {
    n: 2, name: 'Steering column shaft and U-joints', short: 'Column shaft', sys: 'steer',
    what: 'The intermediate shaft from the column to the gear input, with U-joints at each end so it can run at an angle.',
    how: ['The two U-joints are phased so their speed changes cancel and the steering feels smooth.', 'A worn U-joint or a loose pinch bolt adds lash and a clunk.'],
    check: 'Dry park check: watch the joint on each side of the shaft. Torque the pinch bolts; never hammer a yoke onto the splines.',
  },
  steeringGear: {
    n: 3, name: 'Integral power steering gear', short: 'Steering gear', sys: 'steer',
    what: 'A recirculating-ball gear with the hydraulic valve and power piston in one housing, bolted to the outside of the left frame rail.',
    how: [
      'Turning the wheel twists a torsion bar in the input shaft. That opens a rotary valve and sends pump pressure to one side of the power piston, which pushes the rack that turns the sector (output) shaft.',
      'Poppet (relief) valves unload pressure just before the axle stops, so the pump is not dead-headed against the stops. Reset them whenever the stops are changed.',
      'If the pump dies, the ball nut still turns the sector mechanically: very heavy, but it still steers.',
    ],
    check: 'Pressure and flow test to tell the pump from the gear. Gear mounting bolts at torque, no fretting rust. A worn gear shows as input shaft motion before the pitman arm moves.',
  },
  pitman: {
    n: 4, name: 'Pitman arm', sys: 'steer',
    what: 'Clamped on the splined sector shaft. It swings fore and aft and pushes or pulls the drag link.',
    how: ['A master spline or punch marks line it up with the sector shaft so the wheel is centred with the wheels straight.'],
    check: 'No movement on the splines; pinch bolt torque; ball stud tight in the drag link.',
  },
  dragLink: {
    n: 5, name: 'Drag link', sys: 'steer',
    what: 'The rod from the pitman arm back to the steering arm on the left knuckle. Ball sockets at each end let the axle move up and down while it steers.',
    how: ['Adjusting its length centres the steering wheel; it does not change toe.'],
    check: 'Dry park check: the sockets must not move before the arm they connect to. Grease every fitting at PM.',
  },
  steerArm: {
    n: 6, name: 'Steering arm', sys: 'steer',
    what: 'Bolted into the top of the left steering knuckle. The drag link pulls it fore and aft, which turns the left knuckle on its kingpin.',
    how: ['The tie rod then carries the motion across to the right knuckle.'],
    check: 'Key and nut torque, cotter pin, and no cracks at the bend.',
  },
  tieRod: {
    n: 7, name: 'Tie rod (cross tube) and tie rod arms', short: 'Tie rod', sys: 'steer',
    what: 'The cross tube joins the two tie rod arms behind the axle so both wheels steer together. Its length sets toe.',
    how: [
      'Toe is set by turning the cross tube (left- and right-hand threads), then tightening the clamps. Target here 1/16 in toe-in.',
      'The tie rod arms angle in toward the rear axles, so in a turn the inside wheel turns more than the outside one (Ackermann geometry): both wheels roll around the same centre.',
    ],
    check: 'Tie rod ends: no up-and-down play (push and pull the tube by hand, then use the maker\'s gauge). Toe on an alignment machine or with a trammel bar.',
  },
  knuckle: {
    n: 8, name: 'Steering knuckles, kingpins and spindles', short: 'Knuckles · kingpins', sys: 'steer',
    what: 'Each knuckle pivots on a kingpin through the axle eye, in upper and lower bushings with a thrust bearing taking the load. The spindle carries the wheel bearings.',
    how: [
      'The kingpin leans in at the top (kingpin inclination, about 6° here) and back at the top (caster). Both make the truck want to go straight and return the wheel after a turn.',
      'Camber (the tire leaning out at the top) comes from the axle and spindle forging: it is not adjustable on a beam axle.',
    ],
    check: 'Raise the axle, dial indicator on the knuckle: push-pull the tire top and bottom for bushing play (about 0.010 in max) and pry for vertical end play (0.001 to 0.025 in). Check the axle maker\'s numbers.',
  },
  psPump: {
    n: 9, name: 'Power steering pump and reservoir', short: 'P/S pump', sys: 'steer',
    what: 'An engine-driven vane pump with a flow control valve (steady flow from idle up) and a relief valve (caps the pressure).',
    how: ['Flow does the steering speed, pressure does the force. A worn pump runs out of flow at idle first.', 'Low fluid lets it suck air: a whine, foam in the reservoir and jerky steering.'],
    check: 'Fluid level and condition first. Then a pressure and flow tester between the pump and the gear: flow at idle and at higher rpm, and relief by briefly closing the valve (a few seconds only).',
  },
  axleF: {
    n: 10, name: 'Steer axle (I-beam)', short: 'Steer axle', sys: 'front',
    what: 'A forged I-beam axle rated about 12,000 lb, dropped in the middle to clear the engine.',
    how: ['The springs sit on pads on top of the beam; tapered caster shims between spring and pad set caster.'],
    check: 'Look for bends (uneven camber side to side) and cracks at the spring pads and kingpin eyes.',
  },
  leafSpring: {
    n: 11, name: 'Front taper-leaf springs', short: 'Leaf springs', sys: 'front',
    what: 'A few tapered steel leaves clamped to the axle with U-bolts. The front eye pins to a hanger on the frame; the rear end hangs on a shackle so the spring can get longer as it flattens.',
    how: ['The spring carries the load and locates the axle fore and aft. A broken leaf drops that corner and can let the axle roll back, which lowers caster on that side.', 'The front-axle U-bolts and center bolt hold the axle in place: a loose U-bolt shears the center bolt.'],
    check: 'Look for broken or shifted leaves and cracked eyes; measure frame height each side; U-bolt torque; worn spring pins and shackle bushings.',
  },
  shock: {
    n: 12, name: 'Shock absorbers', short: 'Shocks', sys: 'front',
    what: 'Hydraulic dampers between the frame and each axle. They turn spring bounce into heat.',
    how: ['A spring alone keeps bouncing after a bump. The shock pushes oil through small valves, so the motion dies out in one or two cycles.', 'A worn shock lets the wheel bounce: cupped tires, shimmy and a floaty ride.'],
    check: 'Oil running down the body (a light mist is normal), broken mounts or bushings, and a cold shock after a drive when the others are warm. Replace in pairs.',
  },
  trailingArm: {
    n: 13, name: 'Trailing arms and hangers', short: 'Trailing arms', sys: 'rear',
    what: 'Each drive axle sits on two steel arms. The front of each arm pivots in a rubber bushing in a hanger on the frame; the axle is clamped to the arm; the air spring sits on the rear of the arm.',
    how: ['The arms locate the axle fore and aft and take the drive and brake forces. The pivot bushings let the axle rise and fall.'],
    check: 'Pivot bushing wear (pry bar), pivot bolt torque, cracks at the hanger welds.',
  },
  uBolt: {
    n: 14, name: 'U-bolts', sys: 'rear',
    what: 'Two U-bolts on each side clamp the axle housing to its arm seat.',
    how: ['Only clamping force stops the axle sliding in its seat. Loose U-bolts let it walk back on one side: the axle goes out of square and the truck dog-tracks.'],
    check: 'Torque to the maker\'s number in a crossing pattern in steps (450 lb-ft here for 7/8 in), and again after the first few hundred miles. Movement marks or rust streaks at the seat mean they were loose.',
  },
  torqueRod: {
    n: 15, name: 'Transverse torque rods', short: 'Torque rods', sys: 'rear',
    what: 'One rod across the top of each drive axle to a bracket on the frame. It holds the axle centred under the frame.',
    how: ['Rubber bushings at each end let the axle move up and down. Some suspensions use longitudinal rods too, to stop the axle twisting under drive torque.'],
    check: 'Pry bar at each end: no movement in the bushing, no split rubber. A worn rod clunks on take-off and braking and lets the axle shift.',
  },
  airSpring: {
    n: 16, name: 'Air springs (bags)', short: 'Air springs', sys: 'air',
    what: 'Rubber bellows between the arm and the frame. They carry the drive axle load on compressed air: more load, more pressure, same height.',
    how: [
      'Loaded the springs run near 80 psi here; bobtail near 30 psi. The ride height stays the same because the leveling valve adds or lets out air.',
      'A rubber bumper inside stops the frame hitting the axle if a bag goes flat.',
    ],
    check: 'Soapy water on the bellows, the fittings and the lines. With the engine off the bags should hold overnight. Look for chafing and cracks at the folds.',
  },
  hcv: {
    n: 17, name: 'Height control (leveling) valve', short: 'Leveling valve', sys: 'air',
    what: 'A valve on the frame with an arm and a link down to the forward-rear axle arm. It is how the suspension knows the ride height.',
    how: [
      'Frame too low: the link pushes the arm up and the valve fills the air springs from the supply tank. Too high: the arm goes down and it exhausts air. At ride height it holds.',
      'A time delay of a few seconds stops it filling and dumping over every bump. A dead band lets the height wander a little without using air.',
      'Ride height sets the drive axle pinion angles. Set it wrong and the driveline U-joint angles stop cancelling: a vibration under load.',
    ],
    check: 'Measure ride height loaded and on level ground. Disconnect the link and move the arm: it should fill (up), exhaust (down) and hold (centre). Set height with the centring pin and adjust the link.',
  },
  ppv: {
    n: 18, name: 'Suspension pressure protection valve', short: 'Suspension PPV', sys: 'air',
    what: 'The air suspension is fed from the supply tank through a pressure protection valve, like the other air accessories.',
    how: ['It opens at about 65 psi and closes below about 55 psi. If an air spring or line bursts, the brakes keep their air: the suspension goes flat, the truck still stops.'],
    check: 'Gauge on each side: below opening pressure no air passes; above it, full pressure. A stuck-shut valve leaves the bags empty with a full supply tank.',
  },
  airLines: {
    n: 19, name: 'Suspension air lines', short: 'Air lines', sys: 'air',
    what: 'Supply tank to the PPV to the leveling valve, then one delivery line teed to all four air springs. The glow follows pressure; dots show air moving.',
    how: ['Both drive axles and both sides share one delivery line here, so one leveling valve keeps all four bags at the same pressure.'],
    check: 'Soap test every fitting. Chafed nylon lines near the arms and tires are a common leak.',
  },
  supplyTank: {
    n: 20, name: 'Supply (wet) tank', short: 'Supply tank', sys: 'ref',
    what: 'The same supply tank as the air brake system. The air suspension takes its air from here.',
    how: ['A suspension leak makes the compressor load more often, but the PPV keeps the brakes safe.'],
    check: 'See the Air brakes lab.',
  },
  axleR: {
    n: 21, name: 'Tandem drive axles', short: 'Drive axles', sys: 'ref',
    what: 'The same tandem drive axles as the Powertrain lab. Here they are what the air ride carries and locates.',
    how: ['Both axles must be square to the frame and parallel to each other, or the truck dog-tracks and wears the tires.'],
    check: 'Tram the axles: measure from the kingpins (or a frame reference) to each axle end. Left and right within 1/8 in.',
  },
  crossmember: {
    n: 22, name: 'Crossmember between the drive axles', short: 'Crossmember', sys: 'frame',
    what: 'One of the crossmembers that tie the two rails together and keep the frame square.',
    how: ['Crossmembers are riveted or huck-bolted to the rails; loose ones creak and let the rails twist.'],
    check: 'Look for sheared or loose rivets and polished rings around the fasteners.',
  },
  frame: {
    n: 23, name: 'Frame rails', sys: 'frame',
    what: 'Two heat-treated steel C-channel rails, flanges turned in. Everything on the truck hangs on them.',
    how: ['Never weld, drill or torch the flanges or heat-treated rails except as the maker allows: it can start a crack.'],
    check: 'Cracks at bolt holes, spring hangers and the steering gear mount; sag or twist; rust under clamps.',
  },
  frameCrack: {
    n: 24, name: 'Crack in the left rail (when the fault is set)', short: 'Rail crack', sys: 'frame',
    what: 'A crack starting at a bolt hole behind the steering gear mount: the gear pushes the rail hard every time you steer parked.',
    how: ['Loose gear bolts let the gear work the rail until it cracks.'],
    check: 'Clean and look closely at the rail around the gear mount; dye penetrant shows small cracks.',
  },
  wheelF: {
    n: 25, name: 'Steer wheels and tires', short: 'Steer tires', sys: 'ref',
    what: 'The tires show what the alignment and suspension are doing: read the wear before you measure anything.',
    how: ['Feathering = toe. One shoulder worn = camber. Cupping = shocks or balance. Diagonal wipes = loose parts.'],
    check: 'Tread depth across the tire and run a hand across the ribs both ways.',
  },
  wheelR: {
    n: 26, name: 'Drive wheels and tires', short: 'Drive tires', sys: 'ref',
    what: 'Dual drive wheels on each end of both drive axles.',
    how: ['Heel-and-toe wear and scrub on the drives often comes from an axle out of square.'],
    check: 'Match the duals (diameter within 1/4 in), check pressures and wear.',
  },
  fifthWheel: {
    n: 27, name: 'Fifth wheel', sys: 'couple',
    what: 'The tilting plate the trailer\'s upper coupler sits on. The lock jaw closes behind the trailer kingpin; the release handle opens it.',
    how: ['It pivots fore and aft on its brackets so the trailer can pitch. The lock must close fully and be adjusted so there is no slack: slack slams the trailer on every start and stop.'],
    check: 'Lock check with a lock tester or a tug test; fore-aft slack with the trailer brakes set (more than 1/2 in is out of service); grease on the plate; bracket bolts.',
  },
  kingpinTrailer: {
    n: 28, name: 'Trailer kingpin and upper coupler', short: 'Trailer kingpin', sys: 'couple',
    what: 'The 2 in kingpin under the front of the trailer. Shown when the truck is loaded (pulling a trailer).',
    how: ['The slack in the lock shows as the kingpin moving back and forth in the jaws (drawn larger than real).'],
    check: 'Kingpin wear with a gauge; upper coupler plate flat and not cracked.',
  },
  engine: {
    n: 29, name: 'Engine, transmission and driveshafts', short: 'Engine · driveline', sys: 'ref',
    what: 'Drawn as glass for reference: the Engine and Powertrain labs have them in detail.',
    how: ['The driveshaft U-joint angles depend on the rear ride height.'],
    check: 'See the Engine and Powertrain labs.',
  },
};

/** Key order (by number). */
export const ORDER = Object.keys(PARTS).sort((a, b) => PARTS[a].n - PARTS[b].n);
