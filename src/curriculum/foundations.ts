// Shop foundations: safety, tools and measurement, fasteners, and service information. These sit under every
// ASE area and come first in any heavy-duty program.
import type { Lesson } from './types';

export const FOUNDATIONS: Lesson[] = [
  {
    id: 'shop-safety',
    area: 'foundations',
    task: 'All ASE areas · General shop safety',
    title: 'Shop safety and hazardous materials',
    summary: 'Heavy trucks store energy everywhere: in compressed air, springs, hydraulics, batteries, hot fluids and raised loads. Most serious shop injuries come from releasing that energy by accident.',
    objectives: [
      'Name the stored-energy hazards on a heavy truck and how each is made safe before work starts.',
      'Describe correct lifting, jacking and blocking of a truck, and why a jack is never a support.',
      'Apply lockout/tagout, wheel chocking and air-system bleed-down before working under or on a vehicle.',
      'Read a Safety Data Sheet and choose the right personal protective equipment (PPE).',
      'Handle and dispose of used oil, coolant, filters, batteries, refrigerant and DEF correctly.',
    ],
    sections: [
      {
        h: 'Stored energy: the main hazard',
        fig: 'stored-energy',
        p: [
          'A technician is rarely hurt by a part that is sitting still. Injuries come from energy that is released when it was not expected: a spring brake chamber that is cut open, a tire that separates from a split rim, a truck that rolls when the parking brake is released by someone in the cab, an engine fan that turns when the engine is cranked, a hydraulic dump body that settles. Before any job, ask: what here can move, spin, pressurize, heat up or fall, and how is it locked out?',
          'On an air-braked truck the parking brakes are spring brakes. The springs inside a spring brake chamber are compressed with several thousand pounds of force. Never take apart or cut into the spring section of a chamber; a failed or replaced spring brake is replaced as a unit, and the spring is caged with the caging bolt before a chamber is removed. Draining the air tanks applies the spring brakes, which is what you want before working on brakes, but it also means a truck with no air cannot be moved without caging the springs.',
          'Wheel and tire assemblies are another major source of energy. A truck tire at 100–120 psi holds enough energy to kill if the assembly separates. OSHA 29 CFR 1910.177 requires a restraining device (a tire cage) when inflating tires on multi-piece and single-piece rims after they have been mounted, and requires the technician to stay out of the trajectory zone. Deflate a tire completely, by removing the valve core, before removing the wheel from a vehicle if the tire or rim may be damaged.',
        ],
      },
      {
        h: 'Securing the vehicle',
        p: [
          'Before working on or under a truck: park on a level surface, set the parking brakes, chock the wheels on both sides of an axle that stays on the ground, turn the key off and remove it, and hang a "Do Not Operate" tag on the steering wheel. If the job needs the engine running, keep the transmission in neutral with the parking brake set and the wheels chocked, and make sure no one is in front of or behind the truck.',
          'A floor jack or bottle jack only lifts. Once the load is up, it must be set on jack stands (safety stands) rated for the load, on a hard surface, under a solid frame or axle point. Never work under a vehicle held only by a jack, by air suspension, or by a lift that has not been set on its mechanical locks. Air suspensions must be dumped or blocked before working in the suspension area, because a height control valve can re-inflate the springs when air is applied and pinch a hand or arm.',
          'Tilt cabs and hoods: use the cab tilt pump and the mechanical safety support. A tilted cab is held by a hydraulic cylinder that can bleed down. Dump bodies, liftgates and cranes must be lowered or mechanically blocked with the body prop provided.',
        ],
      },
      {
        h: 'Lockout/tagout and electrical safety',
        p: [
          'Lockout/tagout (OSHA 29 CFR 1910.147) means isolating every energy source and putting a personal lock or tag on the isolation point so no one else can restore it while you work. On a truck that means: battery disconnect switch off (or the negative cable removed), key removed and tagged, air tanks drained when working on brakes or air systems, and hydraulic systems lowered and relieved.',
          'Disconnect the battery negative cable first and reconnect it last. That way, if the wrench touches the frame while loosening the positive terminal, nothing happens. Lead-acid batteries give off hydrogen when charging; a spark at the terminals can make a battery explode, spraying sulfuric acid. Wear eye protection and connect the last jumper or charger clamp to the frame, away from the battery.',
          'Hybrid and battery-electric trucks carry high-voltage systems (several hundred volts DC) marked with orange cables. Only technicians trained and equipped for high voltage, with rated gloves and a verified de-energize procedure, may work on them. A diesel technician should recognize the orange cables and stay away until the system is made safe.',
        ],
      },
      {
        h: 'Personal protective equipment',
        p: [
          'Safety glasses with side shields are worn at all times in the shop. Add a face shield for grinding, cutting, and when working on batteries or pressurized fluid systems. Use hearing protection around running engines, impact tools and air chisels; OSHA requires a hearing conservation program when noise averages 85 dBA over eight hours. Nitrile gloves protect skin from oil, fuel and coolant, which can cause dermatitis; used engine oil contains compounds that are harmful with long skin contact.',
          'Steel- or composite-toe boots with oil-resistant soles are standard. Remove rings, watches and necklaces, and tie back long hair, because belts, fans and drive shafts catch them. Never wear gloves near a rotating drill press or lathe chuck.',
          'High-pressure fluid is a hidden danger. Common rail fuel systems run above 2,000 bar (30,000 psi) and hydraulic systems run above 3,000 psi. A pinhole leak can inject fluid through the skin, which looks like a small puncture but needs emergency surgery. Never feel for a leak with your hand; use a piece of cardboard and wait the specified time after shutdown for rail pressure to bleed off.',
        ],
      },
      {
        h: 'Hazardous materials and the Safety Data Sheet',
        p: [
          'OSHA\'s Hazard Communication Standard (29 CFR 1910.1200) requires that every hazardous chemical in the shop have a Safety Data Sheet (SDS) available to workers, in a standard 16-section format, and that containers be labeled. Sections to know: 2 (hazards), 4 (first aid), 5 (fire fighting), 7 (handling and storage) and 8 (exposure controls and PPE).',
          'Used oil, used filters, coolant, solvents, batteries, refrigerant and brake dust each have their own handling rules. Used oil is collected and recycled, never poured on the ground or into a drain. Oil filters are hot-drained (at least 12 hours is the common practice) and recycled. Ethylene glycol coolant is toxic and sweet-tasting, so spills are cleaned up immediately and it is recycled or disposed of as the local rules require. Lead-acid batteries are returned for recycling. A/C refrigerant must be recovered with certified equipment by a technician certified under EPA Section 609; venting it is illegal.',
          'Older brake linings and clutch facings may contain asbestos. Never blow brake dust off with compressed air. Use a wet-wash or HEPA vacuum enclosure, which is the OSHA-accepted practice for brake and clutch work. Diesel exhaust is classified as a human carcinogen; run engines indoors only with an exhaust extraction hose connected.',
        ],
      },
      {
        h: 'Fire safety',
        p: [
          'Know the fire extinguisher classes: A (ordinary combustibles), B (flammable liquids such as fuel and oil), C (energized electrical) and D (combustible metals). Most shops use ABC dry-chemical extinguishers. Use the PASS method: Pull the pin, Aim at the base of the fire, Squeeze the handle, Sweep side to side.',
          'Diesel fuel is less volatile than gasoline but still burns; fuel-soaked rags are stored in a closed metal container. A DPF regeneration can heat exhaust components and the exhaust outlet past 600 °C (over 1,100 °F); never park a truck doing a parked regen near anything that can burn, and keep people away from the exhaust outlet.',
        ],
      },
    ],
    specs: [
      { item: 'Typical truck tire pressure', value: '100–120 psi cold', note: 'Use the load/inflation table for the actual tire.' },
      { item: 'OSHA noise action level', value: '85 dBA (8-hour average)', note: 'Hearing conservation program required at or above this level.' },
      { item: 'Common rail fuel pressure', value: 'up to about 2,500 bar (36,000 psi)', note: 'Wait the OEM bleed-down time before opening lines.' },
      { item: 'Parked regen exhaust temperature', value: 'can exceed 600 °C (1,100 °F)' },
      { item: 'SDS format', value: '16 sections (GHS format)' },
    ],
    procedures: [
      {
        id: 'secure-truck',
        title: 'Secure a truck before working under it',
        purpose: 'Make sure the truck cannot move, start, or settle while someone is under it.',
        tools: ['Wheel chocks', 'Jack and rated jack stands', 'Do Not Operate tag', 'Lock for battery disconnect'],
        steps: [
          { text: 'Park on a level, hard surface. Set the parking brake and put the transmission in neutral (or park on an automatic).' },
          { text: 'Shut the engine off, remove the key and hang a Do Not Operate tag on the steering wheel.' },
          { text: 'Chock the front and back of the tires on an axle that will stay on the ground.', caution: 'Spring brakes act only on the axles they are fitted to. Chock even when the parking brake is set.' },
          { text: 'Turn the battery disconnect off and lock it if the job involves the electrical system or rotating parts.' },
          { text: 'Lift with a jack at an OEM-approved lift point, then set rated jack stands under the frame or axle and lower the load onto them.', caution: 'Never rely on a jack, air suspension, or a lift without its mechanical locks.' },
          { text: 'On air suspension, exhaust the air springs or install the support blocks before working near them.' },
          { text: 'Shake-test the truck gently before going under it.' },
        ],
      },
    ],
    faults: [],
    terms: [
      { term: 'Lockout/tagout (LOTO)', def: 'A procedure that isolates energy sources and marks them so no one can re-energize equipment while it is being serviced (29 CFR 1910.147).' },
      { term: 'SDS', def: 'Safety Data Sheet: a 16-section document describing a chemical\'s hazards, safe handling and first aid.' },
      { term: 'Caging bolt', def: 'A bolt threaded into a spring brake chamber to hold the parking spring compressed so the chamber can be removed safely.' },
      { term: 'Trajectory zone', def: 'The area beside a tire and rim where parts would fly if the assembly separated during inflation.' },
    ],
    quiz: [
      { q: 'A truck is raised with a floor jack. What must be done before anyone goes under it?', choices: ['Pump the jack to its highest point', 'Lower the load onto rated jack stands', 'Set the parking brake only', 'Put the transmission in gear'], answer: 1, why: 'A jack is a lifting tool, not a support. The load must rest on rated stands under solid frame or axle points.' },
      { q: 'Which battery cable is disconnected first?', choices: ['Positive', 'Negative (ground)', 'Either one', 'The one nearest the starter'], answer: 1, why: 'Removing the ground first means a wrench touching the frame while you work on the positive terminal cannot complete a circuit.' },
      { q: 'Brake dust from an older truck should be cleaned with:', choices: ['Compressed air', 'A dry brush', 'A wet-wash or HEPA vacuum system', 'A shop rag'], answer: 2, why: 'Brake and clutch dust may contain asbestos. OSHA accepts wet methods and HEPA enclosures; blowing it into the air is prohibited.' },
      { q: 'You suspect a fuel leak on a running common rail engine. How do you find it?', choices: ['Run your hand along the lines', 'Pass a piece of cardboard near the lines', 'Loosen each line until it sprays', 'Pressurize the rail with shop air'], answer: 1, why: 'High-pressure fluid can inject through skin. Use cardboard or paper, and keep your hands and face away.' },
      { q: 'What does a spring brake chamber do when all the air is drained from the system?', choices: ['Releases the brakes', 'Applies the parking brakes', 'Nothing', 'Locks the steering'], answer: 1, why: 'Spring brakes are held off by air. Draining the air lets the springs apply the brakes, which is why a truck with no air cannot roll until the springs are caged.' },
      { q: 'Which extinguisher class covers burning diesel fuel?', choices: ['Class A', 'Class B', 'Class C', 'Class D'], answer: 1, why: 'Class B covers flammable and combustible liquids such as fuel, oil and grease.' },
      { q: 'Before inflating a truck tire that has just been mounted on a rim, the technician should:', choices: ['Stand directly over it to watch the bead', 'Put it in a restraining cage and stay out of the trajectory zone', 'Inflate it to 150 psi to seat the bead', 'Spray it with soap and inflate it on the truck'], answer: 1, why: 'OSHA 1910.177 requires a restraining device and that workers stay clear of the trajectory zone.' },
      { q: 'Where is the Safety Data Sheet\'s required PPE information found?', choices: ['Section 2', 'Section 4', 'Section 8', 'Section 16'], answer: 2, why: 'Section 8 is Exposure Controls / Personal Protection.' },
    ],
    sources: ['osha-1910', 'cfr-396', 'oem-pub'],
  },
  {
    id: 'tools-measure',
    area: 'foundations',
    task: 'All ASE areas · Tools and precision measurement',
    title: 'Tools and precision measurement',
    summary: 'Engine and drivetrain repair depends on measuring to a thousandth of an inch (0.025 mm) or better. Knowing how to read and care for precision tools is a core skill.',
    objectives: [
      'Read an outside micrometer, a dial indicator, a dial bore gauge and feeler gauges in inch and metric units.',
      'Choose the right tool to measure diameter, taper, out-of-round, end play, runout, flatness and clearance.',
      'Convert between inch and metric units and between pressure and torque units.',
      'Calibrate (zero) measuring tools and explain why temperature affects readings.',
    ],
    sections: [
      {
        h: 'Units and conversions',
        p: [
          'North American trucks use a mix of inch (SAE) and metric units, and service manuals often give both. The conversions every technician uses: 1 inch = 25.4 mm exactly; 0.001 in = 0.0254 mm; 1 mm = 0.03937 in. For pressure, 1 bar = 100 kPa = 14.5 psi. For torque, 1 lb-ft = 1.356 N·m and 1 N·m = 0.7376 lb-ft. For temperature, °F = °C × 1.8 + 32. For volume, 1 US gallon = 3.785 L.',
          'Inch-pound (lb-in) and pound-foot (lb-ft) are different: 12 lb-in = 1 lb-ft. Small fasteners such as valve cover bolts are often specified in lb-in, and using a lb-ft value there will strip or break them.',
        ],
      },
      {
        h: 'Micrometers',
        p: [
          'An outside micrometer measures diameter and thickness, such as a crankshaft journal, a piston pin or a valve stem. An inch micrometer has a spindle thread of 40 threads per inch, so one turn of the thimble moves the spindle 0.025 in. The sleeve is marked every 0.025 in, with numbered lines every 0.100 in, and the thimble is divided into 25 parts of 0.001 in. A vernier scale on the sleeve adds a fourth decimal place (0.0001 in). A metric micrometer moves 0.5 mm per turn with 50 thimble divisions of 0.01 mm.',
          'To read an inch micrometer: add the largest numbered sleeve line showing (each = 0.100), plus the number of 0.025 lines showing past it, plus the thimble line aligned with the sleeve index line. Example: 0.300 + 2 × 0.025 + 0.013 = 0.363 in.',
          'Use the ratchet or friction thimble so the measuring force is the same every time. Check zero with the anvils closed (0–1 in mic) or with a standard (larger mics) before use. Measure a journal at two places along its length (for taper) and at two positions 90° apart (for out-of-round).',
        ],
      },
      {
        h: 'Dial indicators and bore gauges',
        p: [
          'A dial indicator measures movement: crankshaft and camshaft end play, gear backlash, flywheel and brake rotor runout, and liner protrusion. Mount it on a magnetic base so the plunger is in line with the movement being measured and is preloaded slightly. Zero the bezel, then move the part through its full travel and read the total indicator reading (TIR).',
          'A dial bore gauge measures cylinder bores and liners, connecting rod big ends and main bores. It is set to the nominal size with a micrometer or a setting ring, then rocked in the bore; the smallest reading is the true diameter. Measure at the top of ring travel, the middle and the bottom, both in line with and across the crankshaft, to find wear, taper and out-of-round. Inside and telescoping (snap) gauges transfer an inside measurement to an outside micrometer.',
        ],
      },
      {
        h: 'Feeler gauges, straightedges and Plastigage',
        p: [
          'Feeler gauges are hardened steel blades of known thickness used for valve lash, piston ring end gap and side clearance, and with a precision straightedge to check flatness of cylinder heads, block decks and manifolds. The correct feel is a light drag: the blade slides with slight resistance but does not have to be forced.',
          'To check a cylinder head for warpage, lay the straightedge across the deck lengthwise, diagonally both ways and across, and try feeler gauges under it at each position. The largest blade that fits is the warpage at that point. Compare with the OEM limit, which on heavy-duty heads is typically only a few thousandths of an inch.',
          'Plastigage is a crushable plastic thread used to check bearing oil clearance. A piece is laid across the journal, the cap is torqued and removed without turning the crank, and the width of the flattened strip is compared with the scale on the package. It is a quick field check; micrometer and bore gauge measurement is more accurate.',
        ],
      },
      {
        h: 'Care and accuracy',
        p: [
          'Steel grows about 0.0000065 in per inch per °F (about 11–12 µm per meter per °C). A 5-inch journal measured 30 °F warmer than the tool reads about 0.001 in larger, which is a big error when the clearance spec is 0.002–0.005 in. Let parts and tools come to the same room temperature before final measurement, and hold micrometers by the insulated frame, not the spindle.',
          'Keep precision tools in their cases, clean the anvils, never use them as clamps or hammers, and have them checked against a calibrated standard on a schedule. A dropped micrometer must be checked before it is trusted.',
        ],
      },
      {
        h: 'Hand, power and diagnostic tools',
        p: [
          'Heavy truck work needs large drive sizes: 3/4 in and 1 in drive sockets and impact guns for wheel nuts and suspension fasteners, plus 1/2 in for most engine work. Use six-point sockets on tight fasteners; twelve-point sockets round off heads under high torque. Impact sockets (black, thicker walls) must be used on impact guns, because chrome hand sockets can shatter.',
          'Diagnostic tools include a digital multimeter (DMM), a laptop with the OEM software and an RP1210 vehicle communication adapter, pressure gauges and manometers for fuel, oil, boost and crankcase pressure, an infrared thermometer, a coolant refractometer, and a scan tool. The simulator\'s Multimeter and Diagnostic tools pages let you practise with the DMM and scan tool.',
        ],
      },
    ],
    specs: [
      { item: 'Inch to millimeter', value: '1 in = 25.4 mm (exact)' },
      { item: 'Pressure', value: '1 bar = 100 kPa ≈ 14.5 psi' },
      { item: 'Torque', value: '1 lb-ft ≈ 1.356 N·m; 12 lb-in = 1 lb-ft' },
      { item: 'Inch micrometer', value: '40 TPI spindle: 0.025 in per turn, 0.001 in per thimble division' },
      { item: 'Metric micrometer', value: '0.5 mm per turn, 0.01 mm per thimble division' },
      { item: 'Thermal growth of steel', value: '≈ 6.5 × 10⁻⁶ in/in/°F (≈ 11.7 × 10⁻⁶ /°C)' },
    ],
    procedures: [
      {
        id: 'measure-journal',
        title: 'Measure a crankshaft journal for wear, taper and out-of-round',
        purpose: 'Decide whether a journal can be reused, must be ground undersize, or the crankshaft replaced.',
        tools: ['Outside micrometer of the right range', 'Clean shop rag', 'OEM specifications'],
        steps: [
          { text: 'Clean the journal and let the crankshaft and micrometer reach room temperature.' },
          { text: 'Zero-check the micrometer against its standard.' },
          { text: 'Measure the journal near each end (position A and B) in the vertical direction and record.' },
          { text: 'Rotate 90° and measure at A and B again.' },
          { text: 'Taper = the difference between the A and B readings in the same direction. Out-of-round = the difference between the two readings 90° apart at the same position.' },
          { text: 'Compare the smallest diameter, the taper and the out-of-round with the OEM limits, and check the journal for scoring, heat discoloration and cracks.', caution: 'Some crankshafts are surface-hardened and cannot be ground; check the service manual.' },
        ],
      },
    ],
    terms: [
      { term: 'TIR', def: 'Total indicator reading: the full sweep of a dial indicator as a part is rotated, used for runout.' },
      { term: 'Taper', def: 'Difference in diameter from one end of a journal or bore to the other.' },
      { term: 'Out-of-round', def: 'Difference between two diameters measured 90° apart at the same position.' },
      { term: 'End play', def: 'Axial (lengthwise) movement of a shaft between its thrust surfaces.' },
      { term: 'Backlash', def: 'Free play between the teeth of two meshing gears.' },
    ],
    quiz: [
      { q: 'An inch micrometer shows the 0.200 line, three 0.025 lines past it, and thimble line 12. The reading is:', choices: ['0.212 in', '0.287 in', '0.275 in', '0.237 in'], answer: 1, why: '0.200 + 3 × 0.025 (0.075) + 0.012 = 0.287 in.' },
      { q: 'Which tool measures crankshaft end play?', choices: ['Outside micrometer', 'Dial indicator', 'Plastigage', 'Telescoping gauge'], answer: 1, why: 'End play is movement, read with a dial indicator while the crank is pried fore and aft.' },
      { q: 'A cylinder liner is measured at the top, middle and bottom of ring travel. The difference between top and bottom is:', choices: ['Out-of-round', 'Taper', 'Runout', 'Backlash'], answer: 1, why: 'Taper is the change in diameter along the bore. Out-of-round compares two directions at the same depth.' },
      { q: 'How many lb-in is 15 lb-ft?', choices: ['15', '125', '180', '1.25'], answer: 2, why: '15 × 12 = 180 lb-in.' },
      { q: 'A boost reading of 2 bar is about:', choices: ['14.5 psi', '29 psi', '200 psi', '2 psi'], answer: 1, why: '1 bar ≈ 14.5 psi, so 2 bar ≈ 29 psi.' },
      { q: 'Why should a 12-point socket not be used on a very tight hex bolt?', choices: ['It is too short', 'It contacts only the corners and can round the head', 'It is not metric', 'It cannot be used with an extension'], answer: 1, why: 'A six-point socket grips the flats. A twelve-point grips nearer the corners and can round them off under high torque.' },
      { q: 'You measure a warm crankshaft with a cold micrometer. The reading will be:', choices: ['Accurate', 'Larger than the true cold size', 'Smaller than the true size', 'Unreadable'], answer: 1, why: 'Steel expands with heat. A warm journal measures larger than it will be at room temperature.' },
    ],
    sources: ['doe-fund', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Practise with the multimeter', href: '#meter' }],
  },
  {
    id: 'fasteners',
    area: 'foundations',
    task: 'All ASE areas · Fasteners, torque and thread repair',
    title: 'Fasteners, torque and thread repair',
    summary: 'A bolt is a spring. Torque is only the way we stretch it to the right clamp load. Knowing how fasteners work prevents most head gasket, wheel-end and driveline failures.',
    objectives: [
      'Identify SAE and metric bolt grades from head markings.',
      'Explain the relationship between torque, friction and clamp load, and why lubrication changes it.',
      'Apply torque-angle and torque-to-yield procedures and know when a fastener must be replaced.',
      'Repair damaged threads with a tap, thread insert or oversize fastener.',
      'Use thread-locking compounds and sealants correctly.',
    ],
    sections: [
      {
        h: 'How a bolt holds',
        p: [
          'When a bolt is tightened it stretches very slightly, like a stiff spring, and that stretch pulls the joint together with a clamp load (preload). The joint stays tight as long as the clamp load is greater than the forces trying to separate or slide it. A loose bolt fails by fatigue because it sees the full working load every cycle; a correctly tightened bolt sees only a small part of it.',
          'Only about 10–15% of the torque applied to a dry bolt actually stretches it. Roughly half goes into friction under the head or nut and most of the rest into thread friction. That is why the condition of the threads and the lubricant used change the clamp load dramatically: oiling a bolt that is specified dry can raise clamp load by 25% or more at the same torque and stretch it past yield. Always follow the OEM instruction to install dry, oiled, or with a specified lubricant.',
        ],
      },
      {
        h: 'Grades and markings',
        p: [
          'SAE bolts are graded by radial lines on the head: no lines is Grade 2 (low strength), three lines is Grade 5 (about 120,000 psi tensile), and six lines is Grade 8 (about 150,000 psi tensile). Metric bolts are stamped with a property class such as 8.8, 10.9 or 12.9. The first number × 100 is the tensile strength in MPa; the second number is the yield-to-tensile ratio. A 10.9 bolt has about 1,000 MPa tensile strength and yields at 90% of that.',
          'Replace a fastener only with the same grade, length and thread. A lower grade bolt in a suspension, brake or driveline joint can stretch and let the joint loosen. Nuts must match the bolt grade too.',
        ],
      },
      {
        h: 'Torque, torque-angle and torque-to-yield',
        fig: 'torque-sequence',
        p: [
          'A torque wrench measures twist, not stretch. Click-type wrenches are the most common; set them to the value and pull smoothly at the handle until the click, then stop. Store click wrenches at their lowest setting so the spring does not take a set, and have them calibrated regularly. Never use a torque wrench to loosen fasteners.',
          'Because torque alone gives scattered clamp loads, critical joints such as cylinder heads, connecting rods and main caps use torque-plus-angle: a snug torque to seat the parts, then a specified number of degrees of rotation, measured with an angle gauge. Turning by angle stretches the bolt by a predictable amount regardless of friction.',
          'Torque-to-yield (TTY) bolts are tightened into their yield zone, where they stretch permanently. This gives a very even clamp load, but the bolt cannot be reused because it has already yielded. Many head bolts and connecting rod bolts are TTY; the service manual says whether they can be reused and may give a maximum length to measure.',
          'Tightening sequence matters. Heads, manifolds and covers are tightened from the center outward in a spiral or criss-cross pattern, in stages, so the part is pulled down evenly and does not warp.',
        ],
      },
      {
        h: 'Wheel fasteners',
        p: [
          'Hub-piloted disc wheels (the current North American standard) use two-piece flange nuts with M22 × 1.5 threads, tightened in a star pattern. A common industry torque is 450–500 lb-ft with oiled threads (two drops of oil on the stud threads and between the nut and flange, not on the wheel face), but use the wheel or axle maker\'s spec. Wheel nuts are re-torqued after the first 50–100 miles because paint and dirt between the parts compress. Loose wheel nuts show rust streaks and elongated stud holes.',
        ],
      },
      {
        h: 'Thread repair, locking compounds and sealants',
        p: [
          'Damaged threads can be cleaned with a thread chaser (which reforms threads without removing metal) or recut with a tap. Stripped holes are repaired with a helical coil insert (such as a Heli-Coil) or a solid threaded insert: drill the specified oversize hole, tap it with the special tap, and install the insert. A broken bolt is removed with a screw extractor after drilling a pilot hole on center, or by welding a nut onto it, which also heats it and helps break corrosion.',
          'Anaerobic thread-locking compounds cure in the absence of air between metal threads. Medium strength (commonly blue) can be removed with hand tools; high strength (commonly red) usually needs heat to remove. Use them only where the OEM specifies, because they change the torque-tension relationship. Pipe thread sealant is used on tapered pipe threads; Teflon tape is avoided on fuel and hydraulic fittings because shreds can block small passages.',
        ],
      },
    ],
    specs: [
      { item: 'SAE Grade 5', value: '3 radial lines, ≈ 120,000 psi tensile' },
      { item: 'SAE Grade 8', value: '6 radial lines, ≈ 150,000 psi tensile' },
      { item: 'Metric class 10.9', value: '≈ 1,000 MPa tensile, yield ≈ 900 MPa' },
      { item: 'Torque that stretches the bolt', value: 'about 10–15% (rest is friction)' },
      { item: 'Hub-piloted wheel nuts (M22×1.5)', value: 'commonly 450–500 lb-ft, oiled', note: 'Use the wheel/axle maker\'s spec. Re-torque after 50–100 miles.' },
    ],
    procedures: [
      {
        id: 'torque-angle',
        title: 'Tighten a cylinder head with torque-angle',
        purpose: 'Get an even, correct clamp load on the head gasket.',
        tools: ['Torque wrench', 'Angle gauge', 'New head bolts if TTY', 'Specified lubricant'],
        steps: [
          { text: 'Clean and chase the bolt holes in the block; blow out oil or coolant from blind holes.', caution: 'Fluid left in a blind hole can crack the block when the bolt is tightened (hydraulic lock).' },
          { text: 'Check whether the bolts are torque-to-yield. Replace them if so, or measure length against the maximum if reuse is allowed.' },
          { text: 'Lubricate threads and under the heads exactly as specified.' },
          { text: 'Install the bolts and run them down by hand.' },
          { text: 'Tighten in the specified sequence (center outward) to the first torque stage, then the second stage.' },
          { text: 'Turn each bolt the specified angle in sequence using an angle gauge, in one smooth pull.' },
          { text: 'Do not re-torque after angle tightening unless the procedure says to.' },
        ],
      },
    ],
    terms: [
      { term: 'Preload (clamp load)', def: 'The tension in a tightened bolt that holds the joint together.' },
      { term: 'Yield point', def: 'The stress at which a material stops springing back and stretches permanently.' },
      { term: 'Torque-to-yield', def: 'A fastener tightened into its yield range for even clamp load; usually single use.' },
      { term: 'Thread chaser', def: 'A tool that cleans and reforms existing threads without cutting new metal.' },
    ],
    quiz: [
      { q: 'An SAE bolt head has six radial lines. Its grade is:', choices: ['Grade 2', 'Grade 5', 'Grade 8', 'Class 10.9'], answer: 2, why: 'Grade 8 has six lines; Grade 5 has three; Grade 2 has none.' },
      { q: 'A bolt specified to be installed dry is oiled and tightened to the same torque. The clamp load will be:', choices: ['Lower', 'Higher, possibly past yield', 'The same', 'Zero'], answer: 1, why: 'Less friction means more of the torque stretches the bolt.' },
      { q: 'Why are torque-to-yield bolts usually replaced?', choices: ['They rust', 'They have stretched permanently', 'They are cheaper', 'They are soft'], answer: 1, why: 'They are tightened into their yield zone, so they are already permanently elongated.' },
      { q: 'Cylinder head bolts are generally tightened:', choices: ['From one end to the other', 'From the center outward in stages', 'In any order to final torque', 'Outside in'], answer: 1, why: 'Center-outward in stages pulls the head down evenly and prevents warping.' },
      { q: 'In a metric 10.9 bolt, the "9" means:', choices: ['9 mm diameter', 'Yield is 90% of tensile strength', '900 MPa tensile', 'Thread pitch 0.9'], answer: 1, why: 'The second number is the ratio of yield to tensile strength.' },
      { q: 'What is the main reason a loose bolt breaks?', choices: ['Corrosion', 'Fatigue from seeing the full load every cycle', 'Over-tightening', 'Heat'], answer: 1, why: 'A properly preloaded joint shields the bolt from most of the varying load. A loose one takes all of it and fatigues.' },
    ],
    sources: ['oem-pub', 'tmc-rp'],
  },
  {
    id: 'service-info',
    area: 'foundations',
    task: 'All ASE areas · Service information and the repair process',
    title: 'Service information, work orders and the diagnostic process',
    summary: 'Good technicians fix the cause, not the symptom. They do it by following a repeatable process and documenting it on the repair order.',
    objectives: [
      'Locate and decode the VIN, engine serial number and component identification tags.',
      'Use OEM service information, wiring diagrams and technical service bulletins.',
      'Follow the "3 Cs" on a repair order: complaint, cause, correction.',
      'Apply a logical diagnostic strategy: verify, research, test, repair, verify.',
      'Explain the federal requirements for inspection, repair and maintenance records (49 CFR 396).',
    ],
    sections: [
      {
        h: 'Identifying the vehicle',
        p: [
          'The 17-character Vehicle Identification Number (VIN) identifies the manufacturer, model, year and serial number. Character 10 is the model year code. The VIN is on the driver door frame label and on the frame rail. The truck\'s data plate also lists gross vehicle weight rating (GVWR), axle ratings and tire sizes.',
          'Major components carry their own tags: the engine serial number and model are on a data plate on the valve cover or block, and the emissions label (the "Vehicle Emission Control Information" label) lists the engine family, displacement, model year standards met and the aftertreatment fitted. Transmissions, axles and ECMs have their own serial and part numbers. Parts must be ordered by these numbers, not by the truck model alone, because the same truck model can be built with many different components.',
        ],
      },
      {
        h: 'Service information',
        p: [
          'Every OEM publishes service manuals, troubleshooting guides, wiring diagrams, parts catalogs and technical service bulletins (TSBs), most of them now through online portals. TSBs describe known problems and updated fixes; checking for them before starting a diagnosis can save hours. Recall campaigns are safety-related and must be completed.',
          'Diagnostic software from the engine maker reads fault codes, live data and freeze frames, runs tests such as cylinder cutout and forced regeneration, and programs parameters. It connects through the 9-pin diagnostic connector (the green 9-pin connector on newer trucks supports 500 kbit/s J1939) using an RP1210-compliant adapter.',
        ],
      },
      {
        h: 'The 3 Cs and the repair order',
        p: [
          'A repair order (work order) records the complaint (what the driver reports, in their words, with when and how it happens), the cause (what the technician found, with test results), and the correction (what was done, with parts and time). A clear record protects the shop, satisfies warranty claims and builds a history that helps the next technician.',
          'Under 49 CFR 396.3, motor carriers must keep records for each vehicle they control for 30 days or more, including an identification of the vehicle, a schedule of inspection and maintenance, and a record of inspection, repairs and maintenance. Records are kept for one year and for six months after the vehicle leaves the carrier\'s control. Drivers complete a post-trip Driver Vehicle Inspection Report (DVIR) under 396.11 when defects are found, and the carrier must certify repairs before the vehicle is dispatched.',
        ],
      },
      {
        h: 'A diagnostic strategy',
        p: [
          'Step 1, verify the complaint: talk to the driver, operate the truck under the same conditions, and confirm the symptom. Many "no problem found" comebacks happen because the complaint was never reproduced.',
          'Step 2, gather information: check codes (active and inactive), freeze frame data, repair history, TSBs and the service manual troubleshooting tree. Do a visual inspection: fluid levels, leaks, damaged wiring, loose connections and obvious damage.',
          'Step 3, think before testing: list the possible causes, then test the most likely and easiest-to-check first. A fault code tells you what the ECM saw (for example, voltage below normal on a sensor circuit), not which part failed. Test the circuit before replacing the sensor.',
          'Step 4, isolate the cause with tests that prove or disprove each possibility. Step 5, repair the root cause, not only the failed part: a blown fuse was caused by a short; a failed turbo was often starved of oil. Step 6, verify the repair by repeating the conditions that caused the complaint, and clear codes only after recording them.',
        ],
      },
    ],
    specs: [
      { item: 'VIN length', value: '17 characters (10th = model year)' },
      { item: 'Maintenance record retention (49 CFR 396.3)', value: '1 year, and 6 months after the vehicle leaves the carrier' },
      { item: 'Annual periodic inspection (49 CFR 396.17)', value: 'at least once every 12 months' },
      { item: 'Diagnostic connector (current trucks)', value: '9-pin Deutsch, green = J1939 at 500 kbit/s capable' },
    ],
    procedures: [],
    terms: [
      { term: 'TSB', def: 'Technical Service Bulletin: an OEM notice of a known problem and its fix.' },
      { term: 'DVIR', def: 'Driver Vehicle Inspection Report (49 CFR 396.11).' },
      { term: 'Freeze frame', def: 'A snapshot of operating data stored by the ECM at the moment a fault code set.' },
      { term: 'Root cause', def: 'The underlying reason a part failed, which must be corrected so the failure does not repeat.' },
    ],
    quiz: [
      { q: 'What are the "3 Cs" on a repair order?', choices: ['Check, clean, change', 'Complaint, cause, correction', 'Codes, circuits, components', 'Call, confirm, close'], answer: 1, why: 'Complaint, cause and correction document what was wrong, why, and what was done.' },
      { q: 'What is the first step in diagnosing a driver complaint?', choices: ['Replace the most common part', 'Clear the codes', 'Verify the complaint', 'Order parts'], answer: 2, why: 'If you cannot reproduce the symptom, you cannot prove you fixed it.' },
      { q: 'An ECM sets "voltage below normal" on the coolant temperature sensor circuit. The best next step is:', choices: ['Replace the sensor', 'Replace the ECM', 'Test the sensor circuit and connector', 'Clear the code and release the truck'], answer: 2, why: 'The code describes what the ECM saw on the circuit. A shorted wire or bad connector gives the same code as a failed sensor.' },
      { q: 'Which character of the VIN gives the model year?', choices: ['1st', '8th', '10th', '17th'], answer: 2, why: 'Position 10 is the model year code.' },
      { q: 'Under 49 CFR 396.17, a commercial motor vehicle must have a periodic inspection at least:', choices: ['Every 6 months', 'Every 12 months', 'Every 24 months', 'Every 100,000 miles'], answer: 1, why: 'The annual (periodic) inspection is required at least once every 12 months.' },
      { q: 'A turbocharger failed from oil starvation. Correcting only the turbo is:', choices: ['A complete repair', 'Fixing the symptom, not the root cause', 'Required by warranty', 'The fastest correct fix'], answer: 1, why: 'Unless the oil supply problem is found and fixed, the new turbo will fail too.' },
    ],
    sources: ['cfr-396', 'tmc-rp', 'sae-j1939', 'oem-pub'],
    sim: [{ label: 'Use the scan tool', href: '#scan' }],
  },
];
