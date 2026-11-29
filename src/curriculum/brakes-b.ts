// Brakes round 2: trailer air systems and air brake troubleshooting. ASE Brakes A (Air: 1 General, 2 Supply and
// Service, 3 Foundation, 4 Parking) and C (ABS). Timing and stroke figures come from FMVSS 121 and 49 CFR 393;
// check the current regulation text and the component maker's service data before relying on them.
import type { Lesson } from './types';

export const BRAKES_B: Lesson[] = [
  {
    id: 'brk-trailer',
    area: 'brakes',
    task: 'Brakes · A. Air Brakes · 2. Supply and Service · 4. Parking · C. ABS',
    title: 'Trailer air systems, couplings and trailer ABS',
    summary: 'A tractor-trailer has two air systems that must work as one. This lesson follows air across the gladhands into the trailer, explains the trailer spring brake valve and emergency function, and covers trailer ABS, doubles and the checks done at every coupling.',
    objectives: [
      'Identify the trailer supply (emergency) and service (control) lines and what each does.',
      'Explain the tractor protection system and how a trailer applies its brakes if it breaks away.',
      'Describe the trailer spring brake control valve, the older relay-emergency valve and anti-compounding.',
      'State when trailer ABS and its warning lamps became required and how the warning signal reaches the cab.',
      'Perform coupling checks, a trailer air leak test and a trailer emergency brake test.',
    ],
    sections: [
      {
        h: 'Two lines across the gap',
        p: [
          'Two air lines connect a tractor to a trailer through gladhand couplers. The supply line, also called the emergency line, is marked red. It carries constant reservoir pressure that charges the trailer tanks and holds off the trailer spring brakes. The service line, also called the control line, is marked blue. It carries a signal only while the brakes are applied, at a pressure that matches the driver\'s application from the foot valve or trailer hand valve. The trailer uses that signal to apply its brakes with its own stored air through a relay valve, which is faster than pushing all that air down a long hose from the tractor.',
          'The red trailer air supply knob in the cab controls the tractor protection valve. Pushing it in sends air to the trailer supply line. Pulling it out, or a loss of pressure that drops it out automatically (typically between 20 and 45 psi), closes the tractor protection valve so a broken trailer line cannot drain the tractor\'s air. At the same moment the trailer supply line is exhausted, which applies the trailer brakes. This is how a trailer that breaks away stops itself and how a driver parks a trailer.',
          'Gladhand seals are rubber and wear out. A cracked or missing seal leaks constantly on the supply side or during every application on the service side. Unused gladhands should be connected to dummy couplers or protected so dirt and water do not get in. Lines must be supported so they do not chafe or kink when the tractor turns.',
        ],
        fig: 'trailer-air',
      },
      {
        h: 'Trailer spring brakes and the control valve',
        p: [
          'Most modern air-braked trailers have spring brakes on at least one axle and use a spring brake control valve (sometimes built into the relay valve as a single module). The valve charges the trailer reservoir from the supply line through a check valve, supplies hold-off air to the spring brake chambers when supply pressure is high enough, and quickly exhausts hold-off air to apply the springs when the supply line loses pressure. Its check valve keeps the trailer reservoir from feeding back into a broken supply line. Many designs also protect reservoir pressure so the springs will not release until the trailer tank has enough air to make a service application.',
          'Older trailers without spring brakes use a relay-emergency valve. When supply pressure is lost, it applies the service brakes with air from the trailer reservoir. This emergency application only lasts as long as the reservoir holds air, so such a trailer is not reliably parked; it must be chocked. Do not rely on trailer air to hold a parked trailer of any kind.',
          'Anti-compounding prevents the service and spring brakes from applying fully at the same time on the same chamber. If a driver parks with the springs applied and then presses the pedal, the combined force could overload the foundation brake. An anti-compounding line or valve sends the service application into the spring hold-off side, so the spring force is reduced as service force rises.',
        ],
      },
      {
        h: 'Trailer ABS',
        p: [
          'Under FMVSS 121, air-braked truck tractors built on or after March 1, 1997, and air-braked trailers built on or after March 1, 1998, must have antilock brakes. Trailer ABS is powered through the seven-way J560 connector; on ABS trailers pin 7 (blue) supplies continuous power to the ABS module, and the brake lamp circuit is often used as a backup supply. Trailers built from March 1998 until March 2009 must also have an external ABS warning lamp on the left side near the rear.',
          'Tractors built on or after March 1, 2001 must have an in-cab trailer ABS warning lamp. The trailer ABS module sends its status to the tractor over the power line using SAE J2497 (often called PLC4Trucks), a signal superimposed on the pin 7 power wire. A trailer ABS lamp that stays on in the cab means the trailer system has an active fault or a power supply problem. Most trailer ABS modules can display blink codes or be read with a service tool; check sensor gap, sensor resistance and output voltage, modulator valve operation and power and ground at the module.',
        ],
      },
      {
        h: 'Doubles, triples and dollies',
        p: [
          'On combinations with more than one trailer, the supply and service lines pass through the lead trailer to the converter dolly and the next trailer. Shutoff valves (cutout cocks) at the rear of each trailer must be open on every trailer that tows another and closed on the last trailer. A closed valve in the middle of a combination leaves the rear trailers without brakes or air; this is a classic cause of a rear trailer with no brakes. After coupling, check air at the rear of the last trailer by opening the shutoff briefly: air should come out of both lines when the brakes are applied and the supply is charged.',
          'Brake timing matters more as the combination gets longer, because signals travel farther. FMVSS 121 limits application time to the farthest chamber, and many fleets use quick-acting relay valves on dollies and rear trailers so the rear brakes do not lag. Good brake balance between units prevents a lead trailer from being pushed by the trailers behind it.',
        ],
      },
      {
        h: 'Coupling checks',
        p: [
          'After coupling the fifth wheel, connect the gladhands and the J560 cord, then charge the trailer by pushing in the red knob. Listen for leaks. With the trailer charged and the tractor parking brake applied, do a tug test against the trailer brakes by pulling the red knob (trailer brakes only) and gently pulling forward. Then with the trailer brakes released, make a brake application and listen at the gladhands and trailer for leaks.',
          'Test the emergency function: with the system charged and the engine off, pull the red knob or disconnect the supply line and confirm the trailer brakes apply. Leakage limits for a combination with the engine stopped are no more than 3 psi in a minute with brakes released and 4 psi in a minute with a full application held (after the initial drop). Drain trailer reservoirs regularly unless they have automatic drains; trailers have no air dryer of their own and rely on the tractor\'s.',
        ],
      },
    ],
    specs: [
      { item: 'Supply (emergency) line', value: 'red gladhand, constant pressure' },
      { item: 'Service (control) line', value: 'blue gladhand, pressure only during application' },
      { item: 'Tractor protection knob pops out', value: 'typically 20–45 psi' },
      { item: 'Trailer ABS required (FMVSS 121)', value: 'air-braked trailers built on or after Mar 1, 1998' },
      { item: 'External trailer ABS lamp', value: 'trailers built Mar 1998 – Mar 2009' },
      { item: 'In-cab trailer ABS lamp', value: 'tractors built on or after Mar 1, 2001' },
      { item: 'Trailer ABS power', value: 'J560 pin 7 (blue), J2497 status signal' },
      { item: 'Combination leakage, released / applied', value: '≤ 3 / ≤ 4 psi per minute' },
    ],
    procedures: [
      {
        id: 'trl-coupling-test',
        title: 'Trailer air coupling and emergency test',
        purpose: 'Confirm the trailer charges, holds air, applies on demand and applies itself when supply is lost.',
        tools: ['Wheel chocks', 'Gauges (dash or test)', 'Soapy water'],
        steps: [
          { text: 'Inspect gladhand seals and lines. Connect red to red and blue to blue; connect the J560 cord.', caution: 'Crossed lines can leave the trailer brakes stuck applied or not working.' },
          { text: 'Push in the red trailer air supply knob and let the system build to cut-out.' },
          { text: 'Engine off, brakes released: watch leakage for one minute (≤ 3 psi combination).' },
          { text: 'Hold a full brake application: watch leakage for one minute after the initial drop (≤ 4 psi). Listen at the gladhands and trailer valves.' },
          { text: 'Pull the red knob: the trailer brakes must apply. Push it back in and confirm release.' },
          { text: 'Key on and check that the trailer ABS lamp comes on and then goes out.' },
        ],
      },
      {
        id: 'trl-abs-check',
        title: 'Trailer ABS lamp stays on',
        purpose: 'Find why the in-cab or trailer ABS lamp stays on.',
        tools: ['DMM', 'Trailer tester or service tool', 'Wiring diagram'],
        steps: [
          { text: 'Check voltage at the trailer ABS module power pin with the key on. Low voltage from a corroded J560 socket is a common cause.' },
          { text: 'Read blink codes or connect a service tool and record faults.' },
          { text: 'For a sensor fault, push the sensor in to touch the tone ring, measure its resistance and spin the wheel to check AC output.' },
          { text: 'For a modulator fault, measure the solenoid resistance and listen for the modulator to cycle at key on.' },
          { text: 'Repair, clear codes and drive above the speed the system needs to verify sensors (often about 4–7 mph).' },
        ],
      },
    ],
    faults: [
      { symptom: 'Trailer brakes will not release', causes: ['Supply line not charged or leaking', 'Lines crossed', 'Spring brake valve fault', 'Broken spring brake or seized hold-off', 'Closed shutoff on a double'], checks: ['Pressure at trailer supply gladhand', 'Line routing', 'Hold-off pressure at spring chambers', 'Shutoff valve positions'] },
      { symptom: 'No trailer brakes on application', causes: ['Service line blocked, kinked or disconnected', 'Relay valve fault', 'Empty trailer reservoir', 'Closed shutoff valve'], checks: ['Pressure at blue gladhand during application', 'Relay valve delivery', 'Reservoir pressure'] },
      { symptom: 'Air loss only during brake applications', causes: ['Leaking service gladhand seal', 'Diaphragm leak in a service chamber', 'Relay valve exhaust leaking'], checks: ['Soap test while applied', 'Listen at chambers and relay exhaust'] },
      { symptom: 'Trailer ABS lamp stays on', causes: ['Low power at pin 7', 'Sensor gap or damage', 'Modulator fault', 'Module fault'], checks: ['Voltage at module', 'Blink or service tool codes', 'Sensor resistance and output'] },
    ],
    terms: [
      { term: 'Gladhand', def: 'Quick-connect air coupler between tractor and trailer lines.' },
      { term: 'Tractor protection valve', def: 'Valve that seals off the tractor\'s air from the trailer lines when trailer supply is lost or shut off.' },
      { term: 'Spring brake control valve', def: 'Trailer valve that charges the reservoir and applies the spring brakes when supply is lost.' },
      { term: 'Relay-emergency valve', def: 'Older trailer valve that applies the service brakes with reservoir air on loss of supply.' },
      { term: 'Anti-compounding', def: 'Design that keeps service and spring brake forces from adding together in one chamber.' },
      { term: 'PLC4Trucks (SAE J2497)', def: 'Power line communication that sends trailer ABS status to the tractor over pin 7.' },
      { term: 'Converter dolly', def: 'Axle with a fifth wheel used to tow a second or third trailer.' },
    ],
    quiz: [
      { q: 'Which line carries constant air to charge the trailer and hold off its spring brakes?', choices: ['Blue service line', 'Red supply (emergency) line', 'The J560 cord', 'The hand valve line'], answer: 1, why: 'The red supply line is constantly charged; the blue service line only has air during applications.' },
      { q: 'If a trailer breaks away and the lines tear, what applies the trailer brakes?', choices: ['The tractor foot valve', 'Loss of supply pressure causes the trailer valve to apply the brakes', 'Trailer ABS', 'Nothing'], answer: 1, why: 'Losing supply pressure makes the spring brake valve (or relay-emergency valve) apply the trailer brakes.' },
      { q: 'Air-braked trailers needed ABS starting with those built on or after:', choices: ['March 1, 1994', 'March 1, 1997', 'March 1, 1998', 'March 1, 2009'], answer: 2, why: 'FMVSS 121 required trailer ABS on air-braked trailers built on or after March 1, 1998.' },
      { q: 'On a set of doubles, the rear trailer has no brakes. A likely cause is:', choices: ['A closed shutoff valve at the rear of the lead trailer', 'Too much air pressure', 'A new gladhand seal', 'The dryer purging'], answer: 0, why: 'The shutoff valves must be open on every trailer that tows another.' },
      { q: 'Anti-compounding prevents:', choices: ['Water in the tanks', 'Service and spring forces adding together and overloading the foundation brake', 'ABS from working', 'The compressor from unloading'], answer: 1, why: 'It routes service air into the spring hold-off side so forces do not stack.' },
      { q: 'Why should a trailer with only a relay-emergency valve be chocked when parked?', choices: ['Its emergency application lasts only as long as the reservoir holds air', 'It has spring brakes', 'ABS releases the brakes', 'It is required for paint'], answer: 0, why: 'Without spring brakes, air will eventually leak down and release the brakes.' },
    ],
    sources: ['fmvss-121', 'cfr-393', 'nhtsa-cdl', 'tmc-rp', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Air brakes simulator', href: '#air' }],
  },
  {
    id: 'brk-troubleshoot',
    area: 'brakes',
    task: 'Brakes · A. Air Brakes · 1. General · 3. Foundation · C. ABS',
    title: 'Air brake troubleshooting and inspection',
    summary: 'Pulls, drags, slow release, low air and poor stopping each point to a short list of causes. This lesson gives a method for finding them and shows how roadside out-of-service inspections judge an air brake system.',
    objectives: [
      'Use a systematic process to diagnose air brake complaints from symptom to cause.',
      'Isolate leaks to the supply, service or parking side by when they occur.',
      'Diagnose pull, drag, slow release, grabbing and poor stopping.',
      'Explain brake timing and balance between axles and between tractor and trailer.',
      'Describe how CVSA brake inspections count defective brakes.',
    ],
    sections: [
      {
        h: 'A method that works',
        p: [
          'Air brake systems are simple enough to understand completely, so troubleshoot by understanding, not by swapping valves. Start with a road test or yard test that reproduces the complaint, then do the standard air system checks (build-up, governor, leakage, warning and spring brake pop-out) because they reveal most supply problems. Next, measure: install test gauges at chambers or valve delivery ports so you can see what pressure each brake actually gets and how quickly. Compare left with right and front with rear.',
          'Think about the path the air takes. A problem on one wheel is in that wheel\'s chamber, hose or foundation brake. A problem on one axle points to that axle\'s relay or quick release valve. A problem on a whole circuit points to the foot valve or the circuit\'s reservoir. A problem on the trailer only points to the tractor protection system, the gladhands or the trailer valves.',
        ],
      },
      {
        h: 'Finding leaks',
        p: [
          'When a leak happens tells you where it is. A leak with the brakes released and the parking brakes released is on the supply side: tanks, fittings, the governor, the dryer, the supply lines and spring brake hold-off circuits. A leak that only appears during a service application is on the service side: the foot valve delivery, relay valves, service chamber diaphragms and service hoses. A leak that only appears when the parking brakes are released is in the hold-off circuit or a spring brake chamber, often a leaking internal seal that lets air pass between the service and spring sides.',
          'Find leaks with a soapy water solution or a leak detection spray, and by listening with the shop quiet. Exhaust ports leak when a valve is not seating, so air at the foot valve exhaust while released, or at a relay valve exhaust while released, means an inlet valve is leaking; air at an exhaust during an application means an exhaust seat or diaphragm is leaking.',
        ],
      },
      {
        h: 'Pull, drag, grab and poor stopping',
        p: [
          'A pull to one side while braking comes from a difference in force or friction across an axle: one brake out of adjustment, a seized cam or slack adjuster, mismatched chamber sizes or slack lengths, linings with different friction codes, grease or oil on a lining, a glazed lining or a cracked or out-of-round drum. Steering and suspension faults such as a loose wheel bearing, worn kingpin or a shifted axle can also cause a pull that only shows when braking.',
          'Brakes that drag or release slowly overheat and wear. Common causes are a blocked or slow exhaust at a relay or quick release valve, a kinked hose, a weak return spring in the chamber, a seized camshaft in dry bushings, a broken shoe return spring, or spring brakes that do not fully release because hold-off pressure is low. Feel or measure hub and drum temperatures after a run: a brake far hotter than its partner is working harder or dragging, and one much cooler is doing too little.',
          'Poor stopping usually traces to brakes out of adjustment, glazed or worn linings, worn drums, lining contamination, a brake that is not applying at all, or poor balance where some brakes do most of the work and fade. Grabbing comes from contaminated linings, loose or broken parts or a drum that is out of round, which also causes pulsation.',
        ],
      },
      {
        h: 'Timing and balance',
        p: [
          'Brake timing is how fast air gets to each chamber. FMVSS 121 limits the time for new vehicles: a truck must reach 60 psi in the farthest service chamber within 0.45 seconds of a sudden full application, and release to 5 psi within 0.55 seconds; for trailers the limits are 0.50 seconds to apply and 1.00 second to release when tested as specified. In service, timing problems come from long or kinked lines, a slow relay valve, the wrong valve (for example a valve with the wrong crack pressure), or plugged exhausts.',
          'Crack pressure is the delivery pressure at which a valve begins to pass air to the brakes. Relay valves and ratio valves used on different axles and units have different crack pressures and balance settings. If a trailer\'s brakes start applying later than the tractor\'s, the tractor does more of the light braking and wears faster; if earlier, the trailer does. TMC recommended practices describe tractor and trailer brake compatibility and threshold pressures. Replace valves only with the part number specified for the vehicle.',
        ],
      },
      {
        h: 'Spring brake safety',
        p: [
          'A spring brake chamber contains a very powerful compressed spring, capable of several thousand pounds of force. Before removing a spring brake chamber, cage the spring with the release (caging) bolt so it cannot extend. Never disassemble a spring brake chamber that is not designed to be serviced; a spring released by accident can kill. A chamber with a cracked or corroded housing, a broken spring or a missing dust plug (which lets water and dirt corrode the spring) should be replaced, and the old one disposed of by the maker\'s procedure.',
        ],
      },
      {
        h: 'How roadside inspections judge brakes',
        p: [
          'Commercial Vehicle Safety Alliance (CVSA) out-of-service criteria count defective brakes. A brake can be defective because it is more than a set amount past its adjustment limit, because it has a broken or missing part, a cracked drum, contaminated linings, an air leak at the chamber, or because it does not apply at all. A vehicle (or combination) with defective brakes on 20 percent or more of its service brakes is placed out of service; some single conditions, such as an inoperative steer axle brake, are out of service on their own. ABS malfunction lamps and audible air leaks are also inspected.',
          'Technicians should inspect to the same standard at every PM so trucks do not fail roadside. The federal annual inspection standard (49 CFR 396 Appendix G) lists the brake conditions that fail an annual inspection. Read the current versions of these documents; CVSA criteria are updated each April.',
        ],
      },
    ],
    specs: [
      { item: 'Application timing, truck (FMVSS 121)', value: '0 → 60 psi in farthest chamber ≤ 0.45 s' },
      { item: 'Release timing, truck', value: '95 → 5 psi ≤ 0.55 s' },
      { item: 'Application / release timing, trailer', value: '≤ 0.50 s / ≤ 1.00 s (as tested in FMVSS 121)' },
      { item: 'Stroke check pressure', value: '90–100 psi, full application' },
      { item: 'CVSA out-of-service', value: '20% or more of service brakes defective', note: 'Some single defects are out of service on their own.' },
    ],
    procedures: [
      {
        id: 'trb-leak-isolate',
        title: 'Isolate an air leak',
        purpose: 'Use when the leak happens to find which part of the system is leaking.',
        tools: ['Soapy water spray', 'Test gauges', 'Wheel chocks'],
        steps: [
          { text: 'Chock wheels. Build to cut-out and shut the engine off.' },
          { text: 'Parking brakes applied, service released: listen and spray supply-side parts and tanks.' },
          { text: 'Release the parking brakes: a new leak means the hold-off circuit or a spring chamber.', caution: 'Only release parking brakes with the wheels chocked.' },
          { text: 'Hold a full service application: a new leak is on the service side. Check foot valve and relay exhausts, chamber clamps and diaphragms.' },
          { text: 'Repair, then repeat the released and applied leakage tests.' },
        ],
      },
      {
        id: 'trb-pull',
        title: 'Diagnose a brake pull',
        purpose: 'Find why a vehicle pulls to one side when braking.',
        tools: ['Tape measure or stroke tool', 'Infrared thermometer', 'Test gauges'],
        steps: [
          { text: 'Road test and note which way it pulls and on which axle (try trailer hand valve alone to rule out the trailer).' },
          { text: 'Measure applied stroke on every brake at 90–100 psi.' },
          { text: 'Compare chamber types and slack lengths side to side on each axle.' },
          { text: 'After a short drive with light braking, compare drum or hub temperatures side to side.' },
          { text: 'Pull drums on the suspect axle and inspect lining type, contamination, drum condition and cam operation.' },
          { text: 'If brakes check out, inspect steering and suspension: wheel bearings, kingpins, axle alignment.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Vehicle pulls when braking', causes: ['One brake out of adjustment', 'Contaminated or mismatched lining', 'Seized cam or slack adjuster', 'Mismatched chamber or slack length', 'Steering or suspension wear'], checks: ['Stroke all brakes', 'Pull drums and inspect', 'Compare parts side to side', 'Check bearings and kingpins'] },
      { symptom: 'Brakes drag or release slowly', causes: ['Blocked relay or quick release exhaust', 'Kinked hose', 'Weak chamber return spring', 'Seized camshaft', 'Low spring brake hold-off pressure'], checks: ['Watch release with gauges at chambers', 'Inspect hoses', 'Free play of camshaft', 'Hold-off pressure'] },
      { symptom: 'Leak only with parking brakes released', causes: ['Spring chamber internal seal', 'Hold-off line or fitting', 'Parking control valve'], checks: ['Listen at spring chamber breather', 'Soap test hold-off lines'] },
      { symptom: 'Air at foot valve exhaust while released', causes: ['Inlet valve not seating', 'Debris in the valve'], checks: ['Isolate circuits', 'Replace or rebuild valve per maker'] },
      { symptom: 'Brake pedal pulsation', causes: ['Out-of-round drum', 'Hard spots in drum', 'Loose wheel bearing'], checks: ['Measure drum runout', 'Inspect drum surface', 'Check bearing end play'] },
    ],
    terms: [
      { term: 'Crack pressure', def: 'Pressure at which a valve starts to deliver air to the brakes.' },
      { term: 'Brake timing', def: 'Time for air to reach (or exhaust from) the brake chambers after an application or release.' },
      { term: 'Brake balance', def: 'How braking work is shared between axles and between tractor and trailer.' },
      { term: 'Caging bolt', def: 'Release bolt used to compress and hold the parking spring in a spring brake chamber.' },
      { term: 'Hold-off pressure', def: 'Air pressure that compresses the parking spring to release the spring brake.' },
      { term: 'Out-of-service criteria', def: 'CVSA rules that define defects serious enough to stop a vehicle from operating.' },
    ],
    quiz: [
      { q: 'A leak that appears only during a service application is most likely in:', choices: ['The supply tanks', 'The service side: relay valves, chamber diaphragms or service lines', 'The governor', 'The air dryer'], answer: 1, why: 'Service-side parts only have air during an application.' },
      { q: 'A brake hub much hotter than the one on the other side after a run suggests:', choices: ['That brake is dragging or doing more work', 'That brake is not working', 'Normal operation', 'Low tire pressure'], answer: 0, why: 'A hotter brake is applying harder or not releasing fully.' },
      { q: 'FMVSS 121 requires a truck\'s farthest service chamber to reach 60 psi within:', choices: ['0.25 s', '0.45 s', '1.5 s', '3 s'], answer: 1, why: 'The application time limit for trucks is 0.45 seconds.' },
      { q: 'Before removing a spring brake chamber you must:', choices: ['Cage the spring with the release bolt', 'Pressurize it to 150 psi', 'Cut the clamp band', 'Remove the dust plug and spray water inside'], answer: 0, why: 'Caging keeps the powerful spring from extending.' },
      { q: 'Under CVSA criteria, a vehicle goes out of service when defective brakes reach:', choices: ['5%', '10%', '20% or more', '50%'], answer: 2, why: 'Twenty percent or more defective service brakes is out of service.' },
      { q: 'Air coming from the relay valve exhaust while the brakes are released means:', choices: ['Normal operation', 'The inlet valve is not seating', 'The tank is empty', 'The chamber is broken'], answer: 1, why: 'Released, the inlet should be closed; air at the exhaust means supply is leaking past the inlet.' },
    ],
    sources: ['fmvss-121', 'cfr-393', 'cfr-396', 'cvsa-oos', 'tmc-rp', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Air brakes simulator', href: '#air' }],
  },
];
