// Deeper reading for the thinnest lessons, batch 1 (part B). See deep-1a.ts for how these are merged.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_1B: Record<string, LessonExtra> = {
  'brk-parking': {
    sources: ['fmvss-121', 'cvsa-oos'],
    sections: [
      {
        h: 'Parking control valves',
        p: [
          'The driver controls the spring brakes with push-pull dash valves. The yellow diamond-shaped knob is the parking brake: pushing it in sends air to release the spring brakes, and pulling it out exhausts that air so the springs apply. On a tractor, a red eight-sided knob controls the trailer air supply. Pulling it out exhausts the trailer supply line and applies the trailer spring brakes; pushing it in charges the trailer. Some trucks have a single valve for the whole combination.',
          'The yellow knob is held in by air pressure. If system pressure falls far enough, the knob pops out on its own and the spring brakes apply, so a truck that loses most of its air comes to a stop with the parking brakes on. Check that the knob stays in at normal pressure, pops out when pressure is pumped down below its set point, and that the valve does not leak from its exhaust when either in or out.',
        ],
      },
      {
        h: 'Spring brake valves and anti-compounding',
        p: [
          'Between the dash valve and the chambers there is usually a spring brake control valve. On many trucks it is a combined relay and modulating valve: it releases the spring brakes quickly from a nearby tank, and if the rear service circuit fails, it lets the driver apply the rear spring brakes partially by exhausting some of their hold-off air in proportion to the treadle application. This is how the truck can still stop on its rear axles after a primary circuit failure.',
          'Anti-compounding stops the service brake and spring brake forces from adding together in one chamber. If the driver presses the service brake while the parking brake is set, the combined force from the spring and the service diaphragm can overload the slack adjuster, cam and foundation brake parts. An anti-compound arrangement sends service brake pressure into the spring brake release side at the same time, so the spring backs off by about as much as the service side pushes. The truck stays braked, but the parts are not doubled up.',
        ],
      },
      {
        h: 'Testing the parking brakes',
        p: [
          'FMVSS 121 requires the parking brakes on an air-braked truck to hold the loaded vehicle stationary on a 20 percent grade, applied by mechanical (spring) force that does not depend on air pressure. In the shop, a practical check is a tug test: with the parking brake set on level ground, try to move the truck gently in a low gear. It should not move. A truck that creeps against applied spring brakes needs its brakes adjusted, linings checked, and its chambers inspected.',
          'Check every spring brake chamber for a broken power spring: a broken spring often shows as a pushrod that does not extend as far as the other chambers when parked, or can be heard rattling. Check for air leaks at the chamber with the brakes released and again with the service brakes applied: a leak only with the service applied points to the service diaphragm; a leak with the parking brake released points to the spring side seal or diaphragm. Look for cracked housings, damaged clamp bands, and a missing dust plug in the release-bolt hole, which lets water and dirt into the spring cavity.',
        ],
      },
      {
        h: 'Releasing the spring brakes to tow',
        p: [
          'A truck with no air cannot release its spring brakes, so a disabled truck must have its spring brakes released before it is towed. One way is to supply air from the tow truck into the disabled truck\'s system or directly into the spring brake circuit. The other is to cage each spring brake with its release bolt. Either way, chock the wheels first, because once the springs are released nothing holds the truck.',
          'Towing operators also disconnect or remove the driveshaft or axle shafts on a drive axle to protect the transmission, which has no lubrication when the engine is not running. After the tow, the springs must be uncaged before the truck goes back into service. A chamber left caged gives no parking or emergency braking at that wheel, and a caged spring brake is a defect.',
        ],
      },
      {
        h: 'Parking brakes on hydraulic-brake trucks',
        p: [
          'Medium-duty trucks with hydraulic brakes use one of several parking brake designs: a drum brake mounted on the transmission output that holds the driveshaft, a cable-operated brake in the rear wheel drums or a separate drum inside a rear disc rotor, or a spring-applied, hydraulically released brake. Driveline parking brakes hold the truck through the driveshaft and differential, so if one drive wheel is lifted or on ice, the truck can still roll.',
          'A driveline parking brake is not designed to stop a moving truck. Applying it at speed can overheat and destroy the drum and shoes and shock-load the driveline. Adjust it to the maker\'s spec, check the linings for oil from a leaking transmission seal, and check the lever or cable travel.',
        ],
      },
    ],
    terms: [
      { term: 'Anti-compounding', def: 'An arrangement that keeps service brake force and spring brake force from adding together in one chamber.' },
      { term: 'Tug test', def: 'A gentle attempt to move the truck in a low gear against the applied parking brakes to prove they hold.' },
    ],
    quiz: [
      { q: 'What does anti-compounding prevent?', choices: ['Service and spring brake forces adding together and overloading the foundation brake parts', 'The spring brakes releasing when air is lost', 'The trailer brakes applying with the tractor brakes', 'Compressor overheating'], answer: 0, why: 'When both act at once, the combined force can damage slack adjusters and cams; anti-compounding backs off the spring as the service side applies.' },
      { q: 'FMVSS 121 requires the parking brakes on a loaded air-braked truck to hold on a grade of:', choices: ['20 percent', '5 percent', '10 percent', '45 percent'], answer: 0, why: 'The standard\'s parking requirement is to hold the loaded vehicle on a 20 percent grade.' },
    ],
  },

  'pmi-annual': {
    sources: ['fmcsa-csa'],
    sections: [
      {
        h: 'Who may perform the annual inspection',
        p: [
          'Under 49 CFR 396.19, the motor carrier must make sure that anyone who performs an annual inspection is qualified. The inspector must understand the inspection standards in Appendix A to Part 396 and be able to identify defective components, know how to use the tools and equipment needed, and have gained that ability through a state or federal training program, an approved certificate, or a combination of training and experience totaling at least one year. The carrier must keep evidence of the inspector\'s qualification for as long as the inspector does that work and for one year after.',
          'Brake work has its own rule (396.25). An inspector qualified for the annual inspection is not automatically qualified to adjust or repair brakes, and the reverse is also true. A shop doing annual inspections should keep a file for each technician showing which of these qualifications they hold.',
        ],
      },
      {
        h: 'The inspection report and decal',
        p: [
          'Section 396.21 says what the inspection record must include: the name of the person who performed the inspection, the identity of the motor carrier operating the vehicle, the date, the vehicle identification, the components inspected, and a certification that each one passed. The original or a copy is kept for 14 months. On the vehicle itself, the carrier keeps a copy of the report or a decal or sticker that identifies where the report is kept and the date of the inspection.',
          'Some states run their own periodic inspection programs, and 396.23 lets a vehicle subject to a program that FMCSA has found comparable use that inspection instead. A shop doing inspections in such a state should know which form and decal that program requires.',
        ],
      },
      {
        h: 'Working through Appendix A',
        p: [
          'An efficient inspection follows a fixed order so nothing is skipped, and records actual measurements rather than only checkmarks. One common order: paperwork and cab, then the front of the vehicle, then each side, then underneath, then the rear and any trailer connections.',
        ],
        list: [
          'Brakes: pushrod stroke at 90–100 psi applied, lining thickness, drums and rotors, hoses and tubing, compressor and governor, low-air warning, and tractor protection.',
          'Steering: lash at the wheel, gear mounting, linkage joints, power steering leaks.',
          'Suspension and frame: springs, U-bolts, torque rods, air springs, cracked or broken frame members.',
          'Tires and wheels: tread depth, damage, inflation, matched duals; loose or missing lugs, cracked wheels.',
          'Lighting and electrical: every required lamp, reflector and conspicuity marking.',
          'Fuel and exhaust: leaks, secure tanks and caps, exhaust leaks under the cab.',
          'Coupling devices: fifth wheel mounting, locking jaws, kingpin, safety chains on full trailers.',
          'Glass, wipers, mirrors and horn.',
        ],
      },
      {
        h: 'Roadside results and CSA',
        p: [
          'FMCSA\'s Compliance, Safety, Accountability (CSA) program scores carriers in several Behavior Analysis and Safety Improvement Categories (BASICs). Vehicle defects found at roadside inspections feed the Vehicle Maintenance BASIC, with out-of-service violations weighted more heavily. A carrier with a poor score can face warning letters, more roadside inspections and investigations.',
          'That gives the maintenance shop a direct link to the carrier\'s safety record. The violations found most often at roadside are lighting defects, brakes out of adjustment, tire problems and air leaks, all of which a good PM and pre-trip inspection catch. Tracking the carrier\'s own roadside violations by system shows the shop where its PM checklist needs attention.',
        ],
      },
    ],
    terms: [
      { term: 'CSA', def: 'Compliance, Safety, Accountability: FMCSA\'s program that scores carriers using inspection, crash and investigation data.' },
      { term: 'BASIC', def: 'One of the CSA scoring categories, such as Vehicle Maintenance or Hours-of-Service Compliance.' },
    ],
    quiz: [
      { q: 'Which rule sets the qualifications of a person who performs annual inspections?', choices: ['49 CFR 396.19', '49 CFR 396.25', '49 CFR 393.60', 'FMVSS 121'], answer: 0, why: '396.19 covers annual inspector qualifications; 396.25 covers brake inspectors.' },
      { q: 'Roadside vehicle defects affect which CSA category?', choices: ['Vehicle Maintenance BASIC', 'Hours-of-Service Compliance', 'Driver Fitness', 'Controlled Substances'], answer: 0, why: 'Vehicle defects found at roadside count in the Vehicle Maintenance BASIC.' },
    ],
  },

  'pmi-cab': {
    sources: ['cfr-399'],
    sections: [
      {
        h: 'Horn, wipers and defroster',
        p: [
          'Part 393 requires every truck to have a horn that gives an adequate and reliable warning signal (393.81), power-driven windshield wipers that clear the windshield on the driver\'s side and the passenger side within the swept area (393.78), and a windshield defroster where the vehicle is operated in conditions that require it (393.79). These are simple checks that are easy to skip.',
          'On the inspection, sound the horn (and the air horn if fitted), run the wipers at every speed and check the blades clear the glass without streaks or chatter, check the washer sprays onto the swept area, and run the defroster with the blower on high to confirm warm air reaches the base of the windshield. Wiper arms lose spring tension with age; an arm that lifts at highway speed leaves an unswept strip.',
        ],
      },
      {
        h: 'Seats, seat belts and sleeper berths',
        p: [
          'Seat belts must be present and in working order for the driver and each passenger seat (393.93). Check every belt for cuts and fraying, that the buckle latches and releases, that the retractor locks when the belt is jerked, and that the anchors are tight. Air-suspension seats should hold their height without leaking down; listen for leaks at the seat valve and air spring, which also drain the cab accessory air supply.',
          'Sleeper berths have their own requirements in 393.76, including minimum dimensions, access to the driver\'s seat, ventilation, protection from exhaust and fuel fumes, and an occupant restraint system to keep a sleeping occupant in the berth during sudden stops. Check the restraint is present, attached at both ends and works. Check the sleeper for exhaust smell and for gaps where exhaust could enter.',
        ],
      },
      {
        h: 'Steps, handholds and getting in safely',
        p: [
          'Getting in and out of a cab is a leading cause of injury to drivers and technicians. 49 CFR Part 399 Subpart L sets requirements for the steps, handholds and deck plates that give access to the cab and the back of the cab on trucks and tractors. Steps must be firmly attached, slip-resistant and arranged so a person can climb using three points of contact (two hands and one foot, or two feet and one hand).',
          'Inspect steps for cracks, loose brackets and bent treads, and handholds for looseness. Clean off ice, mud and grease. When steps or handholds are damaged in a collision or removed for repair, they must go back securely. Climbing on tires, fuel tanks or the battery box instead of the proper steps is how people fall.',
        ],
      },
      {
        h: 'Doors, latches and cab accessories',
        p: [
          'Doors must open from inside and outside and latch securely. Check the latch engages fully at the secondary and primary positions, the door seal is intact (a torn seal lets in water, dust and exhaust), the window works, and the door check holds the door open. Lubricate hinges and latches on the PM schedule.',
          'Cab air accessories such as air seats, air horns, cab air suspension and air-operated controls are fed from the brake system through a pressure protection valve. That valve shuts off the accessories if their pressure falls below its set point (often around 60 to 70 psi), so a leak in the cab does not drain the brake air. A truck that builds air slowly or loses pressure overnight may have an accessory leak inside the cab: listen with the engine off and the system full.',
        ],
      },
    ],
    terms: [
      { term: 'Three points of contact', def: 'Keeping two hands and one foot, or two feet and one hand, on the truck at all times while climbing.' },
      { term: 'Pressure protection valve', def: 'A valve that isolates an accessory air circuit when its pressure falls below a set point, protecting brake air.' },
    ],
    quiz: [
      { q: 'Which federal rule sets requirements for truck access steps and handholds?', choices: ['49 CFR Part 399 Subpart L', 'FMVSS 121', '49 CFR 396.17', '29 CFR 1910.147'], answer: 0, why: 'Part 399 Subpart L covers step, handhold and deck requirements for commercial motor vehicles.' },
      { q: 'A leaking air seat should not drain the brake system because:', choices: ['A pressure protection valve isolates accessories when their pressure drops', 'Air seats use a separate compressor', 'The governor shuts off the seat', 'Seats are hydraulic'], answer: 0, why: 'The pressure protection valve closes below its set point, so accessory leaks cannot pull brake air below a safe level.' },
    ],
  },

  'pmi-seasonal': {
    sources: ['astm-d975', 'iso-22241'],
    sections: [
      {
        h: 'Diesel fuel in cold weather',
        p: [
          'Diesel fuel contains paraffin wax that comes out of solution as it gets cold. The cloud point is the temperature where wax crystals first appear and the fuel turns hazy. The cold filter plugging point (CFPP) is the temperature where enough wax forms to block a standard filter. Below the pour point the fuel will not flow at all. Fuel suppliers blend winter fuel by adding No. 1 diesel (kerosene) or cold-flow additives, but a truck filled in a warm region and driven into a cold one can still gel.',
          'Cold-flow additives must be mixed into the fuel before it gets cold; they change how wax crystals grow, but they cannot dissolve wax that has already formed. Keep the fuel heater working and drain water from the fuel-water separator often, since water freezes and blocks filters too. If fuel gels, warm the fuel system (move the truck indoors or use the fuel heater), replace the fuel filters, and use an emergency product made to re-liquefy gelled fuel per its directions.',
        ],
      },
      {
        h: 'DEF in cold weather',
        p: [
          'Diesel exhaust fluid freezes at about 12 °F (−11 °C) and expands by about 7 percent as it freezes. The DEF tank, pump and lines are designed to survive freezing: the tank has a coolant-heated element and the lines are electrically heated, and the system purges DEF from the lines back to the tank when the engine shuts off. After a cold start, the SCR system runs normally while the heaters thaw the DEF, and the engine is not penalized for this warm-up period.',
          'Never add anything to DEF to stop it freezing; alcohol, antifreeze or water contaminate it and damage the SCR catalyst. Check the DEF heater and heated line circuits before winter if the truck has had heater-related fault codes, because a failed heater can lead to an inducement (power limit) when the fluid stays frozen.',
        ],
      },
      {
        h: 'Air system winterization',
        p: [
          'Water in the air system freezes in valves and lines and causes stuck brakes and frozen spring brake releases. The air dryer is the main defense. Before winter, service the desiccant cartridge as the maker schedules, check the purge valve opens and closes cleanly, and confirm the purge valve heater works (it should be warm with the key on in cold weather). Drain every air tank and check for water and oil: water in the tanks means the dryer is not doing its job.',
          'Alcohol evaporators were used on older trucks without dryers to keep water from freezing. On trucks with an air dryer, most dryer and valve makers advise against adding alcohol, because it can damage rubber seals and the desiccant. If brakes freeze after parking with wet, slushy brakes, the driver may need to chock the wheels and not set the parking brakes, per the fleet\'s policy, so the linings do not freeze to the drums.',
        ],
      },
      {
        h: 'Cold-starting aids',
        p: [
          'A block heater warms the coolant, which warms the engine block and oil so the engine cranks faster and starts more easily. Elements are commonly 1,000 to 1,500 W at 120 V. You can check one with an ohmmeter: resistance equals voltage squared divided by power, so a 1,500 W element should read about 9.6 Ω and a 1,000 W element about 14.4 Ω. An open reading means a burned-out element. Inspect the cord and plug for cracks and burned contacts, since a damaged cord is an electrical hazard in wet weather. Oil pan heaters and battery warmers help in very cold climates.',
          'Engines use grid heaters in the intake or glow plugs to help start. Never use ether (starting fluid) on an engine with a grid heater or glow plugs: the hot element can ignite the ether in the intake and cause an explosion that damages the engine and can injure people. Use only the starting aid the engine maker approves.',
          'Winter fronts (radiator covers) help some engines reach operating temperature, but they also reduce airflow through the charge air cooler. Follow the engine maker\'s guidance, which usually calls for leaving part of the grille open and removing the cover above a certain outside temperature.',
        ],
      },
    ],
    terms: [
      { term: 'Cloud point', def: 'The temperature at which wax crystals first form in diesel fuel and it turns hazy.' },
      { term: 'CFPP', def: 'Cold filter plugging point: the temperature at which wax blocks a standard test filter.' },
      { term: 'Winter front', def: 'A cover that blocks part of the grille to help an engine warm up in cold weather.' },
    ],
    quiz: [
      { q: 'A 1,500 W, 120 V block heater element should measure about:', choices: ['9.6 Ω', '0.96 Ω', '96 Ω', '960 Ω'], answer: 0, why: 'R = V²/P = 120 × 120 / 1,500 = 9.6 Ω. An open reading means the element has failed.' },
      { q: 'Why must ether never be used on an engine with a grid heater?', choices: ['The hot grid can ignite the ether in the intake and cause an explosion', 'Ether freezes the grid heater', 'Ether damages the DEF system', 'Ether drains the batteries'], answer: 0, why: 'Ether is highly flammable; a hot intake grid or glow plug ignites it before it reaches the cylinders.' },
    ],
  },

  'elec-chassis': {
    sections: [
      {
        h: 'Finding shorts to ground',
        p: [
          'A fuse that blows as soon as it is replaced, or a breaker that keeps cycling, means the circuit has a short to ground somewhere between the protection device and the load. Never fit a larger fuse: the wiring is sized to the fuse, and a larger one lets the wire overheat. Instead, find the short.',
          'One method is to replace the fuse with a cycling circuit breaker or a short-finder tool that pulses current through the circuit, then trace the wiring with an inductive probe or a compass: the pulsing field stops at the short. Another is divide and conquer: unplug connectors along the circuit one at a time, starting at the middle, and see whether the short goes away. Look first at likely spots: where the harness passes through the cab floor or frame, crosses sharp edges, runs near exhaust, or moves with the cab, doors or tilt hood.',
        ],
      },
      {
        h: 'Finding opens and high resistance',
        p: [
          'An open circuit stops all current; a high-resistance connection lets some through but steals voltage from the load. Both are found with voltage drop testing with the circuit working. Measure the voltage across each section of the circuit (power side wire, switch, connector, ground side wire) with the load on. Any section dropping more than a few tenths of a volt has a problem, and on high-current circuits the allowable drop is usually smaller.',
          'Backprobe connectors from the wire side or use a breakout harness rather than piercing insulation. A pierced wire lets water wick along under the insulation and corrode the conductor out of sight, causing a new failure months later. If a wire must be pierced, seal the hole.',
        ],
      },
      {
        h: 'Connectors and terminals',
        p: [
          'Most truck connectors are sealed designs with a rubber seal on each wire and a seal at the mating face, plus a secondary lock (a wedge or a terminal position assurance clip) that holds the terminals in place. Remove terminals only with the correct release tool, and check the seals when reassembling, since a missing or damaged wire seal lets water in.',
          'Many intermittent faults are loose terminals. A pin drag test checks the grip of each female terminal using a matching male test pin from a terminal test kit; never push a meter probe into a female terminal, because it spreads the terminal. Look for green or white corrosion, backed-out terminals, and fretting (dull, darkened contact surfaces from tiny vibrating movements). Follow the maker\'s guidance on dielectric grease: some makers apply it to sealed connectors and some do not.',
        ],
      },
      {
        h: 'Harness routing, protection and solid-state power',
        p: [
          'Chafing is one of the main causes of shorts. Keep harnesses clipped at the maker\'s intervals, away from exhaust parts and moving components, and off sharp edges. Use split loom or convoluted tubing where wires run near edges, and rubber-lined clamps at the frame. After any repair, put the harness back in its original route and clips. Leave a service loop where the harness crosses from frame to cab so the cab can move without stretching wires.',
          'Many newer trucks replace some fuses and relays with solid-state power modules. The module switches each output with a transistor, measures its current, and shuts the output off when current exceeds its limit. It records a fault code that identifies the output and the type of fault (short, open or overload). The output may stay off until the key is cycled or the fault is cleared. Diagnosing these circuits starts with the scan tool rather than with a fuse puller.',
        ],
      },
    ],
    terms: [
      { term: 'Short finder', def: 'A tool that pulses current through a shorted circuit so the short can be traced along the harness with an inductive probe.' },
      { term: 'Terminal position assurance', def: 'A secondary lock in a connector that holds the terminals in place.' },
      { term: 'Solid-state power module', def: 'A module that switches and protects circuits electronically and reports faults, replacing fuses and relays.' },
    ],
    quiz: [
      { q: 'Why should you avoid piercing wire insulation with a probe?', choices: ['Water can wick along the wire and corrode it inside the insulation', 'It changes the wire gauge', 'It sets a fault code', 'It is required only for CAN wires'], answer: 0, why: 'A pinhole lets moisture in; corrosion then spreads under the insulation where it cannot be seen.' },
      { q: 'What is the best way to check a female terminal\'s grip?', choices: ['A pin drag test with a matching male test pin', 'Push a meter probe into it', 'Measure its resistance', 'Wiggle the harness'], answer: 0, why: 'A matching pin measures grip without damage; a meter probe spreads the terminal.' },
    ],
  },

  'elec-network': {
    sections: [
      {
        h: 'Reading CAN voltages and waveforms',
        p: [
          'J1939 uses differential signaling. In the recessive state (logic 1) both wires sit near 2.5 V. In the dominant state (logic 0) CAN-H rises to about 3.5 V and CAN-L falls to about 1.5 V. A plain voltmeter averages a busy bus, so with modules talking, CAN-H typically reads a little above 2.5 V and CAN-L a little below.',
          'An oscilloscope shows much more. A healthy bus shows two mirror-image square waves with clean edges. A wire shorted to ground pulls that line flat near 0 V; a wire shorted to battery voltage pulls it high; CAN-H shorted to CAN-L makes both lines identical. Rounded edges point to too much capacitance, often from a missing terminator or extra stub length, and ringing (overshoot) points to a termination problem.',
        ],
      },
      {
        h: 'Message structure',
        p: [
          'Each J1939 message carries a 29-bit identifier made up of a priority, a parameter group number (PGN) and the source address of the sending module. The PGN says what kind of data the message holds; for example, the electronic engine controller 1 message carries engine speed. Within the message, each value is a suspect parameter number (SPN) with a defined position, size, scaling and offset. Engine speed is SPN 190, scaled at 0.125 rpm per bit, so a raw value of 9,600 means 1,200 rpm. Coolant temperature is SPN 110, at 1 °C per bit with a −40 °C offset.',
          'Every module has a source address. Common ones are 0 for the engine, 3 for the transmission, 11 for the brake (ABS) controller, 23 for the instrument cluster, 33 for the body controller and 249 for an off-board diagnostic tool. Knowing these helps read a scan tool\'s network view: if address 11 is missing, the ABS controller is not talking.',
          'Fault codes are broadcast in diagnostic message 1 (DM1) about once per second by each module with an active fault. Each code gives the SPN, a failure mode identifier (FMI) such as 3 for voltage above normal or 4 for voltage below normal, and an occurrence count.',
        ],
      },
      {
        h: 'The diagnostic connector',
        p: [
          'Most North American heavy trucks use a round 9-pin Deutsch diagnostic connector under the dash. Pin A is ground, pin B is battery power, pins C and D are J1939 CAN-H and CAN-L, and pin E is the CAN shield, where used. Pins F and G carry the older J1708 link on trucks that still have it, or a second CAN network on newer trucks. A dead diagnostic tool is often a missing power or ground at pins A and B, so check those before blaming the network.',
          'Black 9-pin connectors are the original type. Green connectors mark vehicles whose network may run at 500 kbit/s. A green-type adapter cable plugs into both, but an older black-type cable will not fit a green connector, so a tool that only works at 250 kbit/s cannot be connected to a 500 kbit/s network by mistake. Diagnostic adapters follow TMC RP 1210, so different makers\' software can use the same adapter.',
        ],
      },
      {
        h: 'Other networks on the truck',
        p: [
          'J1939 is the main powertrain network, but a truck usually has others. Older trucks used the J1708/J1587 link, a slower serial bus that some modules still use. Many trucks have separate CAN networks for the body, the cab or the aftertreatment system, joined by a gateway module that passes only the messages each network needs. Small local LIN networks connect switch packs, mirror motors, HVAC actuators and smart sensors to a master module.',
          'Telematics units read data from the network and send location, fault codes and fuel data to the fleet. A faulty telematics unit or an aftermarket device spliced into the backbone can disrupt the whole network, so when chasing a network fault, disconnect added devices early. Remember too that a gateway can make a module look missing on one network when the real fault is on the other side of the gateway.',
        ],
      },
    ],
    terms: [
      { term: 'PGN', def: 'Parameter group number: identifies the content of a J1939 message.' },
      { term: 'Source address', def: 'The number that identifies which module sent a J1939 message.' },
      { term: 'Gateway', def: 'A module that connects separate networks and passes selected messages between them.' },
    ],
    quiz: [
      { q: 'On an oscilloscope, CAN-H and CAN-L show identical waveforms. Likely cause:', choices: ['CAN-H shorted to CAN-L', 'A missing terminating resistor', 'Normal operation', 'An open CAN-L wire'], answer: 0, why: 'When the two lines are shorted together they cannot differ, so the waveforms are the same.' },
      { q: 'A scan tool shows no messages from source address 11. Which module is not communicating?', choices: ['The ABS (brake) controller', 'The engine', 'The transmission', 'The instrument cluster'], answer: 0, why: 'Address 11 is the brake system controller; 0 is engine, 3 is transmission and 23 is the cluster.' },
    ],
  },

  'ss-suspension': {
    sections: [
      {
        h: 'Shock absorbers',
        p: [
          'Springs store energy and give it back; shock absorbers turn that motion into heat by forcing oil through small valves. Leaf springs get some damping from friction between their leaves, but air springs have almost none, so shocks are essential on air suspensions. Worn shocks let the axle bounce, which causes poor ride, loose handling, cupped tire wear, and extra stress on the air springs and on cargo.',
          'Inspect shocks for broken mounts, worn rubber bushings, dents in the body and leaks. A light film of oil (misting) at the seal is normal; oil running down the body or dripping is a failed shock. After a road test, carefully feel each shock: a working shock is warm, while a cold shock next to warm ones is probably not doing any work. Replace shocks in pairs on the same axle.',
        ],
      },
      {
        h: 'Torque rods, walking beams and axle alignment',
        p: [
          'Torque rods (also called radius rods) hold the axle in position fore and aft and resist the axle twisting under drive and braking torque. Their length sets the axle\'s alignment. Some are fixed length and the axle is aligned with shims or eccentric bushings; others are adjustable with threaded ends or are made in different lengths. Worn rod bushings let the axle move, which causes dog-tracking, tire wear, a shudder on take-off and driveline vibration.',
          'Walking beam suspensions on vocational trucks carry each side of a tandem on a beam that pivots at its center, with rubber bushings at each end where the axles attach. Check these end bushings with a pry bar for movement and look for cracked or extruded rubber. After any suspension repair that disturbs torque rods or axle locations, check axle alignment: both axles square to the frame and parallel to each other.',
        ],
      },
      {
        h: 'U-bolts and spring service',
        p: [
          'U-bolts clamp the spring pack, axle seat and spacers into one solid joint. If they lose tension, the parts can shift, the spring center bolt shears, and the axle moves out of alignment. U-bolts stretch slightly and the parts settle in during the first few hundred miles, which is why makers call for re-torque after break-in and at intervals afterwards.',
          'Tighten U-bolt nuts in steps in a crossing pattern so the clamp pulls down evenly, using the lubrication the maker specifies on the threads, because dry and lubricated threads give very different clamping force at the same torque. Many makers require new U-bolts and nuts whenever they are removed, since a stretched U-bolt cannot hold full clamp load. When replacing a spring, check the hangers, shackles and bushings, and make sure the center bolt head locates in the axle seat.',
        ],
      },
      {
        h: 'Air springs and the suspension air supply',
        p: [
          'The suspension gets air from the brake system through a pressure protection valve, so a large suspension leak cannot drain the brake supply. Air springs are rubber bellows over a piston. Inspect them for cracks, chafing against tires or brackets, bulges and leaks (spray soapy water), and look at the piston for corrosion or damage that can cut the bellows. Never inflate an air spring that is not installed between its mounts: it can burst violently.',
          'Many trucks have a dump valve that lets the driver exhaust the air springs to lower the frame for coupling or loading, and some have lift axles that are raised and lowered by their own air springs. Make sure the dump valve refills the suspension and that the height control valve returns the truck to ride height before driving. Running with deflated air springs damages them and changes the driveline angles.',
        ],
      },
    ],
    terms: [
      { term: 'Shock absorber', def: 'A hydraulic damper that turns spring motion into heat to control bounce.' },
      { term: 'Dump valve', def: 'A valve that exhausts the air springs to lower the frame.' },
      { term: 'Center bolt', def: 'The bolt through the middle of a leaf spring pack that holds the leaves together and locates the spring on the axle seat.' },
    ],
    quiz: [
      { q: 'After a road test, one shock absorber is cold while the others are warm. This suggests:', choices: ['The cold shock is not damping and has failed', 'The cold shock is working best', 'The warm shocks are failing', 'The air springs are overinflated'], answer: 0, why: 'A working shock turns motion into heat. A cold one is doing little or no work.' },
      { q: 'Why should U-bolt threads get the lubricant the maker specifies before torquing?', choices: ['Lubrication changes how much clamp force a given torque produces', 'To stop the nuts rusting only', 'So they can be reused', 'It makes no difference'], answer: 0, why: 'Friction in the threads absorbs much of the applied torque; the spec assumes a particular thread condition.' },
    ],
  },

  'fnd-welding-frame': {
    sections: [
      {
        h: 'Frame strength: section modulus and RBM',
        p: [
          'A frame rail\'s strength in bending depends on two things: its shape and its material. The shape is measured by the section modulus, which grows quickly with rail height and flange width and thickness. The material is measured by its yield strength. Multiplying the two gives the resisting bending moment (RBM), the bending load the rail can carry before it permanently bends. Body builders and makers use RBM to decide whether a frame can carry a crane, a dump body or a longer wheelbase.',
          'Heat-treated alloy steel rails commonly have a yield strength around 110,000 to 120,000 psi, much higher than mild steel. That strength comes from the heat treatment, and heating the rail by welding or with a torch destroys it in the heated zone. A weld or a torch-cut hole in a heat-treated rail leaves a soft, brittle area that often cracks. That is why makers restrict welding on these frames and why holes are always drilled, never cut or enlarged with a torch.',
        ],
      },
      {
        h: 'Repairing frame cracks',
        p: [
          'Before repairing a crack, find out why it formed: overloading, a body mounted without proper spacers, a hole in the wrong place, a previous weld, or a missing crossmember. A repair that does not address the cause will crack again next to it.',
          'Where the maker allows a weld repair, the usual steps are: find the end of the crack with dye penetrant, drill a small stop hole just beyond each end so the crack cannot keep running, grind a V-groove along the crack, preheat if the maker specifies, and weld with the electrode or wire the maker calls for. Grind the weld flush in the direction of stress and add a reinforcement (a channel insert or a plate) if required, bolted rather than welded on heat-treated rails. Reinforcement ends are tapered or cut at an angle so they do not create a sudden change in stiffness, which would start a new crack.',
        ],
      },
      {
        h: 'Wheelbase changes and frame extensions',
        p: [
          'Changing a truck\'s wheelbase or adding a frame extension is a major modification and must follow the truck maker\'s body builder guidance. It usually involves moving the rear suspension or cutting and splicing the rails, adding inserts or reinforcement, and adding or moving crossmembers. Splices are made at specific angles and positions, never in areas of high stress such as near spring hangers, and are reinforced.',
          'A wheelbase change affects many other systems: driveshaft length and center bearing positions, driveline angles, air and electrical harness lengths (including ABS sensor leads), exhaust and aftertreatment routing, fuel tank position and the truck\'s weight distribution. Fasteners in frame work are normally grade 8 bolts with hardened washers and prevailing-torque nuts, or swaged lockbolts (huckbolts), torqued or installed to spec.',
        ],
      },
      {
        h: 'Welding processes and protection',
        list: [
          'Shielded metal arc (stick, SMAW): portable and tolerant of wind; low-hydrogen E7018 electrodes are standard for structural steel and must be kept dry in a rod oven.',
          'Gas metal arc (MIG, GMAW): fast and clean indoors; shielding gas blows away outdoors.',
          'Flux-cored arc (FCAW): like MIG but with flux inside the wire, good for thicker steel and outdoor work.',
          'Gas tungsten arc (TIG, GTAW): precise, used for aluminum and thin material; slow.',
          'Plasma and oxy-fuel cutting: never on heat-treated frame rails.',
        ],
        p: [
          'Protect yourself as well as the truck. Wear a welding helmet with the correct shade (typically shade 10 to 13 for arc welding), flame-resistant clothing, leather gloves and safety glasses under the helmet. Use fume extraction or ventilation, and never weld or cut galvanized, painted or coated parts without removing the coating and ventilating well, because zinc and paint fumes are toxic. Screen the work area so others are not exposed to the arc.',
        ],
      },
    ],
    terms: [
      { term: 'Section modulus', def: 'A measure of how a beam\'s cross-section shape resists bending.' },
      { term: 'RBM', def: 'Resisting bending moment: section modulus multiplied by yield strength; the bending load a rail can carry before permanent bending.' },
      { term: 'Stop hole', def: 'A small hole drilled just beyond the end of a crack to stop it growing.' },
    ],
    quiz: [
      { q: 'Before welding a frame crack, why drill a small hole just past each end?', choices: ['To stop the crack from continuing to grow', 'To relieve hydraulic pressure', 'To mount the reinforcement', 'To vent welding gases'], answer: 0, why: 'A stop hole gives the crack tip a rounded end, removing the sharp point where stress concentrates.' },
      { q: 'A frame rail\'s resisting bending moment equals:', choices: ['Section modulus × yield strength', 'Rail length × weight', 'Flange width × web height', 'Torque × rpm'], answer: 0, why: 'RBM combines shape (section modulus) and material (yield strength).' },
    ],
  },

  'pmi-schedule': {
    sections: [
      {
        h: 'Choosing the interval basis',
        p: [
          'Distance alone is a poor measure of engine wear for trucks that idle a lot or work at low speed. A refuse truck may cover only 15,000 miles a year while running thousands of hours. Intervals can be based on miles, engine hours, fuel burned or calendar time, and most programs use whichever comes first. Fuel burned is a good measure of the work an engine does, because it counts idle and heavy load properly, and many engine makers publish oil drain intervals in gallons of fuel for that reason.',
          'Group trucks by duty cycle, not by model. Two identical trucks, one on long-haul highway work and one in local pickup and delivery, need different intervals. Use the engine maker\'s duty-cycle tables, then adjust with oil analysis and the fleet\'s own failure records. Calendar limits matter for trucks that sit: oil, coolant and brake fluid age even when the truck does not move.',
        ],
      },
      {
        h: 'Oil analysis',
        p: [
          'Oil analysis is a lab test of a used oil sample. It looks at three things: wear metals (iron from cylinders and gears, copper and lead from bearings and coolers, aluminum from pistons, chromium from rings), contamination (silicon from dirt, sodium and potassium from coolant, fuel dilution, water and soot) and the condition of the oil itself (viscosity and remaining base number).',
          'Take samples the same way every time: from the same port or mid-drain, at operating temperature, in a clean bottle, with the miles or hours on the oil recorded. One sample tells you little. Trends tell you a lot: a steady rise in silicon points to an intake leak, and sodium and potassium appearing together point to a coolant leak. Labs flag results against limits, but the technician still needs to look at the whole picture and the truck\'s history.',
        ],
      },
      {
        h: 'Measuring the PM program',
        list: [
          'PM compliance: the share of PMs done on time. A good program aims for nearly all of them.',
          'Road calls or breakdowns per distance: how often trucks fail on the road between PMs.',
          'Mean distance between failures for key systems.',
          'Comeback rate: repairs that have to be redone.',
          'Ratio of scheduled to unscheduled repairs: more planned work and fewer surprises is the goal.',
          'Cost per mile, broken down by VMRS system.',
        ],
        p: ['When a truck breaks down soon after a PM, review whether the PM checklist covered the failed part and whether the technician had time and instructions to inspect it properly. That turns every road call into an improvement to the program.'],
      },
      {
        h: 'Recalls, campaigns and warranty',
        p: [
          'Safety recalls are issued by the vehicle or component maker under NHTSA oversight and must be fixed free of charge. Makers also issue service campaigns and technical service bulletins for problems that are not safety recalls. Check each truck\'s VIN against open recalls at every PM, using NHTSA\'s recall lookup and the maker\'s dealer systems, and schedule the work.',
          'Warranty depends on good records. Keep the PM history that proves maintenance was done on time, note part numbers and serial numbers when components are replaced, and keep failed parts until the warranty claim is settled. Many fleets miss warranty recovery simply because nobody checked whether a failed part was still covered.',
        ],
      },
    ],
    terms: [
      { term: 'Oil analysis', def: 'Laboratory testing of a used oil sample for wear metals, contamination and oil condition.' },
      { term: 'PM compliance', def: 'The percentage of preventive maintenance services completed on time.' },
      { term: 'Road call', def: 'A breakdown that requires service away from the shop.' },
    ],
    quiz: [
      { q: 'An oil analysis shows sodium and potassium rising together. This usually indicates:', choices: ['A coolant leak into the oil', 'Dirt entering the intake', 'Fuel dilution', 'Normal bearing wear'], answer: 0, why: 'Sodium and potassium come from coolant additives, so together they point to coolant in the oil.' },
      { q: 'Why is fuel burned a good basis for an oil drain interval?', choices: ['It measures the work the engine has done, including idle and heavy load', 'It is required by federal rule', 'It is easier to record than miles', 'It ignores idle time'], answer: 0, why: 'Fuel consumption tracks engine work closely, so it counts idle and low-speed operation that mileage misses.' },
    ],
  },

  'dt-automated': {
    sections: [
      {
        h: 'Calibration and learning',
        p: [
          'An AMT controller has to know exactly where the clutch starts to grip (the touch point) and where each gear and range position is. It learns these values and keeps adjusting them as the clutch wears. After replacing the clutch, the clutch actuator, the transmission controller or the gear-select mechanism, the maker\'s procedure usually requires a calibration with the service tool. Skipping it causes harsh or slipping launches, missed shifts and fault codes.',
          'Many AMTs report clutch wear and clutch temperature. A rising count of clutch-overheat events tells you the truck is being launched in too high a gear or creeping for long periods. Automatic transmissions with torque converters also learn: they adjust each clutch fill time to keep shifts smooth as the clutches wear. After a rebuild or a new controller, the adaptive values are reset and shifts may be firm until they relearn over a number of shifts.',
        ],
      },
      {
        h: 'Planetary automatics in more detail',
        p: [
          'A heavy-duty automatic such as an Allison uses several planetary gear sets. Each gear range is produced by applying a particular combination of multi-plate clutches that hold or drive members of the planetary sets. The clutches are applied by hydraulic pressure, controlled by solenoid valves that the transmission controller drives. Because shifts happen by releasing one clutch while applying another, there is no break in power during the shift.',
          'Many automatics can be fitted with an output retarder, a hydraulic unit at the back of the transmission that slows the truck by churning fluid; the heat goes to the transmission cooler. A retarder-equipped truck needs a cooling system that can handle that extra heat on long descents. PTO drive gears on automatics may be engine-driven (turning whenever the engine runs) or converter-driven, depending on the model.',
        ],
      },
      {
        h: 'Driving modes and features',
        p: [
          'AMTs and automatics offer modes that affect how they behave, and some driver complaints are really mode settings. Common features include: an economy or performance shift mode; a manual mode that lets the driver hold or select gears; creep mode for very slow maneuvering; a rocking mode that helps free a truck stuck in mud or snow; hill-start aid that holds the brakes briefly while the driver moves to the throttle; and skip shifting when lightly loaded.',
          'Many newer trucks combine the transmission with predictive cruise control, which uses GPS map data to anticipate hills and choose shift points and coasting. Programmable parameters (such as top-gear limits or a maximum launch gear) are set with the maker\'s software. Before diagnosing a shifting complaint, check which modes and parameters are set and whether recent changes match when the complaint started.',
        ],
      },
      {
        h: 'Fluid and filter service',
        p: [
          'AMTs based on manual gearboxes use gear oil, usually a synthetic transmission lubricant, with long change intervals, and many have no filter. Check the level at the fill plug with the truck level. Automatics use their own approved fluids, and the maker lists which brands meet its specification. Use only approved fluids: the wrong fluid changes clutch friction and shift quality.',
          'An automatic\'s level can often be checked electronically from the shift selector, which reads a level sensor in the transmission; follow the procedure for engine speed, gear and fluid temperature. A manual dipstick check is done hot or cold against the matching marks. Change filters and fluid on schedule, more often in severe service such as refuse and transit, and consider fluid analysis. Dark, burnt-smelling fluid or metal on the magnetic plug calls for investigation before simply changing fluid.',
        ],
      },
    ],
    terms: [
      { term: 'Touch point', def: 'The clutch position where it first starts to transmit torque, learned by an AMT controller.' },
      { term: 'Output retarder', def: 'A hydraulic retarder at the back of an automatic transmission that slows the truck by churning fluid.' },
      { term: 'Adaptive shift control', def: 'Controller learning that adjusts clutch fill and timing to keep shifts consistent as parts wear.' },
    ],
    quiz: [
      { q: 'After a clutch replacement on an AMT, what must usually be done before returning the truck to service?', choices: ['Run the clutch calibration with the service tool', 'Bleed the transmission', 'Replace the TCM', 'Reset the odometer'], answer: 0, why: 'The controller must relearn the new clutch touch point; without calibration, launches and shifts are poor.' },
      { q: 'Where does the heat from an automatic transmission\'s output retarder go?', choices: ['Into the transmission fluid and then the cooler', 'Into the brake drums', 'Into the exhaust', 'Into the air system'], answer: 0, why: 'The retarder churns fluid; the heat is carried away by the transmission cooling system.' },
    ],
  },
};
