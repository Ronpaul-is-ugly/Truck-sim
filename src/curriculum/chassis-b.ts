// Round 5: steering axle and kingpin service, suspension service, tire service and safety, hydraulic brake service,
// and stability control with driver assistance systems. ASE Suspension & Steering A–E and Brakes B–C. Figures are
// typical published values; the vehicle and component maker's service information always wins.
import type { Lesson } from './types';

export const SUSPENSION_B: Lesson[] = [
  {
    id: 'ss-steer-axle',
    area: 'suspension',
    task: 'Suspension & Steering · A. Steering · E. Steering Axle',
    title: 'Steering axle, kingpin and steering gear service',
    summary: 'The steer axle carries the heaviest single load on the tractor and steers it. This lesson covers kingpin wear and replacement, turning stops, steering gear adjustment and power steering service.',
    objectives: [
      'Measure kingpin bushing wear and knuckle vertical play and decide when to rebuild.',
      'Describe a kingpin replacement: draw keys, bushings, reaming or presized bushings, thrust bearings and shims.',
      'Explain turning stops and steering gear poppet (relief) settings and why they must match.',
      'Service the power steering system: fluid, filter, bleeding and cooler.',
    ],
    sections: [
      {
        h: 'Kingpin wear',
        fig: 'kingpin-check',
        p: [
          'Each steering knuckle pivots on a kingpin locked into the axle beam by tapered draw keys. The knuckle turns on upper and lower bushings (bronze or composite) and its weight rides on a thrust bearing between the lower knuckle boss and the axle. Grease must reach both bushings and the thrust bearing; dry kingpins wear fast and steer hard.',
          'To check wear, raise the axle so the tire is off the ground and set a dial indicator against the knuckle or brake backing near the top. Push and pull the bottom of the tire in and out and read the upper bushing movement; repeat at the bottom for the lower bushing. Check vertical play by placing the indicator on the top of the knuckle and prying the knuckle up. Compare readings with the axle maker\'s limits. Excess bushing play causes wander, uneven tire wear and shimmy; excess vertical play lets the knuckle bang up and down. Do not confuse wheel bearing play with kingpin play: apply the service brake (or lock the hub) so the wheel bearings cannot move during the check.',
        ],
      },
      {
        h: 'Kingpin replacement',
        p: [
          'Kingpin replacement starts with removing the hub, brake and tie rod arm, then the draw key nuts and keys. Seized kingpins are driven out with a kingpin driver or pressed out; avoid heat on the axle beam unless the maker allows it, because it can change the steel. Old bushings are pressed out and new ones pressed in with the grease holes aligned. Some bushings must be reamed or honed to size after installation, using a piloted reamer that keeps the upper and lower bores in line; many current kits use presized bushings that need no reaming.',
          'A new thrust bearing goes under the knuckle with the seal facing down so water cannot enter. Shim the knuckle to the specified vertical clearance, install the kingpin with the draw key flats aligned, and torque the draw key nuts. Grease until fresh grease appears at the upper and lower seals and the thrust bearing, with the axle raised so grease reaches the loaded side.',
        ],
      },
      {
        h: 'Turning stops and steering gear relief',
        p: [
          'Axle stops limit how far the wheels turn so tires do not hit the frame, springs or air lines. Integral power steering gears have relief (poppet) valves that cut hydraulic pressure just before the axle stop is reached. If the stops are adjusted without resetting the poppets, the gear can drive the knuckle into the stop at full pressure, which bends steering arms, breaks gear mounting bolts and overheats the pump. Many gears have automatic poppets that set themselves on the first full turn after installation; others are set with a procedure and a spacer. Always follow the gear maker\'s sequence after changing stops, tires or wheels.',
          'Steering gear sector shaft lash (over-center adjustment) is set only after confirming the gear, column and linkage are otherwise tight. Over-tightening causes binding and poor return to center.',
        ],
      },
      {
        h: 'Power steering service',
        p: [
          'Use the fluid listed on the reservoir or in the service manual: many trucks use automatic transmission fluid or a specified engine oil, and some require a synthetic. Change the reservoir filter at the recommended interval. Aerated (foamy) fluid causes noise and jerky steering; it comes from low fluid, an air leak on the pump suction side, or air trapped after repair. Bleed by filling the reservoir, raising the front axle, and turning lock to lock several times with the engine at idle, keeping the reservoir full. A power steering cooler (often a tube or fin cooler in front of the radiator) keeps fluid temperature down; a plugged cooler causes hard steering when hot.',
        ],
      },
    ],
    specs: [
      { item: 'Kingpin check', value: 'dial indicator on knuckle, brakes applied, compare to axle maker\'s limits' },
      { item: 'Thrust bearing', value: 'under the knuckle, seal facing down' },
      { item: 'Poppet reset', value: 'required after changing axle stops, tires or wheels' },
    ],
    procedures: [
      {
        id: 'ss-kingpin-check',
        title: 'Measure kingpin wear',
        purpose: 'Decide whether kingpins and bushings need replacing.',
        tools: ['Dial indicator with magnetic base', 'Pry bar', 'Floor jack and stands'],
        steps: [
          { text: 'Raise the front axle and support it on stands. Apply the service brakes (or lock the brake) to rule out wheel bearing play.', caution: 'Never work under a vehicle supported only by a jack.' },
          { text: 'Mount the indicator on the axle beam, plunger against the upper knuckle. Push and pull the bottom of the tire; record upper bushing movement.' },
          { text: 'Move the indicator to the lower knuckle and push and pull the top of the tire; record lower movement.' },
          { text: 'Place the indicator on the top of the knuckle and pry the knuckle upward; record vertical play.' },
          { text: 'Compare with the maker\'s limits. Check the other side.' },
        ],
      },
      {
        id: 'ss-pwr-bleed',
        title: 'Bleed a power steering system',
        purpose: 'Remove air after repairs.',
        tools: ['Specified fluid', 'Jack and stands'],
        steps: [
          { text: 'Fill the reservoir to the cold mark.' },
          { text: 'Raise the front wheels. Start the engine and idle.' },
          { text: 'Turn lock to lock slowly several times without holding against the stops, topping up as needed.' },
          { text: 'Lower the vehicle, recheck level hot, and check for foam and leaks.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Wander and shimmy, uneven steer tire wear', causes: ['Worn kingpin bushings', 'Loose tie rod ends', 'Wheel bearing play'], checks: ['Kingpin dial indicator check', 'Dry park check', 'Bearing end play'] },
      { symptom: 'Hard steering in one direction only', causes: ['Poppet set wrong', 'Internal gear leak on one side'], checks: ['Poppet setting', 'Pressure test both directions'] },
      { symptom: 'Bent steering arm or broken gear bolts', causes: ['Gear driving into axle stops at full pressure'], checks: ['Axle stop and poppet settings'] },
      { symptom: 'Hard steering when hot', causes: ['Plugged cooler', 'Wrong fluid', 'Worn pump'], checks: ['Cooler flow', 'Fluid type', 'Pressure and flow test'] },
    ],
    terms: [
      { term: 'Kingpin', def: 'Pin on which the steering knuckle pivots on the axle beam.' },
      { term: 'Draw key', def: 'Tapered key that locks the kingpin in the axle beam.' },
      { term: 'Thrust bearing', def: 'Bearing that carries the axle load between the knuckle and the axle.' },
      { term: 'Poppet valve', def: 'Relief valve in the steering gear that cuts assist before the axle stop.' },
      { term: 'Axle stop', def: 'Adjustable stop that limits wheel turning angle.' },
    ],
    quiz: [
      { q: 'Why apply the brakes during a kingpin play check?', choices: ['To keep the truck from rolling', 'So wheel bearing play is not mistaken for kingpin wear', 'To heat the bushings', 'It is not needed'], answer: 1, why: 'Locking the hub removes bearing play from the reading.' },
      { q: 'If axle stops are changed and poppets are not reset, the result can be:', choices: ['Lighter steering', 'The gear forcing the knuckle into the stop at full pressure', 'Better turning radius', 'Lower tire wear'], answer: 1, why: 'Poppets must unload pressure before the stop is reached.' },
      { q: 'The kingpin thrust bearing seal should face:', choices: ['Up', 'Down', 'Forward', 'It does not matter'], answer: 1, why: 'Facing down keeps water from entering the bearing.' },
      { q: 'Foamy power steering fluid is most often caused by:', choices: ['Too much pressure', 'Air entering or trapped in the system', 'Hot weather', 'A new filter'], answer: 1, why: 'Aeration comes from low fluid, suction leaks or air after repair.' },
    ],
    sources: ['ase-el-truck', 'cfr-393', 'tmc-rp', 'oem-pub'],
  },
  {
    id: 'ss-susp-service',
    area: 'suspension',
    task: 'Suspension & Steering · B. Suspension · C. Alignment',
    title: 'Suspension service and diagnosis',
    summary: 'Suspension parts set axle position, ride height and ride quality. Loose U-bolts, worn bushings, bad shocks and leaking air controls cause tire wear, pulls, rough rides and broken parts. This lesson covers inspection, testing and service.',
    objectives: [
      'Torque and retorque U-bolts correctly and explain why they loosen.',
      'Inspect springs, hangers, equalizers, bushings and torque rods for wear.',
      'Test shock absorbers and diagnose height control valve problems.',
      'Inspect trailer suspensions, sliders and lift axles.',
    ],
    sections: [
      {
        h: 'U-bolts and spring packs',
        p: [
          'U-bolts clamp the spring pack, axle seat and top pad together. Clamp force, not the center bolt, keeps the axle in place; the center bolt only locates the leaves. If U-bolts lose clamp load, the leaves shift, the center bolt shears, and the axle moves, which changes alignment and can break springs. New U-bolts and nuts are torqued in a crossing pattern in stages to the maker\'s value (often with lubricated threads), then retorqued after a short break-in period because the parts seat and stretch. Many makers specify a retorque after the first few hundred to few thousand miles.',
          'Inspect leaf springs for cracked or broken leaves, shifted leaves, and worn spring eyes and bushings. Inspect hangers and equalizers for wear and cracks. A broken leaf counts as a defect under the out-of-service criteria depending on how many and where; replace springs in axle sets when the maker recommends.',
        ],
      },
      {
        h: 'Torque rods and bushings',
        p: [
          'Torque rods (radius rods) hold the axles square to the frame and resist axle wind-up under acceleration and braking. Rubber bushings at each end let the axle move vertically. Worn bushings let the axle shift, which causes dog-tracking, tire wear and driveline vibration. Check for cracked or extruded rubber and for movement with a pry bar. Some torque rods are adjustable to set axle alignment; the alignment procedure sets their length.',
        ],
      },
      {
        h: 'Shock absorbers',
        p: [
          'Shocks damp spring motion. On air suspensions they are critical because air springs have little internal damping. A quick check after a road test is to feel each shock body carefully: a working shock is warm because it turns motion into heat; a cold shock next to warm ones is not working. Inspect for leaking oil (a light mist film is often normal; dripping oil is not), bent bodies, worn bushings and broken mounts. Worn shocks cause cupping on tires and bouncing ride.',
        ],
      },
      {
        h: 'Height control valves and air springs',
        p: [
          'The height control (leveling) valve is mounted on the frame and connected by a linkage arm to the axle. When the frame drops (load added), the arm moves and the valve sends air to the springs; when the frame rises, it exhausts air. Most valves have a built-in time delay so they do not react to every bump. Ride height is set by adjusting the linkage with a locating pin, at the maker\'s specified measurement point, because ride height sets driveline angles.',
          'Diagnose a truck that sits low by checking supply pressure at the valve (from a pressure protection valve), valve response when the arm is moved, and air spring leaks with soapy water. A suspension that sits high may have a broken or disconnected linkage or a valve stuck in fill. Many trucks have a dump valve that exhausts the springs for coupling; check that it closes again. Inspect air springs for chafing, cracking at the fold and damage to the piston; replace leaking springs.',
        ],
      },
      {
        h: 'Trailer suspensions and sliders',
        p: [
          'Trailer tandems are often on a slider that moves along rails to adjust weight distribution. Locking pins engage holes in the rails; all pins must be fully engaged before moving, and worn holes or pins must be repaired. Lift axles raise with air bags when not needed and must lower when the load requires them. Check trailer ride height, U-bolts, torque arms (often adjustable for alignment), air springs and the height control valve the same way as on tractors.',
        ],
      },
    ],
    specs: [
      { item: 'U-bolt torque', value: 'maker\'s value, crossing pattern in stages; retorque after break-in' },
      { item: 'Shock check', value: 'warm after road test = working; cold = suspect' },
      { item: 'Ride height', value: 'set with locating pin at maker\'s measurement point' },
    ],
    procedures: [
      {
        id: 'ss-ubolt-torque',
        title: 'Torque U-bolts',
        purpose: 'Clamp the spring and axle correctly.',
        tools: ['Torque wrench', 'Thread lubricant if specified'],
        steps: [
          { text: 'Install U-bolts, top pad and nuts with clean, lubricated threads if the maker specifies.' },
          { text: 'Snug all nuts evenly with the vehicle weight on the suspension (or as the maker directs).' },
          { text: 'Torque in a crossing pattern in stages to the final value.' },
          { text: 'Record the date and mileage; retorque at the specified interval.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Dog-tracking or pull, rear tire wear', causes: ['Worn torque rod bushings', 'Shifted axle from loose U-bolts', 'Sheared center bolt'], checks: ['Torque rod inspection', 'Axle alignment', 'U-bolt torque'] },
      { symptom: 'Truck sits low on one side', causes: ['Leaking air spring', 'Height valve fault', 'Broken leaf'], checks: ['Soap test', 'Valve response', 'Spring inspection'] },
      { symptom: 'Bouncy ride, cupped tires', causes: ['Worn shocks'], checks: ['Heat test', 'Inspect for leaks and mounts'] },
      { symptom: 'Driveline vibration after suspension work', causes: ['Ride height set wrong', 'Torque rod length changed'], checks: ['Ride height', 'Driveline angles'] },
    ],
    terms: [
      { term: 'U-bolt', def: 'U-shaped bolt that clamps the spring pack to the axle.' },
      { term: 'Center bolt', def: 'Bolt through the spring leaves that locates them; not intended to hold the axle.' },
      { term: 'Torque rod', def: 'Rod that holds axle position and resists wind-up.' },
      { term: 'Height control valve', def: 'Valve that adds or exhausts air to keep ride height constant.' },
      { term: 'Dog-tracking', def: 'Rear axles not following the front, so the truck moves slightly sideways.' },
    ],
    quiz: [
      { q: 'What holds the axle in place on a leaf spring?', choices: ['The center bolt', 'U-bolt clamp load', 'The shock absorber', 'The torque rod alone'], answer: 1, why: 'The center bolt only locates the leaves; clamp load holds the axle.' },
      { q: 'Why are U-bolts retorqued after break-in?', choices: ['Parts seat and lose clamp load', 'To loosen them', 'For appearance', 'Law requires weekly checks'], answer: 0, why: 'New parts settle, reducing clamp force.' },
      { q: 'After a road test, one shock is cold while the others are warm. The cold one is:', choices: ['Working best', 'Likely not damping', 'Overfilled', 'Normal'], answer: 1, why: 'A working shock turns motion into heat.' },
      { q: 'Ride height on an air suspension mainly matters because it sets:', choices: ['Fuel economy', 'Driveline angles and handling', 'Tire pressure', 'Brake timing'], answer: 1, why: 'Wrong height changes pinion and driveline angles.' },
    ],
    sources: ['ase-el-truck', 'cfr-393', 'cvsa-oos', 'tmc-rp', 'oem-pub'],
  },
  {
    id: 'ss-tire-service',
    area: 'suspension',
    task: 'Suspension & Steering · D. Wheels and Tires',
    title: 'Tire service, inflation and safety',
    summary: 'Truck tires hold enough energy to kill a technician. This lesson covers the federal safety rules for servicing rim wheels, setting inflation from load tables, safe repairs, run-flat inspection and tire pressure monitoring.',
    objectives: [
      'State the key OSHA 1910.177 requirements for servicing large vehicle rim wheels.',
      'Set inflation pressure from the tire maker\'s load and inflation table.',
      'Explain why a tire run underinflated must be inspected before reinflating.',
      'Describe acceptable tire repairs and tire pressure monitoring systems.',
    ],
    sections: [
      {
        h: 'Rim wheel safety',
        p: [
          'OSHA 29 CFR 1910.177 covers servicing multi-piece and single-piece rim wheels on large vehicles. Employers must train technicians, keep charts and manuals available, and provide a restraining device (a tire cage) or barrier for inflating tires that are not on the vehicle, plus a clip-on air chuck with enough hose and an in-line valve with gauge so the technician can stand outside the trajectory, to the side of the tire, while it inflates. Tires must be completely deflated, with the valve core removed, before demounting and before removing a wheel from the axle if the tire is damaged.',
          'Multi-piece rims (split rims with lock rings) are especially dangerous: mismatched or damaged parts can separate violently under pressure. Never mix parts from different rim types, never strike a rim part with a steel hammer, and never weld or heat a rim. Inflate only enough to seat the bead outside the cage, then finish inflation in the cage.',
        ],
      },
      {
        h: 'Inflation pressure',
        fig: 'tire-wear',
        p: [
          'The correct pressure depends on the actual load on each tire. Weigh the axles, divide by the number of tires and look up the pressure in the tire maker\'s load and inflation table for that size and load range. The maximum pressure on the sidewall is not the operating pressure. Set pressure cold, before the tire has been driven, because a hot tire reads higher; never bleed air from a hot tire. Underinflation is the leading cause of tire failure: it flexes the sidewall, builds heat and wears the shoulders.',
          'A tire that has been run at or below 80 percent of its correct pressure (industry guidance commonly uses this figure) can have weakened sidewall cords. Reinflating it on the truck risks a zipper rupture, a sudden circumferential split of the sidewall. Demount and inspect such a tire inside and out before reinflating, in a cage.',
        ],
      },
      {
        h: 'Repairs and retreads',
        p: [
          'Puncture repairs on truck tires are done from the inside with the tire demounted, using a combination repair that fills the injury channel and seals the inner liner, or a stem plus patch. An outside-only plug is a temporary repair at best. Repairs are limited to the tread area and to injury sizes allowed by the tire and repair materials makers; shoulder and sidewall injuries usually need a section repair at a qualified repair shop or tire replacement.',
          'Retreading puts new tread on a sound casing and is common on drive and trailer positions. Federal rules (49 CFR 393.75) set minimum tread depth (4/32 in on steer tires, 2/32 in on other positions) and restrict regrooved and recapped tires on the front wheels of buses. Inspect casings for damage before retreading.',
        ],
      },
      {
        h: 'Tire pressure monitoring and inflation systems',
        p: [
          'Tire pressure monitoring systems (TPMS) use sensors on the valve stem or inside the tire that report pressure and temperature to a receiver, often shown on the dash or through telematics. Automatic tire inflation systems (ATIS), common on trailers, use axle-mounted rotary unions to add air from the trailer supply when pressure drops. These systems help, but they do not replace a pressure check with a calibrated gauge at every PM. Sensors must be transferred or reprogrammed when tires are changed, and inflation systems must be fed from a protected air supply so a tire leak cannot drain the brake reservoir.',
        ],
      },
    ],
    specs: [
      { item: 'OSHA rule', value: '29 CFR 1910.177 (servicing multi-piece and single-piece rim wheels)' },
      { item: 'Inflation', value: 'set cold from tire maker\'s load/inflation table for the actual load' },
      { item: 'Run-flat guidance', value: '≤ 80% of correct pressure: demount and inspect before reinflating' },
      { item: 'Minimum tread (393.75)', value: '4/32 in steer, 2/32 in other positions' },
    ],
    procedures: [
      {
        id: 'ss-tire-inflate',
        title: 'Inflate a demounted truck tire safely',
        purpose: 'Seat and inflate a tire without exposure to a rupture.',
        tools: ['Tire cage (restraining device)', 'Clip-on chuck, hose and in-line valve with gauge', 'Bead lubricant'],
        steps: [
          { text: 'Inspect the wheel and tire for damage. Lubricate the beads with an approved lubricant.' },
          { text: 'Seat the bead with only enough pressure to make an airtight seal (follow the maker\'s limit).', caution: 'Never stand in front of or over the tire during inflation.' },
          { text: 'Place the assembly in the cage. Attach the clip-on chuck and stand outside the trajectory.' },
          { text: 'Inflate to the specified pressure, checking with the in-line gauge.' },
          { text: 'Inspect for proper seating before removing from the cage.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Shoulder wear on both edges', causes: ['Underinflation', 'Overload'], checks: ['Pressure vs load table', 'Axle weights'] },
      { symptom: 'Center wear', causes: ['Overinflation'], checks: ['Pressure vs load table'] },
      { symptom: 'Tire found flat on a dual', causes: ['Puncture', 'Valve leak', 'Bead leak'], checks: ['Demount and inspect before reinflating', 'Check mate tire for overload damage'] },
      { symptom: 'TPMS warning with good gauge reading', causes: ['Sensor battery or calibration', 'Wrong sensor ID after tire change'], checks: ['Read sensor data', 'Relearn sensor IDs'] },
    ],
    terms: [
      { term: 'Restraining device', def: 'Cage or barrier that contains parts if a tire or rim separates during inflation.' },
      { term: 'Zipper rupture', def: 'Sudden circumferential split in a weakened sidewall.' },
      { term: 'Multi-piece rim', def: 'Rim with a removable side ring or lock ring.' },
      { term: 'Load and inflation table', def: 'Tire maker\'s chart of pressure needed for each load.' },
      { term: 'ATIS', def: 'Automatic tire inflation system.' },
    ],
    quiz: [
      { q: 'Which federal rule covers servicing large vehicle rim wheels?', choices: ['49 CFR 396', 'OSHA 29 CFR 1910.177', 'FMVSS 121', 'SAE J1939'], answer: 1, why: '1910.177 sets the training, equipment and procedures.' },
      { q: 'Correct operating pressure is found from:', choices: ['The maximum on the sidewall', 'The tire maker\'s load and inflation table for the actual load', 'A rule of 100 psi', 'The dash display'], answer: 1, why: 'Pressure must match the load carried.' },
      { q: 'A tire run at 70% of correct pressure should be:', choices: ['Reinflated on the truck', 'Demounted and inspected before reinflating in a cage', 'Ignored', 'Overinflated to compensate'], answer: 1, why: 'Weakened cords can cause a zipper rupture.' },
      { q: 'Minimum tread depth on a steer tire under 393.75 is:', choices: ['2/32 in', '4/32 in', '6/32 in', '8/32 in'], answer: 1, why: '4/32 in on steer tires, 2/32 in elsewhere.' },
    ],
    sources: ['osha-1910', 'cfr-393', 'tmc-rp', 'oem-pub', 'ase-el-truck'],
  },
];

export const BRAKES_C: Lesson[] = [
  {
    id: 'brk-hyd-service',
    area: 'brakes',
    task: 'Brakes · B. Hydraulic Brakes',
    title: 'Hydraulic brake service: calipers, rotors, bleeding and fluid',
    summary: 'Medium-duty trucks and buses with hydraulic brakes need careful bleeding, rotor and caliper service and fluid maintenance. This lesson walks through the measurements and procedures.',
    objectives: [
      'Measure rotor thickness, thickness variation and lateral runout.',
      'Service calipers and slides and explain why pads wear unevenly.',
      'Bleed hydraulic brakes manually, by pressure bleeder and with a scan tool on ABS units.',
      'Test brake fluid condition and know when to flush.',
    ],
    sections: [
      {
        h: 'Rotors',
        fig: 'caliper-rotor',
        p: [
          'Measure rotor thickness with a micrometer at several points around the rotor and compare with the minimum (discard) thickness cast or stamped on it. Thickness variation (parallelism) is the difference between the thickest and thinnest readings; even a small variation, often well under a thousandth of an inch, causes pedal pulsation because the pads are pushed back and forth. Lateral runout is measured with a dial indicator near the outer edge while turning the rotor; excess runout knocks the pads back and over time creates thickness variation. Check hub and wheel bearing condition and clean the mounting faces before blaming the rotor.',
          'Rotors can be resurfaced if they stay above the machining minimum after cutting; many fleets replace them instead. Heat checking (fine surface cracks) is normal within the maker\'s limits; cracks that reach the edge or go through are not.',
        ],
      },
      {
        h: 'Calipers and pads',
        p: [
          'Floating calipers slide on pins or rails. Seized or dry slides cause the inner pad to wear much faster than the outer, a pull, and overheating. Clean and lubricate slides with the specified high-temperature lubricant and replace boots that are torn. A sticking piston drags and overheats one wheel. Replace pads in axle sets with the same friction material, and follow the maker\'s burnish procedure so the new pads bed in.',
        ],
      },
      {
        h: 'Bleeding',
        p: [
          'Air in the lines compresses, so the pedal feels spongy and travels too far. Bleed after opening any hydraulic line. Bench bleed a new master cylinder before installing it. On the vehicle, the usual sequence is from the wheel farthest from the master cylinder to the closest, but follow the maker\'s order. Manual bleeding uses a helper on the pedal; pressure bleeding pressurizes the reservoir with a bleeder tank; vacuum bleeding pulls fluid from each bleeder.',
          'ABS hydraulic modulators trap air in their internal valves. Many require a scan tool automated bleed that cycles the valves while you bleed. Keep the reservoir from running dry at any time, or you will pull air into the modulator and start over.',
        ],
      },
      {
        h: 'Fluid condition',
        p: [
          'Glycol brake fluid absorbs moisture and its corrosion inhibitors deplete over time. Test strips measure copper content (from corrosion of the lines) and some testers measure boiling point directly. Flush when the test fails or at the maker\'s interval. Never mix DOT 5 silicone fluid with glycol fluids, and never let petroleum products such as engine oil or power steering fluid into a brake system; they swell the rubber seals. If that happens, every rubber part in the system must be replaced and the lines flushed.',
        ],
      },
      {
        h: 'Parking brakes on hydraulic trucks',
        p: [
          'Many medium-duty hydraulic-brake trucks use a driveline parking brake: a drum or disc on the transmission output, applied by a cable or by a spring. Adjust and inspect it as its own brake. Oil from a leaking transmission rear seal ruins its lining. Others use spring-applied hydraulic-release calipers or rear wheel drum shoes.',
        ],
      },
    ],
    specs: [
      { item: 'Rotor minimum thickness', value: 'cast or stamped on the rotor' },
      { item: 'Thickness variation', value: 'very small, often well under 0.001 in (check spec)' },
      { item: 'Bleed order (typical)', value: 'farthest wheel to closest, unless maker states otherwise' },
      { item: 'Never mix', value: 'DOT 5 with glycol fluids; never add petroleum products' },
    ],
    procedures: [
      {
        id: 'brk-rotor-measure',
        title: 'Measure a brake rotor',
        purpose: 'Decide whether a rotor can be reused, resurfaced or replaced.',
        tools: ['Outside micrometer', 'Dial indicator with base'],
        steps: [
          { text: 'Clean the rotor. Measure thickness at 8 or more points about 1/2 in in from the edge.' },
          { text: 'Compare the lowest reading with the minimum thickness; calculate thickness variation.' },
          { text: 'Clamp the rotor with lug nuts and spacers, mount the indicator near the outer edge and turn the rotor to read lateral runout.' },
          { text: 'Decide: reuse, resurface (if above machining minimum after cut) or replace.' },
        ],
      },
      {
        id: 'brk-hyd-bleed',
        title: 'Pressure bleed hydraulic brakes',
        purpose: 'Remove air from the brake hydraulic system.',
        tools: ['Pressure bleeder and adapter', 'Clear hose and bottle', 'Scan tool for ABS bleed'],
        steps: [
          { text: 'Fill the bleeder with fresh fluid of the correct type and set its pressure as specified.' },
          { text: 'Open bleeders in the specified order until clear fluid with no bubbles flows; close and torque.' },
          { text: 'If the ABS modulator was opened or ran dry, run the scan tool automated bleed while bleeding.' },
          { text: 'Check pedal height and firmness with the engine running before moving the vehicle.', caution: 'Do not drive until the pedal is firm and high.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Spongy pedal', causes: ['Air in system', 'Soft hoses swelling', 'Boiled fluid'], checks: ['Bleed', 'Hose inspection', 'Fluid test'] },
      { symptom: 'Pedal pulsation', causes: ['Rotor thickness variation', 'Lateral runout', 'Out-of-round drums'], checks: ['Micrometer and dial indicator'] },
      { symptom: 'Inner pad worn much more than outer', causes: ['Seized caliper slides'], checks: ['Slide pins and boots'] },
      { symptom: 'Swollen seals, brakes dragging', causes: ['Petroleum contamination'], checks: ['Fluid sample', 'Replace all rubber parts and flush'] },
    ],
    terms: [
      { term: 'Thickness variation', def: 'Difference between thickest and thinnest points of a rotor.' },
      { term: 'Lateral runout', def: 'Side-to-side wobble of a rotor face as it turns.' },
      { term: 'Pressure bleeder', def: 'Tank that pushes fluid through the system under pressure for bleeding.' },
      { term: 'Burnish', def: 'Bed-in procedure that seats new pads or shoes.' },
    ],
    quiz: [
      { q: 'Pedal pulsation on a disc brake is usually caused by:', choices: ['Air in the lines', 'Rotor thickness variation', 'Low fluid', 'A weak booster'], answer: 1, why: 'Varying thickness pushes the pistons back and forth.' },
      { q: 'Inner pads worn far more than outer pads point to:', choices: ['Seized caliper slides', 'Wrong fluid', 'Air in system', 'High tire pressure'], answer: 0, why: 'A caliper that cannot float presses mostly the inner pad.' },
      { q: 'If engine oil gets into the brake fluid you must:', choices: ['Bleed once', 'Replace all rubber parts and flush the system', 'Add more fluid', 'Ignore it'], answer: 1, why: 'Petroleum swells brake rubber parts.' },
      { q: 'ABS modulators that ran dry usually need:', choices: ['A scan tool automated bleed', 'Replacement', 'Heat', 'Nothing'], answer: 0, why: 'The valves must be cycled to purge trapped air.' },
    ],
    sources: ['cfr-393', 'ase-el-truck', 'oem-pub', 'tmc-rp'],
  },
  {
    id: 'brk-adas',
    area: 'brakes',
    task: 'Brakes · C. ABS, ATC and ESC · Electrical',
    title: 'Stability control, collision mitigation and sensor calibration',
    summary: 'Modern trucks brake themselves. Roll and electronic stability control, collision mitigation, adaptive cruise and lane departure warning all depend on sensors that must be calibrated after common repairs. This lesson covers how they work and how to service them.',
    objectives: [
      'Explain roll stability and electronic stability control and the sensors they use.',
      'Describe forward collision mitigation and adaptive cruise control operation.',
      'List the repairs that require steering angle sensor, radar or camera calibration.',
      'Diagnose driver assistance faults using codes, alignment checks and calibration.',
    ],
    sections: [
      {
        h: 'Roll and electronic stability control',
        p: [
          'Roll stability programs (RSP) use a lateral acceleration sensor to detect that a tractor-trailer is near rollover in a turn, then reduce engine torque, apply the engine retarder and apply brakes to slow the combination. Full electronic stability control (ESC) adds a steering angle sensor and a yaw rate sensor so the system can also correct oversteer and understeer by braking individual wheels. FMVSS 136 requires ESC on most new heavy truck tractors and large buses, phased in starting in 2017.',
          'The ABS modulators and extra valves (traction relay valves on the trailer control and steer axle) do the braking. The system also reads brake demand pressure and load estimates. A fault in the steering angle or yaw sensor disables ESC and lights its lamp, but ABS normally keeps working.',
        ],
      },
      {
        h: 'Collision mitigation and adaptive cruise',
        p: [
          'Forward collision mitigation systems use a front radar, often combined with a windshield camera, to track vehicles and objects ahead. They warn the driver, then may reduce torque, apply the engine brake and apply the foundation brakes if a collision is imminent. Adaptive cruise control uses the same radar to hold a set following distance. Side radars detect vehicles in blind spots, and a windshield camera supports lane departure warning and, on some trucks, lane keeping with electric steering assist.',
          'These systems are aids, not replacements for the driver. They have limits: heavy rain, snow, a dirty sensor face or a misaligned radar can reduce or disable them, and they report a fault or a temporarily unavailable status.',
        ],
      },
      {
        h: 'When to calibrate',
        p: [
          'Calibration means teaching the system its exact mounting angle or zero position. Calibrate the steering angle sensor after a wheel alignment, steering gear or column work, or replacing the sensor, so ESC knows when the wheels are straight. Align or calibrate the forward radar after front bumper or radar bracket repair, a collision, front-end alignment changes that move the truck\'s thrust line, or radar replacement. Calibrate the windshield camera after windshield replacement or camera removal. Many procedures need the truck on level ground, at correct ride height and tire pressure, with targets placed at measured distances, plus the maker\'s service tool.',
          'A radar aimed a degree or two off can track the wrong lane or miss a stopped vehicle. A camera off by a small angle reads lane lines wrong. Skipping calibration is one of the most common causes of false alerts and of systems that seem to stop working after unrelated repairs.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'Start with codes from the brake controller and the driver assistance modules. Check for blocked or dirty sensor faces, damaged brackets and loose mounts. Confirm alignment and ride height, then check the calibration status in the service tool. Steering angle sensor codes after an alignment usually mean the sensor was not recalibrated. Radar "blocked" or "misaligned" messages that persist on a clean sensor point to aim or bracket damage.',
        ],
      },
    ],
    specs: [
      { item: 'FMVSS 136', value: 'ESC on most new heavy truck tractors and large buses (phased in from 2017)' },
      { item: 'ESC sensors', value: 'wheel speed, steering angle, yaw rate, lateral acceleration, pressure' },
      { item: 'Steering angle calibration', value: 'after alignment, steering work or sensor replacement' },
      { item: 'Radar / camera calibration', value: 'after bumper, bracket, windshield or sensor replacement' },
    ],
    procedures: [
      {
        id: 'brk-sas-cal',
        title: 'Calibrate the steering angle sensor after alignment',
        purpose: 'Give ESC an accurate straight-ahead reference.',
        tools: ['Maker\'s service tool', 'Level surface'],
        steps: [
          { text: 'Complete the alignment. Center the steering wheel with the wheels straight ahead.' },
          { text: 'Connect the service tool to the brake controller and select steering angle sensor calibration.' },
          { text: 'Follow the prompts (often key on, engine off, wheels straight, no movement).' },
          { text: 'Clear codes and road test; confirm the ESC lamp goes out and no codes return.' },
        ],
      },
    ],
    faults: [
      { symptom: 'ESC lamp on after alignment', causes: ['Steering angle sensor not calibrated'], checks: ['Calibrate SAS'] },
      { symptom: 'False collision warnings or none at all', causes: ['Radar misaligned', 'Dirty or blocked radar', 'Bracket damage'], checks: ['Inspect and clean', 'Check aim and calibration status'] },
      { symptom: 'Lane departure warning unreliable after windshield replacement', causes: ['Camera not calibrated', 'Wrong windshield or bracket'], checks: ['Camera calibration', 'Glass part number'] },
      { symptom: 'ESC unavailable, ABS works', causes: ['Yaw or steering angle sensor fault'], checks: ['Codes', 'Sensor wiring and mounting'] },
    ],
    terms: [
      { term: 'RSP', def: 'Roll stability program that slows a vehicle near rollover.' },
      { term: 'ESC', def: 'Electronic stability control that corrects roll and yaw by braking individual wheels.' },
      { term: 'Yaw rate sensor', def: 'Sensor that measures how fast the vehicle rotates about its vertical axis.' },
      { term: 'Adaptive cruise control', def: 'Cruise control that holds a following distance using radar.' },
      { term: 'Calibration', def: 'Teaching a sensor its exact mounting angle or zero position.' },
    ],
    quiz: [
      { q: 'Which sensor lets ESC know what direction the driver wants to go?', choices: ['Yaw rate sensor', 'Steering angle sensor', 'Wheel speed sensor', 'Radar'], answer: 1, why: 'The steering angle sensor reports driver intent.' },
      { q: 'After a front-end alignment, what usually needs calibration?', choices: ['The steering angle sensor', 'The fuel gauge', 'The battery', 'The ABS tone rings'], answer: 0, why: 'ESC needs a new straight-ahead reference.' },
      { q: 'A windshield replacement on a truck with lane departure warning requires:', choices: ['Nothing', 'Camera calibration', 'Radar removal', 'Brake bleeding'], answer: 1, why: 'The camera\'s aim changes with the new glass and mount.' },
      { q: 'FMVSS 136 requires:', choices: ['Trailer ABS', 'ESC on most new heavy truck tractors and large buses', 'Air dryers', 'Disc brakes'], answer: 1, why: 'FMVSS 136 is the heavy vehicle ESC standard.' },
    ],
    sources: ['fmvss-136', 'fmvss-121', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
  },
];
