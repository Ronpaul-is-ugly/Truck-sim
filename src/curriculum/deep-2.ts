// Deeper reading, batch 2: the next twelve thinnest lessons. Merged into each lesson in index.ts.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_2: Record<string, LessonExtra> = {
  'pmi-underhood': {
    sections: [
      {
        h: 'Cooling system and hoses',
        p: [
          'Squeeze every coolant hose when the engine is cool. A good hose is firm and springs back. A hose that feels soft, spongy or swollen is breaking down inside; one that is hard, cracked or crunchy has been cooked by heat. Check for bulges near clamps, wet or crusty residue at connections and chafing where hoses touch brackets. Many heavy trucks use constant-tension clamps that follow the hose as it expands and shrinks with temperature; replace them with the same type, not worm-drive clamps.',
          'Test coolant at every PM with test strips or a refractometer for freeze protection and, for coolants that need it, additive (SCA or nitrite) level. Look at the coolant: oil film, rust or sludge in the overflow tank are findings to report. Inspect the radiator and charge air cooler fins for blockage, the fan blade for cracks, the fan shroud for damage and the fan clutch for leaks and correct engagement. Pressure-test the cap and system on the schedule the fleet sets.',
        ],
      },
      {
        h: 'Air intake and charge air',
        p: [
          'Every joint between the air filter and the engine must be sealed: dust that gets in after the filter goes straight into the cylinders and wears rings and liners quickly. Check the intake ducts for cracks, loose clamps and collapsed sections, and look for dust trails inside the clean side of the duct or at the turbo inlet, which mean unfiltered air is getting in.',
          'On the charge air side (turbo outlet to charge air cooler to intake), leaks blow out rather than suck in. Look for oily film at hose boots and clamps, split boots and cracked cooler tanks. A small charge air leak costs power and fuel, raises exhaust temperature and can set boost or EGR codes. If the truck has a restriction indicator, read it with the engine off and record it; replace the filter by the indicator or the maker\'s schedule, not by how it looks.',
        ],
      },
      {
        h: 'Identifying leaks by fluid',
        list: [
          'Engine oil: amber to black, slippery, with an oily smell. Look up the engine from the lowest wet point; oil runs down and back with airflow.',
          'Coolant: green, orange, pink, purple or yellow depending on type, with a sweet smell; leaves a crusty residue when it dries.',
          'Diesel fuel: thin, clear to light amber, with a strong diesel smell; evaporates slowly and attracts dirt.',
          'DEF: clear and odorless when wet, leaves white crystals when it dries.',
          'Power steering and automatic transmission fluid: often red or amber; check which system is low.',
          'Brake fluid (hydraulic brakes): clear to amber, slippery, and attacks paint.',
          'Compressor oil in the air system: oily residue at air dryer purge and tank drains, a sign the compressor is passing oil.',
        ],
        p: ['When the source is not obvious, clean the area, run the truck and look again, or add a UV dye to the suspect system and look with a UV lamp. Record where each leak is, its size (seep, wet or dripping) and the fluid, so the next PM can tell whether it is getting worse.'],
      },
      {
        h: 'Wiring and air lines under the hood',
        p: [
          'Follow the main battery and starter cables, the alternator output cable and the main harness branches. Look for chafing at brackets and the frame, melted insulation near the exhaust and turbo, loose clips and cracked loom. Battery cables that rub through can short directly to the frame with no fuse to stop them, which is a fire risk.',
          'Inspect the air compressor discharge line for kinks and carbon buildup at the compressor end. A discharge line that runs too hot, or one that is plugged with carbon, overloads the compressor and leads to oil carry-over. Check air lines for rubbing at crossmembers and other lines, and tie-wraps that have cut into nylon tubing.',
        ],
      },
    ],
    terms: [
      { term: 'Constant-tension clamp', def: 'A spring clamp that keeps steady pressure on a hose as it expands and contracts with temperature.' },
      { term: 'Charge air leak', def: 'Pressurized intake air escaping between the turbo and the engine, costing power and raising exhaust temperature.' },
    ],
    quiz: [
      { q: 'A coolant hose feels soft and swollen when squeezed. This means:', choices: ['It is breaking down internally and should be replaced', 'It is normal for hot coolant', 'The clamp is too tight', 'The coolant is overfilled'], answer: 0, why: 'A soft, spongy hose is deteriorating from the inside and can burst.' },
      { q: 'Dust found on the clean side of an intake duct after the air filter means:', choices: ['Unfiltered air is entering the engine and causing wear', 'The filter is working well', 'The charge air cooler is leaking', 'The turbo is overspeeding'], answer: 0, why: 'Any dust past the filter is going into the cylinders; find and seal the leak.' },
    ],
  },

  'pmi-trailer': {
    sources: ['fmvss-121'],
    sections: [
      {
        h: 'Trailer ABS',
        p: [
          'FMVSS 121 has required antilock brakes on air-braked trailers built since March 1998. Trailers built since March 2001 also send a fault signal to a lamp in the tractor dash, through power-line carrier signaling on the seven-way cable. Trailers built from 2001 to early 2009 were also required to have a yellow ABS lamp on the left side near the rear, visible in the driver\'s mirror, and many newer trailers still have one. The lamp comes on briefly when the trailer is powered as a bulb check, then goes out if the system has no fault.',
          'Trailer ABS takes power from the blue (pin 7) circuit, which is powered continuously with the key on, and uses the stop lamp circuit as a backup. If the ABS lamp stays on, read the codes: many trailer ABS controllers flash blink codes when a test button or magnet is used, or use a hand-held tool. The most common faults are wheel speed sensor gaps or wiring, a damaged seven-way cord, and low voltage at the trailer.',
        ],
      },
      {
        h: 'Trailer air system checks',
        p: [
          'Inspect the gladhands for cracked bodies and worn or missing seals; a leaking seal hisses when coupled. Check the line filters in the gladhands or the supply line if fitted. Drain the reservoirs and note any water or oil, which comes from the tractor\'s air system. Listen for leaks with the brakes released, then with a full service application held.',
          'Test the emergency function: with the trailer charged and the brakes released, disconnect or exhaust the supply line. The trailer spring brakes must apply. This is what stops a trailer that breaks away from the tractor. Also check that the trailer holds its service brakes for the time required when the service line is held applied, and that the spring brake valve keeps reservoir air from bleeding back to the tractor if the supply line breaks.',
        ],
      },
      {
        h: 'Sliders, axles and alignment',
        p: [
          'Many trailers have a sliding tandem that moves along rails under the trailer to adjust weight distribution. The slider is held by spring-loaded locking pins that go through holes in the rails. Check that all pins are fully engaged and not bent or worn, that the release mechanism works and returns, and that the rails are not cracked or bent. A slider with pins not engaged can slide when the trailer brakes hard.',
          'Trailer axles should be square to the kingpin. A common check measures from the kingpin to each end of the front axle and compares the two; the rear axle is then measured to be parallel with the front. Misaligned trailer axles make the trailer track to one side and cause fast, uneven tire wear on both the trailer and tractor. Check alignment after any axle or suspension work and when trailer tires show unusual wear.',
        ],
      },
      {
        h: 'Trailer tires and inflation systems',
        p: [
          'Many trailers have an automatic tire inflation system that feeds air from the trailer\'s air supply through the axle tubes and rotary unions at the hubcaps to each tire. It keeps tires near their set pressure and warns with a light on the trailer when it is feeding air continuously, which means a leak. Inspect the hoses from the hubcap to each valve stem, the rotary seal at the hubcap (air or oil leaking there), and the warning lamp. A leaking rotary seal can also let air into an oil-bath hub and push oil out through the seal.',
          'Check dual tires for matching size and pressure, since a mismatched dual drags and wears quickly. Check wide-base single tires for the wheel offset and the correct tire size for the hub. Look for irregular wear patterns that point to alignment, bearing or brake problems on that axle, and for flat spots from locked wheels, which point to brake or ABS faults.',
        ],
      },
    ],
    terms: [
      { term: 'Sliding tandem', def: 'A trailer axle assembly that moves along rails to change weight distribution, locked by pins.' },
      { term: 'Tire inflation system', def: 'A system that feeds air from the trailer supply to each tire to keep pressure up, with a warning lamp for continuous flow.' },
      { term: 'Power-line carrier', def: 'A signal sent over the trailer power wire that lets the trailer ABS turn on a warning lamp in the tractor.' },
    ],
    quiz: [
      { q: 'With a trailer charged and released, the supply (red) line is disconnected. What must happen?', choices: ['The trailer spring brakes apply', 'Nothing until the service line is disconnected', 'The ABS lamp flashes', 'The landing gear lowers'], answer: 0, why: 'Loss of supply air must apply the trailer spring brakes; this is the breakaway protection.' },
      { q: 'The ABS lamp on the left rear of a trailer:', choices: ['Lights briefly as a bulb check, then goes out if there is no fault', 'Stays on whenever the brakes are applied', 'Only works when the tractor is in reverse', 'Is required only on refrigerated trailers'], answer: 0, why: 'A lamp that stays on after the bulb check signals an ABS fault.' },
    ],
  },

  'fnd-environment': {
    sources: ['epa-rcra', 'osha-1910'],
    sections: [
      {
        h: 'Hazardous waste basics',
        p: [
          'Under the federal hazardous waste rules (RCRA, 40 CFR Parts 260–273), a waste is hazardous if it is specifically listed or if it shows a hazardous characteristic: ignitable (such as some solvents and gasoline), corrosive (strong acids or bases), reactive, or toxic (contains certain metals or chemicals above set limits). A shop that produces hazardous waste is a generator and is placed in a category by how much it produces each month: very small (100 kg or less), small (more than 100 kg and less than 1,000 kg) or large (1,000 kg or more). Each category has its own storage time limits and paperwork. States can be stricter.',
          'Most repair shops stay in the smallest categories by choosing products carefully: aqueous (water-based) parts washers instead of solvent tanks, non-chlorinated brake cleaner, and recycling used oil, coolant and batteries instead of disposing of them. Keep different wastes separate, because mixing a small amount of hazardous waste into a large drum of non-hazardous waste makes the whole drum hazardous.',
        ],
      },
      {
        h: 'Universal wastes and other items',
        p: [
          'Some common hazardous wastes can be handled under simpler universal waste rules: batteries, lamps containing mercury (such as fluorescent tubes and some HID bulbs), certain pesticides and mercury-containing equipment. They still must be stored in closed, labelled containers, kept from breaking and sent to a proper recycler within a set time. Lead-acid batteries returned for recycling also have their own streamlined rules. Store them upright on a non-reactive surface, out of the weather.',
          'Other items to handle correctly: used tires (follow state rules and use registered haulers), scrap metal (recycle; drain fluids first), used absorbent (manage by what it absorbed), aerosol cans (puncture and drain only with an approved device), and air conditioning refrigerant (recover, never vent). DPF cleaning produces ash containing metal oxides; clean filters only with proper enclosed equipment, never by blowing them out in the open.',
        ],
      },
      {
        h: 'Asbestos and brake dust',
        p: [
          'Older brake linings and clutch facings may contain asbestos, and some aftermarket and imported parts still do. Breathing asbestos fibers can cause lung cancer, mesothelioma and asbestosis decades later. OSHA\'s asbestos standard and EPA guidance for brake and clutch workers say never to use compressed air, dry brushing or dry rags on brake parts. Use a wet method (a low-pressure water or aqueous spray that wets the dust and catches it in a basin) or an enclosed vacuum system with a HEPA filter.',
          'Treat all brake dust as if it contains asbestos unless you know otherwise. Wet-wipe work surfaces, do not eat or drink in the work area, and do not take work clothes home where dust can reach family members. Dispose of the collected dust and rags in sealed, labelled bags as the local rules require.',
        ],
      },
      {
        h: 'Water, air and idling',
        p: [
          'Floor drains in a shop must not connect to a storm drain or the ground, because storm drains usually flow straight to streams. Wash water from washing trucks and engines carries oil, metals and detergents. It is normally sent to the sanitary sewer through an oil-water separator, under a permit from the local sewer authority, or recycled. Pump out and maintain separators on schedule; a full separator passes oil straight through.',
          'Many states and cities limit how long a truck can idle, with exceptions for things like extreme temperatures and servicing. Shops should know the local rules for running engines in yards and bays. Inside, run engines only with exhaust extraction connected, both for air quality outside and to protect workers from carbon monoxide and diesel exhaust indoors.',
        ],
      },
    ],
    terms: [
      { term: 'RCRA', def: 'The Resource Conservation and Recovery Act, the federal law behind hazardous and solid waste rules.' },
      { term: 'Universal waste', def: 'Common hazardous wastes such as batteries and mercury lamps that may be managed under simplified rules.' },
      { term: 'Wet method', def: 'Cleaning brake parts with a liquid spray that wets dust and catches it, instead of blowing or brushing it dry.' },
    ],
    quiz: [
      { q: 'What is the correct way to clean brake dust from a drum brake assembly?', choices: ['A wet method or an enclosed HEPA vacuum system', 'Compressed air with a respirator', 'A dry brush', 'Shop rags'], answer: 0, why: 'Compressed air, dry brushing and dry rags put fibers into the air. Wet methods and HEPA enclosures keep them contained.' },
      { q: 'A shop generates 80 kg of hazardous waste a month. Under federal rules it is a:', choices: ['Very small quantity generator', 'Large quantity generator', 'Small quantity generator', 'Not a generator'], answer: 0, why: 'Generating 100 kg or less per month puts a shop in the very small quantity generator category.' },
    ],
  },

  'elec-lighting': {
    sections: [
      {
        h: 'Headlamps and aim',
        p: [
          'Trucks use halogen, HID (high-intensity discharge) or LED headlamps. Halogen bulbs have a tungsten filament in halogen gas; never touch the glass of a halogen bulb with bare fingers, since skin oil creates a hot spot that shortens its life. HID lamps use a ballast that produces a high-voltage pulse to strike an arc, so disconnect power before servicing them. LED headlamps are usually sealed assemblies replaced as a unit.',
          'Headlamps must be aimed so that they light the road without blinding oncoming drivers. Check aim with an optical aimer or against a marked screen or wall at the distance the maker specifies, with the truck on a level floor at its normal ride height and tire pressure. On cab-over and air-ride cab trucks, cab height affects aim. Check and adjust aim after replacing a headlamp, after front-end collision repair, and whenever a driver complains of poor lighting or of flashing from oncoming drivers.',
        ],
      },
      {
        h: 'Seven-way cords and sockets',
        p: [
          'The seven-way cord between tractor and trailer flexes, gets stepped on and is exposed to road salt, so it is a frequent source of trailer lighting and ABS complaints. Inspect the plug and socket pins for corrosion and spread or burned contacts, the cord for cuts and flattened sections, and the spring-loaded socket cover for a good seal. Many fleets apply a dielectric grease made for this purpose to the pins to keep moisture out.',
          'The white ground wire (pin 1) carries the return current for every trailer lamp and should be the heaviest wire in the cord. A poor ground there makes lamps dim, makes some lamps light faintly when others are on (current finding a path back through another lamp), and can drop trailer ABS voltage. Check voltage drop from the tractor socket to the trailer\'s rear lamps with the lamps on, on both the power and ground sides.',
        ],
      },
      {
        h: 'Corrosion: the main enemy',
        p: [
          'De-icing chemicals such as magnesium and calcium chloride are very good at getting into wiring. They wick along the copper strands inside the insulation from any break, such as a pierced test spot, a cracked seal or a cut, and turn the copper to green powder well away from where they got in. The wire can look perfect on the outside while the conductor inside has turned to green powder.',
          'Use sealed connectors and lamps, keep connector seals in place, and seal any repair with adhesive-lined heat shrink. When a circuit has a corrosion fault, cut back and check the wire until the copper is clean and bright, and replace the damaged section rather than just the connector. Lamps with sealed wiring pigtails, sealed harnesses and plug-in lamps all reduce corrosion problems on trailers.',
        ],
      },
      {
        h: 'Flashers and turn signals',
        p: [
          'Turn signals on older trucks use a thermal or electronic flasher that senses lamp current. When a bulb burns out, current drops and many flashers flash faster (hyperflash) to warn the driver. Replacing bulbs with LEDs drops current so much that the same flasher may hyperflash or not flash at all, so an LED-compatible electronic flasher is needed, or the maker\'s approved load resistor.',
          'On multiplexed trucks, the turn signal stalk is an input to a module that flashes the lamps through solid-state outputs and watches their current. These systems can detect a lamp outage on the tractor and sometimes the trailer, and report it in the cluster or as a fault code. They may need to be told by parameter when LEDs are fitted. Remember that hazard flashers must work with the key off.',
        ],
      },
    ],
    terms: [
      { term: 'Hyperflash', def: 'A turn signal flashing faster than normal, usually because lamp current dropped from a failed bulb or an LED swap.' },
      { term: 'Headlamp aim', def: 'The vertical and horizontal direction of the headlamp beam, set with an aimer or screen at a specified distance.' },
    ],
    quiz: [
      { q: 'Several trailer lamps glow dimly when the turn signal is on. A likely cause is:', choices: ['A poor ground (white wire) connection', 'An LED flasher', 'Too much voltage at the socket', 'A failed headlamp'], answer: 0, why: 'With a bad ground, return current finds a path back through other lamps, making them glow.' },
      { q: 'Why should you not touch a halogen bulb\'s glass with bare fingers?', choices: ['Skin oil creates a hot spot that shortens bulb life', 'It gives an electric shock', 'It changes the color', 'It voids the warranty only'], answer: 0, why: 'Halogen bulbs run very hot; oils on the quartz glass cause uneven heating and early failure.' },
    ],
  },

  'brk-valves': {
    sources: ['fmvss-121', 'tmc-rp'],
    sections: [
      {
        h: 'Timing and balance',
        p: [
          'Air brakes need time to apply because air must flow through valves and lines to fill the chambers. FMVSS 121 sets limits for how quickly the system must apply and release. For a truck or tractor, brake chamber pressure must reach 60 psi within 0.45 s of the driver applying the brakes, and fall to 5 psi within 0.55 s of release (with set test conditions). Relay valves near the axles, short control lines and quick release valves make this possible.',
          'Balance means each axle starts to brake at about the same time and pressure. Every relay valve and spring has a crack pressure, the control pressure needed before it starts to deliver. If a tractor\'s valves crack at very different pressures than the trailer\'s, one unit does more of the braking, causing uneven lining wear, trailer push or brake overheating. TMC recommended practices give guidelines for crack pressures and timing so tractors and trailers from different makers work well together. Replacing a relay valve with one of a different crack pressure can upset balance.',
        ],
      },
      {
        h: 'Testing a valve with gauges and soap',
        p: [
          'Leaks at valve exhaust ports point to which part of the valve has failed. For a relay valve: a leak from the exhaust with the brakes released means supply air is leaking past the inlet valve; a leak from the exhaust with the brakes applied means the exhaust valve or a delivery seal is leaking. For a foot valve, the same logic applies to each of its two sections. Use soapy water so even small leaks show, and test each circuit separately.',
          'Gauges tell you about delivery and timing. Tee a gauge into the control line and another into a chamber line on the same axle; apply the brakes in steps and compare. The delivered pressure should follow the control pressure closely after the crack pressure. A slow rise or a large difference points to a restricted line, a sticking valve or the wrong valve.',
        ],
      },
      {
        h: 'Other valves in the service system',
        list: [
          'Double check valve: passes whichever of two supplies is higher, for example feeding the trailer service line from either the primary or secondary circuit.',
          'Stop lamp switch: a pressure switch that turns on the stop lamps at a low application pressure. Many trucks have one on each circuit.',
          'Inversion valve (in some spring brake systems): delivers air when its control pressure is lost, used to apply spring brakes in a controlled way after a circuit failure.',
          'ABS modulator valves: fitted between the relay valve (or quick release valve) and the chambers, or combined with the relay valve, to hold or release pressure at a wheel during an ABS event.',
          'Front axle limiting or ratio valves: on older trucks, reduced front brake pressure on light applications. Modern trucks with full front brakes do not use them.',
        ],
        p: [],
      },
      {
        h: 'Replacing air valves',
        p: [
          'Before removing a valve, drain all the reservoirs; a valve under pressure can blow apart or blow a fitting out. Label each line before disconnecting it, since many valves have several ports that look alike and swapping two lines can make the brakes apply or release wrongly. Cap open lines and ports so dirt cannot get in.',
          'Use the thread sealant the valve maker specifies. Many makers say not to use PTFE tape on air brake fittings, because shreds of tape can break off and lodge in valve seats. Apply paste sealant to the male threads only, leaving the first thread or two clean. Make sure the replacement valve has the same part number or an approved equivalent with the same crack pressure and function. After installation, run leak, timing and function tests before releasing the truck.',
        ],
      },
    ],
    terms: [
      { term: 'Crack pressure', def: 'The control pressure needed before a valve begins to deliver air.' },
      { term: 'Brake balance', def: 'How evenly each axle of a vehicle or combination shares the braking work.' },
      { term: 'Stop lamp switch', def: 'A pressure switch in the service circuit that turns on the stop lamps.' },
    ],
    quiz: [
      { q: 'A rear relay valve leaks from its exhaust port only when the brakes are released. The likely cause is:', choices: ['Supply air leaking past the inlet valve', 'A leaking exhaust valve', 'A failed brake chamber', 'Normal operation'], answer: 0, why: 'With the brakes released, the only air available is supply air; a leak at the exhaust then means the inlet is not sealing.' },
      { q: 'Why do many valve makers say not to use PTFE tape on air brake fittings?', choices: ['Shreds can break off and lodge in valve seats', 'It is not airtight', 'It reacts with compressor oil', 'It is illegal'], answer: 0, why: 'Tape fragments get carried downstream and keep valves from sealing.' },
    ],
  },

  'eng-fuel-supply': {
    sources: ['astm-d975', 'cfr-393'],
    sections: [
      {
        h: 'Fuel tanks, vents and lines',
        p: [
          'Fuel tanks must be securely mounted, have a vent that lets air in as fuel is used, and have a cap that seals. Part 393 includes requirements for fuel tank construction, mounting and fill pipe location. Inspect straps and their rubber insulators (a strap that rubs through to the tank causes a leak), the tank for dents and leaks, and the fill cap seal. A plugged vent can create vacuum in the tank as fuel is drawn out, causing high inlet restriction and loss of power.',
          'Trucks with two tanks may connect them with a crossover (equalizer) line so fuel level stays even, or have separate suction and return lines for each tank. On systems with separate lines, returning fuel to a different tank than it was drawn from can overfill one tank and empty the other. Route fuel lines away from the exhaust, clip them so they cannot rub, and use only approved fuel hose and fittings for repairs.',
        ],
      },
      {
        h: 'Water and microbial growth',
        p: [
          'Water gets into fuel through condensation in partly full tanks, damaged fill caps and contaminated supply tanks. It causes corrosion, damages high-pressure injection parts that rely on fuel for lubrication, and freezes in winter. The fuel-water separator collects it in a bowl that should be drained daily or as directed; many trucks have a water-in-fuel sensor that lights a dash lamp when the bowl needs draining.',
          'Bacteria and fungi live in the layer where water meets fuel and feed on the fuel. They form dark slime and mats that plug filters quickly. Signs are frequent filter plugging, dark sludge in the separator bowl and a rotten smell. Treatment is to remove the water, use a fuel biocide as directed, and clean the tank if the growth is heavy. Keeping tanks full in storage and draining water regularly prevents most growth.',
        ],
      },
      {
        h: 'Fuel quality and contamination',
        p: [
          'Ultra-low sulfur diesel (ULSD) has less natural lubricity than older high-sulfur fuel, because the process that removes sulfur also removes lubricating compounds. ASTM D975 includes a lubricity limit, and fuel suppliers add lubricity additives to meet it. High-pressure common rail pumps and injectors depend on that lubricity.',
          'When a fuel quality problem is suspected, take a sample from the tank bottom and the filter housing in a clean glass jar and let it settle. Look for water, sediment, cloudiness, a gasoline smell or an unusual color. Gasoline in diesel lowers lubricity and flash point and can damage injection parts. DEF poured into the fuel tank by mistake is especially damaging: it crystallizes and corrodes injection components. If it is caught before the engine runs, do not start the engine; drain and flush the fuel system as the engine maker directs.',
        ],
      },
      {
        h: 'Fuel heaters and coolers',
        p: [
          'Fuel heaters warm fuel before the filters to stop wax plugging them in cold weather. They may be electric (often with a thermostat in the filter head), coolant-heated, or use warm return fuel. Check electric heater operation with an ammeter or by feel after a cold start, and check the heater wiring at the filter head, which sees a lot of vibration and moisture.',
          'Injection systems return part of the fuel they receive, and that return fuel has been heated by compression and by the engine. Hot fuel loses viscosity and lubricity, and very hot fuel in the tank reduces engine power. Some trucks have a fuel cooler in the return line, often mounted in front of the radiator. Keep it clean and check it for leaks; a blocked cooler can cause fuel temperature codes and power loss in hot weather.',
        ],
      },
    ],
    terms: [
      { term: 'Lubricity', def: 'A fuel\'s ability to lubricate the moving parts of the injection system.' },
      { term: 'Microbial growth', def: 'Bacteria and fungi growing in water at the bottom of a fuel tank, forming slime that plugs filters.' },
      { term: 'Crossover line', def: 'A line connecting two fuel tanks so their levels stay even.' },
    ],
    quiz: [
      { q: 'A driver puts DEF in the fuel tank and calls before starting the engine. What should be done?', choices: ['Do not start the engine; drain and flush the fuel system per the maker', 'Start the engine to burn it off', 'Add fuel to dilute it', 'Change only the fuel filters'], answer: 0, why: 'DEF crystallizes and corrodes injection parts; keeping it out of the injection system avoids a very expensive repair.' },
      { q: 'Dark slime in the separator bowl and repeated filter plugging suggest:', choices: ['Microbial growth in the fuel tank', 'Low cetane fuel', 'A failed lift pump', 'Normal wax in summer'], answer: 0, why: 'Microbes grow where water meets fuel and form slime that plugs filters.' },
    ],
  },

  'pmi-program': {
    sources: ['cfr-396', 'tmc-rp'],
    sections: [
      {
        h: 'Building a PM checklist',
        p: [
          'A good PM checklist draws on four sources: the vehicle and component makers\' maintenance manuals (intervals and service items), Appendix A to Part 396 (the items the annual inspection covers), industry recommended practices such as TMC\'s, and the fleet\'s own failure history. Each line on the checklist should say what to check, the limit, and what to record. "Check brakes" is not enough; "measure and record pushrod stroke at each chamber, adjustment limit per chamber size" is.',
          'Build levels that nest inside each other: every B service includes all of the A service, and every C includes the B. Review the checklist at least once a year, and whenever a failure on the road traces back to an item the PM should have caught.',
        ],
      },
      {
        h: 'Measure and trend',
        p: [
          'Measurements turn a PM from a pass/fail check into a forecast. Recording tread depth at each tire position, lining or pad thickness, pushrod stroke, steering lash and battery test results at every PM lets the shop see how fast each item is wearing and plan replacement before it reaches the limit. For example, if a steer tire loses 1/32 in of tread every PM, the shop can schedule a tire change for a PM when the truck is already in the shop instead of a roadside call.',
          'Trends also expose problems that a single reading hides: brake strokes that grow faster on one wheel point to a failing automatic slack adjuster; tire wear faster on one side points to alignment; batteries that test lower each PM point to a charging or parasitic draw problem.',
        ],
      },
      {
        h: 'Working safely during a PM',
        list: [
          'Chock the wheels and set the parking brakes before working on or under the truck. Use lockout/tagout on the key or battery disconnect when working near moving parts.',
          'Support a tilted hood or cab with its prop or lock, and never stand under a cab being tilted.',
          'For checks that need the engine running, keep hands, tools and clothing away from the fan and belts, and tell anyone under the truck before starting.',
          'Use exhaust extraction for any running engine indoors.',
          'Use a pit, lift or creeper safely; never work under a truck held only by a jack.',
          'Release air pressure before working on air lines or valves, and cage spring brakes before working on chambers.',
        ],
        p: [],
      },
      {
        h: 'Quality checks',
        p: [
          'A PM program is only as good as the inspections done on the floor. Shops check quality by having a lead technician re-inspect a sample of trucks after PM, by tracking breakdowns within a set number of miles or days after a PM, and by reviewing completed checklists for missing measurements. Feedback from drivers, who notice handling, noises and warning lamps every day, is a useful check too.',
          'Give technicians realistic time standards for each PM level. A PM rushed to meet an unrealistic time leads to missed defects and road calls that cost far more than the time saved.',
        ],
      },
    ],
    terms: [
      { term: 'PM level', def: 'A tier of preventive maintenance service (such as A, B or C), each including the items of the levels below it.' },
      { term: 'Trend', def: 'A series of readings over time that shows how fast a part is wearing.' },
    ],
    quiz: [
      { q: 'Why record measurements such as tread depth and pushrod stroke at every PM?', choices: ['To see wear rates and plan replacements before limits are reached', 'Because checkmarks are not allowed', 'Only for warranty claims', 'To set the PM interval to zero'], answer: 0, why: 'Trends show how fast parts are wearing, so repairs can be scheduled instead of happening on the road.' },
      { q: 'A brake stroke that grows faster at one wheel than the others over several PMs points to:', choices: ['A failing automatic slack adjuster at that wheel', 'Normal wear', 'Low tire pressure', 'A bad stop lamp switch'], answer: 0, why: 'Automatic slack adjusters should keep stroke steady; a growing stroke means the adjuster is not adjusting.' },
    ],
  },

  'elec-batteries': {
    sections: [
      {
        h: 'Conductance and hydrometer testing',
        p: [
          'Most shops now test batteries with an electronic conductance tester. It sends a small AC signal through the battery and measures how easily current flows, which falls as plates sulfate and wear out. The tester compares the result with the battery\'s CCA rating, entered by the technician, and gives a result such as good, charge and retest, or replace. It is quick and safe and does not need a fully charged battery, though results are more reliable with a well-charged battery at moderate temperature.',
          'On flooded batteries with removable caps, a hydrometer measures the specific gravity of the electrolyte in each cell. A fully charged cell reads about 1.265, and a difference of more than about 0.050 between cells points to a bad cell. Temperature affects the reading, so correct it as the hydrometer\'s instructions direct. Wear eye protection: the electrolyte is sulfuric acid.',
        ],
      },
      {
        h: 'Battery types and choosing a replacement',
        p: [
          'Starting batteries have many thin plates for high current for a short time. Deep-cycle batteries have thicker plates that survive being discharged deeply over and over, as in sleeper hotel loads, but give less cranking current for their size. Dual-purpose batteries sit between. Group 31 is the most common heavy truck size. AGM (absorbed glass mat) batteries hold the electrolyte in glass fiber mats, resist vibration well, do not spill and handle repeated deep cycling better than flooded batteries, but they need a charger with the correct voltage profile. Lithium batteries are used in some no-idle sleeper systems with their own battery management system.',
          'Replace batteries in a parallel pack as a set when possible, and never mix types or very different ages in one pack. A weak battery in a pack pulls charge from the good ones and shortens their lives. Match the replacement\'s CCA and reserve capacity to the original or the maker\'s minimum.',
        ],
      },
      {
        h: 'Battery maintenance',
        list: [
          'Keep the hold-downs tight. Vibration shakes plate material loose and is one of the main killers of truck batteries.',
          'Clean terminals and cable ends; neutralize acid corrosion with a baking soda and water solution, rinse, dry, and coat with a terminal protector.',
          'Torque terminal connections to spec: loose terminals heat up and cause hard starting; overtightened ones crack the case or strip threads.',
          'Keep the battery box clean and its drain holes open so water and acid do not collect.',
          'On flooded batteries with caps, top up with distilled water after charging, just to the indicator level.',
          'Check that jumper cables and booster studs are clean and secure.',
        ],
        p: [],
      },
      {
        h: 'Handling and storage safety',
        p: [
          'Batteries contain sulfuric acid and give off hydrogen gas when charging, which can explode if lit by a spark or flame. Wear eye protection and gloves when working on batteries, remove jewelry, keep sparks and flames away, and disconnect the negative cable first and connect it last so a wrench touching the frame cannot make a spark at the positive terminal. Keep baking soda and water or an eyewash station nearby.',
          'Store spare batteries charged, upright and in a cool, dry place, and recharge them periodically, since a battery left discharged sulfates and freezes more easily. A fully charged battery will not freeze until around −70 °F, while a discharged one can freeze not far below 32 °F, cracking the case. Lift batteries with a carrier or strap, not by the terminals.',
        ],
      },
    ],
    terms: [
      { term: 'Conductance tester', def: 'An electronic tester that judges battery condition by measuring how easily a small AC signal passes through it.' },
      { term: 'Specific gravity', def: 'The density of electrolyte compared with water; about 1.265 in a fully charged cell.' },
      { term: 'Deep-cycle battery', def: 'A battery with thick plates built to be deeply discharged and recharged many times.' },
    ],
    quiz: [
      { q: 'A hydrometer shows five cells at 1.260 and one at 1.180. This battery:', choices: ['Has a bad cell and should be replaced', 'Needs only a charge', 'Is fully charged', 'Has normal variation'], answer: 0, why: 'A difference of more than about 0.050 between cells points to a failed cell.' },
      { q: 'Why does a discharged battery freeze more easily than a charged one?', choices: ['Its electrolyte is closer to plain water', 'It has less lead', 'Its case is thinner', 'It produces more hydrogen'], answer: 0, why: 'As a battery discharges, the acid moves into the plates and the electrolyte becomes mostly water, which freezes near 32 °F.' },
    ],
  },

  'dt-axles': {
    sources: ['oem-pub'],
    sections: [
      {
        h: 'Axle configurations',
        p: [
          'Most highway drive axles are single reduction: the ring and pinion give all the reduction. Two-speed axles add a planetary or shiftable gear set in the carrier to give the driver a second axle range. Hub reduction axles, used on some heavy vocational and off-road trucks, put planetary gears in each wheel hub so the axle shafts and differential carry less torque. Tridem (three-axle) drives are used in heavy haul.',
          'A 6x4 tractor drives both rear axles. A 6x2 tractor drives one rear axle and uses the other as a non-driven tag or pusher, saving weight and fuel; many 6x2 designs shift extra load onto the drive axle at low speed for traction. Some tandems can lift or disconnect one axle when lightly loaded. Each design has its own lubrication and service needs, so identify the axle model from its tag before service.',
        ],
      },
      {
        h: 'Differential locks',
        p: [
          'An open differential sends equal torque to both wheels, so if one wheel spins on ice, the other gets almost none. A driver-controlled main differential lock (often called a diff lock) locks the two side gears together so both wheels turn at the same speed. It is usually engaged by an air-shifted collar from a dash switch, with an indicator lamp when it has engaged.',
          'Engage the diff lock only at low speed with the wheels not spinning, or while stopped, and disengage it once traction returns. Locked differentials make the truck hard to steer and strain the axle on turns and dry pavement. On many trucks, engaging the lock also changes how the ABS and traction control work. When a lock will not engage or release, check air supply to the shift cylinder, the solenoid valve, the shift fork and the position switch.',
        ],
      },
      {
        h: 'Lubrication service',
        p: [
          'Check the axle oil level at the fill plug with the truck level: the oil should be at the bottom of the fill hole. On tandem axles, the forward axle\'s interaxle differential often has its own lubrication path or a pump, and some axles have a separate fill point for it. Use the lubricant the axle maker specifies, commonly a GL-5 gear oil, often synthetic for extended intervals.',
          'New and rebuilt carriers wear in during the first few thousand miles and shed fine metal into the oil, so many makers call for an early first oil change. Look at the magnetic drain plug at each oil change: a fine paste of metal is normal, but chips, chunks or a large buildup are signs of gear or bearing damage. Keep the housing breather clean; a plugged breather pushes oil out past the seals.',
        ],
      },
      {
        h: 'Removing and installing a carrier',
        list: [
          'Drain the oil and remove the axle shafts; on a forward tandem axle, also disconnect the interaxle driveshaft and remove the through-shaft components as the maker directs.',
          'Support the carrier on a transmission jack or carrier stand. A heavy-duty carrier weighs several hundred pounds.',
          'Remove the carrier fasteners and break it free without prying on the gasket surfaces.',
          'Clean the housing and carrier faces, apply the specified sealant or gasket, and install with guide studs to keep it square.',
          'Torque the fasteners in sequence, reinstall the axle shafts with new gaskets or sealant, refill with oil and check for leaks after a road test.',
        ],
        p: ['Before installing a rebuilt or replacement carrier, confirm the ratio matches the other axle on a tandem. Mismatched ratios fight each other through the interaxle differential and destroy it quickly.'],
      },
    ],
    terms: [
      { term: '6x2', def: 'A three-axle truck with one driven rear axle and one non-driven rear axle.' },
      { term: 'Diff lock', def: 'A driver-controlled device that locks the main differential so both wheels on an axle turn together.' },
      { term: 'Hub reduction', def: 'A drive axle with planetary gears in each wheel hub to provide part of the reduction.' },
    ],
    quiz: [
      { q: 'When should a driver engage the main differential lock?', choices: ['At low speed or stopped, before wheels spin', 'At highway speed for stability', 'While a wheel is spinning fast', 'When turning sharply on dry pavement'], answer: 0, why: 'Engaging at speed or while spinning shock-loads the axle; locked differentials also resist turning on good traction.' },
      { q: 'A replacement carrier on a tandem has a different ratio from the other axle. What happens?', choices: ['The interaxle differential is overworked and fails quickly', 'Nothing, the ABS compensates', 'Fuel economy improves', 'Only the speedometer is wrong'], answer: 0, why: 'Different ratios make the axles try to turn at different speeds, which the interaxle differential must absorb continuously.' },
    ],
  },

  'ss-alignment': {
    sections: [
      {
        h: 'Alignment equipment and sequence',
        p: [
          'Modern heavy-duty alignment systems use lasers or cameras with targets clamped to each wheel. Older methods used trammel bars, plumb bobs and chalk lines on the floor, which still work but take longer. Whatever the equipment, the truck sits on a level surface with the front wheels on turnplates and the rear wheels on slip plates so the suspension can settle as adjustments are made. Compensate for wheel runout as the equipment directs so a bent wheel does not throw off the readings.',
          'Align a truck from the back forward. First set the drive axles square to the frame and parallel to each other so the thrust line runs straight down the centerline. Then set the steer axle\'s toe and check camber and caster against that thrust line. Setting front toe first and then moving the rear axles undoes the front settings.',
        ],
      },
      {
        h: 'Setting toe',
        p: [
          'Toe is set at the cross tube, which has a right-hand thread at one end and a left-hand thread at the other, so turning it lengthens or shortens it. Loosen both clamp bolts, turn the tube to the specified toe, and make sure the tie rod ends are threaded into the tube past the end of its slot by the maker\'s minimum. Position the clamps as specified (usually so the clamp gap is away from the slot), torque the clamp bolts, and recheck toe after bouncing the truck to settle the suspension.',
          'Also check that the tie rod ends are in line with each other so they do not bind as the axle moves. Center the steering wheel by adjusting the drag link, not by changing toe on one side, since heavy trucks have a single cross tube.',
        ],
      },
      {
        h: 'Turning angles and steering stops',
        p: [
          'When turning, the inside wheel follows a smaller circle than the outside wheel, so it must turn more. The steering arms are angled to do this (the Ackermann principle), and the difference in angle is called toe-out on turns. Bent steering arms change this and cause scrub in turns. Alignment systems can measure turning angles on the turnplates.',
          'Axle stops limit how far the wheels can turn so tires do not hit the frame, springs or air lines. On trucks with power steering, the steering gear has relief valves (poppets) that reduce hydraulic assist just before the axle stops are reached, so the gear does not push the stops with full pressure. When axle stops are changed, the poppets must be reset to match, or the steering gear and linkage can be overloaded.',
        ],
      },
      {
        h: 'Reading tire wear',
        list: [
          'Feathered or sawtooth wear across both steer tires: toe incorrect.',
          'One shoulder worn on a steer tire: camber, or a bent axle or spindle.',
          'Cupping or scalloped dips around the tread: worn shocks, out-of-balance assemblies, or loose wheel bearings.',
          'Diagonal wipe across the tread on trailer tires: often trailer axle misalignment.',
          'Heel-and-toe wear on drive tire tread blocks: common on drive tires from torque, made worse by low pressure or misaligned drive axles.',
          'Erratic or river wear (narrow grooves along rib edges): often normal on lightly loaded steer tires; watch it rather than condemn the tire.',
          'Flat spots: brakes locking, an ABS fault or out-of-adjustment brakes.',
        ],
        p: ['Read the tires before the alignment, and use the wear pattern to decide what to check first. After the alignment, check the tires again at the next PM to confirm the wear has stopped.'],
      },
    ],
    terms: [
      { term: 'Cross tube', def: 'The steering tube joining the left and right tie rod ends; turning it sets toe.' },
      { term: 'Ackermann', def: 'The steering geometry that turns the inside wheel more than the outside wheel in a turn.' },
      { term: 'Steering poppet', def: 'A relief valve in a power steering gear that reduces assist before the axle stops are reached.' },
    ],
    quiz: [
      { q: 'In what order should a truck be aligned?', choices: ['Rear axles first, then the steer axle', 'Steer axle first, then the rear axles', 'Toe first, then caster', 'The order does not matter'], answer: 0, why: 'The steer axle is set relative to the thrust line, which the rear axles determine.' },
      { q: 'After the axle stops are changed, what must also be checked?', choices: ['The steering gear poppet (relief) settings', 'Tire pressure', 'Camber', 'Fifth wheel height'], answer: 0, why: 'Poppets must relieve pressure before the new stops are reached, or the gear and linkage are overloaded.' },
    ],
  },

  'dt-manual': {
    sections: [
      {
        h: 'Counting gears: ranges and splitters',
        p: [
          'Most heavy manual transmissions build many gears from a few by combining a main section with an auxiliary section. A 10-speed typically has five forward ratios in the front section and a two-speed range in the back. The driver goes through the five ratios in low range, flips the range selector up, and goes through the same five in high range: 5 × 2 = 10.',
          'A splitter divides each ratio in half with a smaller step. A 13-speed is a range transmission that adds a splitter usable in high range, giving the low-range gears plus split high-range gears. An 18-speed adds a splitter that works in both ranges. Close steps keep the engine in its best speed band, which matters for heavy loads and steep grades. Knowing how the gears are built helps diagnose a complaint: if every high-range gear is affected, look at the range system; if only the split steps are affected, look at the splitter.',
        ],
      },
      {
        h: 'Shifting a non-synchronized transmission',
        p: [
          'The main section of a heavy manual is not synchronized. The driver matches engine speed to road speed for the next gear, either by double clutching (clutch in, neutral, clutch out, adjust engine speed, clutch in, select gear) or by floating the gears without the clutch once speeds match. Poor technique grinds and rounds the sliding clutch teeth, which later causes jumping out of gear.',
          'The clutch brake, applied at the very bottom of the clutch pedal travel, stops the input shaft so first or reverse can be engaged when the truck is stopped. It should only be used when stopped; using it while moving to help an upshift wears it out and can damage the transmission. Range shifts are usually preselected: the driver moves the range selector before moving the lever through neutral, and the range cylinder shifts while the main section is in neutral. The range section has synchronizers, which wear quickly if the range is shifted while the main section is in gear.',
        ],
      },
      {
        h: 'Gear and component failure analysis',
        list: [
          'Pitting and spalling on gear teeth: surface fatigue from overload, long service or lubricant problems.',
          'A broken tooth: shock load, such as dropping the clutch or a sudden driveline jolt.',
          'Rounded or tapered sliding clutch teeth: poor shifting technique; leads to jumping out of gear.',
          'Burned or discolored gears and bearings: low oil level, wrong oil or overheating.',
          'Worn or broken range synchronizer: range shifted while in gear or air supply problems causing slow, weak range shifts.',
          'Twisted or cracked shafts: severe overload or torque spikes.',
        ],
        p: ['Check the oil and the magnetic drain plug when diagnosing noise or shifting complaints, and consider oil analysis on trucks where a transmission failure would be very costly. Glittery metal in the oil means internal wear that needs investigation.'],
      },
      {
        h: 'Removing and installing a transmission',
        p: [
          'A heavy manual transmission weighs several hundred pounds, so use a transmission jack and secure the transmission to it. Disconnect the driveshaft, shift linkage or shift tower, air lines to the range and splitter, wiring for speed sensors and switches, and the clutch linkage. Support the engine if the rear engine mounts are on the transmission.',
          'When removing or installing, never let the weight of the transmission hang on the input shaft while it is still engaged in the clutch disc hub. That bends the disc and can damage the input shaft and pilot bearing. Use guide studs in the bell housing, keep the transmission level and square to the engine, and slide it in until the bell housing is flush before tightening any bolts. Never use the bolts to pull the transmission into place.',
        ],
      },
    ],
    terms: [
      { term: 'Double clutching', def: 'Shifting a non-synchronized transmission by releasing the clutch in neutral to match shaft speeds before engaging the next gear.' },
      { term: 'Clutch brake', def: 'A brake at the bottom of clutch pedal travel that stops the input shaft for engaging gears when stopped.' },
      { term: 'Preselection', def: 'Moving the range selector before shifting through neutral so the range section shifts while the main section is in neutral.' },
    ],
    quiz: [
      { q: 'A 10-speed with a two-speed range section has how many ratios in the front section?', choices: ['Five', 'Ten', 'Two', 'Three'], answer: 0, why: 'Five front-section ratios used once in low range and once in high range give ten speeds.' },
      { q: 'Why should the clutch brake only be used when the truck is stopped?', choices: ['Using it while moving wears it out and can damage the transmission', 'It only works in reverse', 'It disables the range shift', 'It is a parking brake'], answer: 0, why: 'It is designed to stop a free-spinning input shaft, not to slow a shaft connected to a moving truck.' },
    ],
  },

  'elec-mux': {
    sections: [
      {
        h: 'Input types',
        p: [
          'Multiplexed modules read switches in several ways. A simple input sees a switch connect it to ground (or to voltage). A multi-position switch, such as a wiper control, may use a resistor ladder: each position puts a different resistance in the circuit, and the module reads the voltage to know the position. Analog inputs read sensors that produce varying voltage, such as fuel level senders and pressure sensors.',
          'Many switch packs are smart modules themselves, reading their own switches and sending the states over a LIN or CAN network. Diagnosing an input means confirming what the module sees: the service tool shows switch states and analog values live. If the tool shows the wrong state, test the switch and wiring to the module or switch pack; if it shows the right state but the feature does not work, look at the logic and the output.',
        ],
      },
      {
        h: 'Load types and outputs',
        p: [
          'Outputs drive different kinds of loads, and the module has to be configured for each. Incandescent lamps draw a high inrush current when cold, several times their running current. Motors and solenoids are inductive and produce a voltage spike when switched off, which the output must suppress. LEDs draw very little current, which can look like an open circuit to an output configured for a bulb.',
          'Most body outputs are high-side drivers, switching power to a load that is grounded. Some are low-side drivers, switching the ground path. Many outputs can be pulse-width modulated to dim lamps or control motor speed. When replacing or adding a load, make sure the output is rated for it and configured for its type; a load the module does not expect can set open-load or overcurrent codes or simply not work.',
        ],
      },
      {
        h: 'Adding accessories to a multiplexed truck',
        p: [
          'Splicing an accessory into a multiplexed output circuit can confuse the module\'s current monitoring, set fault codes or overload the output. Truck makers provide body builder connectors and spare programmable outputs and inputs for adding equipment such as work lights, beacons and PTO controls, along with documentation on which circuits are available and how to enable them.',
          'Use those connectors and the maker\'s software to enable and configure outputs. For loads larger than an output is rated for, have the output drive a relay. Never tap the data network wires for power or ground, and do not add devices to the network backbone unless they are designed and approved to be there.',
        ],
      },
      {
        h: 'Sleep, wake and parasitic draw',
        p: [
          'After the key is turned off, multiplexed modules stay awake for a while to finish tasks, then go to sleep and draw very little current. A module that does not go to sleep, because of a stuck input, a device keeping the network awake or a software problem, can drain the batteries over a weekend.',
          'When measuring parasitic draw on a multiplexed truck, connect the ammeter, close the doors (or latch the door switches), turn everything off and wait for the modules to sleep before reading. The maker gives the time to wait and the acceptable draw. If the draw stays high, use the service tool or watch network activity to see which module is staying awake, then pull fuses or disconnect modules one at a time to confirm.',
        ],
      },
    ],
    terms: [
      { term: 'Resistor ladder', def: 'A switch design that puts a different resistance in the circuit for each position so one wire reports many positions.' },
      { term: 'High-side driver', def: 'An output that switches battery power to a grounded load.' },
      { term: 'Sleep mode', def: 'The low-power state modules enter after the key is off and their tasks are done.' },
    ],
    quiz: [
      { q: 'Before reading parasitic draw on a multiplexed truck you should:', choices: ['Wait for the modules to go to sleep', 'Leave the key on', 'Disconnect the ammeter', 'Start the engine'], answer: 0, why: 'Modules draw more current while awake; reading too soon gives a falsely high draw.' },
      { q: 'An added work light is too large for a body controller output. The correct approach is:', choices: ['Have the output drive a relay that powers the light', 'Splice into a headlamp circuit', 'Install a larger fuse', 'Tap power from the CAN wires'], answer: 0, why: 'A relay lets a small output control a large load without overloading the module.' },
    ],
  },
};
