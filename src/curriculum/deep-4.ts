// Deeper reading, batch 4. Merged into each lesson in index.ts.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_4: Record<string, LessonExtra> = {
  'ss-tire-service': {
    sections: [
      {
        h: 'Mounting tubeless truck tires',
        p: [
          'Before mounting, inspect the wheel: clean the bead seats, check for cracks and bent flanges, and fit a new valve or valve seal as needed. Inspect the inside of the tire for damage and the beads for cuts or kinks. Lubricate both beads and the bead seats with an approved tire mounting lubricant; never use petroleum products or silicone, which can damage rubber or let the tire slip on the rim.',
          'Seat the beads at the lowest pressure that works and never above the maximum seating pressure the tire maker gives, standing to the side and out of the path of the tire and wheel. Then put the assembly in a restraining cage or use another approved device and inflate to the operating pressure through a clip-on chuck with an in-line gauge and a long hose, so you can stand clear. After mounting, check that the bead guide lines are even all the way around on both sides, which shows the beads are fully seated.',
        ],
      },
      {
        h: 'Storing and aging tires',
        p: [
          'Rubber ages from heat, sunlight and ozone even when the tire is not used. Store tires indoors, in a cool, dry, dark place, away from electric motors and welders (which produce ozone) and away from fuel and solvents. Stand them upright on racks rather than stacking them high.',
          'Read the DOT code to find the week and year a tire was made. Many fleets and tire makers set an age limit for tires in service or in stock, and they inspect older tires closely for cracking in the sidewall and between tread ribs. An old tire with plenty of tread can still fail because the rubber has aged.',
        ],
      },
      {
        h: 'Casing management and scrap analysis',
        p: [
          'A truck tire casing is valuable because it can be retreaded several times if it is cared for. Casing management means removing tires for retreading at the right tread depth, before the casing is damaged, and keeping records of each casing\'s history. Underinflation, running flat, and brake skid flats ruin casings that could otherwise be retreaded.',
          'When tires are scrapped, look at why. Sort scrap tires by cause: worn out, road hazard, irregular wear, run flat, bead damage or retread failure. A fleet with many run-flat or underinflation failures needs better pressure checks; many irregular-wear removals point to alignment or suspension problems. The scrap pile is a record of how the fleet is maintaining its trucks.',
        ],
      },
    ],
    terms: [
      { term: 'Bead seating pressure', def: 'The maximum pressure the tire maker allows when seating the beads, before moving to a restraining device.' },
      { term: 'Casing', def: 'The body of a tire beneath the tread, which can be retreaded if undamaged.' },
      { term: 'Scrap tire analysis', def: 'Sorting removed tires by the cause of removal to find maintenance problems.' },
    ],
    quiz: [
      { q: 'Which lubricant should be used on truck tire beads when mounting?', choices: ['An approved tire mounting lubricant', 'Engine oil', 'Silicone spray', 'Chassis grease'], answer: 0, why: 'Petroleum and silicone can damage rubber or let the tire slip on the rim; use the approved lubricant.' },
      { q: 'Why store tires away from electric motors and welders?', choices: ['They produce ozone, which ages rubber', 'They create magnetic fields that damage steel belts', 'They are fire hazards only', 'There is no reason'], answer: 0, why: 'Ozone cracks rubber; keep tires away from sources of it.' },
    ],
  },

  'service-info': {
    sections: [
      {
        h: 'Reading wiring diagrams',
        p: [
          'Wiring diagrams show circuits, not the physical layout. Learn the maker\'s symbols for switches, relays, splices, grounds and modules, and read the circuit numbers and wire colors that identify each wire. Most makers use connector views that show the terminal numbering; check whether a view is drawn from the terminal (mating) side or the wire side, because a mirror-image mistake sends you to the wrong pin.',
          'Use the component locator and harness routing views alongside the diagram to find where each connector, splice and ground actually is on the truck. Many faults are at splices and grounds, which appear only as a dot or a symbol on the diagram, so knowing their physical location saves a lot of time.',
        ],
      },
      {
        h: 'Maker software, programming and data',
        p: [
          'Each engine, transmission and brake system maker has its own diagnostic software. Through an RP 1210 adapter on the diagnostic connector, the software reads codes, shows live data, runs tests such as cylinder cutout and forced regeneration, and changes parameters such as road speed limit or idle shutdown time. Many repairs, such as installing a new injector or controller, also require entering trim codes or downloading a calibration from the maker\'s server.',
          'Parameter changes can affect emissions compliance, safety and the customer\'s fleet settings, so change only what the work order calls for and record the old and new values. Before reprogramming a controller, make sure the batteries are fully charged or a stable power supply is connected; a dropout during programming can leave the controller unusable.',
        ],
      },
      {
        h: 'Parts, labor and warranty',
        p: [
          'Parts are looked up by VIN for the chassis and by engine serial number or transmission serial number for the powertrain, since the same model may have many variations. Parts catalogs show supersessions (new part numbers that replace old ones) and kits. Ordering by the old part number from memory is a common cause of wrong parts.',
          'Labor time guides give standard times for repairs, used for estimates and for flat-rate pay. Warranty work has its own rules: many repairs need authorization from the maker before work starts, the failed parts must be tagged and kept for possible return, and the repair order must record the complaint, cause, correction, part numbers and serial numbers. Missing any of these can get a warranty claim rejected.',
        ],
      },
    ],
    terms: [
      { term: 'Connector view', def: 'A drawing of a connector showing terminal numbers, from either the terminal side or the wire side.' },
      { term: 'Supersession', def: 'A new part number that replaces an older one.' },
      { term: 'Calibration download', def: 'Software loaded from the maker\'s server into a controller to match the truck and its parts.' },
    ],
    quiz: [
      { q: 'Before reprogramming an engine controller, you should:', choices: ['Make sure the batteries are fully charged or a stable power supply is connected', 'Disconnect the batteries', 'Start the engine', 'Clear all codes'], answer: 0, why: 'A voltage drop during programming can corrupt the controller.' },
      { q: 'Why look up engine parts by engine serial number rather than only by model?', choices: ['The same model can have many variations', 'Serial numbers are shorter', 'Federal rules require it', 'Parts catalogs do not list models'], answer: 0, why: 'Engines of the same model can differ in many parts; the serial number identifies the exact build.' },
    ],
  },

  'ss-susp-service': {
    sections: [
      {
        h: 'Replacing an air spring',
        list: [
          'Chock the wheels, then support the frame on stands at ride height so it cannot drop when the air is released.',
          'Exhaust the suspension air (dump valve or disconnect the height control valve link and let it exhaust) and disconnect the air line.',
          'Note the air spring\'s orientation and the position of its air fitting, then remove the upper mounting nuts and lower bolts.',
          'Inspect the piston, mounting plates and the beam or arm for damage, and clean the mounting surfaces.',
          'Install the new air spring without twisting it, tighten fasteners to spec, and reconnect the air line.',
          'Inflate only once it is installed between its mounts, then check for leaks with soapy water and confirm ride height.',
        ],
        p: ['An air spring inflated while not restrained between its mounts can burst or fly off the bench with great force. Never inflate one on the bench.'],
      },
      {
        h: 'Replacing a leaf spring',
        p: [
          'Support the frame so the spring is unloaded, and support the axle. Remove the U-bolts and nuts, then the spring eye bolts or pins at the hanger and shackle. Inspect the hangers, shackles and their bushings or wear pads at the same time, since a new spring in worn hangers will not last.',
          'Check the new spring against the old one for part number, length, arch and the position of the center bolt. Make sure the center bolt head seats in the hole in the axle seat, which locates the axle fore and aft. Install new U-bolts and nuts if the maker requires it, torque them in steps in a crossing pattern, and re-torque after the break-in distance the maker gives.',
        ],
      },
      {
        h: 'Lift axles',
        p: [
          'Lift axles (pushers ahead of the drive axles, or tags behind them) let a truck carry more legal weight when loaded and raise the axle when empty to save tires and fuel. Air springs carry the load when the axle is down, and smaller lift springs or air bags raise it. A pressure regulator sets how much load the lift axle carries, which must match what the truck is permitted to put on it.',
          'Steerable (self-steering) lift axles caster so their wheels follow the truck through turns. Most must be locked straight or raised when reversing, often automatically when reverse is selected. Inspect the lift and load air springs, the regulator and gauge, the controls, the steering dampers and kingpins on steerable axles, and the brakes, which need the same care as any other axle even if the axle is often raised.',
        ],
      },
    ],
    terms: [
      { term: 'Lift axle', def: 'An auxiliary axle that can be lowered to carry load or raised when not needed.' },
      { term: 'Self-steering axle', def: 'A lift axle whose wheels caster to follow the truck through turns.' },
    ],
    quiz: [
      { q: 'Why must an air spring never be inflated on the bench?', choices: ['Unrestrained, it can burst or fly off with great force', 'It loses its shape', 'It voids the warranty only', 'It needs oil first'], answer: 0, why: 'An air spring relies on its mounts to contain it; free, it can fail violently.' },
      { q: 'A self-steering lift axle usually must be locked or raised when:', choices: ['Reversing', 'Driving straight at highway speed', 'Braking', 'Loaded'], answer: 0, why: 'Castered wheels steer the wrong way in reverse, so the axle is locked straight or raised.' },
    ],
  },

  'eng-lube': {
    sections: [
      {
        h: 'Oil filters and bypass filtration',
        p: [
          'All the oil going to the bearings passes through the full-flow filter. Each filter or filter head has a bypass valve that opens if the filter is plugged or the oil is very cold and thick, so the bearings still get unfiltered oil rather than none. A filter that has been in bypass for a long time lets dirt circulate. Many filters also have an anti-drainback valve that keeps the filter full when the engine is off, so oil pressure builds quickly at start-up.',
          'Some engines add bypass filtration: a small part of the oil flow goes through a very fine filter, or a centrifuge that spins it at high speed to throw out soot and fine particles, then returns to the pan. Bypass filters remove particles much smaller than a full-flow filter can. Service the centrifuge by removing and cleaning the rotor; the amount of sludge collected tells you how much soot the engine is making.',
        ],
      },
      {
        h: 'Oil consumption',
        p: [
          'All engines use some oil, burning a small amount that gets past the rings and valve guides. To measure consumption, fill to the full mark on level ground, record the miles or hours, and record every top-up until the next oil change. Compare with the engine maker\'s limit, which is often given in miles or hours per quart.',
          'High consumption has several possible causes. External leaks are the first thing to rule out. Internal causes include worn or stuck rings, glazed liners, worn valve guides or seals, turbocharger seal leaks into the intake or exhaust, an air compressor passing oil into the air system, and crankcase ventilation carrying oil into the intake. Blue exhaust smoke points to burning oil; oil in the charge air cooler or intake points toward the turbo or crankcase ventilation.',
        ],
      },
      {
        h: 'Crankcase ventilation and blowby',
        p: [
          'Combustion gases that leak past the rings into the crankcase are called blowby. A crankcase ventilation system lets them out. Older engines vented blowby to the air through a road draft tube. Current engines use closed crankcase ventilation, where blowby passes through a separator or filter that removes oil mist and returns it to the pan, and the cleaned gas goes into the intake. The separator filter must be changed on schedule; a plugged one raises crankcase pressure and pushes oil out of seals and the dipstick tube.',
          'Measuring blowby with a blowby meter at the breather outlet shows how well the rings and liners are sealing. High blowby can also come from a turbo or air compressor feeding air into the crankcase, so isolate those before condemning the engine. In freezing weather, water in blowby can freeze in ventilation hoses and block them; makers provide heated hoses or routing to prevent this.',
        ],
      },
    ],
    terms: [
      { term: 'Full-flow filter', def: 'The filter that all oil passes through before reaching the bearings.' },
      { term: 'Centrifuge', def: 'A bypass oil cleaner that spins oil at high speed to separate soot and fine particles.' },
      { term: 'Blowby', def: 'Combustion gas that leaks past the piston rings into the crankcase.' },
    ],
    quiz: [
      { q: 'What does the filter bypass valve do?', choices: ['Lets oil reach the bearings if the filter is plugged or the oil is very cold', 'Returns oil to the pan when pressure is high', 'Keeps the filter full when the engine is off', 'Cools the oil'], answer: 0, why: 'Unfiltered oil is better than no oil; the bypass valve opens when flow through the filter is blocked.' },
      { q: 'A plugged closed crankcase ventilation filter can cause:', choices: ['High crankcase pressure and oil pushed out of seals', 'Low oil pressure only', 'Low coolant', 'A dead battery'], answer: 0, why: 'Blowby with nowhere to go raises crankcase pressure, forcing oil out at seals and the dipstick tube.' },
    ],
  },

  'elec-fundamentals': {
    sections: [
      {
        h: 'Kirchhoff\'s laws in the shop',
        p: [
          'Two rules explain most electrical tests. The voltage law: around any complete circuit, the voltage drops add up to the source voltage. If the battery supplies 12.6 V and a lamp only sees 11.4 V, then 1.2 V is being lost somewhere else in the circuit: in the wires, connectors, switch or ground. That is why voltage drop testing finds bad connections. The current law: the current flowing into a junction equals the current flowing out. In a parallel circuit, the total current is the sum of the branch currents, which is why adding loads to a circuit raises the current through its fuse.',
        ],
      },
      {
        h: 'Power and heat',
        p: [
          'Power is voltage times current, and power lost in a resistance turns into heat: P = I²R. Because current is squared, doubling the current through a bad connection makes four times the heat. On a heavy circuit this adds up fast. A battery cable connection with only 0.01 Ω of resistance carrying 500 A while cranking drops 5 V and turns 2,500 W into heat for as long as the starter runs. That is why loose or corroded cable ends melt, and why the starter turns slowly when they are bad.',
          'The same rule explains wire sizing. A wire too small for its current has too much resistance, gets hot and drops voltage. When adding a load or repairing a circuit, use wire at least as large as the original and sized for the current and length.',
        ],
      },
      {
        h: 'Magnetism and induction',
        p: [
          'Current flowing through a wire creates a magnetic field around it. Coiling the wire concentrates the field; that is how relays, solenoids and motors work. Moving a magnetic field past a coil, or changing the current in it, induces a voltage. Alternators, crankshaft and wheel speed sensors and ignition coils all work this way.',
          'When current in a coil is switched off, the collapsing magnetic field induces a voltage spike that can be hundreds of volts. That spike can damage the transistor or switch controlling the coil and create electrical noise. Relays and solenoids often have a diode or resistor across the coil to absorb it. Fitting a relay without that suppression in a circuit that expects it can damage a module output.',
        ],
      },
      {
        h: 'Using a meter safely',
        p: [
          'Digital multimeters carry a category rating (CAT II, III or IV) and a voltage, which tell you what electrical environments they can safely be used in. For high-voltage vehicle systems, use a meter and leads rated for the job, as the high-voltage safety lesson describes. Check that leads are undamaged before use.',
          'Never connect a meter set to measure current across a voltage source such as a battery: in the amps jack the meter is nearly a short circuit and its fuse will blow, or worse. Return the leads to the voltage jacks after measuring current. For high currents, use an amp clamp around the wire instead of breaking the circuit.',
        ],
      },
    ],
    terms: [
      { term: 'Kirchhoff\'s voltage law', def: 'The voltage drops around a complete circuit add up to the source voltage.' },
      { term: 'Inductive spike', def: 'A high voltage produced when current in a coil is switched off.' },
      { term: 'CAT rating', def: 'A meter\'s safety category, showing the environments and voltages it can be used on.' },
    ],
    quiz: [
      { q: 'A battery cable connection has 0.01 Ω resistance and carries 500 A while cranking. How much voltage does it drop?', choices: ['5 V', '0.5 V', '50 V', '0.05 V'], answer: 0, why: 'E = I × R = 500 × 0.01 = 5 V, which leaves the starter badly short of voltage.' },
      { q: 'Why do many relays have a diode across the coil?', choices: ['To absorb the voltage spike when the coil is switched off', 'To make the relay click louder', 'To raise the coil current', 'To allow AC operation'], answer: 0, why: 'The collapsing field induces a spike that can damage the switching transistor; the diode absorbs it.' },
    ],
  },

  'eng-spn': {
    sections: [
      {
        h: 'Active, previously active and snapshot data',
        p: [
          'A code broadcast in DM1 is active: the fault is present now. When the fault goes away, the code moves to the previously active (inactive) list in DM2, with its occurrence count. Service tools can request DM2 and also clear previously active codes (DM3). An inactive code with a high occurrence count is often an intermittent fault that will come back, such as a chafed wire or a loose connector.',
          'Many controllers store snapshot or freeze frame data when a code sets: engine speed, load, coolant temperature, vehicle speed and other values at that moment. This tells you the conditions in which the fault happened, so you can try to reproduce them on a road test.',
        ],
      },
      {
        h: 'Emissions codes and permanent codes',
        p: [
          'Heavy-duty on-board diagnostics (HD OBD) apply to highway engines from the 2010 model year onward, phased in over several years. Emissions-related faults light the malfunction indicator lamp (MIL). Under these rules, many emissions codes are stored as permanent codes that a scan tool cannot erase. They clear only when the engine\'s own monitor runs and sees that the fault is fixed, which may take one or more drive cycles.',
          'This means a quick code clear before an inspection does not hide an emissions fault, and the truck may need to be driven under the right conditions after a repair before the code goes away. Some severe emissions faults also lead to inducements, such as derates or speed limits, that increase over time until the fault is fixed.',
        ],
      },
      {
        h: 'Maker fault codes and lookup',
        p: [
          'Some makers show their own fault code numbers on the dash or in their software as well as the J1939 SPN and FMI. Both refer to the same fault, but the maker\'s troubleshooting tree is usually organized by its own code number. Look up the maker\'s code in its service information to get the correct test steps for that engine.',
          'When several codes are active, look for what they have in common before testing each one. Codes from many sensors on the same 5 V reference circuit, codes from many modules about missing messages, or codes that all appeared at the same time point to one shared cause.',
        ],
      },
    ],
    terms: [
      { term: 'Permanent code', def: 'An emissions fault code that a scan tool cannot erase; it clears when the monitor confirms the repair.' },
      { term: 'Snapshot data', def: 'Operating values stored when a fault code sets.' },
      { term: 'MIL', def: 'Malfunction indicator lamp, lit for emissions-related faults.' },
    ],
    quiz: [
      { q: 'An emissions code returns as soon as the scan tool clears it. It may be a permanent code, which clears only when:', choices: ['The engine\'s monitor runs and confirms the fault is fixed', 'The batteries are disconnected', 'The key is cycled three times', 'The oil is changed'], answer: 0, why: 'Permanent codes are erased by the monitor passing, not by a tool.' },
      { q: 'An inactive code shows an occurrence count of 47. This most likely indicates:', choices: ['An intermittent fault that keeps returning', 'A fault that happened once', 'A fault cleared by the driver', 'A software update'], answer: 0, why: 'A high count means the fault has come and gone many times, typical of loose connections or chafed wires.' },
    ],
  },

  'eng-air': {
    sections: [
      {
        h: 'Turbocharger failure analysis',
        p: [
          'Most turbochargers fail because of something else, so find the cause before fitting a new one. Lack of oil (a restricted feed line, low oil level or shutting down hot right after hard running) shows as blue or black discoloration on the shaft and bearing wear, often with blade rub on the housing. Dirty oil scores the bearings and shaft. Foreign objects damage the blades: dirt or debris from a leak in the intake erodes or bends the compressor blades, while broken engine parts such as a valve or piston fragment damage the turbine side.',
          'Before installing a replacement, clean or replace the oil feed line, prime the turbo with clean oil, check the oil drain line is clear (a restricted drain causes oil leaks past the seals), inspect the intake for leaks and debris, and look in the exhaust manifold for fragments. Let the engine idle a few minutes before shutting off after heavy work so the turbo can cool.',
        ],
      },
      {
        h: 'VGT actuators',
        p: [
          'A variable geometry turbo changes the angle or position of vanes in the turbine housing to control exhaust flow and boost, moved by an electric actuator with position feedback (older systems used air or oil pressure). The engine controller commands a position and checks that the actuator reaches it. Soot and carbon can make the vanes stick, which shows up as position error codes, low or high boost, or overboost.',
          'After replacing a VGT actuator or turbocharger, many makers require a learn or calibration procedure with the service tool so the controller knows the end stops. Many actuators run a sweep test at key-on or key-off, which you can hear and which also helps keep the vanes free.',
        ],
      },
      {
        h: 'Exhaust restriction',
        p: [
          'Anything that restricts the exhaust raises the pressure the engine and turbo must push against. As a diesel particulate filter loads with soot and ash, backpressure rises; this is how the controller decides when to regenerate, using a differential pressure sensor across the filter. A DPF full of ash that cannot be burned off needs removal and cleaning.',
          'High exhaust backpressure reduces turbo speed and boost, raises exhaust temperature, increases fuel use and can force oil past turbo seals. Other causes are a crushed exhaust pipe, a damaged muffler or a failed exhaust brake valve that is stuck partly closed. Measure backpressure with a gauge at the test port the maker provides, under the load conditions it specifies.',
        ],
      },
    ],
    terms: [
      { term: 'Hot shutdown', def: 'Turning off an engine right after heavy running, which can cook oil in the turbo bearings.' },
      { term: 'VGT actuator', def: 'The electric or pneumatic device that positions a variable geometry turbo\'s vanes.' },
      { term: 'Backpressure', def: 'Pressure in the exhaust system that resists the flow of exhaust gas.' },
    ],
    quiz: [
      { q: 'A failed turbo has eroded compressor blades with a sandblasted look. The root cause is likely:', choices: ['Dirt entering through an intake leak after the air filter', 'Lack of oil', 'A broken exhaust valve', 'High coolant temperature'], answer: 0, why: 'Dust reaching the compressor wears the blades; find and fix the intake leak first.' },
      { q: 'After installing a new turbo, why should you prime it with clean oil?', choices: ['So the bearings have oil before pressure builds at start-up', 'To test the oil filter', 'To cool the exhaust', 'It is not necessary'], answer: 0, why: 'A dry start can damage new bearings in seconds.' },
    ],
  },

  'pt-pto': {
    sections: [
      {
        h: 'Installing a transmission PTO',
        p: [
          'A side-mounted PTO bolts to an opening on the transmission and its gear meshes with a gear inside. Backlash between those gears must be set within the PTO maker\'s range, usually by choosing gaskets of different thickness. Too little backlash makes the PTO whine and overheat; too much makes it rattle and can break teeth. Check backlash with a dial indicator or as the PTO maker\'s instructions describe.',
          'Before installing, confirm the PTO matches the transmission opening, the required output speed and rotation, and the torque rating needed. Use the specified studs and torque, and apply sealant only where the maker calls for it. If the PTO drives a pump through a shaft, keep the shaft angles small and equal at each end, and make sure the slip joint has enough travel.',
        ],
      },
      {
        h: 'Hydraulic systems driven by PTOs',
        p: [
          'Most PTOs drive a hydraulic pump for a dump body, crane, lift gate, refuse packer or wet kit. The basic hydraulic system has a reservoir, a suction line, the pump, a relief valve that limits maximum pressure, control valves, cylinders or motors, a return filter and sometimes a cooler. The pump\'s rotation must match the PTO output; a pump turned backward will not pump and can be damaged.',
          'A pump that cavitates (a loud growl or rattle) is short of oil at its inlet: low reservoir level, a restricted or kinked suction line, or oil too thick when cold. Hot hydraulic oil usually means the system is running over the relief valve for long periods, a restriction, or not enough cooling. Change hydraulic filters on schedule and keep the oil clean, since dirt is the main killer of hydraulic pumps and valves.',
        ],
      },
      {
        h: 'Working safely around PTOs',
        list: [
          'Never work on or near a PTO, driveshaft or pump while the engine is running and the PTO can be engaged.',
          'Keep shaft guards in place; exposed rotating shafts can catch clothing and cause severe injury.',
          'Set the parking brake and chock the wheels before operating PTO equipment, especially on stationary jobs.',
          'Make sure dump bodies, cranes and lifts are supported with their safety props or locks before working under them.',
          'Check that PTO interlocks (parking brake, neutral, engine speed) work as designed and are not bypassed.',
        ],
        p: [],
      },
    ],
    terms: [
      { term: 'PTO backlash', def: 'The clearance between the PTO gear and the transmission gear, set with gaskets.' },
      { term: 'Cavitation', def: 'Vapor bubbles forming at a pump inlet when it cannot get enough oil, causing noise and damage.' },
      { term: 'Relief valve', def: 'A valve that limits the maximum pressure in a hydraulic system.' },
    ],
    quiz: [
      { q: 'A newly installed PTO whines and runs hot. A likely cause is:', choices: ['Too little gear backlash', 'Too much backlash', 'Wrong hydraulic oil', 'A loose shaft guard'], answer: 0, why: 'Tight backlash makes the gears bind, whine and overheat.' },
      { q: 'A hydraulic pump growls loudly on a cold morning. The likely cause is:', choices: ['Cavitation from thick cold oil or a restricted suction line', 'Too much backlash', 'A stuck relief valve', 'Low engine oil'], answer: 0, why: 'The pump cannot draw enough oil and forms vapor bubbles that collapse noisily.' },
    ],
  },

  'fnd-hv-safety': {
    sources: ['nfpa-70e', 'osha-1910'],
    sections: [
      {
        h: 'Levels of qualification',
        p: [
          'Not everyone who works on an electric truck needs the same training. Shops commonly use levels: awareness training for everyone who works near the vehicles, so they recognize high-voltage parts and know not to touch them; qualified training for technicians who de-energize the system and work on it with the power verified off; and advanced training for the few who may work on energized parts, such as battery pack internals, under strict procedures.',
          'OSHA requires employers to train workers on the electrical hazards of their jobs, and NFPA 70E describes how to assess electrical risk and choose protective equipment. The employer decides who is qualified for which tasks and keeps records of that training. A technician should never perform high-voltage work they have not been trained and authorized for, even if the job looks simple.',
        ],
      },
      {
        h: 'The 12 V system still matters',
        p: [
          'Electric trucks keep a conventional 12 V or 24 V system for the lights, controllers and contactors. A DC-DC converter charges it from the high-voltage battery, taking the place of an alternator. If the low-voltage battery goes flat, the controllers cannot close the high-voltage contactors, and the truck will not start or charge, even with a full high-voltage battery.',
          'That makes low-voltage diagnosis an everyday task on electric trucks. Test and charge the low-voltage batteries as on any truck. Disconnecting the low-voltage battery is also part of many high-voltage shutdown procedures, because it removes control power from the contactors.',
        ],
      },
      {
        h: 'Charging equipment and emergency information',
        p: [
          'Electric trucks charge from AC chargers through the vehicle\'s on-board charger, or from DC fast chargers that feed the battery directly at high power. A charging interlock keeps the truck from driving while the charge cable is connected. Inspect charge cables and connectors for damage, and never use a charger with a damaged cable or handle.',
          'Makers publish emergency response guides showing where the high-voltage parts are, where to cut the low-voltage power and the cut loops that disable the system, and how to handle a damaged battery. Keep these guides available in the shop and share them with local fire departments, since a lithium battery fire needs very large amounts of water and can reignite hours or days later.',
        ],
      },
    ],
    terms: [
      { term: 'DC-DC converter', def: 'A device that charges the low-voltage battery from the high-voltage battery on an electric vehicle.' },
      { term: 'Cut loop', def: 'A marked low-voltage wire that responders cut to disable the high-voltage system.' },
      { term: 'Charging interlock', def: 'A safety function that prevents driving while the charge cable is connected.' },
    ],
    quiz: [
      { q: 'An electric truck with a full high-voltage battery will not power up. What should be checked early?', choices: ['The low-voltage (12/24 V) battery', 'The engine oil', 'The alternator belt', 'The fuel filter'], answer: 0, why: 'Without low-voltage power, the controllers cannot close the high-voltage contactors.' },
      { q: 'Who decides which technicians are qualified for high-voltage work?', choices: ['The employer, based on training, with records kept', 'Any technician who feels confident', 'The vehicle owner', 'Nobody; it is not regulated'], answer: 0, why: 'Employers must train workers on electrical hazards and authorize them for specific tasks.' },
    ],
  },

  'pt-gearing': {
    sections: [
      {
        h: 'Worked example: road speed',
        p: [
          'Road speed in mph = engine rpm × 60 ÷ (transmission ratio × axle ratio × tire revolutions per mile). Take a truck with 500 revolutions per mile tires. With a direct-drive top gear (1.00) and a 2.47 axle at 1,250 rpm: 1,250 × 60 ÷ (1.00 × 2.47 × 500) = 75,000 ÷ 1,235 ≈ 61 mph.',
          'Now take an overdrive top gear of 0.73 with a 3.36 axle at the same 1,250 rpm: the overall ratio is 0.73 × 3.36 ≈ 2.45, almost the same, so the road speed is also about 61 mph. Two very different specifications can give the same cruise rpm. The difference is in the lower gears: the 3.36 axle multiplies torque more in every gear, giving better startability and gradeability, at the cost of slightly more gear loss in overdrive.',
        ],
      },
      {
        h: 'Torque at the wheels and tractive effort',
        p: [
          'Torque at the drive wheels is engine torque × transmission ratio × axle ratio × drivetrain efficiency. The force pushing the truck (tractive effort) is that torque divided by the tire\'s loaded radius in feet. For example, an engine making 1,850 lb-ft in a 12.8:1 low gear with a 3.36 axle and 90% efficiency produces about 1,850 × 12.8 × 3.36 × 0.9 ≈ 71,600 lb-ft at the wheels. With a loaded radius of about 1.63 ft, that is roughly 44,000 lb of pull, more than enough to start an 80,000 lb load on a grade, as long as the tires have grip.',
          'In top gear the same engine produces far less pull: 1,850 × 1.00 × 2.47 × 0.95 ÷ 1.63 ≈ 2,700 lb. That is why trucks downshift on hills.',
        ],
      },
      {
        h: 'How much pull a grade needs',
        p: [
          'On a grade, the force needed to hold speed is roughly the weight times the grade (as a decimal), plus rolling resistance (often around 0.6 to 0.8 percent of weight for truck tires), plus air resistance at speed. For an 80,000 lb truck on a 6 percent grade: 80,000 × 0.06 = 4,800 lb for the grade, plus about 560 lb of rolling resistance, before counting air drag.',
          'Comparing this with the tractive effort available in each gear shows which gear the truck can climb the grade in. With about 2,700 lb available in top gear, this truck cannot hold speed on a 6 percent grade and must downshift until the gear provides more than about 5,400 lb. Gear and axle specifications are chosen with exactly these calculations for the routes the truck will run.',
        ],
      },
    ],
    terms: [
      { term: 'Tractive effort', def: 'The pushing force at the tire contact patch, equal to wheel torque divided by loaded tire radius.' },
      { term: 'Rolling resistance', def: 'The force needed to keep tires rolling, roughly proportional to weight.' },
      { term: 'Loaded radius', def: 'The distance from the axle center to the ground with the tire carrying its load.' },
    ],
    quiz: [
      { q: 'At 1,250 rpm in direct drive with a 2.47 axle and 500 rev/mile tires, road speed is about:', choices: ['61 mph', '45 mph', '75 mph', '83 mph'], answer: 0, why: '1,250 × 60 ÷ (1 × 2.47 × 500) = 75,000 ÷ 1,235 ≈ 61 mph.' },
      { q: 'Roughly how much force does an 80,000 lb truck need just to overcome a 6 percent grade?', choices: ['4,800 lb', '480 lb', '48,000 lb', '800 lb'], answer: 0, why: 'Grade force is about weight × grade: 80,000 × 0.06 = 4,800 lb, before rolling and air resistance.' },
    ],
  },

  'brk-foundation': {
    sections: [
      {
        h: 'Chamber size, slack length and brake torque',
        p: [
          'An air chamber\'s type number is its effective diaphragm area in square inches. A Type 30 chamber at 100 psi pushes with about 30 × 100 = 3,000 lb. The slack adjuster turns that push into torque on the camshaft: torque = force × slack length. With a 6 in slack, 3,000 lb × 6 in = 18,000 lb-in of camshaft torque.',
          'This is why both chambers and both slack adjusters on an axle must match in size and length. A Type 24 chamber on one side and a Type 30 on the other, or a 5.5 in slack on one side and a 6.5 in on the other, makes one wheel brake harder and the truck pull. Check chamber sizes (stamped on the clamp ring or housing) and slack lengths whenever there is a pull complaint or after parts have been replaced.',
        ],
      },
      {
        h: 'Drums',
        p: [
          'Each brake drum has a maximum diameter (discard dimension) cast or stamped on it. A drum worn or machined beyond that size is too thin to absorb heat and may crack. Measure drums with a drum gauge at several points. Most heavy-duty drums are replaced rather than machined, and many fleets replace drums every time they reline.',
          'Look for heat checks (fine surface cracks), cracks that run through to an edge or open-flange (replace the drum), bell-mouthing (larger at the open edge), out-of-round, scoring and blue spots that show overheating. A cracked drum can fail suddenly. Always replace drums in pairs on an axle so braking stays balanced.',
        ],
      },
      {
        h: 'Relining an S-cam brake',
        list: [
          'Back off the slack adjuster, remove the drum and the shoes, return spring and rollers.',
          'Check the camshaft for radial play in its bushings and the cam head for flat spots; replace bushings, seals and cam if worn.',
          'Check the anchor pins and their bores, and replace the rollers, return springs, anchor pin bushings and retainers with a hardware kit.',
          'Install new shoes and linings with the same edge code on both wheels of the axle, and reline both sides of the axle together.',
          'Lubricate the camshaft bushings and slack adjuster as the maker specifies, with no grease on the cam head or linings.',
          'Install the drum, set the initial adjustment, check the slack adjuster angle and pushrod length, and measure stroke at the end.',
        ],
        p: [],
      },
    ],
    terms: [
      { term: 'Chamber type', def: 'The number on a brake chamber that gives its effective area in square inches.' },
      { term: 'Discard dimension', def: 'The maximum diameter marked on a brake drum, beyond which it must be replaced.' },
      { term: 'Heat check', def: 'Fine surface cracks on a drum or rotor from repeated heating and cooling.' },
    ],
    quiz: [
      { q: 'A Type 24 chamber at 100 psi with a 5.5 in slack produces camshaft torque of about:', choices: ['13,200 lb-in', '2,400 lb-in', '24,000 lb-in', '550 lb-in'], answer: 0, why: 'Force is 24 × 100 = 2,400 lb; torque is 2,400 × 5.5 = 13,200 lb-in.' },
      { q: 'A drum has a crack running from the open edge into the braking surface. You should:', choices: ['Replace the drum', 'Machine it out', 'Weld the crack', 'Use it until the next PM'], answer: 0, why: 'A through crack can make the drum fail suddenly; replace it, and its partner on the axle.' },
    ],
  },

  'ss-steer-axle': {
    sections: [
      {
        h: 'Knuckles, steering arms and keys',
        p: [
          'The steering knuckle carries the spindle and the steering and tie rod arms. Arms fit into tapered bores and are held by nuts and cotter pins, and on many axles also by keys. Inspect for loose arm nuts, missing cotter pins, cracks at the arm bores and bending. A loose tapered fit wears the bore, and once worn the knuckle may need replacing.',
          'After a collision, a curb strike or a report of the truck pulling, check for bent arms by measuring toe and turning angles and comparing side to side. Some makers allow magnetic particle or dye penetrant inspection to find cracks in knuckles and arms after an impact. Never heat or straighten a bent steering arm or knuckle; replace it.',
        ],
      },
      {
        h: 'Tie rod ends',
        p: [
          'Check tie rod ends with the wheels on the ground and the engine off. Grip the cross tube near each end and push and pull it along its axis and up and down. Any noticeable movement in the ball joint, or movement that you can feel at the joint when a helper rocks the steering wheel, means wear. Follow the maker\'s limit, and replace worn ends in pairs with new nuts and cotter pins.',
          'Check the boots for tears, since a torn boot lets in water and grit that wear the joint quickly. Grease ends that have fittings until fresh grease appears at the boot without bursting it. After replacing tie rod ends or the cross tube, set toe and torque the clamp bolts with the clamps positioned as the maker shows.',
        ],
      },
      {
        h: 'The axle beam',
        p: [
          'A steer axle beam is a forged I-beam with the kingpin bosses at each end. Camber and kingpin inclination are built into it and are not normally adjustable. A beam bent in a collision or by overloading changes camber and can cause one-shoulder tire wear and a pull. Measure camber on both sides; a large difference points to a bent beam or knuckle.',
          'Some axle makers allow beams to be straightened cold by trained shops with the right equipment, within limits; others prohibit any bending or straightening. Check the maker\'s policy before having a beam straightened, and never heat a beam to bend it.',
        ],
      },
    ],
    terms: [
      { term: 'Steering knuckle', def: 'The part that pivots on the kingpin and carries the spindle and steering arms.' },
      { term: 'Tie rod end', def: 'The ball joint at each end of the cross tube that connects it to the tie rod arms.' },
    ],
    quiz: [
      { q: 'How is camber normally corrected on a heavy truck steer axle?', choices: ['It is not adjustable; a bent beam or knuckle must be repaired or replaced as the maker allows', 'With shims at the kingpin', 'At the tie rod', 'With the drag link'], answer: 0, why: 'Camber is built into the beam and knuckle; correcting it means replacing or, where allowed, cold-straightening parts.' },
      { q: 'You find movement in a tie rod end ball joint by hand. You should:', choices: ['Replace the tie rod ends, then reset toe', 'Grease it and recheck next year', 'Tighten the clamp bolts', 'Adjust the steering gear'], answer: 0, why: 'A worn tie rod end allows toe to change while driving and can separate; replace it and set toe.' },
    ],
  },

  'hvac-electrical': {
    sections: [
      {
        h: 'Pressure transducers',
        p: [
          'Many trucks replace pressure switches with a pressure transducer that sends a varying voltage (often about 0.5 to 4.5 V) to the HVAC module or engine controller. The controller uses the reading to cycle the compressor, protect it from high and low pressure, and command the engine fan. Like other three-wire sensors, it has a 5 V reference, a ground and a signal wire.',
          'Diagnose a transducer by comparing the pressure shown on the scan tool with a manifold gauge reading at the same moment. If they disagree, check the reference voltage and ground at the connector and the signal voltage against the maker\'s chart before replacing the sensor. A shorted reference circuit can affect other sensors that share it.',
        ],
      },
      {
        h: 'Blower motor circuits',
        p: [
          'Blower speed is controlled either by a resistor block, which switches different resistors in series with the motor for the lower speeds, or by an electronic speed controller using pulse-width modulation. A blower that runs only on high usually has an open resistor or thermal fuse in the block. A worn blower motor draws more current than it should, which overheats and burns out resistor blocks and controllers.',
          'When replacing a resistor block or speed controller, measure the blower motor current and compare it with spec. If it is high, replace the motor too, or the new resistor block will fail again. Check the blower wheel for debris and the motor bearings for noise and drag.',
        ],
      },
      {
        h: 'HVAC on the network',
        p: [
          'On current trucks, the HVAC controller is a module on the vehicle network. It reads information such as coolant temperature and vehicle speed from other modules, sends a fan request to the engine controller when head pressure is high, and may request the compressor through the engine controller, which can refuse it during heavy acceleration or high engine temperature.',
          'Many HVAC control heads have a built-in diagnostic mode, entered by a button sequence, that shows fault codes and sensor readings on the display. When the A/C or fan does not respond, check for HVAC codes and for missing network messages before testing relays, since a communication fault can block the request entirely.',
        ],
      },
    ],
    terms: [
      { term: 'Pressure transducer', def: 'A sensor that sends a voltage proportional to refrigerant pressure.' },
      { term: 'Resistor block', def: 'A set of resistors in the blower circuit that sets the lower blower speeds.' },
    ],
    quiz: [
      { q: 'A new blower resistor block burns out again within a week. What should be checked?', choices: ['Blower motor current draw', 'Refrigerant charge', 'Compressor clutch gap', 'Coolant level'], answer: 0, why: 'A worn motor drawing high current overheats the resistor; replace the motor too.' },
      { q: 'The scan tool shows 150 psi high side but a manifold gauge shows 230 psi. First check:', choices: ['Transducer reference, ground and signal voltages', 'Refrigerant charge', 'Blower speed', 'Condenser fan belt'], answer: 0, why: 'When the gauge and sensor disagree, check the sensor circuit before condemning the sensor or the system.' },
    ],
  },
};
