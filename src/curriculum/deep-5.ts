// Deeper reading, batch 5. Merged into each lesson in index.ts.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_5: Record<string, LessonExtra> = {
  'brk-air-supply': {
    sections: [
      {
        h: 'Compressor duty cycle and oil passing',
        p: [
          'Duty cycle is the share of time the compressor spends pumping rather than unloaded. A compressor sized for a truck with normal air use spends most of its time unloaded. Leaks, air-hungry accessories such as air suspension on a trailer, air-operated doors or a tire inflation system, or a compressor that is too small for the vehicle, raise the duty cycle. A compressor that pumps most of the time runs hotter and passes more oil into the air system.',
          'All engine-lubricated compressors pass a little oil, and air dryers with coalescing elements are built to handle normal amounts. A large amount of oil at the tank drains, in the dryer purge or at valves usually means high duty cycle, a restricted compressor intake, a hot discharge line or a worn compressor. Fix leaks and check the intake and discharge line before replacing the compressor; a new one in the same conditions will pass oil too.',
        ],
      },
      {
        h: 'The discharge line',
        p: [
          'The line from the compressor to the dryer carries air that can be well over 300 °F. Its length and material are specified so that the air cools enough before the dryer for water vapor to condense and be removed, but not so much that water freezes in the line in winter. A line that is too short sends hot air to the dryer and shortens its life; one that runs low and collects water can freeze closed and stop air build-up.',
          'Carbon builds up inside discharge lines from oil cooking in the hot air. A restricted line raises compressor head pressure and temperature, makes more carbon, and can lead to oil passing or even a discharge line fire. Inspect the first section of the line for carbon at each dryer service, and replace it with the same type and length.',
        ],
      },
      {
        h: 'Air lines and fittings',
        p: [
          'Air brake lines are nylon tubing, rubber hose or steel, each built to DOT standards for air brake use and marked as such. Nylon tubing is often color-coded by circuit (for example green for primary, red for secondary, yellow or other colors for supply and parking), though colors vary by maker. Use only tubing and fittings marked for air brakes, of the same size as the original.',
          'Push-to-connect fittings need a square, clean tube end cut with a tube cutter, pushed in fully until it bottoms. Compression fittings use a sleeve and a tube insert in nylon tubing. Route lines away from exhaust heat, sharp edges and moving parts, and leave slack where they cross between frame and cab, engine or axle. Never tie an air line tightly to a harness or another line where they can rub through.',
        ],
      },
    ],
    terms: [
      { term: 'Duty cycle', def: 'The share of time a compressor spends pumping air rather than unloaded.' },
      { term: 'Discharge line', def: 'The line from the compressor to the air dryer, which cools the air before drying.' },
      { term: 'Push-to-connect fitting', def: 'An air fitting that grips a tube pushed fully into it, without tools.' },
    ],
    quiz: [
      { q: 'A truck has heavy oil at the tank drains and a new compressor was fitted a month ago. What should be checked?', choices: ['Air leaks and other causes of high duty cycle, intake restriction and the discharge line', 'Replace the compressor again', 'Change engine oil grade', 'Replace the governor only'], answer: 0, why: 'High duty cycle and hot or restricted air paths make any compressor pass more oil.' },
      { q: 'How should nylon air tubing be cut before inserting it in a push-to-connect fitting?', choices: ['Square and clean, with a tube cutter', 'At an angle with a knife', 'With side cutters', 'With a hacksaw'], answer: 0, why: 'A square, clean cut lets the tube seat fully and seal.' },
    ],
  },

  'eng-principles': {
    sections: [
      {
        h: 'Valve timing and combustion phases',
        p: [
          'Valves do not open and close exactly at top and bottom dead center. The intake valve opens a little before TDC and closes after BDC, using the momentum of the moving air to pack more into the cylinder. The exhaust valve opens before BDC on the power stroke, to let pressure start escaping, and closes after TDC. The period around TDC on the exhaust stroke when both valves are open is called overlap.',
          'Combustion in a diesel happens in phases. During the ignition delay, injected fuel mixes with hot air and heats up. Then the fuel that has collected burns very quickly (premixed combustion), causing a sharp rise in pressure that makes the familiar diesel knock. After that, fuel burns as fast as it is injected and mixes (controlled or diffusion combustion), and finally the last fuel burns out as the piston moves down. Pilot injections reduce the amount of fuel collected during the delay, which makes the engine quieter.',
        ],
      },
      {
        h: 'Getting air in: volumetric efficiency and boost',
        p: [
          'Volumetric efficiency compares the air that actually enters a cylinder with the cylinder\'s swept volume at outside conditions. A naturally aspirated engine fills its cylinders to somewhat less than 100 percent. A turbocharger compresses the intake air so that each cylinder takes in much more air mass, well over 100 percent, which allows more fuel to be burned cleanly and more power from the same displacement.',
          'Compressing air heats it, and hot air is less dense. The charge air cooler cools the boosted air to make it denser again and to lower combustion temperatures, which reduces NOx. At high altitude the air is thinner, so the turbo has to work harder to make the same air mass; engines may reduce power at altitude to protect the turbo from overspeeding.',
        ],
      },
      {
        h: 'Where the fuel energy goes',
        p: [
          'Only part of the energy in the fuel becomes work at the flywheel. The rest leaves as heat in the exhaust, heat into the coolant and oil, and heat radiated from the engine. Modern heavy-duty diesels reach a peak brake thermal efficiency in the mid-40 percent range, and research engines in programs such as the U.S. Department of Energy\'s SuperTruck have reached over 50 percent. Older engines were closer to 35 percent.',
          'This heat balance explains why cooling systems on heavy trucks are so large, and why exhaust heat is valuable: it drives the turbocharger and heats the aftertreatment system. It also shows why fuel economy improves when an engine runs at the speeds and loads where it is most efficient, which is the idea behind downsped drivetrains.',
        ],
      },
      {
        h: 'Two-stroke diesels',
        p: [
          'A two-stroke diesel completes a power cycle every revolution instead of every two. Instead of an intake stroke, a blower (and often a turbocharger) forces air into the cylinder through ports in the liner near the bottom of the stroke, sweeping exhaust out through exhaust valves in the head. This scavenging must be complete for clean combustion. Two-stroke diesels were common in trucks and buses for decades and are still used in some marine, rail and industrial engines, though highway trucks now use four-stroke engines because they are easier to make clean and efficient.',
        ],
      },
    ],
    terms: [
      { term: 'Valve overlap', def: 'The period near top dead center when both intake and exhaust valves are open.' },
      { term: 'Volumetric efficiency', def: 'The air actually drawn into a cylinder compared with its swept volume at outside conditions.' },
      { term: 'Brake thermal efficiency', def: 'The share of fuel energy that becomes work at the flywheel.' },
    ],
    quiz: [
      { q: 'What causes the sharp knock typical of diesel engines?', choices: ['Fuel that collects during the ignition delay burning all at once', 'Valve overlap', 'Turbocharger surge', 'Low compression'], answer: 0, why: 'The premixed fuel burns rapidly, raising pressure sharply; pilot injection reduces it.' },
      { q: 'Why is a charge air cooler used on a turbocharged engine?', choices: ['To make boosted air denser and lower combustion temperatures', 'To heat the intake air', 'To cool the turbo bearings', 'To clean the air'], answer: 0, why: 'Cooling the compressed air increases its density and reduces NOx formation.' },
    ],
  },

  'elec-sensors': {
    sections: [
      {
        h: 'Exhaust and aftertreatment sensors',
        p: [
          'Exhaust temperature sensors are usually resistance temperature detectors (RTDs), whose resistance rises with temperature, unlike the NTC thermistors used for coolant and oil. They sit before and after the diesel oxidation catalyst, the DPF and the SCR catalyst. Differential pressure sensors measure the pressure drop across the DPF to estimate soot load.',
          'NOx sensors are smart sensors with their own control module on the sensor harness. Each heats its ceramic element to a high temperature before it can measure, and reports NOx and oxygen levels over a CAN link. A NOx sensor that has not reached temperature reports "not available" rather than a reading, so check readings only after warm-up. Some engines also use particulate (soot) sensors after the DPF to detect a failed filter. Contamination from coolant, oil or DEF crystals can damage these sensors.',
        ],
      },
      {
        h: 'Simulating and substituting signals',
        p: [
          'A decade resistance box can stand in for a thermistor: unplug the sensor, connect the box, and dial in resistances that match known temperatures. If the controller reads the expected temperature, the wiring and controller are good and the sensor is the problem. A breakout box or breakout harness lets you measure signals at the controller connector while the circuit is working, without probing or damaging the terminals.',
          'Watching live data while wiggling the harness and connectors (a wiggle test) is one of the best ways to find intermittent faults. Have the data or a meter on screen, move each section of harness, and watch for the reading to jump or drop out. Never push large meter probes into a controller connector; use the correct test leads or a breakout harness.',
        ],
      },
      {
        h: 'Switch inputs with diagnostic resistors',
        p: [
          'A simple switch input cannot tell the controller the difference between an open switch and a broken wire. Some switches have built-in resistors so that the controller sees one voltage when the switch is open, another when it is closed, and a third, out-of-range value if the wire is open or shorted. That lets the controller set a circuit fault code instead of simply believing the switch is off.',
          'When a switch with diagnostic resistors is replaced with a plain switch, or the wiring is repaired with the resistor bypassed, the controller may set codes or refuse to use the input. Check the service information for the expected voltages in each switch position.',
        ],
      },
    ],
    terms: [
      { term: 'RTD', def: 'Resistance temperature detector: a sensor whose resistance rises with temperature, used for exhaust temperatures.' },
      { term: 'Decade box', def: 'A test box with selectable resistances used to simulate sensors.' },
      { term: 'Wiggle test', def: 'Moving the harness and connectors while watching live data to find intermittent faults.' },
    ],
    quiz: [
      { q: 'A NOx sensor reports "not available" right after a cold start. This is:', choices: ['Normal until the sensor heater reaches temperature', 'A failed sensor', 'A DEF quality fault', 'A wiring short'], answer: 0, why: 'NOx sensors must heat their elements before measuring.' },
      { q: 'A decade box dialed to a known resistance makes the controller show the expected temperature. This shows:', choices: ['The wiring and controller are good; suspect the sensor', 'The sensor is good', 'The controller has failed', 'Nothing useful'], answer: 0, why: 'Substituting a known signal tests everything except the sensor itself.' },
    ],
  },

  'eng-cooling': {
    sections: [
      {
        h: 'Thermostats and water pumps',
        p: [
          'The thermostat\'s start-to-open temperature is stamped on it. Test a suspect thermostat by heating it in water with a thermometer and watching when it opens and how far it opens at the full-open temperature. Many heavy-duty engines use two thermostats, and a stuck one can give either overheating (stuck closed) or an engine that will not warm up (stuck open). Always fit the correct seal, since a leaking thermostat seal lets coolant bypass the radiator.',
          'Water pumps have a weep hole below the shaft seal. A few drops or a stain there can be normal as the seal seats; a steady drip means the seal is failing. Check for bearing play by rocking the pulley, listen for bearing noise, and on removal look at the impeller for erosion from cavitation or corrosion, which reduces flow.',
        ],
      },
      {
        h: 'Fan drives',
        p: [
          'Most heavy trucks use a fan clutch: viscous clutches slip more or less depending on temperature, and on/off clutches (air- or electrically controlled) lock the fan to the drive or release it. The engine controller turns on an on/off fan when coolant, charge air or A/C pressure gets high, or when the engine brake is active on some trucks. Many trucks also have a manual fan switch or a fan override for testing.',
          'A fan stuck on wastes fuel and makes noise; a fan that will not engage causes overheating in slow traffic and on grades. Check the air supply or control signal to the fan clutch, the fan request status on the scan tool and, for viscous clutches, that the fan resists turning by hand when hot. Many trucks report fan speed through a sensor, which helps catch a slipping clutch.',
        ],
      },
      {
        h: 'Cavitation and coolant care',
        p: [
          'Engines with wet cylinder liners have coolant in contact with the outside of each liner. As the piston changes direction, the liner vibrates and creates tiny low-pressure bubbles in the coolant that collapse against the liner wall. Over time this pits the liner from the outside and can eventually make a hole into the cylinder. Heavy-duty coolants contain nitrite (and often molybdate) that form a protective film on the liner to prevent this.',
          'That is why heavy-duty engines need coolant made for them, with the right additive level maintained. Conventional coolants need supplemental coolant additive (SCA) added at intervals based on test results. Extended-life coolants need a one-time extender at a set interval. Mixing coolant types, or topping up with plain water for long periods, dilutes the protection. Keep the system topped up with the correct premixed coolant.',
        ],
      },
    ],
    terms: [
      { term: 'Weep hole', def: 'A small hole below a water pump seal that shows when the seal is leaking.' },
      { term: 'Liner cavitation', def: 'Pitting on the coolant side of a wet liner caused by collapsing bubbles from liner vibration.' },
      { term: 'Fan clutch', def: 'A device that connects the fan to its drive when cooling is needed.' },
    ],
    quiz: [
      { q: 'Why do heavy-duty coolants contain nitrite?', choices: ['To protect wet liners from cavitation pitting', 'To lower the freezing point', 'To color the coolant', 'To lubricate the water pump bearing'], answer: 0, why: 'Nitrite forms a protective layer that resists the damage from collapsing bubbles.' },
      { q: 'An on/off fan clutch will not engage and the engine overheats in traffic. First check:', choices: ['The fan request on the scan tool and the air or control signal to the clutch', 'The thermostat seal', 'The radiator cap', 'Coolant color'], answer: 0, why: 'Confirm the controller is requesting the fan and the clutch is receiving the command.' },
    ],
  },

  'pt-automatic': {
    sections: [
      {
        h: 'Stall testing and its limits',
        p: [
          'A stall test holds the output still (brakes applied, transmission in a drive range) and opens the throttle briefly to see what engine speed the torque converter allows. A low stall speed suggests the engine is not making full power or the converter stator clutch is slipping. A high stall speed suggests clutches slipping in the transmission. The test heats the fluid quickly and stresses the driveline.',
          'Many current transmission makers no longer recommend stall tests, or allow them only under strict limits on time and temperature, because the transmission controller can show clutch slip and converter performance directly. Check the maker\'s procedure before doing one, and never hold a stall longer than the stated time.',
        ],
      },
      {
        h: 'Reading transmission data',
        p: [
          'The transmission controller reports engine speed, turbine (input) speed, output speed, the commanded range and the range attained, sump temperature, and the pressure switch or solenoid status. Comparing turbine speed with output speed and the gear ratio shows whether a clutch is slipping. Comparing engine speed with turbine speed shows converter slip and whether the lockup clutch is applied.',
          'Many automatics also estimate remaining fluid life, filter life and clutch wear (often called prognostics) based on how the transmission has been used. These can be read on the shift selector or with the service tool, and fluid and filter changes can be scheduled from them instead of fixed intervals, as long as the approved fluid is used.',
        ],
      },
      {
        h: 'Coolers and contamination',
        p: [
          'Transmission fluid is cooled by an oil-to-coolant cooler, often mounted on the engine or in the radiator tank, sometimes with an additional air-to-oil cooler. A cooler that leaks internally mixes coolant into the transmission fluid, which damages clutch friction materials quickly and shows up as milky fluid. Glycol in the fluid is very harmful even in small amounts.',
          'After any internal transmission failure, the cooler and lines are full of debris. Flush them, or replace the cooler, before installing a rebuilt or replacement transmission, and fit any filter or cooler-return filter the maker requires. Debris washed back from an unflushed cooler is a common cause of early failure of a replacement transmission.',
        ],
      },
    ],
    terms: [
      { term: 'Stall speed', def: 'The engine speed reached with the output held still and full throttle applied in a drive range.' },
      { term: 'Turbine speed', def: 'The speed of the torque converter turbine, which drives the transmission input.' },
      { term: 'Prognostics', def: 'Controller estimates of remaining fluid life, filter life and clutch wear.' },
    ],
    quiz: [
      { q: 'Turbine speed divided by output speed does not match the commanded gear ratio. This indicates:', choices: ['A clutch is slipping', 'Normal torque converter slip', 'An engine power problem', 'A failed output speed sensor only'], answer: 0, why: 'In a fixed gear, input and output speeds must follow the gear ratio; a mismatch means slip.' },
      { q: 'Before installing a replacement transmission after an internal failure, you should:', choices: ['Flush or replace the cooler and lines', 'Only change the fluid', 'Replace the TCM', 'Do nothing extra'], answer: 0, why: 'Debris in the cooler and lines will wash into the new transmission.' },
    ],
  },

  'eng-diagnosis': {
    sections: [
      {
        h: 'Interpreting a leak-down test',
        p: [
          'A cylinder leak-down test fills a cylinder at TDC on its compression stroke with regulated shop air and measures how much leaks away. More useful than the percentage is where the air comes out. Air at the intake (through the air filter housing or intake) points to the intake valve. Air at the exhaust pipe points to the exhaust valve. Air at the crankcase breather or oil fill points to rings or liners. Bubbles in the coolant point to a head gasket, a cracked head or a leaking injector sleeve.',
          'Lock the crankshaft so the air pressure cannot turn it, and compare all cylinders, since a little leakage is normal and the comparison shows which cylinder is different.',
        ],
      },
      {
        h: 'Relative compression testing',
        p: [
          'Many service tools can run a relative compression test. With fuel injection disabled, the engine is cranked, and the controller measures how much the crankshaft slows down as each cylinder comes up on compression. A cylinder with low compression lets the crankshaft speed up instead. Some tools measure starter current instead, which rises as each cylinder compresses.',
          'Relative compression is quick and needs no disassembly, which makes it a good first check before removing injectors for a conventional compression test. A cylinder that shows low on relative compression and on a cutout test is likely a mechanical problem; one that is normal on relative compression but weak on cutout is more likely an injector or fuel delivery problem.',
        ],
      },
      {
        h: 'Using the engine\'s own records',
        p: [
          'Engine controllers keep a great deal of history: total and trip fuel use, idle time, time at each engine speed and load, overspeed events, hard braking events, engine protection events with snapshots, and maintenance counters. Many store a short data log around each fault. Reading these before a road test can show whether the complaint has a pattern, such as only happening at full load or after long idling.',
          'Injector trim codes, fueling corrections per cylinder, aftertreatment regeneration history and DPF ash load are all useful clues. Print or save the data at the start of the job so it is part of the repair record, and compare it after the repair.',
        ],
      },
    ],
    terms: [
      { term: 'Relative compression test', def: 'A test that compares cylinders\' compression by measuring crankshaft speed or starter current while cranking.' },
      { term: 'Engine history data', def: 'Records stored in the controller of use, events and faults over the engine\'s life.' },
    ],
    quiz: [
      { q: 'During a leak-down test, air is heard at the oil fill cap. The leak is most likely past:', choices: ['The rings or liner', 'The intake valve', 'The exhaust valve', 'The head gasket into coolant'], answer: 0, why: 'Air that reaches the crankcase escapes through the oil fill or breather, pointing to rings or liners.' },
      { q: 'A cylinder is normal on relative compression but weak on a cutout test. The likely cause is:', choices: ['An injector or fuel delivery problem', 'Worn rings', 'A burned valve', 'A head gasket leak'], answer: 0, why: 'Good compression with poor contribution points to fuel, not mechanical sealing.' },
    ],
  },

  'fasteners': {
    sections: [
      {
        h: 'Why fasteners loosen and break',
        p: [
          'A bolt keeps a joint tight by being stretched like a spring, pulling the parts together with its preload. As long as the preload is greater than the forces trying to separate the joint, the parts do not move relative to each other and the bolt sees only small changes in stress. If the preload is too low, the joint parts slip and the bolt sees large changing loads. That causes two kinds of failure: vibration loosening, where the nut gradually turns back, and fatigue, where a crack grows across the bolt with each load cycle until it snaps.',
          'Preload can also be lost after tightening. Paint, rust or a rough surface under a nut or bolt head crushes down (embedment), and gaskets compress. That is one reason why some joints, such as wheels and U-bolts, are re-torqued after a set distance.',
        ],
      },
      {
        h: 'Replacing fasteners correctly',
        list: [
          'Replace a fastener with the same size, thread pitch, length and grade or property class, never a lower grade.',
          'Use a nut of matching grade and the hardened washers the maker specifies, especially under nuts on soft or slotted surfaces.',
          'Get enough thread engagement: at least about one bolt diameter in steel and more in aluminum or cast iron.',
          'Do not reuse torque-to-yield bolts, prevailing-torque (locking) nuts where the maker says not to, or stretched or damaged fasteners.',
          'Clean threads and apply oil, anti-seize or threadlocker only as the specification says, since each changes the torque needed.',
          'Never replace a bolt with a longer one that bottoms in a blind hole, which leaves the joint loose however much torque is applied.',
        ],
        p: [],
      },
      {
        h: 'Metric property classes and pipe threads',
        p: [
          'Metric bolts are marked with a property class such as 8.8, 10.9 or 12.9. The first number times 100 is the approximate minimum tensile strength in megapascals; the second number is the yield strength as a fraction of tensile strength. So a class 10.9 bolt has a tensile strength of about 1,000 MPa and yields at about 90 percent of that. Higher classes are stronger but less tolerant of over-tightening and corrosion.',
          'Pipe threads such as NPT and NPTF are tapered, so they seal by wedging tighter as they are screwed in, with the help of a sealant on NPT threads. Do not overtighten tapered threads into aluminum or cast parts, which can crack. Never mix tapered pipe threads with straight threads, and use O-ring boss or other straight-thread fittings only with their correct seals.',
        ],
      },
    ],
    terms: [
      { term: 'Embedment', def: 'Loss of preload as surfaces under a fastener crush down after tightening.' },
      { term: 'Property class', def: 'The strength marking on metric bolts, such as 8.8 or 10.9.' },
      { term: 'Tapered pipe thread', def: 'A thread such as NPT that seals by wedging as it is tightened.' },
    ],
    quiz: [
      { q: 'What does the first number of a metric property class 10.9 tell you?', choices: ['Tensile strength is about 1,000 MPa', 'The bolt diameter is 10 mm', 'The thread pitch is 1.0 mm', 'The torque spec is 109 Nm'], answer: 0, why: 'First number × 100 gives approximate tensile strength in MPa.' },
      { q: 'Why does a bolt with too little preload fail by fatigue?', choices: ['The joint slips and the bolt sees large changing loads', 'It rusts faster', 'It stretches past yield', 'Its threads strip immediately'], answer: 0, why: 'Adequate preload keeps load changes in the bolt small; without it, each load cycle stresses the bolt heavily.' },
    ],
  },

  'eng-head': {
    sections: [
      {
        h: 'Removing and installing a cylinder head',
        p: [
          'Before removal, drain the coolant, remove the injectors where required, and loosen head bolts in the reverse of the tightening sequence. Heavy-duty heads are heavy: use a lifting bracket and hoist. Keep the old gasket and look at it for clues: burned-through areas between cylinders, coolant or oil tracks, or signs of fretting point to the cause of the failure.',
          'Clean the gasket surfaces with scrapers and solvents the maker approves. Avoid abrasive discs on the deck and head, which remove metal unevenly and leave grit in oil and coolant passages. Check the head and deck for flatness with a straightedge and feeler gauges, and on wet-liner engines measure liner protrusion above the deck at several points. Use new head bolts if the maker requires it or if they exceed the maximum length, install the gasket as supplied (usually dry), and tighten in sequence and steps, including any angle steps.',
        ],
      },
      {
        h: 'Injector sleeves',
        p: [
          'On many engines the injector sits in a thin sleeve (cup) pressed or threaded into the head, sealing the coolant passage around the injector from the combustion chamber. A leaking or cracked sleeve can push combustion gas into the coolant (bubbles, coolant loss, pressurized coolant system) or let coolant into the cylinder (white smoke, coolant loss with no external leak).',
          'Pressure testing the cooling system with the injectors removed, or a leak-down test with the injector in place, helps find a leaking sleeve. Replacing a sleeve takes special tools to remove the old one, clean the bore, install the new sleeve and form or seal it so it is leak-free, so follow the maker\'s procedure closely and pressure test afterward.',
        ],
      },
      {
        h: 'Valve train wear',
        p: [
          'Check the valve train when setting lash. Look for worn rocker arm tips and rocker shaft bushings, worn or cocked valve bridges (crossheads) on four-valve engines, bent push rods, and cam follower or roller wear. A valve bridge that is not level presses one valve harder than the other and can lead to a burned valve or a broken bridge guide.',
          'Valve lash that grows quickly between adjustments often points to wear somewhere in the train, while lash that closes up points to valve recession into the seat. Track lash readings at each adjustment; a cylinder whose lash keeps changing is a cylinder to watch.',
        ],
      },
    ],
    terms: [
      { term: 'Liner protrusion', def: 'How far a wet liner flange stands above the block deck, which sets the head gasket clamp.' },
      { term: 'Valve recession', def: 'A valve sinking into its seat as the seat wears, which reduces valve lash.' },
    ],
    quiz: [
      { q: 'Why avoid abrasive discs on a cylinder head deck?', choices: ['They remove metal unevenly and leave grit in passages', 'They are too slow', 'They leave the surface too smooth', 'They are not allowed by OSHA'], answer: 0, why: 'Uneven material removal affects gasket sealing, and grit damages bearings and pumps.' },
      { q: 'An engine shows coolant loss, no external leak and white smoke. One cause to check is:', choices: ['A leaking injector sleeve', 'A loose fan belt', 'A worn valve bridge', 'Low oil pressure'], answer: 0, why: 'A cracked or leaking sleeve can let coolant into the cylinder.' },
    ],
  },

  'eng-overhaul': {
    sections: [
      {
        h: 'Block inspection',
        p: [
          'After the block is stripped and cleaned (by hot tank, spray washer or thermal cleaning, as appropriate for the material), inspect it for cracks with dye penetrant or magnetic particle testing, especially around main bearing webs, liner counterbores and head bolt bosses. Check the deck for flatness, the liner counterbore depth and condition, the main bearing bore alignment and size with the caps torqued, and the camshaft bushing bores.',
          'Counterbore damage, often from liner movement or corrosion, is repaired by machining and fitting shims or inserts using the maker\'s tools. Main bore misalignment requires line boring. Find all of these before buying parts, since a block that needs too much work may be better replaced.',
        ],
      },
      {
        h: 'Parts and kits',
        p: [
          'Overhaul parts usually come as kits: in-frame kits with pistons, liners, rings, bearings and gaskets, and out-of-frame kits with more. Bearings come in standard and undersize (for reground crankshafts), marked on their backs, and pistons and liners may come in matched sets. Use the parts the measurements call for, not just the standard kit.',
          'Remanufactured exchange components (crankshafts, heads, turbos, injectors and whole engines) are rebuilt to specification and sold with a core charge refunded when the old part is returned in rebuildable condition. Protect cores from damage and corrosion: a cracked or rusted core can lose its refund.',
        ],
      },
      {
        h: 'Testing after an overhaul',
        p: [
          'Before first start, prime the lubrication system so the bearings have oil before cranking, prime the fuel system and check all fluid levels. Run the engine at the speeds the maker specifies during the first minutes, check for leaks, and confirm oil pressure, coolant temperature and blowby are normal.',
          'Many shops test an overhauled engine on a dynamometer (engine or chassis) following a break-in schedule that loads the engine in steps. This seats the rings and confirms that power, fuel rate, boost and blowby are within spec before the truck goes back to work. Without a dyno, follow the maker\'s road break-in instructions, which usually call for varying load and speed and avoiding long idling.',
        ],
      },
    ],
    terms: [
      { term: 'Counterbore', def: 'The machined step in the block that supports a wet liner\'s flange.' },
      { term: 'Core charge', def: 'A deposit on an exchange part, refunded when the old rebuildable part is returned.' },
      { term: 'Dynamometer', def: 'A machine that loads an engine to measure power and allow controlled break-in.' },
    ],
    quiz: [
      { q: 'Why should the oil system be primed before first start after an overhaul?', choices: ['So the bearings have oil before the engine turns', 'To check the oil level only', 'To warm the oil', 'To clean the filter'], answer: 0, why: 'Dry bearings can be damaged in the first seconds of running.' },
      { q: 'Undersize bearings are used when:', choices: ['The crankshaft journals have been reground smaller', 'The block bores are oversize', 'The engine runs hot', 'The oil pressure is high'], answer: 0, why: 'Regrinding reduces journal diameter, so thicker (undersize) bearings restore the clearance.' },
    ],
  },

  'elec-diagrams': {
    sections: [
      {
        h: 'Ground paths',
        p: [
          'Many truck circuits use the frame as the return path, with ground straps connecting the engine, cab and batteries to the frame. Others, especially for controllers and sensors, use dedicated ground wires back to a ground stud or the battery, and some trucks use an insulated (isolated) ground system with no chassis return at all. Read the diagram to see which applies to the circuit you are testing.',
          'A missing or corroded engine ground strap forces starter and alternator current to find another way back to the battery: through throttle cables, transmission cooler lines, braided fuel lines or the shields of sensor wires. Those paths are not built for hundreds of amps and can burn or fail. Whenever you see a burned cable, line or shield that should never carry current, check the main ground straps.',
        ],
      },
      {
        h: 'Catching intermittent faults with a scope',
        p: [
          'A multimeter updates a few times a second and can miss a dropout that lasts only a fraction of a second. A lab scope or graphing meter records the voltage continuously and can be set to trigger and hold the screen when the signal drops below a threshold. Connect it to the suspect circuit, set the trigger, and drive or wiggle the harness until the fault happens.',
          'Some scopes and scan tools can record for long periods and mark the moment the driver presses a button or a code sets. A brief drop in a sensor\'s reference voltage, a ground that bounces when the cab moves, or a noise spike from an unsuppressed relay are all faults that show up clearly on a scope trace and almost never on a meter.',
        ],
      },
      {
        h: 'Recording what you found',
        p: [
          'Write down the circuit number, the location of the fault (for example, "chafed through at the frame crossmember behind the left fuel tank"), the readings before and after the repair, and the repair method. This lets another technician find the repair later, supports warranty claims, and helps the fleet spot repeat problems in the same harness location across many trucks.',
        ],
      },
    ],
    terms: [
      { term: 'Ground strap', def: 'A heavy braided or cable connection between the engine, cab, frame and batteries.' },
      { term: 'Trigger', def: 'A scope setting that captures the waveform when the signal crosses a set level.' },
    ],
    quiz: [
      { q: 'A throttle cable or braided fuel line shows burn marks. Check:', choices: ['The main engine ground straps', 'The fuel filter', 'The throttle position sensor', 'Tire pressure'], answer: 0, why: 'Starter or alternator current takes other paths when the main ground is missing or corroded.' },
      { q: 'Why use a scope instead of a meter for a dropout lasting a fraction of a second?', choices: ['A meter updates too slowly to catch it', 'Scopes are cheaper', 'Meters cannot measure DC', 'Scopes do not need ground'], answer: 0, why: 'A scope records continuously and can trigger on the dropout.' },
    ],
  },

  'eng-coldstart': {
    sections: [
      {
        h: 'Warm-up and idle strategies',
        p: [
          'Cold diesels warm up slowly at idle because they burn so little fuel there. Engine controllers use several strategies to speed warm-up and protect the aftertreatment: raising idle speed when coolant is cold, closing the VGT vanes or an exhaust throttle to load the engine, and adjusting injection timing to reduce white smoke. These are normal and may make the engine sound different for the first minutes.',
          'Long idling in cold weather is hard on an engine: it can cause fuel and soot to build up in the oil and exhaust (wet stacking) and loads the DPF with soot. Idle shutdown timers stop the engine after a set time, but many have temperature overrides that keep the engine running in extreme cold. Fleets set these parameters to balance fuel use, emissions and driver comfort.',
        ],
      },
      {
        h: 'Practical winter routines',
        list: [
          'Plug in block heaters a few hours before starting rather than overnight, unless it is extremely cold; a few hours brings most of the benefit with far less electricity.',
          'Keep fuel tanks full to reduce condensation, and drain fuel-water separators daily.',
          'Keep batteries charged; a fully charged battery has much more cranking power in the cold and will not freeze.',
          'Use winter-blend fuel early in the season, before the first deep cold.',
          'Park out of the wind when possible, and point the front of the truck away from it.',
          'Let the engine idle briefly to build oil pressure before driving, then drive gently until it reaches temperature, which warms it faster than idling.',
        ],
        p: [],
      },
      {
        h: 'After a gelling no-start',
        p: [
          'When fuel has gelled, warming the truck is only the start. Wax blocks the fuel filters and may remain in the lines and pump screens. Replace the fuel filters, then prime the fuel system following the maker\'s procedure, since air will have entered while the system was starved. Check for air in the system with a clear test line if the engine runs rough after starting.',
          'Find out why it gelled: summer fuel in winter, a failed fuel heater, a tank filled in a warmer region, or water in the fuel freezing. Treat the remaining fuel with an anti-gel additive suited to the temperature, or replace it with winter fuel, so the problem does not return the next night.',
        ],
      },
    ],
    terms: [
      { term: 'Wet stacking', def: 'Unburned fuel and soot building up in the exhaust and oil from long light-load operation.' },
      { term: 'Idle shutdown timer', def: 'A controller setting that stops the engine after a set time at idle.' },
    ],
    quiz: [
      { q: 'Why does a cold engine warm up faster when driven gently than at idle?', choices: ['It burns more fuel under load, producing more heat', 'The fan stops at speed', 'Idle disables the thermostat', 'It does not; idle is faster'], answer: 0, why: 'At idle a diesel burns very little fuel; light driving produces more heat.' },
      { q: 'After warming a gelled truck enough to thaw the fuel, what should be done next?', choices: ['Replace the fuel filters and prime the system', 'Start and drive immediately', 'Add engine oil', 'Bleed the brakes'], answer: 0, why: 'Wax remains in the filters and air entered the system; both must be dealt with.' },
    ],
  },

  'eng-electronics': {
    sections: [
      {
        h: 'Accelerator pedal sensors',
        p: [
          'Because the throttle has no mechanical link to the injection system, the accelerator pedal sensor must be very reliable. Most pedals use two independent position sensors, or a sensor plus an idle validation switch, so the controller can check that the readings agree. If they disagree, the controller sets a code and limits the engine to idle or a reduced speed, because it cannot tell what the driver wants.',
          'Diagnose pedal codes by watching both signals on the scan tool while pressing the pedal slowly through its full travel. Both should change smoothly and in step. A dead spot, a jump or a disagreement points to a worn pedal sensor or a wiring fault. Many pedals are replaced as a complete assembly.',
        ],
      },
      {
        h: 'Engine speed and timing sensors',
        p: [
          'The controller uses a crankshaft position sensor and a camshaft position sensor, reading teeth or notches on a wheel, to know engine speed, crankshaft position and which stroke each cylinder is on. Injection timing depends on these signals. Many engines can run on one sensor if the other fails, often with a longer crank time or reduced performance, and set a code.',
          'After timing gear work or sensor replacement, a cam-crank correlation code means the two signals do not line up as expected. Check the sensor air gap and mounting, the tone wheel for damage and the timing marks before suspecting the controller. Magnetic sensors pick up metal debris that weakens the signal, so clean the tip when removed.',
        ],
      },
      {
        h: 'Logging data on a road test',
        p: [
          'Many complaints happen only under certain conditions: loaded, on a grade, after an hour of driving. A data log records chosen parameters (such as engine speed, load, boost, rail pressure, fuel rate, coolant temperature and vehicle speed) many times per second while the truck is driven. Afterwards, graph the values together and look at what changed just before the complaint occurred.',
          'Choose parameters that relate to the complaint, so the log is not swamped with data. Mark the moment of the complaint if the tool allows it. Logs from before and after a repair, under the same conditions, are good evidence that the repair worked.',
        ],
      },
    ],
    terms: [
      { term: 'Idle validation switch', def: 'A switch in the pedal assembly that confirms the pedal is at rest, used to check the position sensor.' },
      { term: 'Data log', def: 'A recording of chosen parameters during operation, for later graphing and analysis.' },
    ],
    quiz: [
      { q: 'The two accelerator pedal position signals disagree. What does the controller usually do?', choices: ['Set a code and limit the engine to idle or reduced speed', 'Ignore it', 'Use the higher reading', 'Shut the engine off immediately'], answer: 0, why: 'When it cannot trust the driver\'s request, it limits power for safety.' },
      { q: 'After replacing the timing gears, a cam-crank correlation code sets. Check first:', choices: ['Timing marks, sensor air gaps and tone wheels', 'Replace the ECM', 'Fuel filter', 'Battery voltage only'], answer: 0, why: 'The code means the two signals do not line up; mechanical timing and sensor setup are the likely causes.' },
    ],
  },
};
