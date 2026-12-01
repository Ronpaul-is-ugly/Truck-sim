// Foundations round 2: high-voltage safety on electric and hybrid trucks, lifting and rigging, welding and frame rules,
// shop environmental compliance, and the technician career path and qualifications. Regulatory numbers come from
// OSHA 29 CFR 1910, NFPA 70E, 40 CFR 279 and 49 CFR 396; check the current text before relying on them.
import type { Lesson } from './types';

export const FOUNDATIONS_B: Lesson[] = [
  {
    id: 'fnd-hv-safety',
    area: 'foundations',
    task: 'Foundations · Shop Safety · Electrical',
    title: 'High-voltage safety on electric and hybrid trucks',
    summary: 'Battery-electric and hybrid trucks carry hundreds of volts of DC that can kill on contact. This lesson covers how the high-voltage system is built, the PPE and meters you need, how to safely de-energize and verify, and what to do about battery fires.',
    objectives: [
      'Identify high-voltage components and cabling on electric and hybrid trucks.',
      'Select and inspect PPE and meters rated for high-voltage work.',
      'Perform a de-energize and verify-absence-of-voltage procedure.',
      'Describe lithium-ion battery hazards, thermal runaway and damaged-battery handling.',
    ],
    sections: [
      {
        h: 'The high-voltage system',
        fig: 'hv-system',
        p: [
          'Electric and hybrid trucks use a traction battery of several hundred volts DC (commonly 400 to 800 V on newer designs), an inverter that drives the traction motor, a DC-to-DC converter that charges the normal 12 or 24 V system, electric accessories such as the air compressor, power steering pump and HVAC compressor, and an on-board charger or a fast-charging inlet. High-voltage cables are bright orange by industry convention. Any DC system above about 60 V is treated as a shock hazard, and the high-voltage system on a truck is far above that.',
          'The high-voltage system floats: neither side is connected to the chassis. An isolation monitoring device constantly checks the resistance between the high-voltage circuits and the chassis and sets a fault if insulation breaks down. Contactors (heavy relays) inside the battery pack connect the pack to the vehicle only when the system is on. Large capacitors in the inverter and other modules can hold a dangerous charge for minutes after the contactors open, which is why every maker specifies a wait time before touching high-voltage parts.',
        ],
      },
      {
        h: 'Training, PPE and meters',
        p: [
          'Only trained and authorized technicians should work on high-voltage components. NFPA 70E (Standard for Electrical Safety in the Workplace) and OSHA electrical rules set the framework: assess the hazard, de-energize when possible, verify, and use PPE rated for the voltage. Rubber insulating gloves are rated by class; Class 0 gloves are rated for up to 1,000 V AC and are the common choice for vehicle work. Wear leather protectors over them, inspect and air-test them for pinholes before each use, and have them electrically retested at the interval required (commonly every six months).',
          'Use a digital multimeter and test leads rated CAT III 1,000 V or higher, with guarded probe tips. Remove watches and rings, use insulated tools, keep one hand away when probing, and set up a barrier or signs around the vehicle so others do not touch it. Some shops require a second trained person present for high-voltage work.',
        ],
      },
      {
        h: 'De-energize and verify',
        p: [
          'Follow the vehicle maker\'s procedure exactly. In general: key off and remove the key, isolate the low-voltage battery so the contactors cannot close, remove the high-voltage service disconnect (manual service disconnect or maintenance plug) and keep it in your possession, apply your lock and tag, and wait the specified time for capacitors to discharge. Then verify absence of voltage at the specified test points using the live-dead-live method: test the meter on a known live source, test the circuit (it should read near zero), then test the meter on the known source again to prove it still works.',
          'Never assume a system is dead because the truck is off or the dash is dark. Charging cables must be disconnected; some trucks can wake their high-voltage system for battery heating or scheduled charging.',
        ],
      },
      {
        h: 'Battery hazards and fires',
        p: [
          'Lithium-ion cells that are crushed, punctured, overcharged or internally shorted can enter thermal runaway, a self-heating reaction that releases flammable and toxic gases and can reignite hours or days later. Signs include hissing, venting smoke, popping and heat. A damaged pack after a collision must be treated as live and unstable: isolate the vehicle outdoors away from buildings, monitor temperature, and follow the maker\'s emergency response guide. Firefighting usually requires very large amounts of water to cool the pack.',
          'Store removed packs only as the maker directs, and ship them under hazardous materials rules for lithium batteries. Do not open a battery pack unless trained and authorized for that level of work.',
        ],
      },
    ],
    specs: [
      { item: 'High-voltage cable color', value: 'orange (industry convention)' },
      { item: 'Shock hazard threshold (DC)', value: 'treat > ≈ 60 V DC as hazardous' },
      { item: 'Class 0 rubber gloves', value: 'rated up to 1,000 V AC; air-test before each use' },
      { item: 'Meter rating', value: 'CAT III 1,000 V or higher' },
      { item: 'Verify method', value: 'live-dead-live after the maker\'s wait time' },
    ],
    procedures: [
      {
        id: 'fnd-hv-deenergize',
        title: 'De-energize and verify a high-voltage system',
        purpose: 'Make the high-voltage system safe before working on it.',
        tools: ['Class 0 gloves with leather protectors', 'CAT III 1,000 V meter', 'Lock and tag', 'Maker\'s procedure'],
        steps: [
          { text: 'Barricade the work area. Key off, remove the key and disconnect any charging cable.' },
          { text: 'Disconnect the low-voltage battery as the procedure directs.' },
          { text: 'Wearing gloves, remove the high-voltage service disconnect. Keep it with you and apply your lock and tag.', caution: 'Inspect and air-test gloves first.' },
          { text: 'Wait the specified discharge time.' },
          { text: 'Verify absence of voltage with live-dead-live at the specified points (positive to negative, each to chassis).' },
          { text: 'Only then begin work. Reverse the steps to re-energize after all covers are installed.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Isolation fault code', causes: ['Damaged HV cable insulation', 'Coolant leak into HV component', 'Failed component'], checks: ['Follow maker\'s isolation test with insulation tester', 'Inspect cables and connectors'] },
      { symptom: 'Battery pack hot, hissing or venting', causes: ['Thermal runaway starting'], checks: ['Evacuate area, move outdoors if safe, call emergency services, follow emergency response guide'] },
    ],
    terms: [
      { term: 'Service disconnect', def: 'Removable plug or switch that breaks the high-voltage circuit for service.' },
      { term: 'Contactor', def: 'Heavy-duty relay that connects the battery pack to the vehicle.' },
      { term: 'Isolation monitoring', def: 'Continuous check of insulation resistance between high-voltage circuits and chassis.' },
      { term: 'Thermal runaway', def: 'Self-sustaining overheating of a lithium-ion cell.' },
      { term: 'Live-dead-live', def: 'Test a known source, the circuit, then the known source again to prove a zero reading.' },
    ],
    quiz: [
      { q: 'High-voltage cables on electric trucks are usually colored:', choices: ['Red', 'Orange', 'Blue', 'Black'], answer: 1, why: 'Orange identifies high-voltage cabling.' },
      { q: 'Why wait after removing the service disconnect?', choices: ['To let the battery cool', 'To let capacitors discharge', 'For the coolant to drain', 'It is not needed'], answer: 1, why: 'Inverter capacitors can hold a dangerous charge for minutes.' },
      { q: 'The live-dead-live method proves:', choices: ['That the meter is working when it reads zero', 'The battery is charged', 'The gloves are good', 'The contactors closed'], answer: 0, why: 'Testing a known source before and after proves the zero reading is real.' },
      { q: 'Class 0 rubber insulating gloves should be:', choices: ['Used without protectors', 'Air-tested for leaks before each use and worn with leather protectors', 'Washed in solvent', 'Replaced only when torn'], answer: 1, why: 'Pinholes are invisible; protectors prevent cuts.' },
    ],
    sources: ['nfpa-70e', 'osha-1910', 'oem-pub'],
  },
  {
    id: 'fnd-lifting',
    area: 'foundations',
    task: 'Foundations · Shop Safety',
    title: 'Lifting, jacking and rigging heavy components',
    summary: 'Trucks, engines and transmissions are heavy enough to kill if they fall. This lesson covers vehicle lifts, jacks and stands, engine and transmission handling, slings and chains, and safe rigging habits.',
    objectives: [
      'Choose the correct lift or jack and supports for the job and the vehicle weight.',
      'Inspect lifting equipment, slings and chains before use.',
      'Calculate how sling angle changes the load on each leg.',
      'Remove and install heavy components with a controlled plan.',
    ],
    sections: [
      {
        h: 'Vehicle lifts and stands',
        p: [
          'Heavy-duty shops use in-ground lifts, pits, and portable column (mobile) lifts that lift each wheel. Every lift has a rated capacity per column or per lift; know the vehicle weight and how it is distributed, because a tractor is much heavier at the front axle. Use only the lifting points and adapters the lift and truck makers specify, engage the mechanical locks before going under, and never stand under a load held only by hydraulics. The industry standard for lift operation and inspection in North America is ANSI/ALI ALOIM, which calls for trained operators and at least annual inspection by a qualified inspector.',
          'Floor jacks are for lifting, not holding. Once raised, set the axle on jack stands rated for the load, on a hard, level floor, and lower the jack until the stands carry the weight. Chock wheels still on the ground. Air suspension trucks may settle as air bleeds off, so support the frame, not only the axle, when the job requires it.',
        ],
      },
      {
        h: 'Slings, chains and hooks',
        p: [
          'Lifting slings (wire rope, alloy chain or synthetic web) and hooks have a rated working load limit (WLL) marked on a tag. Never use an untagged sling or a chain that is not rated for overhead lifting (grade 80 or 100 alloy, marked). Inspect before each use: cuts, burns or broken stitching on web slings, broken wires or kinks in wire rope, stretched or nicked links on chain, and opened or bent hooks with missing latches. Remove damaged items from service.',
          'Sling angle matters. When a two-leg sling lifts at an angle, each leg carries more than half the load. At 60 degrees from horizontal each leg carries about 58 percent of the load; at 45 degrees about 71 percent; at 30 degrees, 100 percent. Keep sling angles steep (closer to vertical) and use a spreader bar or engine lift plate where possible.',
        ],
      },
      {
        h: 'Engines and transmissions',
        p: [
          'Heavy-duty engines weigh roughly 2,500 to 3,500 lb dressed; transmissions several hundred pounds. Use the maker\'s lifting eyes and a rated engine lift fixture that lets you adjust the center of gravity so the engine hangs level. Use a shop crane or overhead hoist rated for the load with the boom at the correct extension (cranes lose capacity as the boom extends). Transmissions come out on a transmission jack with a cradle and safety chain, never balanced on a floor jack.',
          'Plan the lift: weight, attachment points, path, where it will be set down, and who signals. Keep hands and feet out from under the load, move slowly, and set the engine on a stand or cribbing rated for it.',
        ],
      },
      {
        h: 'Forklifts and tilting cabs',
        p: [
          'Operating a forklift (powered industrial truck) requires training and evaluation under OSHA 1910.178. Tilt cabs and hoods must be fully raised and locked with the safety prop or latch engaged before working under them. Hydraulic tilt systems can drift; never rely on the pump alone.',
        ],
      },
    ],
    specs: [
      { item: 'Two-leg sling, 60° from horizontal', value: 'each leg ≈ 58% of load' },
      { item: 'Two-leg sling, 45°', value: 'each leg ≈ 71% of load' },
      { item: 'Two-leg sling, 30°', value: 'each leg ≈ 100% of load' },
      { item: 'Overhead lifting chain', value: 'alloy grade 80 or 100, tagged with WLL' },
      { item: 'Lift standard', value: 'ANSI/ALI ALOIM: trained operators, annual inspection' },
    ],
    procedures: [
      {
        id: 'fnd-engine-lift',
        title: 'Lift an engine out of a chassis',
        purpose: 'Remove a heavy engine without injury or damage.',
        tools: ['Rated shop crane or overhead hoist', 'Engine lift fixture', 'Engine stand or cribbing'],
        steps: [
          { text: 'Confirm the engine weight and the crane capacity at the boom extension you will use.' },
          { text: 'Inspect the fixture, chains and hooks. Attach to the maker\'s lifting points.' },
          { text: 'Take up slack and check every disconnect (wires, hoses, mounts, bellhousing).' },
          { text: 'Lift slowly a few inches, check balance and adjust the fixture so the engine hangs level.', caution: 'Never put any part of your body under the load.' },
          { text: 'Move it clear and lower onto a rated stand or cribbing.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Load swings or tilts when lifted', causes: ['Center of gravity not under hook', 'Uneven sling lengths'], checks: ['Lower and adjust fixture'] },
      { symptom: 'Truck settles on stands over time', causes: ['Air suspension bleeding down', 'Stands on soft surface'], checks: ['Support frame', 'Use plates or a hard floor'] },
    ],
    terms: [
      { term: 'WLL', def: 'Working load limit: the maximum load a sling or hook may carry in service.' },
      { term: 'Sling angle', def: 'Angle between a sling leg and horizontal; shallower angles raise leg tension.' },
      { term: 'Spreader bar', def: 'Bar that keeps sling legs vertical over a long load.' },
      { term: 'Cribbing', def: 'Stacked blocks used to support heavy loads.' },
    ],
    quiz: [
      { q: 'A two-leg sling at 30° from horizontal puts how much load on each leg?', choices: ['About 50%', 'About 71%', 'About 100%', 'About 25%'], answer: 2, why: 'Tension = load ÷ (2 × sin 30°) = 100% per leg.' },
      { q: 'After raising an axle with a floor jack you should:', choices: ['Work under it right away', 'Set it on rated stands and lower the jack onto them', 'Add a second jack', 'Deflate the tires'], answer: 1, why: 'Jacks lift; stands hold.' },
      { q: 'Which chain can be used for overhead lifting?', choices: ['Any tow chain', 'Tagged alloy grade 80 or 100 chain', 'Grade 30 proof coil', 'Binder chain'], answer: 1, why: 'Only rated alloy lifting chain is allowed overhead.' },
      { q: 'Why do shop cranes have several capacity ratings?', choices: ['Capacity falls as the boom extends', 'They change with temperature', 'For marketing', 'They do not'], answer: 0, why: 'Longer boom extension means more leverage on the crane.' },
    ],
    sources: ['osha-1910', 'ali-lift', 'oem-pub'],
  },
  {
    id: 'fnd-welding-frame',
    area: 'foundations',
    task: 'Foundations · Shop Safety · Suspension & Steering (frames)',
    title: 'Welding, cutting and frame modification rules',
    summary: 'Welding and torch work on trucks can destroy electronics, start fires and weaken frames. This lesson covers hot work safety, protecting modules, and the rules truck makers set for drilling and welding frame rails.',
    objectives: [
      'Apply hot work safety: fire watch, PPE, ventilation and flammable material control.',
      'Protect electronic modules and batteries when welding on a truck.',
      'State common maker rules for drilling, welding and heating frame rails.',
      'Explain why heat-treated frame rails must not be welded or heated.',
    ],
    sections: [
      {
        h: 'Hot work safety',
        p: [
          'Welding, cutting, grinding and torch heating are hot work. Before starting, move or cover flammable materials near the work (OSHA 1910.252 uses a 35 ft radius), check for fuel, oil or DEF leaks and fuel vapors near the work, have a suitable fire extinguisher at hand, and post a fire watch if sparks can reach places you cannot see. Never weld or cut on or near fuel tanks, air tanks, or containers that held flammable liquids unless they have been cleaned and made safe by an approved method.',
          'Wear a welding helmet with the correct shade, flame-resistant clothing, gloves and safety glasses under the helmet. Galvanized, painted and coated parts give off toxic fumes; use local exhaust or remove coatings first. Protect others with welding screens. Compressed gas cylinders must be secured upright, capped when not in use, and oxygen stored separate from fuel gases.',
        ],
      },
      {
        h: 'Protecting electronics',
        p: [
          'Welding current flows through the chassis looking for a path back to the welder\'s ground clamp. If it passes through a module or wiring, it can damage electronics. Follow the maker\'s procedure, which usually includes: disconnect the battery negative cables (or use the battery disconnect switch), disconnect connectors at modules near the weld area (ECM, ABS and others as specified), and attach the welder ground clamp to clean metal as close as possible to the weld on the same part being welded. Never let the ground path cross a bearing, axle, spring or module.',
        ],
      },
      {
        h: 'Frame rules',
        fig: 'frame-weld',
        p: [
          'Truck frame rails are designed for bending loads, and the top and bottom flanges carry the highest stress. For this reason makers generally prohibit drilling holes in the flanges and set rules for holes in the web: minimum distance from the flanges, minimum spacing between holes, and maximum hole size. Most makers also prohibit welding attachments to frame rails or welding the flanges, and many heat-treated rails must never be welded or heated with a torch, because the heat destroys the heat treatment and creates a weak, brittle area that can crack.',
          'Frame extensions, wheelbase changes and cracked-rail repairs must follow the truck maker\'s body builder guidelines or engineering approval, using the specified reinforcements (fish plates, inserts) and Grade 8 or huck-type fasteners. Bolted body mounts are preferred over welded ones. A cracked frame rail is an out-of-service defect under the CVSA criteria in many cases.',
        ],
      },
    ],
    specs: [
      { item: 'Flammable clearance for hot work', value: '35 ft or covered/shielded (OSHA 1910.252)' },
      { item: 'Frame flange holes', value: 'generally prohibited by truck makers' },
      { item: 'Heat-treated rails', value: 'do not weld or heat' },
      { item: 'Welder ground clamp', value: 'on the part being welded, close to the weld' },
    ],
    procedures: [
      {
        id: 'fnd-weld-prep',
        title: 'Prepare a truck for welding',
        purpose: 'Protect people, the truck and its electronics before hot work.',
        tools: ['Welder', 'Fire extinguisher', 'Welding blankets', 'Maker\'s procedure'],
        steps: [
          { text: 'Check the maker\'s guidelines for whether welding is allowed on this part.' },
          { text: 'Clear or cover flammables; check for fuel and oil leaks; set up the extinguisher and fire watch.' },
          { text: 'Disconnect batteries and the specified module connectors.' },
          { text: 'Clean the metal and attach the ground clamp close to the weld on the same part.' },
          { text: 'Weld, then inspect, let the area cool, and stay for the fire watch period before reconnecting.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Modules dead or codes after welding', causes: ['Welding current passed through electronics', 'Batteries not disconnected'], checks: ['Module power and grounds', 'Codes', 'Maker\'s procedure followed'] },
      { symptom: 'Frame crack near a hole or weld', causes: ['Hole in flange', 'Weld on heat-treated rail', 'Overload'], checks: ['Inspect and repair per maker\'s guidelines'] },
    ],
    terms: [
      { term: 'Hot work', def: 'Welding, cutting, brazing or other work that makes sparks or flame.' },
      { term: 'Fire watch', def: 'A person who watches for fires during and after hot work.' },
      { term: 'Flange', def: 'Top or bottom horizontal leg of a frame rail.' },
      { term: 'Web', def: 'Vertical section of a frame rail between the flanges.' },
      { term: 'Heat-treated rail', def: 'Frame rail hardened by heat treatment; welding or heating weakens it.' },
    ],
    quiz: [
      { q: 'Where should the welder ground clamp go?', choices: ['On the battery negative', 'On the part being welded, close to the weld', 'On the axle', 'On the cab'], answer: 1, why: 'A short path keeps current out of bearings and electronics.' },
      { q: 'Truck makers generally prohibit drilling holes in:', choices: ['The frame web', 'The frame flanges', 'Crossmembers', 'Brackets'], answer: 1, why: 'Flanges carry the highest bending stress.' },
      { q: 'Why not weld on a heat-treated frame rail?', choices: ['It voids paint', 'Heat destroys the treatment and leaves a weak area', 'It is too thick', 'It rusts'], answer: 1, why: 'Local heating removes the strength the treatment gave.' },
      { q: 'Before welding near the ECM you should:', choices: ['Run the engine', 'Disconnect batteries and the module connectors as specified', 'Spray it with water', 'Nothing'], answer: 1, why: 'Stray welding current can destroy modules.' },
    ],
    sources: ['osha-1910', 'cvsa-oos', 'oem-pub', 'tmc-rp'],
  },
  {
    id: 'fnd-environment',
    area: 'foundations',
    task: 'Foundations · Shop Safety · Hazardous Materials',
    title: 'Shop environmental compliance: oil, filters, coolant and batteries',
    summary: 'A truck shop produces used oil, filters, coolant, batteries, solvents, refrigerant and wash water. This lesson covers how each must be handled, stored and recycled under federal rules, and the habits that keep a shop out of trouble.',
    objectives: [
      'Store and recycle used oil and oil filters correctly.',
      'Handle coolant, batteries, solvents and refrigerant waste.',
      'Prevent and respond to spills.',
      'Explain why environmental records matter.',
    ],
    sections: [
      {
        h: 'Used oil and filters',
        p: [
          'Under the federal used oil management standards (40 CFR Part 279), used oil from engines, transmissions and hydraulics is managed for recycling. Store it in containers and tanks in good condition, closed, and labelled "Used Oil", and never mix it with solvents, gasoline, antifreeze or other wastes; mixing can turn the whole tank into hazardous waste. Send it to a registered used oil transporter or burn it only in a heater allowed by the rules. Some states regulate used oil more strictly.',
          'Used oil filters are generally exempt from hazardous waste rules when they are properly hot-drained, typically by puncturing the dome and draining while warm (a 12-hour drain is the common recommendation), crushing, or dismantling. Collect drained filters for metal recycling. Fuel filters may be regulated differently; check your state rules.',
        ],
      },
      {
        h: 'Coolant, batteries, solvents and refrigerant',
        p: [
          'Used coolant can pick up heavy metals such as lead from the cooling system. Keep it separate, labelled and closed, and recycle it on site with an approved unit or through a recycler. Never pour it down a drain. Lead-acid batteries are recycled; store them upright on a non-conductive surface, protected from tipping, and return them to the supplier or a recycler. Damaged or leaking batteries go in acid-resistant containers.',
          'Parts washer solvents can be hazardous waste when spent; many shops use a service that replaces solvent, or water-based washers. Aerosol cans, rags with solvent, and used absorbent may need special handling. Refrigerant must be recovered with certified equipment, never vented (Clean Air Act). DEF is not hazardous but should still be cleaned up because it crystallizes and corrodes.',
        ],
      },
      {
        h: 'Spills and wash water',
        p: [
          'Keep spill kits with absorbent and drain covers near fluid storage and service bays. Stop the source, contain the spill, keep it out of floor drains and storm drains, and clean up with absorbent. Report larger spills as your shop\'s plan requires. Floor drains in many shops lead to an oil-water separator that must be maintained; never put solvents, coolant or chemicals into floor drains. Truck wash water carries oil and metals and usually needs treatment or a sanitary sewer permit.',
        ],
      },
      {
        h: 'Records and responsibility',
        p: [
          'Keep shipping papers, recycling receipts and manifests for wastes that leave the shop. Inspectors check storage areas, labels, closed containers and records. Fines are costly, but the bigger reason is that used oil and coolant poison water supplies; one quart of oil can contaminate a large amount of water. Everyone in the shop shares responsibility for following the procedures.',
        ],
      },
    ],
    specs: [
      { item: 'Used oil rule', value: '40 CFR Part 279: closed, labelled "Used Oil", no mixing' },
      { item: 'Oil filter hot drain', value: 'commonly 12 h, or crush/dismantle' },
      { item: 'Refrigerant', value: 'recover with certified equipment; never vent' },
      { item: 'Coolant', value: 'separate, labelled, recycled; never to drains' },
    ],
    procedures: [
      {
        id: 'fnd-spill',
        title: 'Respond to a fluid spill',
        purpose: 'Contain and clean a shop spill quickly.',
        tools: ['Spill kit', 'Absorbent', 'Drain cover', 'PPE'],
        steps: [
          { text: 'Put on gloves and eye protection. Check the SDS if the fluid is not known.' },
          { text: 'Stop the source if it is safe.' },
          { text: 'Cover nearby drains and contain the spill with absorbent socks.' },
          { text: 'Absorb, sweep up and place waste in the correct labelled container.' },
          { text: 'Report the spill as your shop\'s plan requires; restock the kit.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Used oil tank tests as hazardous waste', causes: ['Solvent, fuel or coolant mixed in'], checks: ['Review what goes into the tank', 'Separate containers and labels'] },
      { symptom: 'Oil sheen at storm drain', causes: ['Floor drain to storm sewer', 'Separator full', 'Spill not contained'], checks: ['Drain routing', 'Separator service', 'Spill procedures'] },
    ],
    terms: [
      { term: 'Used oil', def: 'Refined or synthetic oil that has been used and is contaminated; managed for recycling.' },
      { term: 'Hot drain', def: 'Draining a filter while warm to remove most of the oil before disposal.' },
      { term: 'Oil-water separator', def: 'Tank that separates oil from wash and floor drain water.' },
      { term: 'Manifest', def: 'Shipping document that tracks hazardous waste from shop to disposal.' },
    ],
    quiz: [
      { q: 'Used oil containers must be:', choices: ['Open for ventilation', 'Closed and labelled "Used Oil"', 'Mixed with solvent', 'Stored outside without cover'], answer: 1, why: '40 CFR 279 requires good condition, closed, labelled containers.' },
      { q: 'Mixing solvent into the used oil tank can:', choices: ['Improve recycling', 'Make the whole tank hazardous waste', 'Lower costs', 'Nothing'], answer: 1, why: 'Hazardous constituents can change the waste classification.' },
      { q: 'Used oil filters are generally exempt from hazardous waste rules when:', choices: ['Thrown in the trash', 'Properly hot-drained, crushed or dismantled', 'Painted', 'Stored for a year'], answer: 1, why: 'Proper draining removes most of the oil.' },
      { q: 'Refrigerant removed from a truck must be:', choices: ['Vented outdoors', 'Recovered with certified equipment', 'Mixed with coolant', 'Burned'], answer: 1, why: 'Venting is prohibited by the Clean Air Act.' },
    ],
    sources: ['epa-279', 'epa-608', 'osha-1910'],
  },
  {
    id: 'fnd-career',
    area: 'foundations',
    task: 'Foundations · Professional Skills',
    title: 'The technician career: certification, inspector qualifications and professional habits',
    summary: 'A diesel technician\'s value grows with proven skill. This lesson explains ASE medium-heavy truck certification, the federal brake and annual inspector qualifications, and the work habits that make technicians trusted.',
    objectives: [
      'List the ASE medium-heavy truck tests and what Master certification requires.',
      'Explain the experience and recertification requirements for ASE certification.',
      'Describe the FMCSA brake inspector and periodic inspector qualifications.',
      'Practice professional habits: documentation, communication and continuous learning.',
    ],
    sections: [
      {
        h: 'ASE medium-heavy truck certification',
        fig: 'career-path',
        p: [
          'ASE (the National Institute for Automotive Service Excellence) offers the T-series tests for medium-heavy trucks: T1 Gasoline Engines, T2 Diesel Engines, T3 Drive Train, T4 Brakes, T5 Suspension and Steering, T6 Electrical/Electronic Systems, T7 Heating, Ventilation and Air Conditioning, and T8 Preventive Maintenance Inspection. Passing T2 through T8 earns Master Medium-Heavy Truck Technician status; T1 is not required for Master. Related series cover truck equipment, school buses and transit buses.',
          'To become certified, a technician must pass the test and have work experience: generally two years of hands-on experience, with formal training able to substitute for part of it. Certifications expire after five years and are renewed by passing recertification tests. Students can take ASE Entry-Level tests, which this course is organized around, to prove knowledge before they have the experience.',
        ],
      },
      {
        h: 'Federal inspector qualifications',
        p: [
          'Under 49 CFR 396.25, anyone who inspects, adjusts, services or repairs the brakes of a commercial motor vehicle must be qualified as a brake inspector. Qualification can come from passing a state-approved or equivalent training program, or from experience and training combined; the motor carrier must keep evidence of each brake inspector\'s qualifications. Under 49 CFR 396.19, technicians performing the annual (periodic) inspection must be qualified by training or experience to understand and perform the inspection to the Appendix G standard, and the carrier keeps evidence of that too.',
        ],
      },
      {
        h: 'Professional habits',
        p: [
          'Good technicians document everything: the complaint, what they tested and the readings, the cause, and the correction. Clear notes help the next technician, support warranty claims and protect the shop. They read the service information instead of guessing, use torque wrenches and specifications, and keep tools calibrated. They communicate with drivers and service writers in plain language, give honest estimates of time, and say when they do not know.',
          'Trucks change quickly: emissions systems, electronic controls, driver assistance, and now electric drivetrains. Plan for continuous learning through maker training, ASE recertification and industry groups such as TMC. Safety, accuracy and reliability matter more than speed; a comeback costs more than doing it right the first time.',
        ],
      },
    ],
    specs: [
      { item: 'ASE T-series', value: 'T1 Gas Engines, T2 Diesel, T3 Drive Train, T4 Brakes, T5 Susp/Steering, T6 Electrical, T7 HVAC, T8 PMI' },
      { item: 'Master M/H Truck', value: 'pass T2–T8' },
      { item: 'ASE experience', value: 'generally 2 years (training can substitute for part)' },
      { item: 'Recertification', value: 'every 5 years' },
      { item: 'Brake inspector', value: '49 CFR 396.25' },
      { item: 'Annual inspector', value: '49 CFR 396.19' },
    ],
    procedures: [
      {
        id: 'fnd-repair-notes',
        title: 'Write a complete repair record',
        purpose: 'Document a repair so anyone can follow what was done.',
        tools: ['Repair order', 'Service information', 'Test readings'],
        steps: [
          { text: 'Complaint: write the customer\'s concern in their words, plus conditions when it happens.' },
          { text: 'Cause: list tests performed, readings and specifications, and the confirmed cause.' },
          { text: 'Correction: parts replaced (with part numbers), procedures followed and torque values.' },
          { text: 'Verification: how the repair was confirmed (road test, codes cleared, readings rechecked).' },
        ],
      },
    ],
    faults: [
      { symptom: 'Comeback on a recent repair', causes: ['Root cause not found', 'Procedure skipped', 'Poor documentation'], checks: ['Review notes and readings', 'Re-diagnose from the complaint'] },
    ],
    terms: [
      { term: 'ASE', def: 'National Institute for Automotive Service Excellence, which certifies technicians.' },
      { term: 'Master technician', def: 'ASE status for passing all required tests in a series.' },
      { term: 'Brake inspector', def: 'Person qualified under 49 CFR 396.25 to inspect and repair CMV brakes.' },
      { term: 'Comeback', def: 'A vehicle returning for the same problem after a repair.' },
    ],
    quiz: [
      { q: 'Which tests earn Master Medium-Heavy Truck Technician?', choices: ['T1–T8', 'T2–T8', 'T1–T4', 'Only T2'], answer: 1, why: 'T1 Gasoline Engines is not required for Master.' },
      { q: 'ASE certifications must be renewed every:', choices: ['1 year', '3 years', '5 years', 'Never'], answer: 2, why: 'Recertification is every five years.' },
      { q: 'Which rule covers brake inspector qualifications?', choices: ['49 CFR 396.25', '49 CFR 393.75', 'FMVSS 121', 'OSHA 1910.177'], answer: 0, why: '396.25 sets brake inspector qualifications.' },
      { q: 'The four parts of a complete repair record are:', choices: ['Complaint, cause, correction, verification', 'Parts, labor, tax, total', 'Name, date, truck, price', 'Start, stop, lunch, break'], answer: 0, why: 'They show what was wrong, why, what was done and that it worked.' },
    ],
    sources: ['ase-t', 'ase-el-truck', 'cfr-396', 'tmc-rp'],
  },
];
