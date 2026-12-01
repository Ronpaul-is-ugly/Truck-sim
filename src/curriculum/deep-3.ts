// Deeper reading, batch 3. Merged into each lesson in index.ts.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_3: Record<string, LessonExtra> = {
  'pt-vibration': {
    sections: [
      {
        h: 'Working out the frequencies',
        p: [
          'Every rotating part vibrates at a frequency set by how fast it turns, so calculating the speeds of the tires, driveshaft and engine at the complaint speed tells you which part to suspect. Start with tire speed: a typical 11R22.5 or 295/75R22.5 drive tire turns roughly 500 times per mile. At 65 mph that is 65 × 500 ÷ 60 ≈ 542 rpm, or about 9 Hz.',
          'Multiply by the axle ratio to get driveshaft speed: with a 3.55:1 ratio, 542 × 3.55 ≈ 1,923 rpm, or about 32 Hz. A driveshaft imbalance shows up at that first-order frequency, and a U-joint angle problem at twice that, about 64 Hz. Engine speed comes from the tachometer; for a six-cylinder four-stroke engine, firing frequency is three times engine speed in revolutions per second. When the measured vibration frequency matches one of these, you know where to look.',
        ],
      },
      {
        h: 'Using a vibration analyzer',
        p: [
          'An electronic vibration analyzer uses an accelerometer placed on the frame, cab floor, seat or steering column, and often a tachometer input from the engine or an optical sensor on a driveline part. It records vibration amplitude across a range of frequencies while the truck is road tested at the complaint speed. The analyzer\'s display shows peaks at particular frequencies and often matches them to tire, driveshaft or engine orders automatically.',
          'Strobe-light balancers and optical sensors can also be used on the truck to find where on a driveshaft or tire the heavy spot is, so a correction weight can be added without removing the part. Always record the speed, gear, load and road surface for each test so results can be compared before and after a repair.',
        ],
      },
      {
        h: 'Engine, cab and seat sources',
        p: [
          'Not every vibration comes from the driveline. A failing viscous torsional damper on the crankshaft front can let crankshaft torsional vibration build up, damaging gears and accessory drives; look for dents, leaks of the silicone fluid, swelling or wobble, and replace it at the interval the engine maker gives. Collapsed or cracked engine mounts let normal engine vibration into the frame and cab. A fan with a cracked or missing blade or a fan clutch that wobbles creates a vibration tied to fan speed.',
          'Some complaints are really cab or seat problems: worn cab mounts or cab shocks, an air-ride cab at the wrong height, a seat suspension that is bottoming out, or loose mirrors. A steering wheel shimmy at highway speed usually comes from steer tire and wheel imbalance or runout, not from the driveline.',
        ],
      },
      {
        h: 'Fixing and verifying',
        p: [
          'Change one thing at a time and road test after each change at the same speed, load and road. Changing tires, balancing and adjusting angles all at once may fix the complaint, but nobody learns what caused it, and the fleet may pay for parts it did not need. Record what you measured, what you changed and what improved. When a repair helps but does not cure the vibration, there may be more than one source; repeat the frequency analysis to see which peak remains.',
        ],
      },
    ],
    terms: [
      { term: 'Vibration analyzer', def: 'An electronic tool that measures vibration amplitude across frequencies to identify which rotating part is causing it.' },
      { term: 'Torsional damper', def: 'A device on the front of the crankshaft that absorbs twisting vibrations from the firing pulses.' },
    ],
    quiz: [
      { q: 'A drive tire turns about 500 times per mile. About how many rpm does it turn at 60 mph?', choices: ['500', '60', '3,000', '1,000'], answer: 0, why: '60 mph is one mile per minute, so the tire turns about 500 times per minute.' },
      { q: 'A vibration peak appears at twice driveshaft speed. The most likely cause is:', choices: ['Incorrect U-joint working angles', 'Driveshaft imbalance', 'Tire imbalance', 'A failed torsional damper'], answer: 0, why: 'A U-joint at an angle makes speed fluctuations twice per revolution; imbalance shows at once per revolution.' },
    ],
  },

  'pmi-fluids': {
    sections: [
      {
        h: 'Reading wear metals in combination',
        p: [
          'A single element can come from several parts, so look at elements together and at the engine\'s design. Iron with chromium often points to ring and liner wear. Iron alone can come from liners, gears, the camshaft or the crankshaft. Copper with lead and tin points to bearing wear. Copper alone, high but not rising further, is common in new engines and after an oil cooler is replaced, as the oil leaches copper from the cooler tubes; it usually settles down after a few oil changes. Aluminum points to pistons or other aluminum parts, and aluminum together with silicon often means dirt is getting in and wearing the pistons.',
          'Limits vary by engine maker and lab, so compare each truck against its own history and against the fleet average for the same engine. A sudden rise between samples matters more than a high reading that has been stable for years.',
        ],
      },
      {
        h: 'Samples from other systems',
        p: [
          'Transmissions, drive axles and hydraulic systems can be sampled too, with limits suited to each. In gearboxes, iron and particle counts show gear and bearing wear, and water often comes from a plugged breather pulling in moisture as the unit cools. In hydraulic systems, such as those on refuse trucks, dump bodies and cranes, cleanliness is measured as a particle count code, because small particles wear pumps and valves long before metals show up in a spectrograph.',
          'Use a separate clean sampling tube and bottle for each system, and label each sample with the compartment, the fluid and its hours or miles. A sample from the wrong compartment or with no history attached is of little use to the lab.',
        ],
      },
      {
        h: 'Coolant laboratory analysis',
        p: [
          'Test strips check freeze point and additives at the truck. A laboratory coolant analysis goes further: glycol concentration, pH, inhibitor levels, dissolved metals that show corrosion of particular parts, and contaminants such as oil, fuel or combustion gases. Rising iron or aluminum in coolant points to corrosion inside the engine or radiator.',
          'Two quick shop tests help too. A combustion gas (block) tester draws air from above the coolant through a test fluid that changes color if exhaust gases are present, pointing to a head gasket or cracked head. A stray voltage test uses a voltmeter with one lead in the coolant (not touching metal) and the other on battery negative; more than a few tenths of a volt suggests a poor ground is sending current through the coolant, which causes rapid corrosion and pitting.',
        ],
      },
    ],
    terms: [
      { term: 'Particle count', def: 'A measure of fluid cleanliness by the number of particles in size bands, used for hydraulic and fuel systems.' },
      { term: 'Block tester', def: 'A test that detects combustion gases in the cooling system by a color change in a test fluid.' },
      { term: 'Stray voltage', def: 'Voltage measured in the coolant, caused by a poor electrical ground, that speeds up corrosion.' },
    ],
    quiz: [
      { q: 'A new engine shows high copper in its first oil samples, then it falls. The likely explanation is:', choices: ['Copper leaching from a new oil cooler, which is normal and settles down', 'Rapid bearing failure', 'Coolant leak', 'Dirt entry'], answer: 0, why: 'New coolers release copper into the oil for a while; without lead or tin rising, it usually is not wear.' },
      { q: 'Aluminum and silicon both rising in an engine oil sample suggests:', choices: ['Dirt entry wearing the pistons', 'Coolant in the oil', 'Fuel dilution', 'Normal operation'], answer: 0, why: 'Silicon comes from dirt; aluminum from pistons. Together they point to an intake leak causing piston wear.' },
    ],
  },

  'dt-clutch': {
    sections: [
      {
        h: 'Self-adjusting clutches',
        p: [
          'Many current heavy-duty clutches adjust themselves for lining wear. A mechanism in the cover senses wear and keeps the release bearing position correct, so the technician does not make internal adjustments. A wear indicator on the cover, visible through the bell housing inspection opening, shows how much life remains. Check it at each PM and plan replacement before it reaches the limit.',
          'Even on a self-adjusting clutch, the external linkage still needs checking: free pedal, release bearing travel, the clutch brake squeeze, and the condition of the cross shaft, bushings and release fork. Never try to adjust a self-adjusting clutch with the manual-adjust procedure, which can damage the mechanism.',
        ],
      },
      {
        h: 'Replacing a clutch',
        list: [
          'Remove the transmission with a transmission jack, without letting it hang on the input shaft.',
          'Inspect the flywheel for heat checks, cracks, scoring and warping; measure its face and housing runout, and resurface or replace it as the maker allows.',
          'Replace the pilot bearing and inspect the release bearing, release fork and cross shaft bushings.',
          'Install the discs with the correct side facing the flywheel (they are marked) and the intermediate plate in the right orientation, using an alignment tool.',
          'Tighten the cover bolts gradually in a crossing pattern to the specified torque, then remove the shipping bolts or blocks if the clutch has them.',
          'Reinstall the transmission, set the linkage and free pedal, and on automated clutches, run the calibration with the service tool.',
        ],
        p: ['Find out why the old clutch failed before installing a new one. Burned, glazed or cracked linings and a blued flywheel usually mean heat from slipping: wrong adjustment, a driver habit or an oil leak from the rear main seal or transmission input seal.'],
      },
      {
        h: 'Hydraulic and air-assisted controls',
        p: [
          'Some trucks operate the clutch hydraulically with a master cylinder at the pedal and a slave cylinder at the release fork, sometimes with an air-assist servo to reduce pedal effort. Air in the hydraulic line gives a soft pedal and incomplete release, which causes gear clash. Bleed the system with the fluid the maker specifies, and check for leaks at the cylinders and fittings.',
          'Air-assisted clutches use air pressure from the truck\'s system to help push the release mechanism. If pedal effort suddenly becomes very high, check the air supply and the servo before blaming the clutch itself.',
        ],
      },
      {
        h: 'Driver habits and clutch life',
        p: [
          'A clutch lasts as long as it stays cool. The habits that shorten its life are: starting off in too high a gear, slipping the clutch to hold the truck on a hill, riding the pedal with a foot resting on it, using the clutch brake to slow the input shaft for upshifts while moving, and coasting with the pedal down. Training drivers in correct starting gears and clutch use often saves more money than any part change. Many AMTs and engine controllers log clutch abuse events, which help in that training.',
        ],
      },
    ],
    terms: [
      { term: 'Self-adjusting clutch', def: 'A clutch whose cover mechanism compensates for lining wear automatically.' },
      { term: 'Wear indicator', def: 'A tab or mark on a self-adjusting clutch cover that shows how much lining life remains.' },
    ],
    quiz: [
      { q: 'A clutch shows burned, glazed linings and a blued flywheel. The likely cause is:', choices: ['Slipping, from adjustment, driver habit or oil contamination', 'Normal wear', 'A failed pilot bearing only', 'Low transmission oil'], answer: 0, why: 'Heat damage comes from slipping; find the cause before installing the new clutch.' },
      { q: 'On a self-adjusting clutch, what does the technician still check at PM?', choices: ['The wear indicator and the external linkage', 'Internal adjusting ring', 'Nothing at all', 'Only the clutch brake'], answer: 0, why: 'The cover adjusts itself, but the linkage, free pedal and wear indicator still need checking.' },
    ],
  },

  'brk-hyd-service': {
    sections: [
      {
        h: 'Bedding in new pads and linings',
        p: [
          'New pads and linings need bedding in (burnishing) to reach full braking performance. The process transfers a thin, even layer of friction material onto the rotor or drum and shapes the lining to match it. A common method is a series of moderate stops from moderate speed, with enough time between them for the brakes to cool, avoiding hard stops and holding the brakes on while hot. Follow the pad maker\'s procedure.',
          'Holding the brakes hard at a stop right after a hot stop can imprint pad material onto the rotor in one spot, which causes thickness variation and pulsation later. Explain this to drivers after a brake job.',
        ],
      },
      {
        h: 'Hoses, lines and fittings',
        p: [
          'Inspect flexible brake hoses for cracks, bulges, chafing and twisting, and make sure they do not rub on the suspension or tires through the full steering and suspension travel. Replace hoses that are swollen or soft. Steel brake lines should be clipped in place and free of heavy rust, kinks and dents.',
          'Brake lines use double (inverted) flares or ISO bubble flares, matched to their fittings. Never use compression fittings to repair a brake line, and never mix flare types. Use a flare-nut (line) wrench to avoid rounding the fitting nuts. When replacing a line, use the same material and diameter, bend it to the original routing, and keep it away from the exhaust.',
        ],
      },
      {
        h: 'Brake noise',
        p: [
          'Squeal is a high-frequency vibration of the pad against the rotor. Common fixes are installing new shims or anti-noise compound on the back of the pads as the maker specifies, making sure the pads are chamfered if the design calls for it, cleaning and lubricating the caliper contact points, and correcting glazed pads or rotors. Some pads have a metal wear indicator that squeals on purpose when the pads are nearly worn out.',
          'A grinding noise usually means metal-to-metal contact: pads worn through to the backing plate, or a stone caught between the rotor and its shield. Clunks when applying the brakes can come from loose caliper mounting bolts or worn caliper slides. Never ignore a noise complaint without inspecting the brakes.',
        ],
      },
    ],
    terms: [
      { term: 'Double flare', def: 'A brake line flare folded over on itself for strength and sealing.' },
      { term: 'Wear indicator (pad)', def: 'A metal tab on a brake pad that squeals against the rotor when the pad is nearly worn out.' },
    ],
    quiz: [
      { q: 'Which fitting should never be used to repair a hydraulic brake line?', choices: ['A compression fitting', 'A double flare fitting', 'An ISO bubble flare fitting', 'A banjo fitting with new washers'], answer: 0, why: 'Compression fittings are not designed for brake pressures and can blow off.' },
      { q: 'Why should a driver avoid holding the brakes hard while stopped right after a hot stop on new pads?', choices: ['Pad material can imprint on the hot rotor, leading to pulsation', 'It drains the battery', 'It damages the ABS', 'It warps the caliper'], answer: 0, why: 'Uneven deposits from a hot, stationary pad create thickness variation that is felt as pulsation.' },
    ],
  },

  'brk-adas': {
    sections: [
      {
        h: 'The sensors behind driver assistance',
        p: [
          'Collision mitigation and adaptive cruise use a forward radar, usually mounted in the front bumper or grille, which measures the distance and closing speed of vehicles ahead. Many systems add a forward camera behind the windshield that recognizes vehicles, pedestrians and lane markings. Stability control uses a yaw rate sensor and lateral acceleration sensor (often in one module), a steering angle sensor and wheel speed sensors, and may estimate the truck\'s load from how it responds.',
          'All of these sensors must be aimed and mounted exactly. A radar bracket bent by a minor bump, a camera bracket not seated after a windshield replacement, or a yaw sensor mounted crooked will make the system see the world wrongly.',
        ],
      },
      {
        h: 'What the systems can and cannot do',
        p: [
          'Driver assistance systems help the driver; they do not replace the driver. Radar can be blocked by snow, ice and mud on the bumper, and cameras by a dirty windshield, glare or heavy rain. Most systems warn the driver when a sensor is blocked and switch off until it is clear. Some objects, such as stopped vehicles in certain situations, may not trigger a full brake application. The driver must stay attentive and in control.',
          'When a driver reports a false warning or a missed warning, record the time, place, speed and conditions. Many systems store event data with video or radar snapshots that the maker\'s software can read. That information separates a sensor fault from a situation the system was not designed for.',
        ],
      },
      {
        h: 'Repairs that affect driver assistance',
        list: [
          'Front bumper, grille or radar bracket repair or replacement: check radar mounting and calibrate.',
          'Windshield replacement: use glass that meets the maker\'s spec for the camera area and calibrate the camera.',
          'Wheel alignment or steering work: calibrate the steering angle sensor.',
          'Suspension or ride height changes, including air suspension leveling valve work: these change sensor aim.',
          'Tire size changes: affect wheel speed calibration and stability control.',
          'Replacing a controller: program it with the correct configuration for the truck.',
          'Painting over the radar area: thick or metallic paint can block the radar signal.',
        ],
        p: [],
      },
    ],
    terms: [
      { term: 'Forward radar', def: 'A sensor that measures the distance and closing speed of objects ahead for collision mitigation and adaptive cruise.' },
      { term: 'Sensor blockage', def: 'A condition where snow, dirt or damage keeps a sensor from seeing, usually switching the feature off with a warning.' },
    ],
    quiz: [
      { q: 'A truck had a new windshield installed and now lane departure warnings are unreliable. What is needed?', choices: ['Camera calibration', 'A new radar', 'Steering angle sensor replacement', 'Wheel alignment'], answer: 0, why: 'The forward camera sits behind the windshield and must be recalibrated after glass replacement.' },
      { q: 'Collision mitigation switches off on a snowy day with a sensor-blocked message. The likely cause is:', choices: ['Snow or ice covering the radar', 'A failed yaw sensor', 'Low tire pressure', 'A failed ABS modulator'], answer: 0, why: 'Radar cannot see through built-up snow and ice; clearing it restores the system.' },
    ],
  },

  'fnd-lifting': {
    sections: [
      {
        h: 'Inspecting rigging before use',
        p: [
          'Inspect every sling, chain, shackle and hook before each lift. Each item should have a legible tag or stamp giving its working load limit. Remove from service any synthetic sling with cuts, burns, melted spots, broken stitching or a missing tag; any wire rope sling with broken wires, kinks, crushing or bird-caging; any chain with stretched, nicked, bent or cracked links; and any hook that is bent, opened up or missing its safety latch.',
          'Damaged rigging must be tagged out and destroyed or sent for repair by a qualified person, not left in the shop where someone else will use it. Store slings off the floor, away from heat, chemicals and sharp edges.',
        ],
      },
      {
        h: 'Planning a lift',
        p: [
          'Know the weight of the load from the service manual or a scale, not a guess, and know where its center of gravity is. Choose a lifting point above the center of gravity so the load hangs level. Check that the hoist, crane or lift, and every piece of rigging, is rated for the load at the sling angle you will use.',
          'Clear the path the load will travel. Use tag lines to control swing rather than hands on the load. Agree on signals with anyone helping and have one person give them. Never stand or put any part of your body under a suspended load, and never leave a load hanging unattended. Lower loads onto blocking or a stand that can carry them, not onto your hands or feet.',
        ],
      },
      {
        h: 'Jacks and stands',
        p: [
          'Floor jacks, bottle jacks and air/hydraulic axle jacks are for lifting only, not for holding. Once the truck is raised, support it on stands rated for the load (and check whether the rating is per stand or per pair) placed on solid, level concrete under the points the maker specifies. Never use blocks of concrete, bricks or wood scraps that can crack and collapse.',
          'Chock the wheels that stay on the ground before lifting. Lower the truck onto the stands, then gently test that it is stable before working under it. Keep jacks in good repair: a jack that leaks down or will not hold pressure must be repaired or removed from service.',
        ],
      },
    ],
    terms: [
      { term: 'Tag line', def: 'A rope attached to a suspended load so it can be guided without touching the load.' },
      { term: 'Center of gravity', def: 'The point where a load\'s weight acts; the lifting point should be directly above it.' },
    ],
    quiz: [
      { q: 'A hook on a chain sling is slightly opened up and its latch is missing. You should:', choices: ['Remove it from service and tag it out', 'Use it for light loads only', 'Close it with a hammer', 'Add a zip tie as a latch'], answer: 0, why: 'A deformed hook has been overloaded and can fail; damaged rigging must be taken out of use.' },
      { q: 'After raising a truck with an axle jack, what must be done before working under it?', choices: ['Support it on rated stands placed on solid ground', 'Leave the jack under it', 'Put concrete blocks under the frame', 'Release the parking brake'], answer: 0, why: 'Jacks are for lifting only; rated stands hold the load safely.' },
    ],
  },

  'pt-lube': {
    sections: [
      {
        h: 'Viscosity grades for gear oils',
        p: [
          'Gear oil viscosity is graded by SAE J306, a different scale from engine oils, so a 75W-90 gear oil is not thicker than a 15W-40 engine oil in the way the numbers suggest. The W number shows how well it flows when cold; the second number shows its thickness at operating temperature. Common heavy-duty grades are 75W-90 and 80W-90 for axles and 75W-90 or 50 weight synthetics for transmissions; 85W-140 is used in some hot, heavy-duty applications.',
          'Synthetic gear oils keep their viscosity over a wider temperature range, resist oxidation better and are what most extended-drain intervals are based on. Makers publish lists of approved lubricants by specification; to keep long intervals and warranty coverage, use an approved product.',
        ],
      },
      {
        h: 'Do not mix the wrong oil',
        p: [
          'GL-5 axle oils contain high levels of extreme pressure (EP) additives that protect hypoid gears. Those same additives can attack yellow metals such as the bronze and brass used in some synchronizers. That is why many manual transmissions call for non-EP transmission oil or an MT-1 or maker-specific fluid instead of axle oil. Putting axle oil in a transmission that does not allow it can cause synchronizer wear and hard range shifts.',
          'Engine oil is sometimes specified for older transmissions, and some automatics use their own fluid. Always check the label or the maker\'s chart before adding oil. Topping up with the wrong product just because it is at hand is a common cause of shortened component life.',
        ],
      },
      {
        h: 'PTOs, hubs and other gearboxes',
        p: [
          'Transmission-mounted PTOs are usually lubricated by the transmission\'s oil, so adding a PTO adds a load and a leak point to the transmission. Check the PTO mounting gasket and output seal at every PM. Wheel hubs on drive axles share axle oil; on steer and trailer axles they have their own oil or grease. Other gearboxes such as hydraulic pump drives, transfer cases and auxiliary transmissions each have their own lubricant, level plug and interval. List them on the truck\'s PM record so none are missed.',
        ],
      },
    ],
    terms: [
      { term: 'SAE J306', def: 'The SAE viscosity grading standard for automotive gear oils.' },
      { term: 'EP additives', def: 'Extreme pressure additives that protect heavily loaded gears; they can attack yellow metals in some transmissions.' },
    ],
    quiz: [
      { q: 'Why do many manual transmissions not allow GL-5 axle oil?', choices: ['Its EP additives can attack yellow metals in synchronizers', 'It is too thin', 'It foams in transmissions', 'It is not available in synthetic'], answer: 0, why: 'The sulfur-phosphorus EP additives that protect hypoid gears can corrode bronze and brass parts.' },
      { q: 'A 75W-90 gear oil compared with a 15W-40 engine oil:', choices: ['Uses a different viscosity scale, so the numbers cannot be compared directly', 'Is much thicker at all temperatures', 'Is much thinner at all temperatures', 'Is the same oil with a different label'], answer: 0, why: 'Gear oils are graded on SAE J306 and engine oils on SAE J300, which use different scales.' },
    ],
  },

  'ss-wheels-tires': {
    sources: ['cfr-393'],
    sections: [
      {
        h: 'Sidewall markings and load ratings',
        p: [
          'Truck tire sidewalls carry the size (for example 295/75R22.5: 295 mm section width, aspect ratio 75, radial, 22.5 in rim), a load range letter or ply rating, and a load index and speed symbol. The load index has two numbers for many truck tires, such as 146/143, giving the load per tire when used as a single and when used in a dual pair. The sidewall also gives the maximum load and the cold inflation pressure needed to carry it, and the DOT code that identifies the plant and the week and year of manufacture.',
          'The maximum on the sidewall is not the pressure to run. The correct pressure depends on the actual axle load. Tire makers publish load and inflation tables that give the minimum cold pressure for each load. Fleets set pressures from these tables and the actual axle weights, then check that every tire is at that pressure cold.',
        ],
      },
      {
        h: 'Retreads and repairs',
        p: [
          'Retreading puts a new tread on a sound casing and is common for drive and trailer tires. Federal rules restrict tires on front wheels: a bus may not have recapped or retreaded tires on its front wheels, and trucks and truck-tractors may not use regrooved tires above a set size on their front wheels (393.75). Many fleets also keep retreads off steer axles by policy.',
          'Repair punctures in the tread area from inside the tire, after removing it from the rim and inspecting the inside for damage. An approved repair fills the injury with a plug and covers the inner liner with a patch, often as a single combination unit. A plug alone, installed from outside, does not seal the inner liner and is not a proper repair. Sidewall and shoulder injuries and anything beyond the repair limits for the tire size need a qualified section repair or replacement.',
        ],
      },
      {
        h: 'Wheel inspection',
        p: [
          'Inspect steel wheels for cracks between the hand holes and around the stud holes, cracks at the welds, and bent or damaged flanges. Inspect aluminum wheels for cracks, gouges and corrosion, especially at the mounting face and around the stud holes. A wheel with a crack must be replaced, never welded.',
          'Look at the wheel nuts for rust streaks, worn or shiny areas around the nuts, and elongated stud holes, all signs that the wheel has been loose. Some fleets fit loose-wheel indicators: plastic pointers on the nuts that line up when installed, so a turned nut is easy to spot.',
        ],
      },
    ],
    terms: [
      { term: 'Load index', def: 'A number on the sidewall giving the tire\'s load capacity; truck tires often show single and dual values.' },
      { term: 'Load and inflation table', def: 'The tire maker\'s chart of minimum cold pressure for each load.' },
      { term: 'Plug-patch repair', def: 'A puncture repair from inside the tire that fills the injury and seals the inner liner.' },
    ],
    quiz: [
      { q: 'How should the correct cold pressure for a truck tire be set?', choices: ['From the tire maker\'s load and inflation table for the actual axle load', 'Always at the sidewall maximum', 'By feel', 'At 100 psi for all tires'], answer: 0, why: 'Pressure should match load; the sidewall gives only the maximum.' },
      { q: 'A tread puncture repair is done with a plug from outside, without removing the tire. This repair:', choices: ['Is not proper, because the inner liner is not inspected or sealed', 'Is the industry standard', 'Is fine for steer tires', 'Is required by 393.75'], answer: 0, why: 'Proper repairs are done from inside with a plug and patch after inspecting the tire.' },
    ],
  },

  'ss-frame-coupling': {
    sources: ['cfr-393', 'cvsa-oos'],
    sections: [
      {
        h: 'Fifth wheel locks and adjustment',
        p: [
          'A fifth wheel lock holds the kingpin with jaws or a hook and a wedge or plunger that takes up slack as parts wear. Most locks have an adjustment that sets how tightly the lock closes on the kingpin. Check it with a lock tester or a kingpin gauge as the maker directs: the lock should close firmly with no slack, and the release handle should move to the locked position fully. A lock adjusted too tight may not close on a kingpin; too loose gives slack that the driver feels as a jerk when starting and stopping.',
          'Clean and lubricate the top plate and the lock mechanism on schedule, unless the fifth wheel uses a low-lube plate. Inspect for cracks in the plate and mounting brackets, loose or missing mounting bolts, worn pivot bushings and a bent release handle. CVSA out-of-service criteria include limits on movement between the fifth wheel halves and on loose or missing mounting fasteners.',
        ],
      },
      {
        h: 'Pintle hooks, drawbars and safety chains',
        p: [
          'Full trailers and many equipment trailers couple with a drawbar eye on a pintle hook. Inspect the hook and its latch for wear and cracks, the mounting bolts for tightness, and the drawbar eye for wear. Air-cushioned pintle hooks have a plunger that takes up slack; check that it works.',
          'Full trailers and converter dollies must have safety devices such as chains or cables that keep the trailer attached if the main coupling fails (393.70). They are crossed under the tongue to cradle it, attached to the towing vehicle at points strong enough for the load, and with only enough slack for turning. Inspect chains and hooks for wear and damage like any other rigging.',
        ],
      },
      {
        h: 'Frame corrosion',
        p: [
          'Corrosion between a frame rail and a reinforcement or insert is easy to miss and can be serious. As rust forms between the layers it expands, pushing them apart (rust jacking) and loosening bolts, which then lets the parts move and crack. Look for swelling between layers, rust weeping from the joint, and broken or loose bolts.',
          'Road salt also attacks crossmember gussets, suspension brackets and the areas behind fuel tanks and battery boxes. Wash the frame regularly in winter, especially in salt-belt states, and keep coatings in good condition. When parts are replaced, use the coatings and fasteners the maker specifies.',
        ],
      },
    ],
    terms: [
      { term: 'Lock tester', def: 'A tool used to check that a fifth wheel lock closes properly on a kingpin.' },
      { term: 'Safety chains', def: 'Chains or cables that keep a full trailer attached if the drawbar coupling fails.' },
      { term: 'Rust jacking', def: 'Expansion of rust between layers of a joint that forces them apart and loosens fasteners.' },
    ],
    quiz: [
      { q: 'A driver feels a jerk when starting and stopping with a trailer. What should be checked?', choices: ['Fifth wheel lock adjustment and kingpin wear', 'Tire pressure', 'Air dryer', 'Trailer ABS'], answer: 0, why: 'Slack between the lock and kingpin is felt as a jerk on starting and stopping.' },
      { q: 'How are safety chains on a full trailer normally arranged?', choices: ['Crossed under the tongue', 'Hanging straight and loose', 'Wrapped around the pintle hook', 'Tied to the trailer axle'], answer: 0, why: 'Crossing them cradles the tongue so it does not drop to the road if the coupling fails.' },
    ],
  },

  'brk-abs': {
    sections: [
      {
        h: 'ABS configurations',
        p: [
          'ABS systems are described by the number of wheel speed sensors (S) and modulator valves (M). A 4S/4M tractor has sensors and modulators on the steer axle and one drive axle; the other drive axle\'s wheels are controlled by the same modulators as the sensed axle. A 6S/6M system senses and controls every wheel on a three-axle tractor. Trailers commonly use 2S/1M, 2S/2M or 4S/2M arrangements.',
          'Each modulator typically has a hold solenoid, a release solenoid and a common wire. During an ABS event the controller holds pressure in a chamber, releases some, or lets it rise again, several times per second. Modulators are often mounted close to the chambers they control, so they see road splash; check connectors and wiring at each one.',
        ],
      },
      {
        h: 'Power-up checks and wheel speed sensor output',
        p: [
          'Many ABS controllers cycle each modulator at key-on as a self-test. Standing beside the truck you can hear a quick exhaust from each one in turn. If the sequence does not match the wheel positions, modulator wiring may be crossed, which is a serious fault because the controller would release the wrong wheel during a stop.',
          'Beyond the resistance check, test sensor output by spinning the wheel by hand at the rate the maker specifies and measuring the AC voltage with a meter, or reading the wheel speed on the scan tool. Output that is low on one wheel points to the sensor gap: push the sensor back against the tone ring. Output that is erratic points to a damaged tone ring, excessive bearing end play or a wiring problem.',
        ],
      },
      {
        h: 'Automatic traction control',
        p: [
          'Automatic traction control uses the ABS sensors to spot a drive wheel spinning faster than the others. It brakes the spinning wheel, which sends torque through the differential to the wheel with grip, and asks the engine over the data link to reduce torque if both wheels spin. A dash lamp flashes while it is working.',
          'Many trucks have a deep snow and mud switch that allows more wheel spin to keep momentum in loose surfaces. When diagnosing a no-traction-control complaint, check that the engine accepts torque reduction requests (a data link problem can disable it), that a traction control valve is fitted and working, and that the feature is enabled in the controller.',
        ],
      },
    ],
    terms: [
      { term: '4S/4M', def: 'An ABS layout with four wheel speed sensors and four modulator valves.' },
      { term: 'ATC', def: 'Automatic traction control: braking a spinning drive wheel and reducing engine torque to restore traction.' },
    ],
    quiz: [
      { q: 'At key-on, the modulators cycle in an order that does not match their wheel positions. This suggests:', choices: ['Modulator wiring is crossed', 'Normal operation', 'A weak battery', 'A failed tone ring'], answer: 0, why: 'If wiring is swapped, the controller would release the wrong wheel during an ABS stop.' },
      { q: 'One wheel speed sensor has low output while its resistance is good. First check:', choices: ['Sensor gap: push the sensor back to the tone ring', 'Replace the ECU', 'Replace the modulator', 'Check tire pressure'], answer: 0, why: 'A sensor that has backed away from the tone ring produces weak output.' },
    ],
  },

  'elec-drain': {
    sections: [
      {
        h: 'Common culprits',
        list: [
          'Aftermarket electronics: electronic logging devices, telematics units, cameras, CB radios and refrigerators wired straight to the battery.',
          'Inverters and chargers left on in the sleeper.',
          'Lamps that stay on: glove box, sleeper, cargo, mirror and under-hood lamps with stuck or misadjusted switches.',
          'A relay with welded contacts that keeps a load powered.',
          'A module that will not go to sleep, or a device that keeps the network awake.',
          'An alternator with a leaking diode, which draws current through the alternator with the engine off.',
          'Corrosion or moisture creating a current path in a connector or junction block.',
        ],
        p: ['Ask the driver what has been added to the truck and when the problem started. A dead-battery complaint that begins a week after a new device was installed tells you where to start.'],
      },
      {
        h: 'Keeping modules asleep while you connect',
        p: [
          'Opening a door, turning a key or breaking the battery connection can wake modules and reset their sleep timers. To connect an inline ammeter without waking anything, install the meter in parallel with a jumper across the open connection first, then remove the jumper so current flows through the meter without ever breaking the circuit. Some technicians use a battery disconnect switch fitted with meter terminals for this.',
          'Latch the door switches closed or hold them with a tool so the truck thinks the doors are shut. Note the time, then wait the maker\'s specified time for modules to sleep before taking a reading. If the draw drops in steps over that time, the modules are going to sleep as designed.',
        ],
      },
      {
        h: 'Fleet practices',
        p: [
          'Fleets with trucks that sit over weekends can prevent most dead-battery calls with a few habits: turn off the main battery disconnect when parking for more than a day if the truck has one, connect yard trucks to battery maintainers, and approve aftermarket equipment only when it is installed with the correct power source and an ignition-switched or timer-controlled supply. Logging-device and telematics installers should follow the truck maker\'s instructions for which circuit to use.',
        ],
      },
    ],
    terms: [
      { term: 'Battery disconnect switch', def: 'A switch in the main battery cable that isolates the batteries when the truck is parked.' },
      { term: 'Jumper bypass', def: 'A temporary jumper that keeps a circuit connected while an ammeter is installed, so modules stay asleep.' },
    ],
    quiz: [
      { q: 'Why connect an ammeter with a temporary jumper across the open connection first?', choices: ['So the circuit is never broken and modules do not wake up', 'To protect the meter from high current', 'To measure voltage instead', 'To reset fault codes'], answer: 0, why: 'Breaking the circuit can wake modules and restart their sleep timers, giving a false high reading.' },
      { q: 'A truck began going dead a week after a new camera system was installed. Where do you start?', choices: ['The new camera system and how it was wired', 'The starter', 'The alternator belt', 'The fuel heater'], answer: 0, why: 'A change that matches the start of the problem is the first suspect.' },
    ],
  },

  'ss-steering': {
    sections: [
      {
        h: 'Steering gear service',
        p: [
          'Most heavy trucks use an integral hydraulic power steering gear: the gear contains the control valve and the power piston. The sector shaft (output) carries the pitman arm, which is installed on splines with alignment marks so the gear\'s center position matches the straight-ahead position of the wheels. Installing the pitman arm off its marks makes the steering wheel off center and can limit turning in one direction.',
          'Check the gear mounting bolts for tightness and the frame around the gear for cracks at every PM, since the gear pushes against the frame with great force. The over-center adjustment inside the gear sets lash at center; only adjust it if the maker\'s procedure and measurements show it is needed, because overtightening makes the steering stiff and stops it from returning to center. Leaks at the sector shaft seal are common and are usually repaired by replacing the seal or the gear.',
        ],
      },
      {
        h: 'Power steering pump and fluid',
        p: [
          'The pump is usually a gear or vane pump driven by the engine, sometimes mounted on the back of the air compressor or the engine gear train. It has a flow control valve that limits flow to the gear and a pressure relief valve that limits maximum pressure. Use the fluid the maker specifies, which may be automatic transmission fluid or a dedicated hydraulic fluid, and do not mix types.',
          'Foamy or milky fluid means air is getting in: a low level, a loose suction hose or clamp, or a leaking pump shaft seal. Aerated fluid causes noise, jerky steering and pump wear. Some trucks have a steering cooler; a restricted cooler makes the fluid overheat, which shows up as dark, burnt-smelling fluid and a hard-steering complaint after long drives.',
        ],
      },
      {
        h: 'Electric assist on hydraulic gears',
        p: [
          'Some newer trucks add an electric motor to the hydraulic steering gear. The motor, controlled by its own module, adds or subtracts torque to reduce driver effort at low speed, steady the truck at highway speed, cancel road disturbances, return the wheel to center and support lane-keeping features. It uses a torque sensor and steering angle information.',
          'These systems need calibration after steering gear replacement, alignment or changes to the steering column, and they set fault codes like any other controller. If the electric assist fails, the hydraulic gear still steers the truck, but the driver may notice heavier steering and lose the driver assistance features. Diagnose them with the maker\'s software.',
        ],
      },
    ],
    terms: [
      { term: 'Integral power steering gear', def: 'A steering gear that contains its own control valve and power piston.' },
      { term: 'Over-center adjustment', def: 'An internal steering gear adjustment that sets lash at the center position.' },
      { term: 'Aeration', def: 'Air mixed into hydraulic fluid, making it foamy and causing noise and erratic operation.' },
    ],
    quiz: [
      { q: 'Power steering fluid is foamy. The likely cause is:', choices: ['Air entering at a low level, loose suction hose or leaking pump seal', 'Fluid that is too new', 'A worn tie rod end', 'A misaligned pitman arm'], answer: 0, why: 'Air enters on the low-pressure side of the pump and foams the fluid.' },
      { q: 'Why must the pitman arm be installed on its alignment marks?', choices: ['So the gear center matches straight ahead and turning is equal both ways', 'To set toe', 'To adjust caster', 'To balance the steering wheel'], answer: 0, why: 'Off-mark installation puts the wheel off center and can limit turning in one direction.' },
    ],
  },

  'eng-injection': {
    sections: [
      {
        h: 'Cylinder contribution and cutout tests',
        p: [
          'The engine controller watches crankshaft speed very closely. Each firing stroke speeds the crankshaft up slightly. If one cylinder makes less power, the crankshaft speeds up less during that cylinder\'s stroke. Many controllers use this to adjust fuel for each cylinder at idle to smooth it out, and service tools display each cylinder\'s contribution or fuel correction.',
          'A cylinder cutout test turns off injectors one at a time while watching engine speed or fuel demand. When a healthy cylinder is cut out, the controller must add fuel to the others to hold idle speed. When a weak or dead cylinder is cut out, little changes. A weak cylinder can be an injector problem or a mechanical one (low compression from valves or rings), so follow up with a compression test or a relative compression test before replacing an injector.',
        ],
      },
      {
        h: 'Cleanliness and high-pressure parts',
        p: [
          'Clearances inside modern pumps and injectors are a few microns, much smaller than a human hair. A particle too small to see can score a nozzle needle or a pump plunger. Clean the area around a fitting before opening it, cap every opening immediately with clean caps, work with clean hands and lint-free cloths, and keep new parts sealed until they are installed.',
          'Many makers require new high-pressure lines or connectors when they are removed, because the sealing cones deform when tightened and may not seal again. Torque high-pressure fittings to spec with a torque wrench and the correct crow\'s foot, in the order specified. Never bend a high-pressure line to make it fit.',
        ],
      },
      {
        h: 'High-pressure safety',
        p: [
          'Common rail systems hold fuel at pressures that can exceed 30,000 psi. A pinhole leak at that pressure can inject fuel through the skin, causing an injury that looks small but can lead to loss of a finger or hand without urgent surgery. Never feel for a leak with your hand; use cardboard. After shutting the engine off, wait the time the maker specifies for rail pressure to drop, or confirm it has dropped with the scan tool, before loosening any high-pressure fitting.',
          'Fuel sprayed onto a hot exhaust or turbo can start a fire. Fit all shields and clamps that keep lines from rubbing, and check for leaks with the engine running only from a safe position after repairs.',
        ],
      },
    ],
    terms: [
      { term: 'Cylinder cutout test', def: 'Turning off injectors one at a time to find which cylinder is not contributing power.' },
      { term: 'Injection injury', def: 'An injury from high-pressure fluid forced through the skin; it requires urgent medical care.' },
    ],
    quiz: [
      { q: 'During a cutout test, cutting out cylinder 4 causes no change in fueling or speed. This means:', choices: ['Cylinder 4 is weak or dead; check injector and compression', 'Cylinder 4 is the strongest', 'The test failed', 'The rail pressure is too high'], answer: 0, why: 'A cylinder that contributes little makes no difference when cut out; find out whether the cause is fuel or mechanical.' },
      { q: 'How should you check for a high-pressure fuel leak on a running engine?', choices: ['With a piece of cardboard, never your hand', 'With your hand', 'With a rag held over the fitting', 'With a lit flashlight close to the fitting'], answer: 0, why: 'High-pressure fuel can penetrate skin; cardboard shows the spray without putting your body in its path.' },
    ],
  },
};
