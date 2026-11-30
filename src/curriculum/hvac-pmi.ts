// HVAC (refrigeration, A/C service, heating and controls) and Preventive maintenance and inspection (PM programs,
// annual inspection and records, roadside inspection and the cab). ASE HVAC test and the Inspection, Maintenance
// and Minor Repair content areas F (HVAC) and G (Cab).
import type { Lesson } from './types';

export const HVAC: Lesson[] = [
  {
    id: 'hvac-cycle',
    area: 'hvac',
    task: 'Heating, Ventilation and A/C · Refrigeration system',
    title: 'The refrigeration cycle and A/C components',
    summary: 'Air conditioning moves heat from the cab to the outside air by evaporating and condensing a refrigerant. This lesson follows the refrigerant through every component.',
    objectives: [
      'Explain latent heat, pressure–temperature relationship and why refrigerant boils in the evaporator.',
      'Trace the high and low sides through compressor, condenser, receiver-drier or accumulator, metering device and evaporator.',
      'Compare thermal expansion valve (TXV) and orifice tube systems.',
      'Describe compressor clutch control and the pressure and temperature switches that protect the system.',
    ],
    sections: [
      {
        h: 'How heat is moved',
        p: [
          'A liquid absorbs a large amount of heat when it boils (latent heat of vaporization) and gives it back when it condenses. A refrigerant boils at a low temperature, and its boiling point rises with pressure. The A/C system uses this: at low pressure in the evaporator the refrigerant boils at around freezing, absorbing heat from cab air; the compressor raises the pressure so that in the condenser the refrigerant condenses at a temperature above outside air, releasing the heat.',
          'Most heavy trucks use R-134a. Many newer light-duty vehicles use R-1234yf, which is mildly flammable and uses different fittings and equipment; never mix refrigerants. Refrigerant oil (PAG or POE, as specified) circulates with the refrigerant to lubricate the compressor.',
        ],
      },
      {
        h: 'Components',
        fig: 'ac-cycle',
        p: [
          'The compressor (belt-driven, with an electromagnetic clutch) draws low-pressure vapor from the evaporator and discharges high-pressure, hot vapor. The condenser, in front of the radiator, cools it until it condenses to a high-pressure liquid. In a TXV system the liquid goes through a receiver-drier, which stores refrigerant and holds desiccant to absorb moisture, then to the thermal expansion valve, which meters liquid into the evaporator based on evaporator outlet temperature (superheat). In an orifice tube system, a fixed orifice tube meters the liquid and an accumulator at the evaporator outlet stores refrigerant, holds the desiccant and keeps liquid from reaching the compressor.',
          'In the evaporator, the low-pressure liquid boils, cooling the air that the blower pushes across the fins, and condensing moisture from it (which drains out under the cab). Sleeper trucks often have a second evaporator for the bunk.',
        ],
      },
      {
        h: 'Controls and protection',
        p: [
          'A low-pressure (or thermostatic) switch cycles the compressor clutch to keep the evaporator from freezing. A high-pressure switch or pressure transducer turns the compressor off if head pressure is too high and on many trucks tells the ECM to engage the engine fan to cool the condenser. A binary or trinary switch combines low cut-out, high cut-out and fan request. The HVAC controller or body controller decides when to energize the clutch, often over J1939 with the engine ECM.',
        ],
      },
    ],
    specs: [
      { item: 'Common HD refrigerant', value: 'R-134a' },
      { item: 'Metering devices', value: 'TXV (with receiver-drier) or orifice tube (with accumulator)' },
      { item: 'Evaporator', value: 'low side; refrigerant boils and absorbs cab heat' },
      { item: 'Condenser', value: 'high side; refrigerant condenses and rejects heat' },
    ],
    procedures: [],
    faults: [
      { symptom: 'A/C cools at highway speed but not in traffic', causes: ['Engine fan not engaging for A/C', 'Condenser blocked', 'Overcharge'], checks: ['Head pressure', 'Fan request signal', 'Clean condenser'] },
      { symptom: 'Compressor clutch will not engage', causes: ['Low charge (low-pressure switch open)', 'Open clutch coil or circuit', 'High-pressure cut-out'], checks: ['Static pressure', 'Clutch coil voltage and resistance'] },
    ],
    terms: [
      { term: 'Latent heat', def: 'Heat absorbed or released during a change of state without a change in temperature.' },
      { term: 'TXV', def: 'Thermal expansion valve: meters refrigerant into the evaporator based on outlet temperature.' },
      { term: 'Receiver-drier', def: 'High-side tank with desiccant used in TXV systems.' },
      { term: 'Accumulator', def: 'Low-side tank with desiccant used in orifice tube systems.' },
      { term: 'Superheat', def: 'Temperature of vapor above its boiling point at that pressure.' },
    ],
    quiz: [
      { q: 'Where does the refrigerant absorb heat from the cab?', choices: ['Condenser', 'Evaporator', 'Compressor', 'Receiver-drier'], answer: 1, why: 'Refrigerant boils in the evaporator, absorbing heat.' },
      { q: 'An accumulator is used with:', choices: ['A TXV', 'An orifice tube', 'Both', 'Neither'], answer: 1, why: 'Orifice tube systems use a low-side accumulator; TXV systems use a high-side receiver-drier.' },
      { q: 'The low-pressure switch mainly prevents:', choices: ['Overheating the engine', 'Evaporator icing and running with low charge', 'Overcharge', 'Fan noise'], answer: 1, why: 'It cycles the clutch to keep the evaporator above freezing.' },
      { q: 'Raising the pressure of a refrigerant:', choices: ['Lowers its boiling point', 'Raises its boiling point', 'Has no effect', 'Turns it into oil'], answer: 1, why: 'That is why the high side can condense above ambient temperature.' },
    ],
    sources: ['epa-608', 'oem-pub', 'ase-t'],
  },
  {
    id: 'hvac-service',
    area: 'hvac',
    task: 'Heating, Ventilation and A/C · Diagnosis and service',
    title: 'A/C diagnosis, recovery and recharge',
    summary: 'Diagnosing with gauges, finding leaks, and recovering, evacuating and recharging a system legally and correctly.',
    objectives: [
      'Connect a manifold gauge set or recovery machine and read high and low side pressures.',
      'Relate pressure readings to common faults (low charge, overcharge, restriction, poor condenser airflow).',
      'Find leaks with electronic detectors, dye and standing pressure/vacuum.',
      'Recover, evacuate and recharge by weight, and state the EPA Section 609 certification requirement.',
    ],
    sections: [
      {
        h: 'Reading pressures',
        p: [
          'Gauge readings depend on ambient temperature and humidity, so compare with the maker\'s chart. As a rough guide for R-134a at about 80 °F ambient with the engine at fast idle and doors open, low side runs roughly 25–45 psi and high side roughly 150–250 psi. Low on both sides suggests low charge. High on both sides suggests overcharge or poor condenser airflow (blocked condenser, fan not engaged). Low side very low and high side low or normal with frost at a point suggests a restriction (plugged orifice tube or TXV, or a moisture-frozen TXV). Low side high and high side low suggests a weak compressor.',
          'Also measure center vent temperature: a correctly working system typically blows air 35–45 °F colder than ambient on recirculation, depending on humidity.',
        ],
      },
      {
        h: 'Leaks',
        p: [
          'Most refrigerant loss is through leaks at hose crimps, O-ring fittings, the compressor shaft seal, the condenser (stone damage) and the evaporator. Use an electronic leak detector (moving slowly below the component, since refrigerant is heavier than air), UV dye with a black light, or soap solution. A system that is empty can be pressurized with dry nitrogen to find the leak; never use shop air or oxygen.',
        ],
      },
      {
        h: 'Recovery, evacuation and recharge',
        p: [
          'Under Clean Air Act Section 609, anyone who services a motor vehicle A/C system for pay must be certified and must use approved recovery/recycling equipment; intentionally venting refrigerant is illegal. The machine recovers the refrigerant, measures the oil removed, and recycles the refrigerant.',
          'After repairs, replace the receiver-drier or accumulator if the system was opened for long or has moisture, add the correct oil quantity, and evacuate with a vacuum pump for at least the time specified (commonly 30 minutes or more) to boil out moisture. Hold the vacuum to check for leaks. Charge by weight to the exact quantity on the under-hood label, then verify operation.',
        ],
      },
    ],
    specs: [
      { item: 'Typical R-134a low side (≈ 80 °F)', value: 'roughly 25–45 psi', note: 'Use maker\'s chart.' },
      { item: 'Typical R-134a high side (≈ 80 °F)', value: 'roughly 150–250 psi' },
      { item: 'Vent temperature drop', value: 'about 35–45 °F below ambient' },
      { item: 'Certification', value: 'EPA Section 609 for MVAC service' },
      { item: 'Charge method', value: 'by weight per label' },
    ],
    procedures: [
      {
        id: 'ac-recharge',
        title: 'Evacuate and recharge an A/C system',
        purpose: 'Remove air and moisture and charge the correct amount.',
        tools: ['Certified recovery/recycle/recharge machine', 'Correct oil', 'Leak detector'],
        steps: [
          { text: 'Identify the refrigerant (use a refrigerant identifier if contamination is suspected).' },
          { text: 'Recover the refrigerant with the machine and note the oil removed.', caution: 'Wear eye protection and gloves; liquid refrigerant causes frostbite.' },
          { text: 'Make repairs, replacing O-rings (lubricated with the specified oil) and the drier or accumulator as needed.' },
          { text: 'Evacuate for the specified time; then close valves and watch for vacuum loss (leak check).' },
          { text: 'Add the oil quantity removed plus any specified for replaced parts.' },
          { text: 'Charge by weight to the label amount, run the system, check pressures and vent temperature and leak test.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Both gauges low, poor cooling', causes: ['Low charge (leak)'], checks: ['Leak test', 'Recover and weigh charge'] },
      { symptom: 'Both gauges high', causes: ['Overcharge', 'Condenser airflow blocked', 'Fan not engaging', 'Air in system'], checks: ['Clean condenser', 'Fan operation', 'Recover and recharge by weight'] },
      { symptom: 'Low side in vacuum, frost at TXV', causes: ['Restriction', 'Moisture freezing at TXV'], checks: ['Replace drier', 'Evacuate thoroughly'] },
    ],
    terms: [
      { term: 'Evacuation', def: 'Pulling a deep vacuum to remove air and moisture.' },
      { term: 'Recovery', def: 'Removing refrigerant into a certified machine.' },
      { term: 'Section 609', def: 'Clean Air Act section requiring certification for motor vehicle A/C service.' },
    ],
    quiz: [
      { q: 'Both high and low side pressures are higher than normal. A likely cause is:', choices: ['Low charge', 'Poor condenser airflow or overcharge', 'Restricted orifice tube', 'Weak compressor'], answer: 1, why: 'The system cannot reject heat, so pressures climb.' },
      { q: 'The correct way to charge an A/C system is:', choices: ['Until the sight glass clears', 'By weight to the label amount', 'Until the low side reads 40 psi', 'Two cans'], answer: 1, why: 'Weight is accurate; pressure methods are not.' },
      { q: 'Why is a system evacuated before charging?', choices: ['To cool it', 'To remove air and moisture', 'To clean the oil', 'To test the clutch'], answer: 1, why: 'Moisture forms acids and freezes; air raises pressures.' },
      { q: 'An empty system is leak tested with:', choices: ['Shop air', 'Oxygen', 'Dry nitrogen', 'Propane'], answer: 2, why: 'Nitrogen is dry and inert.' },
    ],
    sources: ['epa-608', 'oem-pub', 'ase-t'],
  },
  {
    id: 'hvac-heat',
    area: 'hvac',
    task: 'Heating, Ventilation and A/C · Heating, ventilation and controls',
    title: 'Heating, ventilation and cab climate controls',
    summary: 'Heater cores, coolant control valves, blend doors and actuators, cab filters, defrost, and sleeper climate systems including fuel-fired heaters and idle-reduction units.',
    objectives: [
      'Trace coolant to the heater cores and describe the heater control valve and blend door strategies.',
      'Diagnose no heat, weak defrost and blower faults.',
      'Describe electric, pneumatic and network-controlled HVAC actuators.',
      'Explain idle-reduction options: fuel-fired heaters, battery A/C and APUs.',
    ],
    sections: [
      {
        h: 'Heating and air distribution',
        fig: 'hvac-airflow',
        p: [
          'Engine coolant flows to the heater core(s) under the dash and in the sleeper. Temperature is controlled either with a coolant valve that varies flow through the core or with a blend door that mixes heated and unheated air. Mode doors direct air to the floor, panel or windshield (defrost). Doors may be moved by cables, vacuum or air cylinders on older trucks, or by electric actuators commanded by the HVAC controller. A cabin air filter cleans incoming air and must be replaced on schedule; a plugged filter reduces airflow and defrost performance.',
          'Blower speed is controlled by a resistor block (several fixed speeds) or an electronic speed controller. A burned resistor typically leaves only high speed working, because high speed bypasses the resistor.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'No heat: check coolant level (air pockets often collect in the heater core), engine temperature (a stuck-open thermostat), whether the coolant valve opens, whether the core is plugged (measure inlet and outlet hose temperature; a large difference with low airflow temperature means a restricted core), and whether the blend door moves. Many controllers have self-diagnostics and actuator calibration routines.',
        ],
      },
      {
        h: 'Sleeper climate and idle reduction',
        p: [
          'Windshield defrost is a safety system: defrost mode sends air to the windshield, usually with the A/C compressor running to dry the air, and on many trucks it overrides recirculation so fresh air is used. Check that the mode door reaches the full defrost position and that the ducts under the dash are connected; a disconnected duct is a common cause of poor defrost after dash work.',
          'Many states and cities limit truck idling. Fuel-fired coolant or air heaters burn a small amount of diesel to heat the sleeper with the engine off. Battery-powered electric A/C units cool the bunk overnight from a dedicated battery bank charged while driving. Diesel auxiliary power units (APUs) run a small engine to provide heat, A/C and electrical power. Each has its own maintenance needs (fuel filters, combustion chamber cleaning, battery health).',
        ],
      },
    ],
    specs: [
      { item: 'Blower resistor failure symptom', value: 'only high speed works' },
      { item: 'Heater core check', value: 'compare inlet and outlet hose temperature with engine warm' },
      { item: 'Defrost mode', value: 'A/C usually runs to dry the air; fresh air forced on many trucks' },
    ],
    procedures: [
      {
        id: 'heater-core-flow',
        title: 'Check heater core flow',
        purpose: 'Decide whether a no-heat complaint is coolant flow, air distribution or control.',
        tools: ['Infrared thermometer', 'Scan tool or HVAC self-test'],
        steps: [
          { text: 'Warm the engine to operating temperature and confirm coolant level is full and bled.' },
          { text: 'Set the controls to full heat, floor mode, medium blower.' },
          { text: 'Measure inlet and outlet heater hose temperatures. Both should be hot, the outlet somewhat cooler. A cold inlet means the coolant valve is closed or the supply is blocked; a hot inlet with a much colder outlet means a restricted core.' },
          { text: 'If both hoses are hot but the air is cool, check blend door position and actuator calibration with the self-test.' },
        ],
      },
    ],
    faults: [
      { symptom: 'No heat at idle, some heat when driving', causes: ['Low coolant / air in heater core', 'Partly plugged core'], checks: ['Coolant level and bleed', 'Hose temperatures'] },
      { symptom: 'Blower works on high only', causes: ['Failed blower resistor or speed controller'], checks: ['Resistor continuity'] },
    ],
    terms: [
      { term: 'Blend door', def: 'Door that mixes heated and cooled air to set outlet temperature.' },
      { term: 'APU', def: 'Auxiliary power unit providing climate and power with the main engine off.' },
    ],
    quiz: [
      { q: 'A blower that works only on high speed usually has:', choices: ['A bad motor', 'A failed resistor block', 'A blown main fuse', 'Low refrigerant'], answer: 1, why: 'High speed bypasses the resistor.' },
      { q: 'Heater hoses at the core are hot in and cold out with poor heat. Likely:', choices: ['Plugged heater core', 'Low refrigerant', 'Bad blend door motor only', 'Thermostat stuck open'], answer: 0, why: 'Little coolant flows through the core.' },
      { q: 'A plugged cabin air filter most likely causes:', choices: ['Low refrigerant', 'Weak airflow and poor defrost', 'Engine overheating', 'Blower running on high only'], answer: 1, why: 'The filter restricts the air the blower can move.' },
      { q: 'A fuel-fired heater lets a driver:', choices: ['Run A/C', 'Heat the cab without idling the engine', 'Charge the batteries', 'Defrost faster while driving'], answer: 1, why: 'It burns a little diesel to heat with the engine off.' },
    ],
    sources: ['oem-pub', 'ase-t'],
  },
];

export const PMI: Lesson[] = [
  {
    id: 'pmi-program',
    area: 'pmi',
    task: 'Inspection, Maintenance & Minor Repair · General',
    title: 'Preventive maintenance programs',
    summary: 'Preventive maintenance finds wear before it becomes a breakdown. This lesson covers PM levels and intervals, what a typical PM inspection includes, and how to document it.',
    objectives: [
      'Explain why fleets use scheduled PM and the cost of roadside breakdowns.',
      'Describe typical PM levels (A, B, C) and interval bases (miles, hours, fuel used, calendar).',
      'Perform a structured PM inspection walk-around in a consistent order.',
      'Record findings and recommend repairs with priority.',
    ],
    sections: [
      {
        h: 'Why PM',
        p: [
          'A breakdown on the road costs far more than the repair: towing, a missed delivery, a driver out of hours, and possibly a crash. Scheduled preventive maintenance (PM) replaces fluids and filters before they fail and puts a trained technician\'s eyes on the brakes, tires, steering, lights and leaks at regular intervals. 49 CFR 396.3 requires carriers to systematically inspect, repair and maintain their vehicles.',
          'Fleets usually define two or three PM levels. An "A" PM is a safety inspection and lubrication; a "B" adds an oil and filter change and more checks; a "C" adds major service items (coolant, transmission and axle fluids, valve adjustment, DPF cleaning, annual inspection). Intervals are set by miles, engine hours, fuel burned (best for engines with mixed duty) or calendar, following the OEM\'s recommendations for the duty cycle and the fleet\'s own data such as oil analysis.',
        ],
      },
      {
        h: 'A structured inspection',
        fig: 'pm-walkaround',
        p: [
          'Use the same order every time so nothing is missed: in-cab checks (gauges, warning lamps, horn, wipers, mirrors, seat belts, steering lash, air system tests), engine compartment (fluid levels, belts, hoses, leaks, air intake, wiring), exterior walk-around (lights, glass, tires and wheels, suspension, fifth wheel, frame), under-vehicle (brakes and stroke, driveshaft, exhaust, fuel tanks, steering linkage, leaks), and road test when needed. TMC publishes recommended PM checklists that fleets adapt.',
          'Record every finding with its location, measurement and priority: out-of-service items fixed before the truck leaves, safety items fixed now, and items to schedule. Include measured values (tread depth, brake lining, pushrod stroke) so trends can be tracked.',
        ],
      },
      {
        h: 'Chassis lubrication and fluids',
        p: [
          'Chassis lubrication at each PM keeps wear parts alive: kingpins (grease until fresh grease appears at the upper and lower bushings and thrust bearing, with the axle raised so the grease reaches the loaded side), tie rod ends and drag link, slack adjusters and S-camshaft bushings (with care that grease does not reach the linings), clutch release bearing and cross shaft, U-joints and slip yokes, fifth wheel plate and locks, spring pins and shackles. Use the grease the maker specifies; many use NLGI grade 2 lithium complex or similar. Remove old purged grease so dirt does not stick to it.',
          'Fluids are checked for level and condition, and sampled where the fleet uses analysis: engine oil, coolant (concentration and additive level), power steering, transmission, axles and hub oil, DEF and washer fluid. A level that has dropped since the last PM is a finding even if the reservoir is not empty, because it points to a leak or consumption that will get worse.',
        ],
      },
    ],
    specs: [
      { item: 'Maintenance requirement', value: '49 CFR 396.3 systematic inspection, repair and maintenance' },
      { item: 'Interval bases', value: 'miles, engine hours, fuel used, calendar' },
      { item: 'Common chassis grease', value: 'NLGI grade 2 (maker spec)' },
    ],
    procedures: [
      {
        id: 'pm-lube',
        title: 'Grease kingpins correctly',
        purpose: 'Get fresh grease to the loaded side of the kingpin bushings and thrust bearing.',
        tools: ['Grease gun with specified grease', 'Jack and stands', 'Rag'],
        steps: [
          { text: 'Raise the front axle so the wheels are off the ground; this unloads the lower bushing so grease can flow around it.' },
          { text: 'Wipe the fittings clean. Grease the upper and lower kingpin fittings until fresh grease purges from the bushing seals and the thrust bearing.' },
          { text: 'Turn the wheels lock to lock and grease again.' },
          { text: 'Lower the truck, wipe off purged grease, and record the service.' },
        ],
      },
    ],
    faults: [],
    terms: [
      { term: 'PM', def: 'Preventive maintenance: scheduled service and inspection.' },
      { term: 'Duty cycle', def: 'How a truck is used (load, speed, idle time), which affects service intervals.' },
    ],
    quiz: [
      { q: 'Why do many fleets set oil change intervals by fuel used?', choices: ['It is required by law', 'Fuel burned tracks engine work better than miles for mixed duty', 'It is cheaper', 'Oil filters are rated in gallons'], answer: 1, why: 'Idling and slow vocational work load the oil without adding miles.' },
      { q: 'Inspecting in the same order every time:', choices: ['Is slower', 'Prevents missed items', 'Is required by the ECM', 'Only matters for new technicians'], answer: 1, why: 'Consistency is the best protection against skipping a check.' },
      { q: 'Which PM level usually includes major items such as coolant, axle fluids and valve adjustment?', choices: ['A', 'B', 'C', 'Pre-trip'], answer: 2, why: 'The C-level PM covers major service items; A is inspection and lube, B adds oil and filters.' },
      { q: 'An out-of-service defect found at PM should be:', choices: ['Scheduled for next PM', 'Repaired before the vehicle is dispatched', 'Noted only', 'Reported to the driver only'], answer: 1, why: 'Out-of-service items must be fixed before the vehicle operates.' },
    ],
    sources: ['cfr-396', 'tmc-rp', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'pmi-annual',
    area: 'pmi',
    task: 'Inspection, Maintenance & Minor Repair · Federal inspection requirements',
    title: 'Annual inspection, DVIRs and out-of-service criteria',
    summary: 'The federal rules every commercial vehicle technician works under: driver inspections and reports, the annual periodic inspection, inspector qualifications, and the roadside out-of-service criteria.',
    objectives: [
      'Explain pre-trip inspection (396.13) and the post-trip DVIR (396.11) and how defects are certified repaired.',
      'Describe the annual periodic inspection (396.17), its records and the Appendix A standards.',
      'State inspector and brake inspector qualification rules (396.19, 396.25).',
      'Describe CVSA inspection levels and the meaning of an out-of-service order.',
    ],
    sections: [
      {
        h: 'Driver inspections and DVIRs',
        p: [
          'Before driving, the driver must be satisfied that the vehicle is in safe condition and review the last DVIR (396.13). At the end of the day, a driver must prepare a written DVIR (396.11) listing any defects that would affect safety or cause a breakdown (property carriers need to prepare one only when defects are found). Before the vehicle is dispatched again, the carrier must repair the defects or certify that repair is unnecessary, and the certification is recorded. The technician\'s signed repair entry is part of that chain.',
        ],
      },
      {
        h: 'Annual (periodic) inspection',
        p: [
          'Every commercial motor vehicle must pass a periodic inspection at least once every 12 months (396.17), meeting the minimum standards in Appendix A to Part 396. The standards cover brakes, coupling devices, exhaust, fuel system, lighting, safe loading, steering, suspension, frame, tires, wheels and rims, windshield glazing and wipers. A record is kept showing the inspector, carrier, date, vehicle and components inspected, and a copy or decal must be on the vehicle; the record is retained for 14 months.',
          'The inspector must understand the standards and be able to identify defects, qualified through experience, training or certification (396.19); evidence of qualification is retained while the person performs inspections and for one year after. Anyone who inspects, maintains, services or repairs brakes (including adjustment) must be qualified as a brake inspector (396.25), through training or experience.',
        ],
      },
      {
        h: 'Roadside inspections and out-of-service criteria',
        p: [
          'Roadside inspections follow the CVSA North American Standard. Level I is the full driver and vehicle inspection; Level II is a walk-around without going under the vehicle; Level III is driver credentials only; Level V is a vehicle-only inspection without the driver present; other levels cover special cases (Level IV special studies, Level VI radioactive loads, Level VII jurisdiction-specific, Level VIII electronic). A vehicle or driver with an out-of-service (OOS) violation may not move until the condition is corrected. The CVSA OOS criteria, updated each April, are the reference a technician should know: brakes (20% or more defective, stroke, missing or broken components, air leaks), tires (tread, exposed cords, flats), lights, steering lash, suspension, frame, coupling, fuel and exhaust leaks, and cargo securement.',
        ],
      },
    ],
    specs: [
      { item: 'Periodic inspection', value: 'at least every 12 months (396.17)' },
      { item: 'Inspection record retention', value: '14 months' },
      { item: 'DVIR', value: 'end of each day; repairs certified before dispatch (396.11)' },
      { item: 'Brake work qualification', value: 'brake inspector (396.25)' },
      { item: 'CVSA OOS criteria update', value: 'annually (April 1)' },
    ],
    procedures: [],
    faults: [],
    terms: [
      { term: 'DVIR', def: 'Driver Vehicle Inspection Report.' },
      { term: 'Appendix A to Part 396', def: 'Minimum periodic inspection standards.' },
      { term: 'Out-of-service order', def: 'A declaration that a driver or vehicle may not operate until a violation is corrected.' },
      { term: 'Level I inspection', def: 'Full CVSA North American Standard inspection of driver and vehicle.' },
    ],
    quiz: [
      { q: 'How often must a CMV pass a periodic (annual) inspection?', choices: ['Every 6 months', 'At least every 12 months', 'Every 24 months', 'Only when sold'], answer: 1, why: '49 CFR 396.17.' },
      { q: 'How long is an annual inspection record kept?', choices: ['30 days', '6 months', '14 months', '5 years'], answer: 2, why: '49 CFR 396.21 requires the periodic inspection report to be kept for 14 months.' },
      { q: 'A technician adjusting brakes must be qualified under:', choices: ['396.11', '396.17', '396.25', '393.47'], answer: 2, why: '396.25 brake inspector qualifications.' },
      { q: 'A CVSA Level I inspection is:', choices: ['Driver documents only', 'A walk-around only', 'A full driver and vehicle inspection', 'Electronic only'], answer: 2, why: 'Level I is the most thorough.' },
      { q: 'A defect listed on a DVIR must be repaired or certified unnecessary:', choices: ['Within 30 days', 'Before the vehicle is dispatched again', 'At the next annual inspection', 'Only if the driver complains again'], answer: 1, why: '396.11 requires certification before dispatch.' },
    ],
    sources: ['cfr-396', 'cvsa-oos', 'cfr-393', 'ase-el-truck'],
  },
  {
    id: 'pmi-cab',
    area: 'pmi',
    task: 'Inspection, Maintenance & Minor Repair · G. Cab',
    title: 'Cab, glass, mirrors and emergency equipment',
    summary: 'The cab items inspectors check: windshield damage limits, wipers and washers, mirrors, horn, seats and belts, doors, and required emergency equipment.',
    objectives: [
      'Apply the 49 CFR 393.60 windshield damage limits.',
      'List the emergency equipment required by 393.95 (fire extinguisher and warning devices).',
      'Inspect seats, seat belts, mirrors, doors, steps and grab handles.',
    ],
    sections: [
      {
        h: 'Glass, wipers and mirrors',
        p: [
          'Under 49 CFR 393.60, the windshield must be free of discoloration or damage in the area swept by the wipers except for specific allowances: a crack no wider than 1/4 in that does not intersect any other crack, and damage areas (such as stone chips) no larger than 3/4 in in diameter and not closer than 3 in to any other such damage. Stickers are limited to certain areas at the edges. Wipers must clear the windshield, and washers must work.',
          'Each truck needs two rear-vision mirrors, one on each side, giving the driver a view of the highway behind (393.80). Check for cracks, loose brackets and heater function if fitted.',
        ],
      },
      {
        h: 'Emergency equipment and cab safety',
        p: [
          'Power units must carry a properly mounted, charged fire extinguisher rated at least 5 B:C (or 10 B:C when transporting placarded hazardous materials), and warning devices for stopped vehicles: three bidirectional emergency reflective triangles (393.95). Seat belts must be present and working for the driver (393.93), and seats securely mounted. Check the horn, doors and latches, steps and grab handles (393.203 cab requirements), defroster, heater, and floor condition (no holes that let exhaust in).',
        ],
      },
      {
        h: 'Cab mounts, tilt systems and the in-cab inspection',
        fig: 'cab-inspection',
        p: [
          'Cabs sit on rubber or air-spring mounts with shock absorbers, and sleeper cabs have their own rear mounts. Worn mounts let the cab rock and crack the cab structure or harness, and broken mounts are an inspection defect. Tilt-cab trucks (cab-over) have a hydraulic tilt pump and cylinder, a mechanical safety stop, and cab latches that must lock fully; a cab latch that does not engage is a serious safety defect. On conventional trucks the hood tilts on pivots with a hold-down at each side.',
          'The in-cab part of an inspection checks everything the driver uses: gauges and warning lamps (bulb check at key-on), horn, wipers and washers at all speeds, defroster and heater, mirrors, seat and seat belt condition and latch, door latches and windows, steering wheel lash, parking brake and the air brake tests. Engine-off checks come first, then engine-running checks. Write down each defect with its exact location so the repair technician does not have to look for it again.',
        ],
      },
    ],
    specs: [
      { item: 'Windshield crack (393.60)', value: '≤ 1/4 in wide, not intersecting other cracks' },
      { item: 'Windshield damage spots', value: '≤ 3/4 in diameter, ≥ 3 in from other damage' },
      { item: 'Fire extinguisher (393.95)', value: '≥ 5 B:C; ≥ 10 B:C with placarded hazmat' },
      { item: 'Warning devices', value: '3 bidirectional reflective triangles' },
    ],
    procedures: [
      {
        id: 'in-cab-check',
        title: 'In-cab inspection sequence',
        purpose: 'Check every driver control and required item in a fixed order.',
        tools: ['Inspection form', 'Tape measure (for windshield damage)', 'Wheel chocks'],
        steps: [
          { text: 'Chock wheels. Key on, engine off: watch all warning lamps and gauges sweep for the bulb check.' },
          { text: 'Check horn, wipers (all speeds), washers, turn signals, hazards and interior lights.' },
          { text: 'Inspect windshield and side glass against 393.60; measure any cracks or chips in the wiper area.' },
          { text: 'Check mirrors, seat mounting, seat belt webbing, buckle and retractor, door latches and steps.' },
          { text: 'Verify the fire extinguisher (mounted, charged, rating) and the three warning triangles.' },
          { text: 'Start the engine: check steering lash, heater and defroster, and run the air brake checks.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Cab rocks or bounces excessively', causes: ['Worn cab mounts or cab shocks', 'Leaking cab air springs'], checks: ['Inspect mounts and shocks', 'Check cab air ride height'] },
    ],
    terms: [
      { term: 'B:C rating', def: 'Extinguisher rating for flammable liquid (B) and electrical (C) fires; the number indicates capacity.' },
      { term: 'Bidirectional triangle', def: 'Reflective warning triangle visible from both directions.' },
    ],
    quiz: [
      { q: 'A non-hazmat truck must carry a fire extinguisher rated at least:', choices: ['1 A', '5 B:C', '10 B:C', '20 A:B:C'], answer: 1, why: '5 B:C, or 10 B:C with placarded hazmat.' },
      { q: 'How many rear-vision mirrors must a truck have?', choices: ['One, driver side', 'Two, one on each side', 'Three including inside', 'None if it has cameras'], answer: 1, why: '393.80 requires two, one on each side.' },
      { q: 'How many warning triangles are required?', choices: ['1', '2', '3', '4'], answer: 2, why: 'Three bidirectional reflective triangles.' },
      { q: 'A windshield stone chip in the wiper area is allowed if it is:', choices: ['Under 2 in', 'Under 3/4 in and at least 3 in from other damage', 'Any size if not cracked', 'Not allowed at all'], answer: 1, why: '393.60 allows damage under 3/4 in diameter spaced 3 in apart.' },
    ],
    sources: ['cfr-393', 'cvsa-oos', 'ase-el-truck'],
  },
];
