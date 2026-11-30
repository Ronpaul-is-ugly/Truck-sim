// Suspension and steering: steering systems, suspension systems, alignment, wheels and tires, frames and coupling
// devices. ASE Suspension and Steering content areas A–E.
import type { Lesson } from './types';

export const SUSPENSION: Lesson[] = [
  {
    id: 'ss-steering',
    area: 'suspension',
    task: 'Suspension and Steering · A. Steering Systems',
    title: 'Steering systems: column, gear, pump and linkage',
    summary: 'How a heavy truck steers: integral power steering gears, pumps, linkage and kingpins, plus the federal lash limits and how to find play and hard-steering causes.',
    objectives: [
      'Trace the steering system from wheel to steering arms, including the column, gear, drag link, tie rod and kingpins.',
      'Explain integral power steering gear operation and the role of the relief (poppet) valves.',
      'Measure steering wheel lash and compare it with 49 CFR 393.209.',
      'Test power steering pump pressure and flow and check kingpin wear.',
      'Diagnose hard steering, wander, shimmy and noise.',
    ],
    sections: [
      {
        h: 'System layout',
        fig: 'steer-axle',
        p: [
          'The steering wheel turns a column with U-joints and a slip joint to the steering gear on the frame rail. The gear\'s output shaft turns the pitman arm, which pushes and pulls the drag link to the steering arm on the left knuckle. The tie rod (cross tube) connects the left and right knuckles through tie rod arms so both wheels steer together. Each knuckle pivots on a kingpin through the axle beam, in bushings, with a thrust bearing taking the vertical load. Some trucks with set-back axles or heavy front loads use a second (slave) gear or a hydraulic assist cylinder.',
          'Most heavy trucks use an integral hydraulic power steering gear: a recirculating ball gear with a rotary valve and a power piston in one housing. Turning the wheel twists a torsion bar, which opens the rotary valve and directs pump pressure to one side of the piston. Relief (poppet) valves inside the gear unload pressure just before the axle stops are reached so the pump does not run against the stops at full relief pressure; they must be reset whenever axle stops are changed. The engine-driven pump has a flow control valve and a pressure relief valve.',
          'Electric power-assisted steering (an electric motor on the gear input combined with hydraulic assist) is now available on some heavy trucks; it adds lane keeping and active pull compensation and needs software calibration.',
        ],
      },
      {
        h: 'Lash and play',
        p: [
          'Steering wheel lash (free play) is the movement at the rim before the front wheels start to move. 49 CFR 393.209 sets maximum lash by wheel diameter: 16 in wheel, 2 in; 18 in wheel, 2 1/4 in; 20 in wheel, 2 1/2 in; 22 in wheel, 2 3/4 in. For power steering, measure with the engine running. Too much lash comes from a worn gear, loose gear mounting, worn U-joints in the column, or worn linkage joints (tie rod ends, drag link sockets).',
          'Check linkage with the engine running and the wheels on the ground while a helper turns the wheel back and forth (dry park check): watch and feel every joint for movement before the next part moves. Tie rod ends with vertical play (beyond the maker\'s limit) are replaced. Kingpin wear is checked with a dial indicator: raise the axle, measure upper and lower bushing play by pushing and pulling the tire top and bottom, and measure vertical end play with a pry bar. Excess kingpin play causes wander, uneven tire wear and shimmy.',
        ],
      },
      {
        h: 'Hydraulic tests',
        p: [
          'A pressure and flow tester installed between the pump and gear shows pump relief pressure (by briefly closing the tester valve), flow at idle and at higher rpm, and the pressure needed to steer. If pump pressure and flow are normal but steering is hard, the gear (internal leakage) or linkage binding is at fault. Never hold the tester valve closed for more than a few seconds; the fluid overheats. Use the specified fluid (often automatic transmission fluid or a specific power steering fluid) and keep it clean.',
        ],
      },
    ],
    specs: [
      { item: 'Max lash, 16 in wheel (393.209)', value: '2 in' },
      { item: 'Max lash, 18 in wheel', value: '2 1/4 in' },
      { item: 'Max lash, 20 in wheel', value: '2 1/2 in' },
      { item: 'Max lash, 22 in wheel', value: '2 3/4 in' },
      { item: 'Power steering lash check', value: 'engine running' },
    ],
    procedures: [
      {
        id: 'dry-park',
        title: 'Dry park steering linkage check',
        purpose: 'Find looseness anywhere from the steering wheel to the wheels.',
        tools: ['Helper', 'Flashlight', 'Wheel chocks'],
        steps: [
          { text: 'Chock wheels, front wheels straight ahead on the ground, engine running (for power steering).' },
          { text: 'Helper rocks the steering wheel back and forth just enough to move the front wheels slightly.' },
          { text: 'Watch and feel each connection in order: column U-joints, gear input, gear mounting to frame, pitman arm, drag link ends, steering arm, tie rod ends, cross tube clamps.' },
          { text: 'Any joint where one part moves before the next is worn or loose. Record and repair.' },
          { text: 'Measure lash at the steering wheel rim and compare with 393.209.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Hard steering', causes: ['Low pump flow/pressure', 'Worn gear (internal leak)', 'Dry or seized kingpins', 'Low tire pressure', 'Binding linkage'], checks: ['Pressure/flow test', 'Grease kingpins', 'Raise axle and turn by hand'] },
      { symptom: 'Wander / excessive lash', causes: ['Worn gear', 'Loose gear mounting', 'Worn tie rod ends or drag link', 'Kingpin wear'], checks: ['Dry park check', 'Kingpin dial indicator check'] },
      { symptom: 'Steering harder in one direction', causes: ['Gear internal leak on one side', 'Relief valves mis-set'], checks: ['Pressure test each direction'] },
    ],
    terms: [
      { term: 'Pitman arm', def: 'Arm on the steering gear output shaft that drives the drag link.' },
      { term: 'Drag link', def: 'Rod from the pitman arm to the steering arm.' },
      { term: 'Tie rod (cross tube)', def: 'Rod linking the two knuckles so both wheels steer together.' },
      { term: 'Kingpin', def: 'Pin about which the steering knuckle pivots.' },
      { term: 'Poppet (relief) valves', def: 'Valves in an integral gear that unload pressure near the steering stops.' },
    ],
    quiz: [
      { q: 'Maximum steering lash for a 20 in wheel under 393.209 is:', choices: ['2 in', '2 1/4 in', '2 1/2 in', '4 in'], answer: 2, why: '20 in wheel: 2 1/2 in.' },
      { q: 'A dry park check is done with:', choices: ['Wheels raised', 'Wheels on the ground and engine running', 'Engine off and wheels raised', 'Tires deflated'], answer: 1, why: 'Load on the wheels shows wear; power assist needs the engine running.' },
      { q: 'Pump pressure and flow test normal but steering is hard. Suspect:', choices: ['The pump', 'The gear or linkage/kingpins', 'The fluid color', 'The battery'], answer: 1, why: 'If supply is good, the problem is in the gear or binding mechanical parts.' },
      { q: 'Relief (poppet) valves must be reset when:', choices: ['Fluid is changed', 'Axle stops are adjusted', 'The battery is replaced', 'Tires are rotated'], answer: 1, why: 'They are set relative to the axle stop position.' },
    ],
    sources: ['cfr-393', 'cvsa-oos', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'ss-suspension',
    area: 'suspension',
    task: 'Suspension and Steering · B. Suspension Systems',
    title: 'Leaf, walking beam and air suspensions',
    summary: 'Suspensions carry the load, keep axles located and give a smooth ride. This lesson covers leaf springs, equalizer and walking beam suspensions, air suspension and its height control, shocks and torque rods.',
    objectives: [
      'Compare multi-leaf, tapered leaf, equalizer, walking beam and air suspensions.',
      'Explain how a height control valve maintains ride height and how to set it.',
      'Inspect springs, U-bolts, hangers, bushings, torque rods and shocks.',
      'Recognize suspension defects that are out of service under 49 CFR 393.207 / CVSA.',
    ],
    sections: [
      {
        h: 'Spring suspensions',
        p: [
          'Leaf springs are stacks of steel leaves clamped to the axle by U-bolts. Multi-leaf springs have many leaves that rub together (inter-leaf friction damps motion); tapered (parabolic) leaf springs use fewer, tapered leaves for less weight and less friction. Springs locate the axle as well as carry it, so broken leaves or a shifted center bolt let the axle move, change alignment and can make the truck steer itself. U-bolts must be tightened to spec and re-torqued after an initial period because the spring pack settles.',
          'Tandem spring suspensions use an equalizer beam between the axles to share load. Walking beam suspensions (common in vocational trucks) pivot a long beam on a center bushing at a saddle, with an axle at each end, giving large articulation and good load sharing on rough ground; the center and end bushings are the key wear items.',
        ],
      },
      {
        h: 'Air suspensions',
        p: [
          'Air suspensions carry the load on air springs (rubber bellows) and locate the axle with trailing arms, torque rods or a beam. A height control (leveling) valve linked to the axle senses ride height: if the frame drops (more load), it fills the air springs; if it rises, it exhausts them. A built-in delay prevents it from reacting to every bump. Air comes from the brake system through a pressure protection valve, so a suspension leak cannot drain the brakes. A dump valve lets the driver lower the suspension for coupling or loading docks.',
          'Ride height must be set to the maker\'s dimension (measured at a specified point, often from the frame to the axle centerline or with a gauge), because it sets driveline angles and pinion angle. Shock absorbers are essential with air springs, which have little damping of their own. Inspect air springs for chafing, cracks and leaks, and check the linkage of the height control valve.',
        ],
      },
      {
        h: 'Inspection',
        p: [
          'Check U-bolts for looseness and cracks; spring leaves for cracks and breaks; hangers, shackles and spring eyes for wear and cracks; torque rods and their bushings for looseness (the axle can shift and the truck dog-track); air springs for leaks and damage; shocks for leaks and broken mounts. 49 CFR 393.207 and the CVSA out-of-service criteria treat items such as a broken main leaf, missing or broken U-bolts, a cracked spring hanger, or a deflated air spring as critical.',
        ],
      },
    ],
    specs: [
      { item: 'Air suspension supply', value: 'from brake system through a pressure protection valve' },
      { item: 'Ride height', value: 'set to maker\'s dimension; affects driveline angles' },
    ],
    procedures: [
      {
        id: 'ride-height',
        title: 'Check and set air suspension ride height',
        purpose: 'Restore correct ride height and driveline angles.',
        tools: ['Tape or ride height gauge', 'Wrench', 'Alignment pin or dowel (if used)'],
        steps: [
          { text: 'Park on a level floor, unloaded or as specified, with full system air pressure. Roll the truck slightly to relieve suspension bind.' },
          { text: 'Measure ride height at the specified location.' },
          { text: 'If out of spec, loosen the height control valve linkage adjustment, set the valve arm to its neutral (centered) position (often with a locating pin) and adjust the linkage until the height is correct.' },
          { text: 'Tighten, remove the pin, cycle the suspension (dump and refill) and recheck.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Truck sits low on one side', causes: ['Leaking air spring', 'Height control valve fault or linkage broken', 'Broken spring leaf'], checks: ['Soap test', 'Valve operation', 'Inspect springs'] },
      { symptom: 'Truck dog-tracks (rear not following front)', causes: ['Shifted spring center bolt', 'Worn torque rod bushings', 'Axle not square to frame'], checks: ['Measure axle alignment', 'Inspect torque rods'] },
    ],
    terms: [
      { term: 'Height control valve', def: 'Leveling valve that adds or exhausts air to keep ride height constant.' },
      { term: 'Walking beam', def: 'Beam suspension pivoting at the center with an axle at each end.' },
      { term: 'Torque rod', def: 'Rod that locates the axle fore and aft and resists axle wind-up.' },
      { term: 'Ride height', def: 'Specified distance that sets the suspension and driveline geometry.' },
    ],
    quiz: [
      { q: 'A height control valve:', choices: ['Controls tire pressure', 'Adds or exhausts air to keep ride height', 'Controls brake pressure', 'Dumps the suspension at speed'], answer: 1, why: 'It levels the vehicle as load changes.' },
      { q: 'Why is correct ride height important on air suspension?', choices: ['Only for appearance', 'It sets driveline and pinion angles', 'It sets tire pressure', 'It sets brake stroke'], answer: 1, why: 'Wrong height changes driveline working angles and can cause vibration.' },
      { q: 'U-bolts should be re-torqued:', choices: ['Never', 'After an initial service period because the spring pack settles', 'Only when replaced', 'Every 10 miles'], answer: 1, why: 'Settling loosens clamping; makers specify a re-torque.' },
      { q: 'Air springs rely on what to control bounce?', choices: ['Inter-leaf friction', 'Shock absorbers', 'Tire pressure', 'Torque rods'], answer: 1, why: 'Air springs have little damping themselves.' },
    ],
    sources: ['cfr-393', 'cvsa-oos', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'ss-alignment',
    area: 'suspension',
    task: 'Suspension and Steering · C. Wheel Alignment Diagnosis, Adjustment, and Repair',
    title: 'Wheel alignment',
    summary: 'Alignment is the largest single area of the ASE suspension and steering test. This lesson covers toe, camber, caster, kingpin inclination, turning angle, axle parallelism and thrust angle, and how misalignment shows up in tire wear.',
    objectives: [
      'Define toe, camber, caster, steering axis (kingpin) inclination, included angle and turning angle.',
      'Explain thrust angle and tandem axle parallelism (scrub angle).',
      'Read tire wear patterns to identify the alignment problem.',
      'Describe a heavy-truck alignment sequence and pre-alignment checks.',
    ],
    sections: [
      {
        h: 'Front-end angles',
        fig: 'alignment-angles',
        p: [
          'Toe is the difference in distance between the front and the rear of the two front tires. Toe-in means the fronts are closer. Heavy trucks are usually set with a small toe-in (commonly around 1/16 in total, per the maker), which becomes near zero when rolling as the linkage deflects. Toe is the main alignment cause of tire wear; too much shows as feathered (sawtooth) wear across the tread. Toe is adjusted at the tie rod (cross tube).',
          'Camber is the inward or outward tilt of the tire viewed from the front; positive camber tilts the top outward. It is built into the axle and knuckle on solid-axle trucks and is not normally adjustable except by approved axle bending in some shops; excess camber wears one shoulder. Caster is the forward or backward tilt of the steering axis viewed from the side; positive caster (top of kingpin toward the rear) gives straight-line stability and steering return. Unequal caster side to side makes the truck pull toward the side with less positive caster. Caster is changed with tapered shims between the axle and spring.',
          'Steering axis inclination (kingpin inclination, KPI) is the inward tilt of the kingpin. Combined with camber it is the included angle, which is fixed by the knuckle; a change in included angle means a bent part. Turning angle (toe-out on turns) lets the inner wheel turn more sharply than the outer; it is set by the steering arm geometry, and a bent arm shows as wrong toe-out on turns.',
        ],
      },
      {
        h: 'Rear axles and thrust',
        p: [
          'On a truck the drive axles steer the truck too. The thrust line is the direction the drive axle points. If it is not parallel to the vehicle centerline (thrust angle), the truck crabs and the driver holds the steering wheel off center to go straight, which wears steer tires. On tandems, the two axles must be parallel to each other; non-parallel axles (scrub angle) fight each other and wear all the drive tires. Axle position is adjusted at torque rods, spring alignment eccentrics or shims depending on the suspension. Modern alignment systems measure all axles and calculate thrust and scrub angles.',
        ],
      },
      {
        h: 'Before aligning',
        p: [
          'Check and correct tire pressure, mixed tire sizes, wheel bearing adjustment, kingpin play, tie rod ends, steering gear lash, spring and torque rod condition, and ride height before measuring. Aligning a truck with worn parts sets it to wrong values that change as soon as it drives. Then adjust in the order: rear axle(s) first to set thrust, then caster, then toe, then center the steering wheel.',
        ],
      },
    ],
    specs: [
      { item: 'Typical HD total toe-in', value: 'about 1/16 in (maker spec)' },
      { item: 'Caster', value: 'positive, several degrees (maker spec); equal side to side within spec' },
      { item: 'Included angle', value: 'KPI + camber; fixed by knuckle design' },
    ],
    procedures: [],
    faults: [
      { symptom: 'Feathered (sawtooth) wear on both steer tires', causes: ['Incorrect toe'], checks: ['Measure toe'] },
      { symptom: 'One shoulder worn on a steer tire', causes: ['Excess camber', 'Bent axle or knuckle', 'Kingpin wear'], checks: ['Measure camber and included angle', 'Kingpin play'] },
      { symptom: 'Steering wheel off center, truck crabs', causes: ['Drive axle thrust angle', 'Tandem axles not parallel'], checks: ['Full-truck alignment with thrust and scrub angle'] },
      { symptom: 'Pull to one side', causes: ['Unequal caster', 'Brake drag', 'Tire conicity', 'Unequal tire pressure'], checks: ['Caster side to side', 'Swap tires side to side'] },
    ],
    terms: [
      { term: 'Toe-in', def: 'Front of the tires closer together than the rear.' },
      { term: 'Camber', def: 'Tilt of the wheel from vertical viewed from the front.' },
      { term: 'Caster', def: 'Fore-aft tilt of the steering axis viewed from the side.' },
      { term: 'Thrust angle', def: 'Angle between the drive axle thrust line and the vehicle centerline.' },
      { term: 'Scrub angle', def: 'Non-parallelism between tandem axles.' },
    ],
    quiz: [
      { q: 'The alignment angle that causes the most tire wear is:', choices: ['Caster', 'Toe', 'KPI', 'Turning angle'], answer: 1, why: 'Toe errors scrub the tire sideways continuously.' },
      { q: 'A truck pulls to the right. Caster is +3° left and +1.5° right. The pull is caused by:', choices: ['Unequal caster (pulls to the less-positive side)', 'Toe-in', 'Camber', 'Thrust angle'], answer: 0, why: 'Vehicles pull toward the side with less positive caster.' },
      { q: 'Tandem drive axles that are not parallel cause:', choices: ['Better traction', 'Scrubbing and tire wear on the drive tires', 'Higher top speed', 'Nothing'], answer: 1, why: 'The axles steer against each other.' },
      { q: 'Before alignment, you should first:', choices: ['Set toe', 'Inspect and repair worn steering/suspension parts and set tire pressures', 'Center the steering wheel', 'Adjust caster'], answer: 1, why: 'Alignment on worn parts will not hold.' },
      { q: 'Caster on a solid front axle is usually adjusted with:', choices: ['Tie rod', 'Tapered shims between axle and spring', 'Eccentric kingpins', 'Steering gear'], answer: 1, why: 'Caster shims tilt the axle.' },
    ],
    sources: ['tmc-rp', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'ss-wheels-tires',
    area: 'suspension',
    task: 'Suspension and Steering · D. Wheels and Tires',
    title: 'Wheels and tires',
    summary: 'Tires are the single largest maintenance cost after fuel and a frequent out-of-service item. This lesson covers tire construction, inflation, tread depth limits, dual matching, wheel types and wheel-off prevention.',
    objectives: [
      'Read a tire sidewall: size, load range, DOT code and maximum load and pressure.',
      'Apply minimum tread depth rules from 49 CFR 393.75.',
      'Match dual tires and set inflation from load and inflation tables.',
      'Compare hub-piloted and stud-piloted wheels and install wheels correctly.',
      'Recognize tire wear patterns and damage that require removal.',
    ],
    sections: [
      {
        h: 'Tires',
        p: [
          'Truck tires are almost all radial, tubeless, on 22.5 in or 24.5 in wheels. A size such as 295/75R22.5 gives section width in mm, aspect ratio (sidewall height as % of width), R for radial and rim diameter in inches. Wide-base single tires (such as 445/50R22.5) replace a pair of duals to save weight and rolling resistance. The load range (for example G, H) and the maximum load and pressure are molded on the sidewall. The DOT code ends with the week and year of manufacture (four digits, for example 2324 = 23rd week of 2024).',
          'Inflation must match the load. Use the tire maker\'s load and inflation tables for the actual axle weight; underinflation is the leading cause of tire failure because the sidewall flexes and overheats. Check pressure cold with a calibrated gauge. Automatic tire inflation and tire pressure monitoring systems are common on trailers and tractors.',
          'Minimum tread depth under 49 CFR 393.75: 4/32 in in every major groove on steer axle tires, and 2/32 in on all other tires. Tires with exposed belts or cords, bulges, cuts into the cord, or that are flat or audibly leaking are out of service. Buses may not run regrooved, recapped or retreaded tires on the front wheels, and trucks and truck tractors may not run regrooved front tires with a load-carrying capacity of 4,920 lb or more (393.75(d) and (e)). Retreads are widely and legally used on truck drive and trailer axles.',
        ],
      },
      {
        h: 'Dual matching and wear patterns',
        p: [
          'Dual tires must be closely matched in size so they share the load. A common industry guideline is within 1/4 in of diameter (about 3/4 in of circumference) and at the same pressure; the larger tire carries more load and the smaller one scrubs. Measure with a tape around the tread or with a dual-matching gauge.',
          'Wear patterns tell a story: center wear means over-inflation; both-shoulder wear means under-inflation or overload; one-shoulder wear means camber or toe problems on steer axles; feathering means toe; cupping or scalloping means imbalance, worn shocks or loose wheel bearings; flat spots mean brake lockup.',
        ],
      },
      {
        h: 'Wheels and mounting',
        p: [
          'Hub-piloted wheels (standard since the 1990s) are centered by pilots on the hub and clamped by two-piece flange nuts on M22×1.5 studs; both dual wheels are held by one nut. Stud-piloted (ball seat) wheels are centered by the cone-shaped seats of the nuts; duals use inner and outer cap nuts. The parts are not interchangeable; mixing them causes wheel-offs. Steel and aluminum wheels need different stud lengths.',
          'Clean mating surfaces of paint, rust and dirt. Lubricate stud threads and the nut flange as the maker directs (not the wheel face). Tighten in a star (cross) pattern in stages to the final torque with a calibrated wrench (commonly 450–500 lb-ft for hub-piloted M22 nuts), and recheck after 50–100 miles. Look for rust streaks, bright metal or cracks around stud holes, which indicate loose wheels.',
        ],
      },
    ],
    specs: [
      { item: 'Min tread, steer tires (393.75)', value: '4/32 in in every major groove' },
      { item: 'Min tread, other tires', value: '2/32 in' },
      { item: 'Dual matching (common guideline)', value: '≤ 1/4 in diameter / ≤ 3/4 in circumference' },
      { item: 'Hub-piloted nut torque', value: 'commonly 450–500 lb-ft (oiled threads)' },
      { item: 'Re-torque', value: 'after 50–100 miles' },
    ],
    procedures: [
      {
        id: 'mount-wheel',
        title: 'Install a hub-piloted dual wheel',
        purpose: 'Mount wheels so they stay tight.',
        tools: ['Torque wrench (calibrated)', 'Wire brush', 'Oil'],
        steps: [
          { text: 'Inspect studs, nuts, hub pilots and wheels for damage, cracks and elongated holes.' },
          { text: 'Clean all mating surfaces: hub face, wheel faces between duals, nut flanges.' },
          { text: 'Apply two drops of oil to the last two or three threads of each stud and between the nut and flange washer.' },
          { text: 'Mount the inner and outer wheels with valve stems positioned for access (often 180° apart). Run nuts down.' },
          { text: 'Tighten in a star pattern to about 50 lb-ft, then to final torque in a star pattern.' },
          { text: 'Record the job and re-torque after 50–100 miles.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Both shoulders worn', causes: ['Underinflation', 'Overload'], checks: ['Pressure vs. load tables'] },
      { symptom: 'Rust streaks from wheel nuts', causes: ['Loose wheel'], checks: ['Torque check', 'Inspect stud holes and studs'] },
      { symptom: 'Irregular wear on one dual', causes: ['Mismatched duals', 'Unequal pressure'], checks: ['Measure circumference', 'Pressures'] },
    ],
    terms: [
      { term: 'Aspect ratio', def: 'Sidewall height as a percentage of section width.' },
      { term: 'Hub-piloted', def: 'Wheel centered by hub pilots and clamped by flange nuts.' },
      { term: 'Stud-piloted', def: 'Wheel centered by ball-seat nuts on the studs.' },
      { term: 'DOT code', def: 'Tire identification ending with the week and year of manufacture.' },
    ],
    quiz: [
      { q: 'Minimum tread on a steer tire under 393.75 is:', choices: ['2/32 in', '4/32 in', '6/32 in', '1/16 in'], answer: 1, why: '4/32 in for steer tires; 2/32 in for others.' },
      { q: 'A DOT code ending in 0723 means the tire was made:', choices: ['July 2023', 'Week 7 of 2023', '2007, week 23', 'Unknown'], answer: 1, why: 'Four digits: week then year.' },
      { q: 'Wear on both shoulders indicates:', choices: ['Over-inflation', 'Under-inflation or overload', 'Toe-out', 'Imbalance'], answer: 1, why: 'Low pressure lets the center lift and shoulders carry the load.' },
      { q: 'Hub-piloted and stud-piloted wheel parts:', choices: ['Are interchangeable', 'Must not be mixed', 'Use the same nuts', 'Use the same torque pattern only'], answer: 1, why: 'Mixing them cannot clamp correctly and causes wheel-offs.' },
      { q: 'Why must duals be matched in size?', choices: ['Appearance', 'So they share load equally', 'For ABS', 'For alignment'], answer: 1, why: 'The larger tire carries more load and the smaller one scrubs.' },
    ],
    sources: ['cfr-393', 'cvsa-oos', 'tmc-rp', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'ss-frame-coupling',
    area: 'suspension',
    task: 'Suspension and Steering · E. Frame and Coupling Devices',
    title: 'Frames, fifth wheels and coupling devices',
    summary: 'The frame carries everything and the fifth wheel or pintle hook connects the trailer. This lesson covers frame materials and repair rules, fifth wheel types, lock adjustment, coupling and inspection.',
    objectives: [
      'Describe frame rail materials and section modulus and why drilling and welding are restricted.',
      'Identify fifth wheel components and test and adjust the locking mechanism.',
      'Perform a safe coupling and uncoupling sequence and check for high hook.',
      'Inspect pintle hooks, safety chains and kingpins.',
    ],
    sections: [
      {
        h: 'Frames',
        p: [
          'Truck frames are two steel C-channel rails joined by crossmembers. Most heavy trucks use heat-treated steel rails with a high yield strength (commonly 110,000–120,000 psi); some use aluminum. Strength depends on the rail\'s section modulus (its shape) and material. Drilling holes in the flanges, welding, or heating a heat-treated rail can create stress risers or destroy the heat treatment, causing cracks. Follow the body builder guide: drill only in the web, in approved zones, with specified hole sizes and spacing, and do not weld on heat-treated rails except as the maker allows. 49 CFR 393.201 lists frame defects such as cracks, sagging and loose or missing fasteners.',
          'Cracked frames are repaired by the maker\'s procedure, often with a stop hole at the crack end and a reinforcement (insert or fishplate) bolted, not welded, to the rail. Frame alignment (square and straight) can be checked by plumb-bob and diagonal measurement or with an electronic system after a collision.',
        ],
      },
      {
        h: 'Fifth wheels',
        fig: 'fifth-wheel',
        p: [
          'A fifth wheel has a top plate with a throat and jaws (or a lock bar) that lock around the trailer kingpin (2 in diameter on most highway trailers, 3.5 in on some heavy-haul), a release handle and a secondary lock, and a mounting (stationary or sliding) with brackets bolted to the frame. Sliding fifth wheels let the driver move it to balance axle weights; the slide locks must be fully engaged.',
          'Lock adjustment: the jaws should close snugly around the kingpin with minimal slack. Test with a lock tester tool (a kingpin gauge) or by coupling to a trailer: excess fore-aft slack causes jerking, wear and possible release. Adjust per the maker. Clean and lubricate the top plate (or use low-lube plates) and lubricate the locks; dry plates make steering hard. 49 CFR 393.70 covers coupling devices and towing methods.',
        ],
      },
      {
        h: 'Coupling and uncoupling',
        p: [
          'Coupling: check the jaws are open and the trailer is at the right height (slightly below the fifth wheel plate so the trailer nose lifts slightly when backing under), back slowly under the trailer until the lock engages, connect air lines and electrical cable, charge the trailer, then do a tug test in low gear with the trailer brakes set. Then get out and look: no space between the upper and lower fifth wheel (a gap means high hook, where the kingpin sits on top of the jaws), the jaws closed around the shank of the kingpin, and the release arm in the locked position with the safety latch over it. Raise the landing gear fully and stow the handle.',
          'Pintle hooks (common on trailers pulled by straight trucks and on military and construction equipment) have a latch and must have a safety pin or lock in place. Safety chains or cables are required on full trailers and some towed vehicles; they must be crossed under the tongue and have enough strength for the towed weight (393.70 and 393.71).',
        ],
      },
    ],
    specs: [
      { item: 'Heat-treated frame rail yield strength', value: 'commonly 110,000–120,000 psi' },
      { item: 'Standard kingpin diameter', value: '2 in (3.5 in on some heavy-haul)' },
      { item: 'Frame drilling', value: 'web only, approved zones; never the flanges' },
    ],
    procedures: [
      {
        id: 'couple',
        title: 'Couple a tractor to a semi-trailer',
        purpose: 'Connect safely and verify the lock.',
        tools: ['Flashlight', 'Wheel chocks for trailer'],
        steps: [
          { text: 'Inspect the fifth wheel: jaws open, plate lubricated, no damage. Chock the trailer wheels and confirm trailer brakes are set.' },
          { text: 'Check trailer height: the plate should contact the trailer apron slightly ahead of the kingpin.' },
          { text: 'Back slowly and straight until the fifth wheel locks.' },
          { text: 'Connect air lines (red to red, blue to blue) and the 7-way. Charge the trailer air.' },
          { text: 'Tug test in low gear against the trailer brakes, twice.', caution: 'Never stand between the tractor and trailer when the tractor may move.' },
          { text: 'Visually confirm: no gap between plates, jaws closed around the kingpin shank, release handle locked with safety latch in place.' },
          { text: 'Raise landing gear fully and secure the crank handle.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Slack or jerk felt when starting and stopping', causes: ['Fifth wheel lock out of adjustment', 'Worn jaws or kingpin'], checks: ['Lock tester', 'Measure kingpin'] },
      { symptom: 'Frame crack near crossmember', causes: ['Unapproved holes or welds', 'Overload', 'Loose crossmember fasteners'], checks: ['Inspect history of modifications', 'Maker repair procedure'] },
    ],
    terms: [
      { term: 'Section modulus', def: 'A shape property that determines a rail\'s bending strength.' },
      { term: 'High hook', def: 'Kingpin sitting above the jaws instead of in them; the trailer can come loose.' },
      { term: 'Sliding fifth wheel', def: 'Fifth wheel that can be moved fore and aft to adjust axle loads.' },
      { term: 'Pintle hook', def: 'Hook-and-eye coupling used for full trailers and equipment.' },
    ],
    quiz: [
      { q: 'Where can holes be drilled in a frame rail?', choices: ['Anywhere', 'In the flanges', 'In the web, in approved zones', 'Only at crossmembers'], answer: 2, why: 'Flange holes create stress risers; the web is used in approved zones.' },
      { q: 'A gap between the upper and lower fifth wheel after coupling indicates:', choices: ['Normal', 'Possible high hook', 'Too much grease', 'Low air pressure'], answer: 1, why: 'The kingpin may be sitting on top of the jaws.' },
      { q: 'Standard highway kingpin diameter is:', choices: ['1 in', '2 in', '3.5 in', '4 in'], answer: 1, why: '2 in; 3.5 in is used on some heavy-haul trailers.' },
      { q: 'Welding on a heat-treated frame rail without approval can:', choices: ['Make it stronger', 'Destroy the heat treatment and cause cracks', 'Reduce weight', 'Improve corrosion resistance'], answer: 1, why: 'Heat changes the steel\'s properties locally.' },
    ],
    sources: ['cfr-393', 'cvsa-oos', 'nhtsa-cdl', 'oem-pub', 'ase-el-truck'],
  },
];
