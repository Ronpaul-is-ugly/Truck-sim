// PMI round 2: fluid analysis, PM scheduling and records, under-hood and undercarriage inspection, trailer PM, and
// seasonal preparation and storage. ASE IMMR / T8. Regulatory numbers come from 49 CFR 393 and 396 and ISO 22241;
// check current text and the vehicle maker's schedule before relying on them.
import type { Lesson } from './types';

export const PMI_B: Lesson[] = [
  {
    id: 'pmi-fluids',
    area: 'pmi',
    task: 'IMMR · Engine, Fluids · T8 Preventive Maintenance',
    title: 'Fluid analysis: oil, coolant, fuel and DEF',
    summary: 'Fluids tell you what is happening inside components you cannot see. This lesson covers how to take good samples, what labs measure, how to read oil analysis trends, and quick shop tests for coolant, fuel and DEF.',
    objectives: [
      'Take a representative oil sample and label it fully.',
      'Interpret wear metals, contaminants and oil condition results and their trends.',
      'Test coolant freeze point and additive level and DEF concentration in the shop.',
      'Recognize water and microbial contamination in diesel fuel.',
    ],
    sections: [
      {
        h: 'Taking a good sample',
        p: [
          'An oil sample is only useful if it represents the oil in the engine. Sample at operating temperature, from the same point every time: a sampling valve on the oil gallery or filter head is best; otherwise use a vacuum pump and tube through the dipstick tube to mid-sump, or catch mid-stream during the drain (never the first or last oil out). Use a clean bottle from the lab, fill it to the line, and label it with unit number, engine make and model, oil brand and grade, miles or hours on the oil and on the engine, and whether oil was added. Sample before the oil is changed so the result reflects the whole interval.',
        ],
      },
      {
        h: 'Reading oil analysis',
        fig: 'oil-analysis',
        p: [
          'Labs report elements in parts per million. Wear metals point to parts: iron from liners, gears, crankshaft and camshaft; chromium from rings; aluminum from pistons and some bearings; copper and lead from bearings, bushings and oil cooler cores; tin from bearing overlays. Contaminants: silicon (with aluminum) usually means dirt getting past the air filter; sodium and potassium together, or any glycol, mean coolant; fuel dilution lowers viscosity and flash point. Soot percentage shows combustion and EGR effects. Condition: viscosity at 100 °C compared with the new oil grade, total base number (TBN, remaining alkaline reserve) and oxidation.',
          'One sample shows a snapshot; trends tell the story. Labs flag results against limits for that engine, but a sudden jump from a unit\'s own baseline (for example, iron doubling with the same miles on oil) deserves attention even if under a general limit. Copper often runs high in new engines and after oil cooler replacement, then falls. Act on the pattern: high silicon and iron means fix the air intake leak, not just change oil.',
        ],
      },
      {
        h: 'Coolant, fuel and DEF tests',
        p: [
          'Check coolant freeze protection with a refractometer (more accurate than a hydrometer and specific to ethylene or propylene glycol). A 50/50 ethylene glycol mix protects to about −34 °F (−37 °C); protection improves up to about 60 percent glycol and then gets worse, so do not exceed the maker\'s maximum. Test strips check additive level (nitrite and molybdate for conventional coolants with SCAs) and pH. Extended-life coolants usually need an extender at a set interval rather than SCA. Oily film, rust, or a sweet smell in the overflow points to leaks between systems.',
          'Drain water separators and check fuel samples for water, haze and sludge. Microbial growth ("diesel bug") lives at the fuel-water interface, makes dark slime and plugs filters; remove water, treat with a biocide and clean the tank. DEF must be 32.5 percent urea (ISO 22241 allows a narrow range, about 31.8 to 33.2 percent); check it with a DEF-specific refractometer. DEF degrades faster in heat: it lasts roughly 18 months stored at 77 °F (25 °C) but only about 6 months at 95 °F (35 °C).',
        ],
      },
    ],
    specs: [
      { item: 'Oil sample', value: 'hot, same point each time, before the drain' },
      { item: 'Coolant ingress indicators', value: 'sodium + potassium together, any glycol' },
      { item: 'Dirt ingress indicator', value: 'silicon (with aluminum) plus rising iron and chromium' },
      { item: '50/50 ethylene glycol', value: 'protects to ≈ −34 °F (−37 °C)' },
      { item: 'DEF concentration', value: '32.5% urea (≈ 31.8–33.2% allowed)' },
      { item: 'DEF storage life', value: '≈ 18 months at 77 °F; ≈ 6 months at 95 °F' },
    ],
    procedures: [
      {
        id: 'pmi-oil-sample',
        title: 'Take an engine oil sample',
        purpose: 'Get a sample that represents the oil in the engine.',
        tools: ['Lab sample kit and label', 'Sampling valve adapter or vacuum pump with new tube', 'Rags'],
        steps: [
          { text: 'Run the engine to operating temperature.' },
          { text: 'Purge the sampling valve into a waste container, then fill the bottle to the line.', caution: 'Hot oil burns; wear gloves and eye protection.' },
          { text: 'Cap the bottle immediately and wipe it clean.' },
          { text: 'Fill in every label field: unit, engine, oil type, miles/hours on oil and engine, oil added.' },
          { text: 'Send it promptly and file the result with the unit\'s history to watch trends.' },
        ],
      },
    ],
    faults: [
      { symptom: 'High silicon and iron in oil', causes: ['Air intake leak after the filter', 'Damaged filter seal'], checks: ['Intake ducts and clamps', 'Filter sealing surface'] },
      { symptom: 'Sodium, potassium or glycol in oil', causes: ['Oil cooler leak', 'Liner seal or head gasket leak', 'EGR cooler leak into intake'], checks: ['Cooling system pressure test', 'Oil cooler test'] },
      { symptom: 'Fuel dilution, low viscosity', causes: ['Leaking injector or seal', 'Excess idling', 'Active regeneration with post-injection'], checks: ['Injector tests', 'Idle time', 'Regen frequency'] },
      { symptom: 'Filters plugging with black slime', causes: ['Microbial growth in fuel'], checks: ['Tank bottom sample', 'Remove water, biocide, clean tank'] },
    ],
    terms: [
      { term: 'ppm', def: 'Parts per million; units for elements in oil analysis.' },
      { term: 'TBN', def: 'Total base number: reserve of alkaline additive to neutralize acids.' },
      { term: 'Fuel dilution', def: 'Diesel fuel in the engine oil, lowering viscosity.' },
      { term: 'Refractometer', def: 'Instrument that measures concentration from how a liquid bends light.' },
      { term: 'SCA', def: 'Supplemental coolant additive that protects conventional coolant systems.' },
    ],
    quiz: [
      { q: 'Oil analysis shows sodium and potassium rising together. This suggests:', choices: ['Dirt', 'Coolant entering the oil', 'Fuel dilution', 'Normal wear'], answer: 1, why: 'Coolant additives contain sodium and potassium.' },
      { q: 'A 50/50 ethylene glycol mix protects to about:', choices: ['0 °F', '−34 °F', '−80 °F', '32 °F'], answer: 1, why: 'Roughly −34 °F (−37 °C).' },
      { q: 'DEF should test at:', choices: ['10% urea', '32.5% urea', '50% urea', '100% urea'], answer: 1, why: 'ISO 22241 specifies 32.5% urea.' },
      { q: 'Why sample from the same point each time?', choices: ['Labs require it', 'So results can be trended reliably', 'It is cheaper', 'To keep oil warm'], answer: 1, why: 'Different points give different readings and break the trend.' },
      { q: 'Dark slime plugging fuel filters indicates:', choices: ['Waxing', 'Microbial growth', 'DEF contamination', 'Too much additive'], answer: 1, why: 'Microbes grow at the fuel-water interface.' },
    ],
    sources: ['iso-22241', 'astm-coolant', 'astm-d975', 'tmc-rp', 'oem-pub'],
  },
  {
    id: 'pmi-schedule',
    area: 'pmi',
    task: 'IMMR · T8 Preventive Maintenance',
    title: 'PM scheduling, records and maintenance software',
    summary: 'A PM program works only if every truck is serviced on time and every finding is recorded. This lesson covers setting service levels and intervals, the federal record rules, VMRS coding, and using telematics and data to plan work.',
    objectives: [
      'Describe tiered PM service levels and how intervals are set.',
      'Adjust intervals for duty cycle, idle time and fuel use.',
      'State the federal maintenance record and retention rules.',
      'Use VMRS codes, telematics and cost data to manage maintenance.',
    ],
    sections: [
      {
        h: 'Service levels and intervals',
        p: [
          'Most fleets use tiered PM levels, commonly called A, B and C (names vary). A light service (lube, safety inspection, fluid top-off) comes most often; an intermediate level adds oil and filter change; a major level adds fuel and air filters, coolant service, valve adjustment, and detailed brake and driveline checks. Each higher level includes the lower ones.',
          'Intervals start from the engine and component makers\' recommendations for the duty cycle. Long-haul highway trucks can run long oil drain intervals; vocational trucks, city delivery and trucks with heavy idle or PTO use need shorter ones because they burn more fuel per mile and load the oil more. Many fleets set intervals by fuel burned or engine hours instead of miles for this reason. Oil analysis can justify extending or shortening an interval for a group of trucks.',
        ],
      },
      {
        h: 'Federal record rules',
        p: [
          '49 CFR 396.3 requires motor carriers to systematically inspect, repair and maintain their vehicles and to keep records for each vehicle they control for 30 days or more: identification (make, serial number, year, tire size), a schedule showing the nature and due date of inspections and maintenance, and a record of inspections, repairs and maintenance with their date and nature. These records are kept for one year where the vehicle is housed and for six months after the vehicle leaves the carrier\'s control. The annual inspection report (396.21) is kept for 14 months.',
          'Driver vehicle inspection reports (DVIRs) that list defects must be acted on: the carrier repairs the defect (or certifies repair is unnecessary) before the vehicle is driven again, and the next driver reviews it. Good PM paperwork closes that loop.',
        ],
      },
      {
        h: 'VMRS and maintenance software',
        p: [
          'Vehicle Maintenance Reporting Standards (VMRS), maintained by ATA\'s Technology & Maintenance Council, give every system, assembly and component a code, along with codes for the reason for repair and the work done. Coding repairs consistently lets a fleet compare costs and failures across trucks, makes, and shops, and spot problem parts.',
          'Fleet maintenance software schedules PMs, tracks parts and labor, stores inspection results and calculates cost per mile. Telematics adds engine hours, fuel used, fault codes and location, so a PM can be scheduled when the truck is near a shop and a fault can be triaged before the truck arrives. Use the data, but verify on the truck: a fault code report is a starting point, not a diagnosis.',
        ],
      },
    ],
    specs: [
      { item: 'Maintenance records (396.3)', value: 'kept 1 year at the housing location, 6 months after vehicle leaves' },
      { item: 'Annual inspection report (396.21)', value: 'kept 14 months' },
      { item: 'Applies to', value: 'vehicles controlled 30 consecutive days or more' },
      { item: 'Common interval bases', value: 'miles, engine hours or fuel burned' },
    ],
    procedures: [
      {
        id: 'pmi-set-interval',
        title: 'Set a PM interval for a truck group',
        purpose: 'Choose intervals that fit the duty cycle.',
        tools: ['Maker\'s maintenance schedules', 'Fuel and idle data', 'Oil analysis history'],
        steps: [
          { text: 'Group trucks by engine, duty cycle and use (highway, regional, vocational).' },
          { text: 'Look up the maker\'s interval for that duty cycle; note whether it is based on miles, hours or fuel.' },
          { text: 'Check average fuel economy and idle percentage to place each group in the right category.' },
          { text: 'Use oil analysis trends to confirm the oil is still in good condition at the end of the interval.' },
          { text: 'Set the interval in the maintenance software and review it yearly.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Trucks missing PMs', causes: ['Schedule by miles only for low-mile trucks', 'No reminders'], checks: ['Add time or hour limits', 'Software alerts'] },
      { symptom: 'Repeat repairs on one component', causes: ['Root cause not fixed', 'Bad part batch'], checks: ['VMRS history by component', 'Failure analysis'] },
    ],
    terms: [
      { term: 'VMRS', def: 'Vehicle Maintenance Reporting Standards: coding system for maintenance data.' },
      { term: 'Duty cycle', def: 'How a truck is used: load, speed, idle and stop-and-go mix.' },
      { term: 'Cost per mile', def: 'Maintenance cost divided by miles driven, used to compare units.' },
      { term: 'DVIR', def: 'Driver vehicle inspection report.' },
    ],
    quiz: [
      { q: 'How long must maintenance records be kept where the vehicle is housed?', choices: ['30 days', '1 year', '5 years', 'Forever'], answer: 1, why: '396.3 requires one year, plus six months after the vehicle leaves.' },
      { q: 'Why do vocational trucks often get shorter oil intervals?', choices: ['They are newer', 'They burn more fuel per mile and idle more', 'They use less oil', 'Regulations require it'], answer: 1, why: 'Fuel burned and idle hours load the oil more.' },
      { q: 'VMRS is used to:', choices: ['Code maintenance work consistently', 'Measure tire pressure', 'Program ECMs', 'Inspect brakes'], answer: 0, why: 'It gives standard codes for systems, components and work.' },
      { q: 'An annual inspection report must be kept for:', choices: ['6 months', '14 months', '3 years', '10 years'], answer: 1, why: '396.21 requires 14 months.' },
    ],
    sources: ['cfr-396', 'tmc-rp', 'oem-pub'],
  },
  {
    id: 'pmi-underhood',
    area: 'pmi',
    task: 'IMMR · T8 Engine, Chassis',
    title: 'Under-hood and undercarriage PM inspection',
    summary: 'Most roadside failures start as something a technician could have seen at a PM: a chafed hose, a cracked belt, a loose clamp, a leaking seal. This lesson goes through the engine compartment and underside of the truck in a fixed order with what to look for.',
    objectives: [
      'Inspect belts, tensioners, hoses, clamps and the cooling and air intake systems.',
      'Inspect the exhaust, aftertreatment, fuel tanks and lines.',
      'Inspect frame, crossmembers, air lines and wiring under the truck.',
      'Record findings and decide what must be fixed before release.',
    ],
    sections: [
      {
        h: 'Engine compartment',
        fig: 'belt-inspection',
        p: [
          'With the engine off and cool enough to touch, check fluid levels (oil, coolant, power steering, washer) and look for leaks from the top down. Inspect the belt for cracks across the ribs, glazing, chunks missing and fraying edges; check the automatic tensioner arm moves smoothly and its indicator is within range; spin idler and tensioner pulleys by hand for roughness. Check radiator and heater hoses for swelling, cracks and soft spots, and clamps for tightness. Look at the radiator and charge air cooler for debris, bent fins and leaks.',
          'Check the air intake from the filter to the turbo for cracks, loose clamps and holes, because a leak after the filter lets dirt straight into the engine. Read the restriction indicator. Inspect wiring for chafing at brackets and near hot parts, and the fan and shroud for cracks. Check the alternator and starter cables for tight, clean terminals. Look at the DEF tank, lines and pump area for crystals that mark leaks.',
        ],
      },
      {
        h: 'Exhaust and aftertreatment',
        p: [
          'Check the exhaust from the turbo outlet back for black soot trails at joints (leaks), cracked flex pipes, loose clamps and broken hangers. Exhaust leaks before the aftertreatment sensors upset readings and can cause codes. Check heat shields, the DPF/SCR housing mounts, sensor wiring and connectors, and that nothing flammable is resting near hot parts.',
        ],
      },
      {
        h: 'Under the truck',
        p: [
          'With the truck secured and chocked, inspect the frame and crossmembers for cracks (look for rust streaks from cracks), loose or missing bolts and bent sections. Check fuel tanks, straps and mounts for leaks and looseness, and the fuel lines for chafing. Follow the air lines and wiring along the frame: clipped and supported, not rubbing, not touching the exhaust. Check driveshaft U-joints and slip yoke for play, center bearing mounts, transmission and axle seals for leaks, and breathers.',
          'Inspect the brake components and suspension as their own checklists direct: chambers, slack adjusters, linings and drums, air leaks, springs, U-bolts, torque rods, shocks and air springs. Drain air tanks unless they have automatic drains, and note any oil or water that comes out.',
        ],
      },
      {
        h: 'Recording and releasing',
        p: [
          'Write every finding on the PM form with its location, even if it is not fixed that day, so trends are visible. Out-of-service level defects (brakes, steering, tires, lights, coupling, leaks of fuel) must be fixed before the truck leaves. Other findings are scheduled with a target date. Sign and date the inspection.',
        ],
      },
    ],
    specs: [
      { item: 'Belt replacement signs', value: 'rib cracks, missing chunks, glazing, fraying, tensioner out of range' },
      { item: 'Exhaust leak sign', value: 'black soot trail at a joint' },
      { item: 'DEF leak sign', value: 'white crystal buildup' },
      { item: 'Frame crack sign', value: 'rust streak from a line in the paint' },
    ],
    procedures: [
      {
        id: 'pmi-belt-check',
        title: 'Inspect a serpentine belt and tensioner',
        purpose: 'Find a belt or tensioner that will fail before the next PM.',
        tools: ['Flashlight', 'Belt wear gauge', 'Breaker bar for tensioner'],
        steps: [
          { text: 'Engine off, key removed. Inspect the full length of the belt, turning the engine by hand if needed.', caution: 'Make sure the engine cannot be started.' },
          { text: 'Check ribs with a wear gauge if available.' },
          { text: 'Check the tensioner indicator and move the arm through its range; it should be smooth with no binding.' },
          { text: 'Remove the belt if needed and spin each pulley for noise or roughness.' },
          { text: 'Record findings and replace parts at or near their limits.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Belt squeal', causes: ['Worn belt', 'Weak tensioner', 'Contamination', 'Seized pulley'], checks: ['Belt and tensioner inspection', 'Spin pulleys'] },
      { symptom: 'Soot trail at exhaust joint', causes: ['Loose clamp', 'Failed gasket', 'Cracked flex pipe'], checks: ['Clamp torque', 'Inspect pipe'] },
      { symptom: 'Air line rubbed through', causes: ['Missing clip or support'], checks: ['Re-route and secure all lines'] },
    ],
    terms: [
      { term: 'Automatic tensioner', def: 'Spring-loaded arm that keeps belt tension constant.' },
      { term: 'Restriction indicator', def: 'Gauge that shows how loaded the air filter is.' },
      { term: 'Breather', def: 'Vent on a gear case that lets it breathe as it heats and cools.' },
    ],
    quiz: [
      { q: 'A black soot trail at an exhaust joint indicates:', choices: ['Normal operation', 'An exhaust leak', 'An oil leak', 'Overheating'], answer: 1, why: 'Escaping exhaust leaves soot.' },
      { q: 'Why is an intake leak after the air filter serious?', choices: ['It is noisy', 'Unfiltered dirt goes into the engine', 'It raises boost', 'It saves fuel'], answer: 1, why: 'Dirt wears rings and liners quickly.' },
      { q: 'White crystals near the DEF lines point to:', choices: ['A DEF leak', 'Coolant leak', 'Fuel leak', 'Normal'], answer: 0, why: 'DEF dries into white urea crystals.' },
      { q: 'A defect found at PM that is not out-of-service should be:', choices: ['Ignored', 'Recorded and scheduled', 'Hidden', 'Fixed by the driver'], answer: 1, why: 'Recording it lets it be planned and trended.' },
    ],
    sources: ['cfr-396', 'cvsa-oos', 'tmc-rp', 'oem-pub'],
  },
  {
    id: 'pmi-trailer',
    area: 'pmi',
    task: 'IMMR · Brakes, Suspension · T8 Trailer PM',
    title: 'Trailer PM inspection',
    summary: 'Trailers fail roadside inspections as often as tractors. This lesson covers a complete trailer PM: lights and conspicuity, rear impact guard, upper coupler and kingpin, landing gear, body, brakes, wheel ends, tires and suspension.',
    objectives: [
      'Inspect trailer lighting, conspicuity marking and the rear impact guard against federal rules.',
      'Inspect the kingpin and upper coupler and service the landing gear.',
      'Inspect trailer brakes, ABS, wheel ends, tires and suspension.',
      'Inspect body, doors, floor and refrigeration unit basics.',
    ],
    sections: [
      {
        h: 'Lights, conspicuity and rear guard',
        p: [
          'Connect a tester or tractor and check every lamp: stop, tail, turn, clearance, identification and side markers, license plate, and the ABS warning lamp on trailers that have one. Check the seven-way socket for corrosion and the pigtail and harness for damage.',
          'Under 49 CFR 393.11, trailers 80 in or wider with a GVWR of 10,001 lb or more need retroreflective sheeting (conspicuity tape) in red and white on the sides and rear, plus white on the upper rear corners; trailers built before December 1993 had to be retrofitted. Replace faded, missing or dirty tape. The rear impact guard (underride guard) must meet 49 CFR 393.86 for the trailer\'s build date: check it for bends, cracks, missing fasteners and correct ground clearance.',
        ],
      },
      {
        h: 'Upper coupler, kingpin and landing gear',
        p: [
          'Clean and inspect the upper coupler plate for cracks, bends and wear, and the kingpin for wear, bending and looseness. Measure kingpin wear with a gauge; a standard kingpin is 2 in diameter (SAE J700), and the trailer maker gives the wear limit. A worn or bent kingpin can release from the fifth wheel.',
          'Crank the landing gear through its full travel in both speeds, check for binding, damaged legs, sand shoes or wheels, and loose braces. Lubricate the gearbox and legs as specified. Landing gear should be raised fully before driving.',
        ],
      },
      {
        h: 'Brakes, wheel ends, tires and suspension',
        p: [
          'Trailer brakes get the same checks as tractor brakes: chamber and spring brake condition, pushrod stroke, slack adjusters, lining and drum, air lines and gladhands, spring brake valve, reservoirs (drain them), and the ABS lamp and blink codes. Check hub oil level and condition on oil-filled hubs, look for leaks at seals, and check wheel end play when specified. Inspect tires for pressure, tread depth, damage and matched duals, and lug nuts for rust trails that indicate looseness.',
          'Check the suspension (springs or air springs, U-bolts, torque arms, height control valve), the slider locking pins and rails, and lift axle operation if fitted. Automatic tire inflation system hoses and rotary unions should be checked for leaks.',
        ],
      },
      {
        h: 'Body and refrigeration',
        p: [
          'Inspect doors, hinges, locks and seals; roof and side panels for holes (check from inside with the doors closed for light coming through); floor for broken boards or soft spots; and cargo securement points. Reefer units have their own diesel engine and refrigeration system with hour-based PM: engine oil and filters, belts, refrigerant leak checks, defrost operation and temperature recording. Follow the reefer maker\'s schedule.',
        ],
      },
    ],
    specs: [
      { item: 'Conspicuity (393.11)', value: 'trailers ≥ 80 in wide and ≥ 10,001 lb GVWR' },
      { item: 'Rear impact guard', value: '49 CFR 393.86 (requirements by build date)' },
      { item: 'Standard kingpin', value: '2 in diameter (SAE J700); wear limit per trailer maker' },
    ],
    procedures: [
      {
        id: 'pmi-trailer-walk',
        title: 'Trailer PM walk-around',
        purpose: 'Inspect a trailer in a fixed order.',
        tools: ['Light tester or tractor', 'Kingpin gauge', 'Tread depth gauge', 'Tire gauge'],
        steps: [
          { text: 'Front: upper coupler and kingpin, gladhands, seven-way socket, landing gear.' },
          { text: 'Each side: lamps, conspicuity tape, tires and wheels, hubs, suspension, brakes, slider pins.' },
          { text: 'Rear: lamps, tape, rear impact guard, doors and seals, license plate lamp.' },
          { text: 'Under: frame and crossmembers, air lines, reservoirs (drain), ABS module and wiring.' },
          { text: 'Inside: floor, walls, roof, lights. Record and fix out-of-service items before release.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Trailer ABS lamp on', causes: ['Power at pin 7', 'Sensor or modulator fault'], checks: ['Voltage at module', 'Blink codes'] },
      { symptom: 'Rust trail from lug nut', causes: ['Loose wheel'], checks: ['Check torque and studs'] },
      { symptom: 'Light through roof from inside', causes: ['Roof hole or seam failure'], checks: ['Patch per maker'] },
    ],
    terms: [
      { term: 'Conspicuity tape', def: 'Red-and-white retroreflective sheeting that makes trailers visible at night.' },
      { term: 'Upper coupler', def: 'Plate under the trailer front that rides on the fifth wheel and holds the kingpin.' },
      { term: 'Rear impact guard', def: 'Bar under the rear of a trailer that keeps cars from going under it.' },
      { term: 'Reefer', def: 'Refrigerated trailer and its cooling unit.' },
    ],
    quiz: [
      { q: 'Standard trailer kingpin diameter is:', choices: ['1 in', '2 in', '3.5 in', '4 in'], answer: 1, why: 'SAE J700 standard kingpin is 2 in.' },
      { q: 'Conspicuity tape is required on trailers that are:', choices: ['All trailers', '≥ 80 in wide and ≥ 10,001 lb GVWR', 'Only reefers', 'Only flatbeds'], answer: 1, why: '393.11 sets those thresholds.' },
      { q: 'A rust trail from a lug nut suggests:', choices: ['Normal', 'A loose wheel', 'Too much grease', 'Low tire pressure'], answer: 1, why: 'Movement between nut and wheel causes rust trails.' },
      { q: 'Before driving, landing gear should be:', choices: ['Half down', 'Fully raised', 'Removed', 'In low gear'], answer: 1, why: 'Partly raised gear can hit the road or obstacles.' },
    ],
    sources: ['cfr-393', 'cfr-396', 'fmvss-121', 'cvsa-oos', 'tmc-rp', 'oem-pub'],
  },
  {
    id: 'pmi-seasonal',
    area: 'pmi',
    task: 'IMMR · T8 Preventive Maintenance',
    title: 'Seasonal preparation and vehicle storage',
    summary: 'Weather changes stress batteries, cooling, air and fuel systems in predictable ways. This lesson covers winter and summer preparation and how to store and return a truck to service after it sits.',
    objectives: [
      'Prepare a truck for winter: coolant, batteries, fuel, air system and heat.',
      'Prepare a truck for summer: cooling, A/C, tires and belts.',
      'Store a truck so it returns to service without damage.',
      'Return a stored truck to service safely.',
    ],
    sections: [
      {
        h: 'Winter preparation',
        fig: 'coolant-chart',
        p: [
          'Test coolant freeze protection and additive level and correct them. Load or conductance test every battery and clean the terminals; replace weak batteries before the first cold snap. Check block heater cords and elements, grid heater operation and the fuel heater. Make sure the fuel supplier is delivering winter blend fuel and drain water separators. Replace the air dryer desiccant cartridge if due and check the purge valve and heater; moisture that freezes in air lines and valves causes brakes to stick or not apply. Check heater and defroster output, wiper blades and washer fluid rated for the temperature, and cab and sleeper seals.',
        ],
      },
      {
        h: 'Summer preparation',
        p: [
          'Clean the radiator, charge air cooler and A/C condenser from the engine side out, and check the fan clutch engages and disengages correctly. Pressure test the cooling system and cap. Check A/C performance and the fan engagement on A/C pressure. Tires run hotter, so pay extra attention to inflation; check belts and hoses for heat cracking. Store DEF out of direct sun because heat shortens its life.',
        ],
      },
      {
        h: 'Storing a truck',
        p: [
          'For storage of more than a few weeks: fill the fuel tank to limit condensation and add a stabilizer if the fuel will sit for months; top off DEF (or plan to replace it if storage is long and hot); make sure coolant protection is adequate; and disconnect batteries or keep them on a maintainer, since modules draw current. Inflate tires to normal pressure and, for long storage, move the truck periodically or support it to avoid flat spots. Release parking brakes only if wheels are chocked and the maker allows it, so shoes do not rust to drums. Close openings against rodents, which chew wiring.',
        ],
      },
      {
        h: 'Returning to service',
        p: [
          'Before starting, check fluid levels and for leaks, rodent nests and chewed wiring. Charge or reconnect batteries. Drain air tanks and check for water. Crank with the engine fuel disabled if the maker recommends it to build oil pressure after very long storage. Start and run to temperature, check for codes and warning lamps, then do a full air brake check and a PM-level inspection, and road test before releasing to a driver.',
        ],
      },
    ],
    specs: [
      { item: 'Winter coolant', value: 'protect below lowest expected temperature (50/50 ≈ −34 °F)' },
      { item: 'Batteries', value: 'test and replace weak units before winter' },
      { item: 'Storage', value: 'full fuel tank, batteries disconnected or on maintainer, rodent protection' },
    ],
    procedures: [
      {
        id: 'pmi-winterize',
        title: 'Winterize a truck',
        purpose: 'Prepare a truck for cold-weather operation.',
        tools: ['Refractometer', 'Battery tester', 'DMM', 'Service tool'],
        steps: [
          { text: 'Test coolant freeze point and additive level; correct as needed.' },
          { text: 'Test each battery; clean and tighten terminals.' },
          { text: 'Check block heater, grid heater and fuel heater operation.' },
          { text: 'Service the air dryer; drain tanks and check for water.' },
          { text: 'Check heater, defroster, wipers and washer fluid. Record all results.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Brakes stick or will not release on cold mornings', causes: ['Water froze in air lines or valves', 'Air dryer not working'], checks: ['Drain tanks', 'Dryer cartridge and purge'] },
      { symptom: 'Truck will not start after storage', causes: ['Discharged batteries', 'Rodent damage', 'Fuel problems'], checks: ['Battery test', 'Inspect wiring', 'Fuel condition'] },
      { symptom: 'Overheating in summer only', causes: ['Plugged radiator or condenser stack', 'Fan clutch fault'], checks: ['Clean stack', 'Fan operation'] },
    ],
    terms: [
      { term: 'Winterization', def: 'Preparing a vehicle for cold-weather operation.' },
      { term: 'Battery maintainer', def: 'Low-current charger that keeps a stored battery full.' },
      { term: 'Fuel stabilizer', def: 'Additive that slows fuel aging in storage.' },
    ],
    quiz: [
      { q: 'Brakes that will not release on cold mornings are often caused by:', choices: ['Water freezing in the air system', 'Too much brake lining', 'Low engine oil', 'High tire pressure'], answer: 0, why: 'Moisture freezes in lines and valves when the dryer is not working.' },
      { q: 'Why fill the fuel tank before storage?', choices: ['To add weight', 'To limit condensation inside the tank', 'Regulations', 'To cool the engine'], answer: 1, why: 'Less air space means less moisture.' },
      { q: 'Before returning a stored truck to service you should check for:', choices: ['Rodent damage to wiring', 'New paint', 'Mileage only', 'Nothing'], answer: 0, why: 'Rodents chew wiring in stored vehicles.' },
      { q: 'Summer prep should include cleaning the radiator and condenser:', choices: ['From the outside in', 'From the engine side out', 'With a wire brush', 'With diesel fuel'], answer: 1, why: 'Blowing out from the engine side pushes debris out the way it came in.' },
    ],
    sources: ['astm-coolant', 'iso-22241', 'tmc-rp', 'oem-pub'],
  },
];
