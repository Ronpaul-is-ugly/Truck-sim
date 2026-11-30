// Deeper reading for the thinnest lessons, batch 1 (part A). Each entry adds sections, and sometimes terms and quiz
// questions, to an existing lesson; index.ts merges them in. Original writing from the public sources cited.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_1A: Record<string, LessonExtra> = {
  'elec-charging': {
    sections: [
      {
        h: 'Brushed and brushless alternators',
        p: [
          'In a brushed alternator, current reaches the spinning field winding through two carbon brushes riding on copper slip rings. The brushes and rings wear, and worn brushes cause intermittent or no output. Many heavy-duty alternators are brushless instead: the field coil is bolted to the housing and does not turn, and the rotor is a pair of interlocking claw-pole pieces that carry the magnetic field around without any sliding contact. With no brushes to wear, the bearings become the main wear item.',
          'Output depends on speed. An alternator rated at 160 A or 200 A gives that current only at its rated shaft speed, and far less at engine idle. The pulley ratio (commonly around 3:1 or more, alternator to engine) is chosen so that the alternator turns fast enough at idle to carry the truck\'s base loads. Output also falls as the alternator gets hot, which is why ratings are quoted at a stated temperature and why a blocked cooling fan or air path costs output.',
          'Mounting is either a hinge (two-ear) mount or a flat pad mount. When replacing an alternator, match the mount, the pulley size and groove count, the rotation, the output rating and the regulator type (internal, external or remote sense). A unit with the wrong pulley can be under-driven at idle or over-speeded at governed speed.',
        ],
      },
      {
        h: 'Electrical load analysis',
        p: [
          'An alternator only keeps the batteries charged if it produces more current than the truck is using. Load analysis adds up every load that can be on at once and compares it with the alternator\'s output at the speed the truck actually runs. The loads that matter most are the ones that run at idle: headlamps and marker lamps, the HVAC blower, heated mirrors and seats, the fuel heater, the engine and aftertreatment controllers, and in a sleeper, the refrigerator, inverter loads and electronics.',
          'Example: a sleeper tractor idling at night draws 25 A for lighting, 20 A for the blower, 15 A for electronics and 40 A through an inverter for a microwave and a laptop, a total of 100 A. If the alternator makes 80 A at 700 rpm idle, the batteries supply the missing 20 A and slowly discharge even with the engine running. The fixes are to raise the idle speed, fit an alternator with better low-speed output or a smaller pulley within the maker\'s limits, or move hotel loads to an APU or battery system.',
          'Clamp an inductive ammeter around the battery cables with the engine running and normal loads on. Current flowing out of the batteries with the engine running means the charging system cannot keep up, whatever the alternator\'s nameplate says.',
        ],
      },
      {
        h: 'Low-voltage disconnects and battery protection',
        p: [
          'Trucks that run sleeper loads with the engine off often have a low-voltage disconnect (LVD). It watches battery voltage and, when it falls to a set point (often around 12.2 V on a 12 V system), it opens a relay and drops non-essential loads so that enough charge remains to crank the engine. Many trucks now use a separate deep-cycle house battery bank for hotel loads, isolated from the starting batteries by a relay or battery isolator so the cranking batteries stay full.',
          'When a driver complains that the refrigerator or inverter "keeps shutting off", check whether the LVD is doing its job before chasing a fault: weak batteries, heavy loads or a charging system that never fully recharges the batteries will trip it every night. Some newer trucks let the engine or body controller set the charging voltage over the data link, raising it to recover the batteries and lowering it to save fuel. On those trucks, a scan tool may be needed to see the commanded voltage.',
        ],
      },
      {
        h: 'Drive belts, pulleys and wiring at the alternator',
        p: [
          'A slipping belt looks like a failed alternator: low or unsteady output, often with a squeal on start-up or when loads switch on. Check belt condition and tension, the automatic tensioner\'s arm travel and damping, and pulley alignment. Some alternators use an overrunning or decoupling pulley that lets the alternator rotor freewheel when the engine slows suddenly; a failed decoupler can cause belt chirp and tensioner flutter.',
          'Listen to the alternator with a stethoscope for bearing noise. Check the output (B+) terminal nut, boot and cable. A loose B+ connection gets hot, raises voltage drop and can start a fire, because the alternator output cable is often only protected by a fusible link or not fused at all at the alternator end. Torque terminal nuts to spec rather than "tight", since the studs are small and easily stripped.',
        ],
      },
    ],
    terms: [
      { term: 'Brushless alternator', def: 'An alternator with a stationary field coil and a claw-pole rotor, so no brushes or slip rings carry field current.' },
      { term: 'Low-voltage disconnect (LVD)', def: 'A device that drops non-essential loads when battery voltage falls to a set point, protecting enough charge to crank the engine.' },
      { term: 'Load analysis', def: 'Adding up the electrical loads that can run at once and comparing them with alternator output at the speeds the truck actually runs.' },
    ],
    quiz: [
      { q: 'A sleeper truck at idle draws 100 A of loads and its alternator makes 80 A at idle. What happens?', choices: ['The batteries make up the 20 A difference and slowly discharge', 'The alternator overheats and shuts down', 'The regulator raises voltage to cover the load', 'Nothing, because alternator rating is at full speed'], answer: 0, why: 'When loads exceed alternator output at that speed, the difference comes from the batteries, even with the engine running.' },
      { q: 'What is the main wear item in a brushless alternator?', choices: ['The bearings', 'The brushes', 'The slip rings', 'The rectifier diodes'], answer: 0, why: 'With no brushes or slip rings, the bearings are the parts that wear in normal service.' },
    ],
  },

  'brk-hydraulic': {
    sources: ['fmvss-105'],
    sections: [
      {
        h: 'Master cylinder construction and split circuits',
        p: [
          'FMVSS 105 requires hydraulic brake systems to be split so that a leak in one part of the system still leaves the driver with partial braking, and to warn the driver when a circuit loses pressure or fluid. A tandem master cylinder does this with two pistons in one bore: the primary piston, pushed by the pedal rod, pressurizes one circuit and pushes fluid against the secondary piston, which pressurizes the other. On trucks the split is almost always front axle and rear axle.',
          'Each piston has a small compensating port in front of its cup seal when released. The port lets fluid move between the reservoir and the circuit as the fluid heats, cools and as the linings wear. If the pushrod is adjusted too long or the pedal does not return fully, the cup covers the port, pressure is trapped as the fluid warms, and the brakes drag and eventually lock. A brake warning switch (a pressure differential valve between the circuits, a reservoir level float, or both) turns on the red brake lamp.',
          'Bench bleed a replacement master cylinder before installing it: clamp it level in a vise, fit bleeder tubes from the outlets back into the reservoir, and stroke the pistons until no bubbles appear. Installing a dry master cylinder can leave air trapped that is very hard to bleed out on the truck.',
        ],
      },
      {
        h: 'Calipers, wheel cylinders and drum brakes',
        p: [
          'Medium-duty disc brakes use either fixed calipers, with pistons on both sides of the rotor, or floating (sliding) calipers, with pistons on the inboard side only; the caliper body slides on pins or rails to pull the outboard pad against the rotor. The square-cut piston seal deforms slightly as the piston moves out, then springs back and pulls the piston back a few thousandths of an inch when pressure is released. As pads wear, the piston slides through the seal and the brake stays adjusted on its own.',
          'Sliding calipers depend on clean, lubricated slides. Corroded or dry slides cause uneven pad wear (inboard pad worn much more than outboard, or tapered wear), pulling and drag. Clean the slides and lubricate them with the high-temperature grease specified, and replace boots that are torn.',
          'Hydraulic drum brakes use a wheel cylinder with two pistons that push the shoes against the drum. Leading-trailing designs use one anchor; duo-servo designs let the primary shoe drive the secondary shoe into the drum for more self-energizing force. Self-adjusters (star wheels or ratchets) take up wear as the brakes are applied, usually in reverse or during parking brake use; a seized adjuster gives a low pedal and long stops.',
        ],
      },
      {
        h: 'Pulls, drag and contaminated fluid',
        p: [
          'A brake pull is caused by one side braking harder or softer than the other. Common causes are a seized caliper piston or slide, linings soaked with grease or fluid, mismatched or glazed linings, a restricted brake hose (the inner liner can collapse and act like a check valve, so the caliper applies but releases slowly), and non-brake causes such as uneven tire pressure, alignment or a loose suspension part. Swapping the front tires side to side and road testing again separates tire pull from brake pull.',
          'Glycol brake fluid and mineral oil must never mix. The rubber seals in a brake system are made for glycol fluid and swell when contaminated with petroleum products such as engine oil, power steering fluid or the wrong fluid added by mistake. Swollen seals cover compensating ports and stick in their bores, causing drag and lockup. If fluid is contaminated, the fix is to replace every rubber part that touched it and flush the lines, not just bleed the system. Hydro-Boost units are the exception that proves the rule: they run on power steering fluid and must never get brake fluid.',
        ],
      },
      {
        h: 'Hydraulic ABS',
        p: [
          'FMVSS 105 requires antilock brakes on hydraulically braked trucks over 10,000 lb GVWR built since March 1999. A hydraulic ABS modulator sits between the master cylinder and the wheels. For each controlled channel it has an isolation (hold) valve that blocks more pressure from reaching the wheel and a dump (release) valve that lets fluid out to a low-pressure accumulator, plus a pump that returns that fluid to the master cylinder side. Wheel speed sensors tell the controller when a wheel is about to lock.',
          'Air can be trapped inside the modulator\'s valves. After opening the hydraulic system near the modulator, or replacing it, many makers call for an automated bleed: the scan tool cycles the pump and valves while the system is bled in the normal sequence. A pedal that is firm before an ABS stop and spongy after it is a clue that air was trapped in the modulator and released during the stop.',
        ],
      },
    ],
    terms: [
      { term: 'Compensating port', def: 'A small hole in front of each master cylinder piston seal that lets fluid move between the reservoir and the circuit when the brakes are released.' },
      { term: 'Floating caliper', def: 'A caliper with pistons on one side only that slides on pins or rails to apply the opposite pad.' },
    ],
    quiz: [
      { q: 'A master cylinder pushrod is adjusted too long. What symptom results?', choices: ['Brakes drag and can lock as the fluid warms', 'A low pedal', 'A spongy pedal', 'The ABS lamp stays on'], answer: 0, why: 'The piston cup covers the compensating port, trapping pressure that rises as the fluid heats, so the brakes drag.' },
      { q: 'Engine oil was accidentally poured into a brake fluid reservoir. The correct repair is:', choices: ['Replace the rubber parts that touched the fluid and flush the system', 'Bleed the brakes until the fluid looks clear', 'Add DOT 5 fluid to dilute it', 'Drive the truck to burn it off'], answer: 0, why: 'Petroleum swells the seals made for glycol fluid. Bleeding does not fix swollen seals; contaminated parts must be replaced and the lines flushed.' },
    ],
  },

  'hvac-service': {
    sections: [
      {
        h: 'The performance test',
        p: [
          'A performance test checks how well the system cools under set, repeatable conditions, so that readings can be compared with the maker\'s chart. A typical setup: engine at about 1,500 rpm, A/C on maximum, recirculation on, blower on high, doors closed with a window cracked or doors open as the maker specifies, and a fan in front of the truck if it is stationary in a hot shop. Let the system stabilize for at least five minutes.',
          'Record ambient temperature, relative humidity, the high and low side pressures, and the center vent outlet temperature with a probe thermometer. High humidity loads the evaporator with moisture to condense, so outlet temperatures and pressures both run higher on humid days; a system that looks marginal at 90% humidity may be healthy. Record the readings on the repair order so the next technician has a baseline.',
        ],
      },
      {
        h: 'Air and moisture in the system',
        p: [
          'Air is a non-condensable gas. It collects in the condenser, takes up space the refrigerant needs to condense, and raises high-side pressure and outlet temperature. One check: with the engine off and the system at the same temperature as the shop for several hours, the static pressure should match the refrigerant\'s pressure-temperature chart for that temperature. A noticeably higher static pressure suggests air. The cure is to recover, evacuate and recharge by weight.',
          'Moisture reacts with refrigerant and oil to form acids that attack metal parts and seals. Free water can also freeze at the expansion valve or orifice tube: the system cools for a few minutes, then the low side drops toward vacuum and cooling stops, and it recovers after the ice melts with the system off. Moisture contamination calls for replacing the receiver-drier or accumulator and a long, deep evacuation. A system left open to the air for more than a short time should get a new drier.',
        ],
      },
      {
        h: 'Compressor oil',
        p: [
          'Refrigerant carries oil around the system to lubricate the compressor. Most R-134a and R-1234yf systems use PAG (polyalkylene glycol) oil in the viscosity grade the compressor maker specifies. Electrically driven compressors (on battery-electric trucks and some idle-reduction systems) often use POE oil, because PAG can conduct electricity and harm the motor windings. Use only the oil specified, never mineral oil in an R-134a system.',
          'PAG oil is very hygroscopic: it pulls moisture from the air. Keep containers sealed and buy small bottles. When a component is replaced, oil comes out with it, so the maker gives a quantity to add for each part (compressor, condenser, evaporator, drier). The recovery machine also measures oil removed during recovery so it can be replaced. Too little oil wears the compressor; too much coats the inside of the heat exchangers and reduces cooling.',
        ],
      },
      {
        h: 'Refrigerant identity, R-1234yf and sealants',
        p: [
          'Before connecting a recovery machine to an unknown system, test the refrigerant with an identifier. A system charged with the wrong refrigerant, a blend or a hydrocarbon will contaminate the machine\'s whole tank. Contaminated refrigerant goes into a separate recovery cylinder for disposal. Many shops also screen for leak sealant, which can clog the machine\'s filters and valves.',
          'Most heavy trucks still use R-134a, but newer light and medium vehicles increasingly use R-1234yf, which has a global warming potential near 1 compared with about 1,430 for R-134a. R-1234yf is classed as mildly flammable (A2L), uses different service fittings so it cannot be mixed up with R-134a, and needs its own service equipment built to SAE J2843. Never put R-134a into an R-1234yf system or the reverse.',
        ],
      },
      {
        h: 'Replacing components',
        list: [
          'Recover the refrigerant first and note how much came out: a nearly empty system means a leak to find.',
          'Cap open lines and ports immediately to keep moisture and dirt out.',
          'Use new O-rings of the correct material, lubricated with the oil the maker specifies, and torque fittings to spec.',
          'Add the specified oil for each part replaced.',
          'Replace the receiver-drier or accumulator when the maker requires it, and always after a compressor failure or when the system was left open.',
          'After a compressor failure that put debris in the system, flush the lines and evaporator, replace the condenser if it is a parallel-flow type that cannot be flushed, and fit an in-line filter if recommended.',
          'Evacuate, hold the vacuum to check for leaks, charge by weight and run a performance test.',
        ],
        p: ['A compressor replaced without cleaning out the debris from the one that failed will usually fail again quickly. Follow the compressor maker\'s warranty requirements, which often specify exactly which parts must be replaced or flushed.'],
      },
    ],
    terms: [
      { term: 'Non-condensable gas', def: 'Air or another gas in the system that will not condense in the condenser, raising high-side pressure.' },
      { term: 'PAG oil', def: 'Polyalkylene glycol, the synthetic compressor oil used in most R-134a and R-1234yf systems. Strongly hygroscopic.' },
      { term: 'Refrigerant identifier', def: 'A tester that confirms the type and purity of refrigerant in a system before recovery.' },
    ],
    quiz: [
      { q: 'A system cools for a few minutes, then the low side drops toward vacuum and cooling stops. After sitting off, it works again. Likely cause:', choices: ['Moisture freezing at the expansion device', 'Overcharge', 'A slipping compressor clutch', 'A blocked condenser'], answer: 0, why: 'Water freezes at the expansion valve or orifice and blocks flow, then melts when the system is off. Replace the drier and evacuate thoroughly.' },
      { q: 'Why should a refrigerant identifier be used before recovery?', choices: ['So a wrong or mixed refrigerant does not contaminate the recovery machine', 'To measure the amount of oil', 'To find leaks', 'It is required only for R-12'], answer: 0, why: 'Recovering an unknown or mixed refrigerant into the machine contaminates its whole supply.' },
    ],
  },

  'dt-driveshaft': {
    sections: [
      {
        h: 'Driveshaft construction and critical speed',
        p: [
          'A heavy-duty driveshaft is a steel or aluminum tube with a welded yoke at one end and a slip yoke and splined stub at the other. U-joints are sized by series: common heavy-duty series such as 1710, 1760 and 1810 step up in cross size and torque capacity, and parts from one series do not fit another. Yokes are full-round (the bearing cups press into bores) or half-round (the cups sit in a half-bore and are held by bearing straps or caps and bolts).',
          'Every shaft has a critical speed, at which it starts to whip like a skipping rope. Critical speed falls as the shaft gets longer and rises with tube diameter. That is why long wheelbase trucks use two- or three-piece drivelines joined by center (midship) bearings, and why a replacement tube must be the same diameter and wall thickness as the original. A shaft that is too long for its diameter can vibrate badly and fail.',
        ],
      },
      {
        h: 'Multi-piece drivelines and center bearings',
        p: [
          'A center bearing is a sealed ball bearing held in a rubber cushion, bolted to a frame crossmember. The rubber isolates vibration and lets the bearing move slightly. Inspect it for cracked, separated or oil-soaked rubber, a rough or noisy bearing, and loose mounting bolts. A failed cushion lets the shaft drop and changes the joint angles.',
          'On a multi-piece driveline, the shaft between the transmission and the center bearing (the coupling shaft) should line up closely with the transmission output, and the center bearing height sets the angles of the rear shaft. Makers set this with shims between the bearing bracket and the crossmember. Change the shims only to correct a measured angle, and re-measure all angles after any change to ride height, suspension or engine mounts.',
        ],
      },
      {
        h: 'Removal and installation',
        list: [
          'Chock the wheels. On a truck whose only parking brake is a driveline brake on the transmission, removing the driveshaft leaves nothing holding the truck.',
          'Mark the shaft, yokes and slip joint so phasing and balance are kept on reassembly.',
          'Support the shaft before removing the last fasteners; a heavy shaft can fall and injure.',
          'Tape the bearing cups to the cross so they do not fall off and lose needles.',
          'Inspect yoke ears and bearing bores, splines and the slip yoke seal before reinstalling.',
          'Use new bearing strap or cap bolts where the maker calls for them, and torque to spec.',
          'Grease the U-joints and slip yoke after installation and road test for vibration.',
        ],
        p: ['Loose strap or cap bolts let the bearing cup move, wear the yoke and can let the shaft come out at speed. A dropped driveshaft can vault the truck, cut air and fuel lines, or come through the cab floor, which is why some vocational and bus applications use driveshaft guard loops.'],
      },
      {
        h: 'Reading U-joint failures',
        p: [
          'Most U-joint failures come back to lubrication, angles or overload. A joint that was not greased often shows dry, darkened trunnions and a fine reddish rust dust around the bearing seals. True brinelling (dents in the trunnion matching the needle rollers) comes from overload or shock loads. Spalling or flaking on the trunnion is fatigue, made worse by high angles or lost lubricant. End galling at the end of the trunnion shows thrust overload or poor lubrication.',
          'A working angle that is almost zero lets the needles sit in one place under load, so the trunnion wears grooves in a pattern sometimes called false brinelling. That is why makers ask for a small minimum operating angle. When you replace a failed joint, find and fix the cause: check the angles, the grease interval, the yoke condition and whether the truck is overloaded.',
          'A clunk when taking up drive or changing from drive to coast points to slack in the U-joints or worn slip yoke splines. Squeaking that changes with road speed is often a dry U-joint. Vibration that appears at a particular road speed and goes away when the driver lifts off the throttle is typical of incorrect joint angles.',
        ],
      },
    ],
    terms: [
      { term: 'Critical speed', def: 'The shaft speed at which a driveshaft starts to whip; it falls as length increases and rises with tube diameter.' },
      { term: 'Center bearing', def: 'A rubber-mounted support bearing that carries a multi-piece driveline at a frame crossmember.' },
      { term: 'Coupling shaft', def: 'The forward shaft of a multi-piece driveline, between the transmission and the center bearing.' },
    ],
    quiz: [
      { q: 'Why do long-wheelbase trucks use multi-piece drivelines with center bearings?', choices: ['A long single shaft would have too low a critical speed', 'To reduce U-joint angles to zero', 'To allow the use of half-round yokes', 'Federal rules limit shaft length'], answer: 0, why: 'Critical speed falls as length increases, so long drivelines are split into shorter shafts.' },
      { q: 'Fine reddish rust dust around U-joint bearing seals usually indicates:', choices: ['The joint has been running without enough grease', 'The shaft is out of phase', 'Normal break-in', 'Overcharged grease fitting'], answer: 0, why: 'Rust-colored dust is worn metal from a joint running dry. Grease it if it can still purge, or replace it if worn.' },
    ],
  },

  'brk-wheelends': {
    sections: [
      {
        h: 'Hub designs: conventional, preset and unitized',
        p: [
          'Conventional hubs carry loose tapered bearings that the technician adjusts on the spindle. Preset (pre-adjusted) hubs use a precision spacer between the bearings, so end play is set by the parts when the spindle nut is torqued. Unitized hub assemblies go one step further: bearings, seal and lubricant come sealed as one unit that is bolted or torqued on and replaced as an assembly rather than serviced.',
          'Brake drums mount either outboard (the drum slips over the wheel studs outside the hub flange and can be removed with the wheels off) or inboard (the drum is behind the hub flange, so the hub must come off to remove the drum). Outboard drums make brake service quicker, but disturbing an outboard drum does not require touching the bearings. Inboard drums mean every brake job is also a bearing job, which is a chance to inspect and adjust.',
        ],
      },
      {
        h: 'Spindles, seal surfaces and tone rings',
        p: [
          'When the hub is off, inspect the spindle. Look for damaged threads, a bearing journal that shows signs of the cone spinning on it (polished bands, heat discoloration or fretting), and wear where the seal runs. A seal running on a grooved surface will leak however carefully it is installed. Many seals have their own wear sleeve; on others a thin repair sleeve can be pressed over a lightly grooved surface.',
          'The ABS tone ring is pressed onto the hub. Check it for cracked, chipped or missing teeth, rust scale between the teeth and runout. The wheel speed sensor is held in a spring clip and pushed against the tone ring, so it backs off to the right gap as the wheel turns. Excessive bearing end play or a wobbling tone ring makes the sensor signal weak or irregular and sets wheel speed sensor codes. When an ABS sensor code returns after a new sensor, look at the wheel end.',
        ],
      },
      {
        h: 'Drive axle and trailer wheel ends',
        p: [
          'On drive axles, the wheel bearings are usually lubricated by axle gear oil that flows out along the axle housing to the hub. After servicing a drive axle wheel end, the hub cavity starts out dry. Makers give a procedure to pre-lubricate the bearings and add oil, for example by filling through a hub fill port or by raising the opposite side of the axle so oil runs to the serviced end, before the truck is driven. Check the axle oil level afterwards. Do not overlook the axle shaft flange gasket or seal, a common source of oil on the wheel and tire.',
          'Trailer axles are often oil-bath hubs with a sight-glass hubcap, or grease or semi-fluid grease packed. Trailer wheel ends are easy to forget in a PM program and are a frequent source of wheel-end fires and roadside breakdowns. Look at the hubcap level and for oil on the brake components and tire every time the trailer is inspected, and check for a hot hub after a run.',
        ],
      },
      {
        h: 'Bearing failure analysis',
        p: [
          'A failed bearing tells you why it failed, and replacing it without fixing the cause brings it back. Look at the rollers, cone and cup and match the damage to a cause.',
        ],
        list: [
          'Heat discoloration (straw to blue to black), with smeared metal and a welded cage: lubricant starvation or a bearing adjusted too tight.',
          'Etching and rust staining in a pattern: water in the lubricant, often from a failed seal or vent.',
          'Fine scratches and pitting all over: dirt or metal debris in the lubricant.',
          'Dents spaced like the rollers (brinelling): impact or shock loads, or a bearing pressed in by hitting the wrong race.',
          'Flaking at the edge of one race: misalignment or a bent spindle.',
          'A cone with polished bore or a worn spindle journal: the cone spun on the spindle because of excessive end play or a loose fit.',
          'Wear on one side of the cage and rollers: excessive end play letting the bearing rock.',
        ],
      },
    ],
    terms: [
      { term: 'Unitized hub', def: 'A sealed hub assembly with bearings, seal and lubricant built in, replaced as a unit rather than adjusted.' },
      { term: 'Outboard drum', def: 'A brake drum mounted outside the hub flange so it can be removed without removing the hub.' },
      { term: 'Tone ring', def: 'The toothed ring on a hub that the ABS wheel speed sensor reads.' },
    ],
    quiz: [
      { q: 'A new wheel speed sensor was installed but the same ABS sensor code returns. What should you check at the wheel end?', choices: ['Bearing end play and tone ring condition', 'The brake lining thickness', 'Tire pressure', 'The hubcap vent'], answer: 0, why: 'Excessive end play or a damaged or wobbling tone ring makes the sensor signal weak or erratic.' },
      { q: 'Bearing rollers show blue discoloration and smeared metal. The most likely cause is:', choices: ['Lubricant starvation or a bearing adjusted too tight', 'Water contamination', 'Normal wear', 'Dirt in the lubricant'], answer: 0, why: 'Heat damage with smearing means the bearing ran hot from lack of lubrication or too much preload.' },
    ],
  },

  'elec-starting': {
    sections: [
      {
        h: 'Starter designs',
        p: [
          'Older heavy-duty starters were direct drive: the armature shaft carries the pinion. Most current starters are gear reduction, using planetary gears or an offset gear to let a smaller, faster motor produce high torque at the pinion. Gear-reduction starters are lighter and draw less current for the same cranking speed, which is easier on batteries and cables.',
          'Heavy-duty starter motors are series wound: the field and armature windings are in series, which gives very high torque at stall, exactly what is needed to break an engine loose on a cold morning. Current is carried to the spinning armature through brushes on a commutator, so brushes and commutator wear are normal failure items. Some trucks with 12 V electrical systems use 24 V starters, fed through a series-parallel switch that connects the batteries in series only while cranking. Those systems need their own diagnosis, because the switch and its wiring add failure points.',
        ],
      },
      {
        h: 'The control circuit and interlocks',
        p: [
          'The start request passes through a chain of permissions before the starter runs. Depending on the truck, it starts at the key switch or a start button and goes through a neutral or clutch switch (or the transmission controller on an automated transmission), and often through the engine or body controller, which checks that the engine is not already running. The output drives the magnetic switch, which powers the starter solenoid, which closes the main contacts.',
          'On multiplexed trucks the key switch may only be an input to a body controller, and the starter relay is driven by that controller. Start diagnosis on these trucks means checking the controller\'s inputs (key, neutral, clutch, park) with a scan tool before testing relays. A truck that will not crank only in certain conditions, such as with the clutch pedal not fully down or the transmission not reading neutral, usually has an interlock input problem, not a starter problem.',
        ],
      },
      {
        h: 'Removing and installing a starter',
        list: [
          'Disconnect the battery negative cables before touching the starter; the main cable is live all the time.',
          'Support the starter. Heavy-duty starters can weigh 40 to 80 lb and can fall when the last bolt comes out.',
          'With the starter out, inspect the flywheel ring gear teeth through the opening, turning the engine to see the whole gear. Chipped or worn teeth chew up a new pinion.',
          'Clean the mounting flange and bolt faces. On many trucks the starter grounds through its mounting, or through a dedicated ground cable to a stud on the starter.',
          'Torque the mounting bolts to spec and the terminal nuts to their own lower spec. Overtightening breaks terminal studs; undertightening creates heat and voltage drop.',
          'Refit terminal boots, and secure cables so they cannot rub on the exhaust or frame.',
        ],
        p: ['Before condemning the old starter, test the circuit. A large share of starters returned under warranty test fine on the bench, because the real fault was batteries, cables, grounds or the control circuit.'],
      },
      {
        h: 'Reading starter noises',
        list: [
          'Grinding during engagement: damaged pinion or ring gear teeth, a loose starter, or a weak solenoid that does not push the pinion fully into mesh before the motor turns.',
          'Motor spins at high speed but engine does not turn: the overrunning clutch is slipping.',
          'Starter keeps running after the key is released: stuck magnetic switch or welded solenoid contacts. Disconnect the batteries at once to prevent damage to the starter and ring gear.',
          'Rapid clicking: low battery voltage or high resistance; the solenoid pulls in, voltage drops, the solenoid drops out, and it repeats.',
          'Slow crank only when the engine is hot: heat soak raising resistance in the starter, cables or solenoid windings, or a starter mounted close to the exhaust without its heat shield.',
        ],
        p: [],
      },
    ],
    terms: [
      { term: 'Gear-reduction starter', def: 'A starter that uses planetary or offset gears so a smaller, faster motor produces high torque at the pinion.' },
      { term: 'Series-parallel switch', def: 'A switch that connects 12 V batteries in series to feed a 24 V starter while cranking and returns them to parallel afterwards.' },
    ],
    quiz: [
      { q: 'A starter keeps running after the key is released. What should you do first?', choices: ['Disconnect the batteries', 'Shut the engine off with the key', 'Tap the solenoid with a hammer', 'Press the clutch'], answer: 0, why: 'A stuck magnetic switch or welded solenoid contacts keep the starter powered. Cutting battery power stops it before it destroys itself and the ring gear.' },
      { q: 'A multiplexed truck will not crank, but the starter tests good. What do you check next?', choices: ['The controller\'s start-permission inputs with a scan tool', 'Starter brush length', 'Ring gear runout', 'Alternator output'], answer: 0, why: 'On these trucks the body or engine controller grants the start; a neutral, clutch or key input problem blocks cranking.' },
    ],
  },

  'hvac-heat': {
    sections: [
      {
        h: 'Automatic climate control sensors',
        p: [
          'An automatic climate control system works out the outlet temperature needed to hold the cab at the driver\'s setting. It uses several sensors. The in-cab sensor is usually an aspirated thermistor: a small fan or a venturi in the duct pulls cab air across it so it reads the cab, not the dash it is mounted in. A blocked sensor grille makes the system misjudge cab temperature. An ambient sensor in front of the radiator, a sun-load sensor on the dash top (a photodiode that reads sunlight), an evaporator temperature sensor and discharge duct sensors complete the picture.',
          'The controller sets blower speed, blend door position, mode and compressor request from these readings. Many "no heat" or "too cold" complaints on automatic systems trace to a sensor reading wrong. Compare each sensor reading on the scan tool or the control head\'s diagnostic display with an actual thermometer reading before replacing actuators.',
        ],
      },
      {
        h: 'Blend and mode door actuators',
        p: [
          'Doors that blend air and select outlets are moved by electric actuators, air cylinders on some older trucks, or cables. Electric actuators come in two main types: simple two-wire reversible motors that run until a stop and are controlled by time, and motors with a position feedback potentiometer (often five wires: two motor, reference, signal and ground) that tell the controller exactly where the door is. Newer trucks use smart actuators on a LIN data bus, each with its own address.',
          'A clicking or ticking noise behind the dash usually means an actuator with stripped gears or a door that is binding. After replacing an actuator, the controller must learn its end stops, often by running a calibration from the control head or the scan tool; skipping this can leave the door short of full heat or full defrost. If a door cannot reach its end stop, look for a broken door, debris in the case or a misaligned linkage before blaming the new actuator.',
        ],
      },
      {
        h: 'Fuel-fired heaters in service',
        p: [
          'Fuel-fired air heaters (bunk heaters) and coolant heaters burn a small amount of diesel in a sealed combustion chamber. A metering pump delivers fuel in pulses, a glow pin lights it, and a combustion air fan supplies air and pushes exhaust out through a separate exhaust pipe. Heat passes through a heat exchanger to cab air or to coolant, so combustion gases never mix with the air the driver breathes.',
          'Most failures come from low voltage during start (the glow pin draws heavy current), carbon buildup from short or low-power cycles, a restricted combustion air intake or exhaust, a failing glow pin, or air or wax in the fuel line. The control unit stores fault codes, often shown as a blink pattern or on a control panel. Running the heater for at least 15 to 30 minutes once a month in the off-season helps clear carbon and keeps the fuel pump from sticking.',
          'Check the exhaust pipe for damage and routing on every PM. An exhaust that is crushed, disconnected or pointed under the cab can let carbon monoxide into the sleeper. A CO alarm in the sleeper is a cheap safeguard, and many fleets require one.',
        ],
      },
      {
        h: 'Heater core and coolant valve service',
        p: [
          'A partly plugged heater core can sometimes be cleared by back-flushing with water in the direction opposite normal flow, but if it is badly scaled or leaking, replace it. Sleeper heater cores often sit in their own box under the bunk with long coolant hoses, which trap air easily, so bleed them as the maker directs after any cooling system work.',
          'Coolant control valves may be cable-operated, air-operated or electric. Some trucks also have manual shut-off valves at the engine that are closed in summer to keep heat out of the cab; check those are open when a driver complains of no heat in the fall. A leaking heater core shows up as a sweet smell, a fogged windshield or a wet carpet, and loss of coolant without an external leak.',
        ],
      },
    ],
    terms: [
      { term: 'Aspirated sensor', def: 'A cab temperature sensor with air drawn across it by a fan or venturi so it reads true cab air temperature.' },
      { term: 'Sun-load sensor', def: 'A photodiode on the dash that tells an automatic climate system how much sunlight is entering the cab.' },
      { term: 'Glow pin', def: 'The electric igniter in a fuel-fired heater that lights the fuel at start-up.' },
    ],
    quiz: [
      { q: 'An automatic climate system keeps the cab too cold, and the in-cab sensor grille is blocked by a sticker. Why does this matter?', choices: ['The sensor reads dash temperature instead of cab air, so the controller misjudges the cab', 'It blocks the blower', 'It disables the compressor', 'It sets a sun-load code'], answer: 0, why: 'The in-cab sensor must have cab air drawn across it. Blocked, it reads the wrong temperature and the controller aims for the wrong outlet temperature.' },
      { q: 'A bunk heater fails to light on cold mornings but works in the afternoon. A common cause is:', choices: ['Low voltage at start-up for the glow pin', 'A blocked cab filter', 'A failed blend door actuator', 'Too much antifreeze'], answer: 0, why: 'The glow pin draws heavy current; weak batteries on a cold morning can drop voltage below what the heater needs to start.' },
    ],
  },

  'fnd-career': {
    sources: ['ase-el-truck'],
    sections: [
      {
        h: 'Ways into the trade',
        p: [
          'Most technicians enter through one of a few routes. High school career and technical education programs, many accredited by the ASE Education Foundation, teach the basics and can lead to entry-level ASE certification while still in school. Post-secondary programs at community and technical colleges offer certificates and associate degrees in diesel and heavy equipment technology. Several truck and engine makers run their own programs with partner schools, combining classroom time with paid work at a dealer.',
          'Registered apprenticeships combine paid on-the-job training under an experienced technician with related classroom instruction, and lead to a recognized credential. Military service is another route: the armed forces train large numbers of wheeled-vehicle and heavy equipment mechanics. Many technicians also start in the shop as a lube or tire technician, learn on the job, and move up.',
        ],
      },
      {
        h: 'Where technicians work',
        list: [
          'Dealerships: one or two makes, factory training, warranty and recall work, access to OEM software and engineering support.',
          'Fleet shops: maintaining a company\'s own trucks, with an emphasis on PM, uptime and cost per mile.',
          'Independent repair shops: many makes and models and a wide variety of work.',
          'Mobile and roadside service: diagnosing and repairing on the road, often alone, with limited tools.',
          'Component and rebuild shops: engines, transmissions, injectors, turbochargers, radiators.',
          'Public fleets: transit buses, school buses, refuse trucks and municipal equipment.',
          'Off-highway: construction, mining, agriculture, rail, marine and power generation all use diesel engines and need diesel technicians.',
        ],
        p: ['Skills carry across these settings. Hydraulics, electrical diagnosis and engine fundamentals are the same on a dump truck and an excavator, so the trade offers many directions to move in over a career.'],
      },
      {
        h: 'Credentials beyond ASE',
        list: [
          'ASE Entry-Level certification: tests for students in medium/heavy truck programs, built on the same task areas as this course.',
          'ASE L2 Electronic Diesel Engine Diagnosis Specialist: an advanced test for experienced technicians on electronic engine controls, fuel systems and network diagnosis.',
          'EPA Section 609 certification: required to service motor vehicle A/C systems for pay.',
          'Annual inspector qualification (49 CFR 396.19) and brake inspector qualification (396.25).',
          'A commercial driver license: lets a technician road test and move trucks, and many employers prefer or require it.',
          'OEM training levels: makers grade their technicians by completed courses, and many warranty repairs require a certain level.',
          'Welding certifications, refrigerant handling, forklift and crane operation, and state vehicle inspector licenses in states with their own inspection programs.',
        ],
        p: [],
      },
      {
        h: 'Tools, pay and progression',
        p: [
          'Technicians in most shops buy their own hand tools, and a career toolset is a large investment built up over years. Shops usually provide heavy equipment such as lifts, presses, diagnostic software and specialty tools. Many schools and tool suppliers offer student discounts, and some employers offer tool allowances.',
          'Pay is either hourly or flat rate. Under flat rate, the technician is paid the book time for each job whatever the actual time taken, which rewards efficient, accurate work and penalizes comebacks. Certification, OEM training and diagnostic skill all raise earning power. Typical progression runs from lube or PM technician, to general technician, to diagnostic or lead technician, and on to shop foreman, service manager, trainer, field service engineer or technical support roles with the makers.',
        ],
      },
    ],
    terms: [
      { term: 'Flat rate', def: 'A pay method where a technician is paid a set book time for each job regardless of the actual time taken.' },
      { term: 'Registered apprenticeship', def: 'A formal program combining paid on-the-job training and classroom instruction that leads to a recognized credential.' },
    ],
    quiz: [
      { q: 'A technician will need to road test loaded trucks. Which credential helps most?', choices: ['A commercial driver license', 'EPA Section 609 certification', 'A welding certification', 'ASE T7'], answer: 0, why: 'Driving a heavy truck on public roads generally needs a CDL, so many employers prefer technicians who hold one.' },
      { q: 'Under flat-rate pay, a comeback (a repair that has to be redone) usually means:', choices: ['The technician does the work again without additional pay', 'The customer pays twice', 'The technician gets paid double', 'Nothing changes'], answer: 0, why: 'Flat rate pays book time once; redoing a job is unpaid time, which is one reason accuracy matters.' },
    ],
  },

  'hvac-cycle': {
    sections: [
      {
        h: 'The pressure–temperature relationship',
        p: [
          'Where liquid and vapor refrigerant exist together (in the evaporator and condenser, or in a container at rest), pressure and temperature are locked together. Each refrigerant has a pressure–temperature (PT) chart. For R-134a, approximate saturation pressures are 26 psig at 30 °F, 35 psig at 40 °F, 71 psig at 70 °F, 104 psig at 90 °F, 124 psig at 100 °F and 171 psig at 120 °F.',
          'This lets a technician read temperatures from a gauge. A low-side reading of 30 psig means the refrigerant in the evaporator is boiling at about 32 °F. A high-side reading of 200 psig means it is condensing at about 130 °F, which must be well above the air flowing over the condenser for heat to flow out. It also explains why static pressure (engine off, system at rest) only proves that some liquid refrigerant is present: a nearly empty system and a full one show the same pressure at the same temperature, as long as some liquid remains.',
        ],
      },
      {
        h: 'Superheat and subcooling',
        p: [
          'Superheat is how much warmer the vapor leaving the evaporator is than its boiling temperature. Measure the suction line temperature at the evaporator outlet and subtract the saturation temperature from the PT chart for the low-side pressure. A thermostatic expansion valve works by holding superheat at a small set value, which ensures the evaporator is full of boiling refrigerant but no liquid reaches the compressor. High superheat means the evaporator is starved (low charge or a restriction); near-zero superheat means it is flooded.',
          'Subcooling is the reverse at the condenser outlet: how much cooler the liquid is than its condensing temperature. Some subcooling shows that the condenser is producing solid liquid for the expansion device. Superheat and subcooling are used on stationary refrigeration and some vehicle systems to judge charge, but on truck A/C the reliable method is still to recover and charge by weight to the label.',
        ],
      },
      {
        h: 'Compressors and clutches',
        p: [
          'Most truck A/C compressors are piston types driven by a swash plate or wobble plate. Fixed-displacement compressors pump the same amount each turn and are controlled by cycling the clutch. Variable-displacement compressors change the plate angle to match demand and run with fewer clutch cycles. Scroll compressors use two interleaved spirals and are common in electrically driven units.',
          'The electromagnetic clutch has a coil fixed to the compressor, a pulley that always turns with the belt, and a hub plate on the compressor shaft. Energizing the coil pulls the plate against the pulley. Check the air gap between the plate and pulley with feeler gauges against spec, since a gap that has grown with wear lets the clutch slip or fail to engage when hot. Coil resistance is typically a few ohms; a diode across the coil absorbs the voltage spike when it switches off. Battery-electric trucks and some idle-reduction systems use an electrically driven compressor with its own high-voltage or 12 V motor controller and no clutch.',
        ],
      },
      {
        h: 'Refrigerants past and present',
        p: [
          'R-12 was the standard refrigerant until the Montreal Protocol phased it out because it destroys stratospheric ozone. Vehicles changed to R-134a during the early 1990s. R-134a does not harm ozone but is a strong greenhouse gas, with a global warming potential about 1,430 times that of carbon dioxide. Newer light vehicles use R-1234yf, with a GWP near 1, and its use is spreading to larger vehicles.',
          'Each refrigerant needs compatible oil and seals: mineral oil for R-12, PAG oil for R-134a and R-1234yf, and often POE oil for electric compressors. Service fittings differ by refrigerant so the wrong equipment cannot be connected. Under EPA rules, technicians who service vehicle A/C for pay must be Section 609 certified, and venting refrigerant is prohibited.',
        ],
      },
    ],
    terms: [
      { term: 'PT chart', def: 'A table of a refrigerant\'s saturation pressure at each temperature.' },
      { term: 'Subcooling', def: 'How far the liquid leaving the condenser is below its condensing temperature.' },
      { term: 'Clutch air gap', def: 'The clearance between the compressor clutch plate and pulley when disengaged.' },
    ],
    quiz: [
      { q: 'An R-134a system\'s low side reads 30 psig. The refrigerant in the evaporator is boiling at about:', choices: ['32 °F', '0 °F', '70 °F', '100 °F'], answer: 0, why: 'From the PT chart, about 26 psig is 30 °F and 35 psig is 40 °F, so 30 psig is close to 32 °F.' },
      { q: 'Static pressure in a resting system matches the PT chart for the shop temperature. This proves:', choices: ['There is some liquid refrigerant in the system, not that the charge is correct', 'The system is fully charged', 'The system has no leaks', 'The compressor is good'], answer: 0, why: 'Any amount of liquid refrigerant gives the saturation pressure for its temperature, so static pressure cannot measure charge.' },
    ],
  },

  'eng-brakes': {
    sections: [
      {
        h: 'Controls and engagement conditions',
        p: [
          'The driver turns the engine brake on with a dash switch and usually picks a level: low, medium and high, or a number of cylinders such as 2, 4 and 6. On many engines the levels open the exhaust valves on a different number of cylinders; on others they change how strongly the brake acts on all of them. The engine controller then decides when the brake may actually work.',
          'Typical conditions are: driver off the throttle, clutch pedal released, engine speed above a minimum (roughly 800 to 1,000 rpm, varying by engine), and no ABS event in progress. The ABS controller tells the engine to switch off the engine brake and other retarders during wheel slip so that a drive wheel cannot lock on a slippery road. Many engines also let the engine brake come on automatically when cruise control is overspeed, holding a set speed downhill. Because every one of these inputs can block the brake, the first step on a "no engine brake" complaint is to look at the switch and input status on the scan tool.',
        ],
      },
      {
        h: 'Kinds of compression brake',
        p: [
          'Housing-type brakes bolt on above the rocker arms. When energized, a solenoid valve sends engine oil to a master piston that rides on a rocker or injector train from another cylinder, which happens to move at the moment this cylinder is near top dead center of compression. Oil pressure from the master piston drives a slave piston that pushes the exhaust valve open. These units have an adjustable slave lash that is checked with the valve adjustment.',
          'Many current engines build the brake into the valve train instead: a separate engine brake rocker arm on a dedicated cam lobe, or a hydraulic device inside the exhaust rocker that takes up a lash gap only when the brake is active. Bleeder brakes are a simpler type, mostly on medium-duty engines, that hold an exhaust valve slightly open through the whole cycle while active, giving smoother but lower retarding power. Whatever the design, the brake depends on clean oil at the right pressure and viscosity, so cold or diluted oil can make it slow or weak.',
        ],
      },
      {
        h: 'Working with the transmission and service brakes',
        p: [
          'Retarding power rises with engine speed, so the engine brake works best in a gear that holds the engine near the top of its range. Automated manual and automatic transmissions coordinate with the engine: when the engine brake is active they downshift earlier to raise rpm, and some will hold a gear on a grade. Transmission output retarders on automatics are blended with the engine brake by the controllers. Driveline retarders and engine brakes add to the service brakes but cannot replace them for a full stop.',
          'On long descents, the driver should select a gear and speed where the engine brake alone holds the truck near a safe speed, using the service brakes only to slow down a few mph below it and then releasing them. Riding the service brakes heats the drums until they fade. The engine brake keeps the foundation brakes cool so they are ready for a stop.',
        ],
      },
      {
        h: 'Noise and diagnosis tips',
        p: [
          'Compression-release brakes make a sharp, loud exhaust note, and the noise is much worse with a straight pipe or a damaged muffler. Many communities post signs restricting engine brake use, often aimed at unmuffled systems. Keeping the exhaust system and muffler in good condition is the technician\'s part of keeping trucks welcome in those areas.',
          'When only part of the brake works, compare the retarding force at each level on a road test and use the scan tool to check which solenoid outputs are commanded. Measure solenoid resistance and check for voltage at the connector while the brake is commanded. Check slave lash on housing brakes and look for an oil supply restriction, a stuck control valve or a leaking seal. A brake that will not switch off is a safety concern: check for a stuck solenoid or a short to power on the control wire, and park the truck until it is fixed.',
        ],
      },
    ],
    terms: [
      { term: 'Bleeder brake', def: 'An engine brake that holds an exhaust valve slightly open throughout the cycle while active.' },
      { term: 'Master piston', def: 'In a housing-type engine brake, the piston driven by another cylinder\'s valve train that generates oil pressure to open the exhaust valve.' },
    ],
    quiz: [
      { q: 'Why does the ABS controller switch off the engine brake during wheel slip?', choices: ['So a drive wheel cannot lock up on a slippery surface', 'To save fuel', 'To protect the turbocharger', 'Because ABS needs engine oil pressure'], answer: 0, why: 'Engine brake torque acts through the drive wheels; on a slick road it can lock them, so ABS disables retarders while it is working.' },
      { q: 'Engine brake retarding power is greatest:', choices: ['At high engine speed in a lower gear', 'At idle', 'In the highest gear at low rpm', 'With the clutch pressed'], answer: 0, why: 'The brake absorbs energy on every compression stroke, so more rpm means more retarding power.' },
    ],
  },
};
