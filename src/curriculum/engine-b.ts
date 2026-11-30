// Diesel Engines, part 2: air induction and turbocharging, EGR and crankcase ventilation, exhaust aftertreatment,
// engine brakes, fuel supply, high-pressure injection and electronic engine control. ASE content areas F and G.
import type { Lesson } from './types';

export const ENGINE_B: Lesson[] = [
  {
    id: 'eng-air',
    area: 'engine',
    task: 'Diesel Engines · F. Air Induction, Exhaust Systems, and Engine Brakes',
    title: 'Air induction, turbocharging and charge air cooling',
    summary: 'A diesel can burn only as much fuel as it has air for. This lesson covers air filtration, turbochargers (fixed, wastegated, variable geometry and two-stage), charge air coolers and how to test them.',
    objectives: [
      'Trace the intake path from the air cleaner to the intake ports.',
      'Measure air intake restriction and know when to change the filter.',
      'Explain wastegate, VGT and two-stage turbocharger operation.',
      'Inspect a turbocharger for shaft play, oil leaks and foreign object damage, and find the root cause of failure.',
      'Leak-test a charge air cooler.',
    ],
    sections: [
      {
        h: 'Air filtration',
        p: [
          'Dust is the fastest engine killer: a few ounces of fine dust getting past the filter can wear out rings and liners in a matter of weeks ("dusting"). Heavy trucks use large dry paper or synthetic media filters, often with a pre-cleaner that spins heavy particles out before the element, and a safety (secondary) element on off-highway equipment. All intake piping and clamps after the filter must be sealed; a cracked hose or loose clamp after the filter lets unfiltered air in.',
          'Restriction is the vacuum the engine pulls to draw air through the filter, measured in inches of water (inH₂O) at rated speed and full load. A clean filter on a heavy truck is typically around 10–15 inH₂O; most OEMs set the change point around 20–25 inH₂O (check the spec). A restriction gauge or indicator on the housing shows the maximum restriction seen. Change filters by restriction rather than by mileage, because opening the housing unnecessarily lets dirt in. Never tap a paper element clean or blow it out with shop air; it tears the media.',
        ],
      },
      {
        h: 'Turbocharger operation',
        fig: 'turbo-egr',
        p: [
          'A turbocharger has a turbine wheel in the exhaust stream and a compressor wheel in the intake, on one shaft spinning at 100,000 rpm or more on engine oil-lubricated floating or ball bearings. Exhaust energy spins the turbine; the compressor raises intake pressure (boost). More air allows more fuel to be burned cleanly, so a turbo raises power density and efficiency.',
          'A fixed-geometry turbo is sized as a compromise; a wastegate (a valve that bypasses exhaust around the turbine) lets a smaller, quicker turbo be used without overboosting at high speed. A variable geometry turbocharger (VGT) has movable vanes or a sliding nozzle ring in the turbine housing. Closing the vanes speeds the exhaust onto the turbine for quick boost at low rpm and raises exhaust back-pressure to drive EGR flow; opening them reduces boost at high speed. An electric or pneumatic actuator moves the vanes under ECM control (SPN 641 / 2795). Some engines use two turbos in series (two-stage) for high boost over a wide range.',
          'Turbochargers fail mostly from causes outside the turbo: oil starvation or contamination (bearing failure, often after a hot shutdown or an oil change without priming), foreign objects (nicked compressor or turbine blades), and restriction or leaks that raise shaft speed or temperatures. Diagnose the root cause before installing a new one. Let the engine idle a few minutes before shutdown after hard running, so the turbo cools.',
        ],
      },
      {
        h: 'Charge air cooler',
        p: [
          'Compressing air heats it, to 150–200 °C or more at full boost. The charge air cooler (CAC), an air-to-air heat exchanger in front of the radiator, cools it to near ambient plus 15–30 °C before it enters the engine. Cooler air is denser (more oxygen per cylinder) and lowers combustion temperature and NOx. A leak in the CAC or its boots loses boost, causes black smoke, low power and high exhaust temperatures, and on EGR engines can upset EGR flow control. CAC cores can crack from thermal and vibration fatigue.',
          'Leak test the CAC off the truck or on it with plugs and a regulated air supply. A common OEM criterion is that the cooler, pressurized to 30 psi (207 kPa), loses no more than about 5 psi in 15 seconds; check the exact spec for the truck. Always use a safety cable or clamps on the test plugs.',
        ],
      },
    ],
    specs: [
      { item: 'Typical clean air filter restriction', value: '≈ 10–15 inH₂O' },
      { item: 'Typical maximum air restriction', value: '≈ 20–25 inH₂O', note: 'OEM spec rules.' },
      { item: 'Full-load boost (HD diesel)', value: 'about 30–45 psi gauge' },
      { item: 'Turbo shaft speed', value: '100,000+ rpm' },
      { item: 'Common CAC leak test', value: '30 psi, ≤ 5 psi loss in 15 s', note: 'Example criterion; confirm with OEM.' },
    ],
    procedures: [
      {
        id: 'turbo-inspect',
        title: 'Inspect a turbocharger on the engine',
        purpose: 'Decide if the turbo is damaged and find why.',
        tools: ['Flashlight', 'Dial indicator (for axial/radial play)', 'Scan tool'],
        steps: [
          { text: 'Engine off and cool. Remove the intake pipe at the compressor inlet and the exhaust pipe at the turbine outlet if accessible.' },
          { text: 'Look at the compressor wheel for nicked, bent or rubbed blades, and for oil in the housing. Look at the turbine side for damage and heavy oil.' },
          { text: 'Rotate the shaft by hand: it should spin freely without rubbing. Push the shaft side to side and in and out; any wheel contact with the housing means bearing wear. Measure play with a dial indicator against the OEM limits if needed.' },
          { text: 'If oil is present, check the causes: restricted air filter (vacuum pulls oil past the compressor seal), high crankcase pressure or a restricted oil drain (oil backs up in the bearing housing), before condemning the turbo seals.' },
          { text: 'If the wheel is damaged, find where the object came from (intake piping, air filter, engine internal failure) and clean the CAC and piping before fitting a new turbo.', caution: 'Prime a new turbo with clean oil through the oil inlet before starting.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Low boost, black smoke, low power', causes: ['Charge air leak (CAC, boots, clamps)', 'VGT actuator or vanes sticking', 'Air filter restriction', 'Exhaust leak before turbo'], checks: ['Boost actual vs desired', 'CAC pressure test', 'VGT actuator sweep test', 'Restriction gauge'], codes: ['SPN 102 FMI 18', 'SPN 641 / 2795'] },
      { symptom: 'Turbo whistle / siren', causes: ['Charge air leak', 'Compressor wheel rubbing'], checks: ['Soapy water on CAC joints under boost', 'Shaft play'] },
      { symptom: 'Oil in CAC and intake', causes: ['Turbo seal leak', 'Restricted air filter', 'High crankcase pressure', 'Air compressor oil carry-over (if fed from turbo outlet)'], checks: ['Restriction', 'Crankcase pressure', 'Turbo oil drain'] },
    ],
    terms: [
      { term: 'Boost', def: 'Intake manifold pressure above atmospheric produced by the turbocharger compressor.' },
      { term: 'VGT', def: 'Variable geometry turbocharger: turbine nozzle vanes moved by an actuator to control boost and back-pressure.' },
      { term: 'Wastegate', def: 'A valve that lets exhaust bypass the turbine to limit boost.' },
      { term: 'Dusting', def: 'Rapid abrasive wear of rings and liners from dirt entering the intake.' },
      { term: 'CAC', def: 'Charge air cooler: an air-to-air heat exchanger that cools compressed intake air.' },
    ],
    quiz: [
      { q: 'Air filters should normally be changed based on:', choices: ['Mileage only', 'Measured restriction', 'Appearance of the element', 'Every oil change'], answer: 1, why: 'Restriction tells you when the filter is actually loaded; opening it early risks dirt entry.' },
      { q: 'Closing the vanes on a VGT at low engine speed:', choices: ['Lowers boost', 'Speeds exhaust onto the turbine to raise boost and back-pressure', 'Opens the wastegate', 'Shuts down the engine'], answer: 1, why: 'A smaller nozzle area increases exhaust velocity onto the turbine.' },
      { q: 'A new turbo fails within weeks with scored bearings. The most likely root cause is:', choices: ['Defective turbo', 'Oil supply or oil contamination problem', 'Too much boost', 'Low coolant'], answer: 1, why: 'Bearing failure is nearly always oil related: starvation, dirt or coking.' },
      { q: 'Why does the charge air cooler improve efficiency and emissions?', choices: ['It adds fuel', 'Cooler air is denser and lowers combustion temperature', 'It raises exhaust temperature', 'It filters the air'], answer: 1, why: 'Denser air carries more oxygen per cylinder, and cooler charge lowers NOx.' },
      { q: 'A cracked intake hose between the air filter and turbo will cause:', choices: ['Only a whistle', 'Unfiltered air and dirt entering the engine', 'Higher restriction readings', 'Coolant loss'], answer: 1, why: 'Air takes the easiest path, bypassing the filter and dusting the engine.' },
    ],
    sources: ['oem-pub', 'dieselnet', 'ase-el-truck'],
    sim: [{ label: 'Air filter and turbo faults in the engine shop', href: '#engine' }],
  },
  {
    id: 'eng-emissions',
    area: 'engine',
    task: 'Diesel Engines · F. Air Induction, Exhaust Systems, and Engine Brakes',
    title: 'Emissions, EGR and exhaust aftertreatment',
    summary: 'What diesel emissions are, the federal limits that shaped today\'s engines, and how EGR, DOC, DPF and SCR with DEF work and fail.',
    objectives: [
      'Name the regulated diesel pollutants and why NOx and PM trade off.',
      'State the EPA 2007/2010 heavy-duty limits and the 2027 NOx limit.',
      'Explain cooled EGR, closed crankcase ventilation and their common faults.',
      'Explain DOC, DPF (passive, active and parked regeneration) and SCR with DEF.',
      'Diagnose high soot load, low SCR efficiency and DEF quality faults.',
    ],
    sections: [
      {
        h: 'Pollutants and regulation',
        p: [
          'Diesel exhaust contains nitrogen oxides (NOx), particulate matter (PM, mostly soot), hydrocarbons (HC) and carbon monoxide (CO). Diesels make little HC and CO because they always run with excess air. NOx forms in the hottest parts of the flame where nitrogen and oxygen combine; PM forms where fuel is too rich. Measures that lower one usually raise the other: retarding injection or cooling the charge lowers NOx but raises soot and fuel use. Aftertreatment breaks that trade-off.',
          'U.S. EPA rules phased in a PM limit of 0.01 g/bhp-hr in 2007 (which required the DPF) and a NOx limit of 0.20 g/bhp-hr fully by 2010 (which led most makers to SCR). Highway diesel fuel sulfur was cut to 15 ppm (ULSD) in 2006 so catalysts would work. Heavy-duty on-board diagnostics (HD-OBD) was phased in from 2010 to 2013 and adds the malfunction indicator lamp (MIL) and strict monitoring of every emissions component. EPA\'s 2022 final rule sets a NOx standard of 0.035 g/hp-hr on the FTP cycle starting with model year 2027, with longer warranty and useful-life periods. Greenhouse gas (CO₂) standards in 40 CFR 1036 and 1037 also push engine efficiency.',
          'Tampering with or removing emissions equipment ("deleting") is illegal under the Clean Air Act and is enforced against both owners and shops.',
        ],
      },
      {
        h: 'Exhaust gas recirculation and crankcase ventilation',
        p: [
          'Cooled EGR routes a metered amount of exhaust, cooled by an engine-coolant heat exchanger, back into the intake. The inert CO₂ and water vapor absorb heat and dilute oxygen, lowering peak flame temperature and NOx. The ECM controls flow with an EGR valve and the VGT (which creates the needed pressure difference), and measures it with a differential pressure sensor or venturi (SPN 411/412). EGR adds heat to the cooling system and soot to the oil.',
          'Common EGR faults: a sticking valve (from soot and oil), a cracked or leaking EGR cooler (coolant loss, white smoke, coolant in the exhaust or intake), a plugged cooler (low EGR flow, high NOx), and sensor faults. A leaking EGR cooler is a classic cause of unexplained coolant loss.',
          'Closed crankcase ventilation (CCV) routes blow-by gases through an oil separator (often a filter or a spinning centrifugal separator) back into the intake instead of venting them to the atmosphere. A plugged CCV filter raises crankcase pressure and pushes oil out of seals and the dipstick tube.',
        ],
      },
      {
        h: 'Diesel oxidation catalyst and diesel particulate filter',
        p: [
          'The diesel oxidation catalyst (DOC) is a flow-through honeycomb coated with platinum-group metals. It oxidizes CO and HC to CO₂ and water, converts some NO to NO₂ (which helps passive regeneration and SCR), and burns fuel dosed into the exhaust to heat the DPF during active regeneration.',
          'The diesel particulate filter (DPF) is a wall-flow ceramic honeycomb (cordierite or silicon carbide) in which alternate channels are plugged, forcing exhaust through the porous walls and trapping more than 95% of soot. Soot is burned off by regeneration. Passive regeneration happens continuously when exhaust is hot enough (about 250–450 °C with NO₂). Active regeneration is triggered by the ECM when soot load is high: it raises DOC inlet temperature by post-injection or a separate doser (seventh injector) so the DPF reaches about 550–650 °C and soot burns with oxygen. A parked (stationary) regen does the same with the truck parked and is requested by the driver or technician. Soot load is estimated from a model and the DPF differential pressure sensor (SPN 3251).',
          'Ash from oil additives does not burn; it builds up permanently and must be removed by taking the DPF off for cleaning (typically every few hundred thousand miles, or sooner with high oil consumption). A DPF that cracks or melts usually had an uncontrolled regen with too much soot, often from frequent interrupted regens, an engine problem making excess soot, or oil or coolant being burned.',
        ],
      },
      {
        h: 'Selective catalytic reduction and DEF',
        fig: 'aftertreatment',
        p: [
          'SCR reduces NOx using ammonia. A doser sprays diesel exhaust fluid (DEF: 32.5% high-purity urea in deionized water, ISO 22241) into the exhaust upstream of the SCR catalyst. Heat converts the urea to ammonia, which reacts with NOx on the catalyst to form nitrogen and water. A well-working SCR removes more than 90–95% of engine-out NOx. An ammonia slip catalyst after the SCR oxidizes leftover ammonia.',
          'NOx sensors before and after the SCR (SPN 3216 and 3226) let the ECM calculate conversion efficiency and adjust dosing. If efficiency drops, the ECM logs a fault and, under EPA rules, begins a progressive inducement: warnings, then torque derate, then a road-speed limit (typically 5 mph after a period) until the problem is fixed. The same inducement applies to an empty DEF tank or wrong fluid in the tank.',
          'DEF freezes at about 12 °F (−11 °C); tanks and lines are heated by coolant and electric heaters, and freezing does not harm the fluid. DEF degrades with heat (shelf life shortens above about 86 °F / 30 °C) and is contaminated by any trace of fuel, coolant or tap water. Use a DEF refractometer to verify 32.5%. Urea crystals can build up on the doser and mixing pipe, especially with low exhaust temperature.',
        ],
      },
    ],
    specs: [
      { item: 'EPA 2007 PM limit', value: '0.01 g/bhp-hr' },
      { item: 'EPA 2010 NOx limit', value: '0.20 g/bhp-hr' },
      { item: 'EPA MY2027 NOx limit (FTP)', value: '0.035 g/hp-hr' },
      { item: 'Highway diesel sulfur limit', value: '15 ppm (ULSD, since 2006)' },
      { item: 'DEF concentration', value: '32.5% urea (ISO 22241)' },
      { item: 'DEF freeze point', value: 'about 12 °F (−11 °C)' },
      { item: 'Active regen DPF temperature', value: 'about 550–650 °C' },
      { item: 'SCR NOx conversion (healthy)', value: '> 90–95%' },
    ],
    procedures: [
      {
        id: 'parked-regen',
        title: 'Perform a parked (stationary) DPF regeneration',
        purpose: 'Burn off soot when road regens have not completed.',
        tools: ['OEM software or dash switch', 'Fire extinguisher nearby'],
        steps: [
          { text: 'First check why regens are not completing: driving pattern (short trips, idling), engine faults producing soot, and inhibit switch status. A regen will not fix an engine problem.' },
          { text: 'Park outside or connect a high-temperature exhaust extraction system rated for regen temperatures. Keep the outlet clear of people, buildings, grass and fuel.', caution: 'Exhaust can exceed 600 °C (1,100 °F).' },
          { text: 'Set parking brake, neutral, engine at operating temperature, clutch/brake/accelerator released as required.' },
          { text: 'Start the regen with the dash switch or software. Engine speed rises and the high exhaust temperature lamp comes on.' },
          { text: 'Monitor DOC inlet/outlet and DPF temperatures and differential pressure. Do not interrupt.' },
          { text: 'When complete, confirm soot load and differential pressure are low. If they stay high, the DPF may need ash cleaning or replacement.' },
        ],
      },
      {
        id: 'def-test',
        title: 'Test DEF quality',
        purpose: 'Confirm DEF concentration and contamination.',
        tools: ['DEF refractometer', 'Clean sample container'],
        steps: [
          { text: 'Take a sample from the tank with a clean dedicated container (never one used for fuel or coolant).' },
          { text: 'Read concentration with a DEF-scale refractometer; it should be 31.8–33.2% (32.5% nominal).' },
          { text: 'Smell and look for fuel or coolant. Any contamination means draining and flushing the tank and possibly replacing the dosing system.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Frequent regens, high soot load', causes: ['Engine producing excess soot (injector, air leak, EGR fault)', 'Short trips and idling', 'Differential pressure sensor or line fault'], checks: ['Engine performance checks first', 'Compare delta-P reading engine off (should be ~0)', 'Check sensor hoses'], codes: ['SPN 3719 (soot load)', 'SPN 3251'] },
      { symptom: 'Derate with SCR efficiency code', causes: ['Poor DEF quality', 'Crystallized or failed doser', 'Failed NOx sensor', 'Exhaust leak before outlet NOx sensor', 'Degraded SCR catalyst'], checks: ['DEF refractometer', 'Doser quantity test', 'Compare NOx sensors', 'Inspect for urea deposits'], codes: ['SPN 4364', 'SPN 3226', 'SPN 3364'] },
      { symptom: 'Coolant loss, white smoke, sweet smell', causes: ['EGR cooler leak'], checks: ['Pressure test EGR cooler', 'Look for coolant in EGR piping'] },
    ],
    terms: [
      { term: 'DOC', def: 'Diesel oxidation catalyst.' },
      { term: 'DPF', def: 'Diesel particulate filter: wall-flow filter that traps soot.' },
      { term: 'SCR', def: 'Selective catalytic reduction: NOx reduction using ammonia from DEF.' },
      { term: 'Regeneration', def: 'Burning trapped soot out of the DPF.' },
      { term: 'Inducement', def: 'Required progressive derate when the SCR system is not working or DEF is empty or wrong.' },
      { term: 'Ash', def: 'Non-combustible residue (mostly from oil additives) that accumulates in the DPF.' },
    ],
    quiz: [
      { q: 'Which pollutant does SCR reduce?', choices: ['PM', 'NOx', 'CO', 'Sulfur'], answer: 1, why: 'SCR uses ammonia to reduce NOx to nitrogen and water.' },
      { q: 'DEF is:', choices: ['A fuel additive', '32.5% urea in deionized water', 'Coolant for the DPF', 'Ammonia gas'], answer: 1, why: 'ISO 22241 AUS 32 is 32.5% urea solution.' },
      { q: 'What does EGR do to lower NOx?', choices: ['Adds oxygen', 'Lowers flame temperature by diluting the charge with inert gas', 'Burns soot', 'Raises boost'], answer: 1, why: 'CO₂ and water vapor absorb heat and reduce oxygen concentration.' },
      { q: 'Ash in a DPF is removed by:', choices: ['Active regeneration', 'Parked regeneration', 'Removing and cleaning the DPF', 'Adding DEF'], answer: 2, why: 'Ash does not burn; it must be cleaned out off the truck.' },
      { q: 'Frequent DPF regens on a truck with normal duty cycle should first lead you to check:', choices: ['DEF level', 'Engine conditions that create excess soot', 'Tire pressure', 'Battery voltage'], answer: 1, why: 'Excess soot from an engine fault (injector, air leak, EGR) fills the DPF faster.' },
      { q: 'DEF that has frozen in the tank:', choices: ['Must be replaced', 'Is usable once thawed', 'Has turned to ammonia', 'Damaged the SCR catalyst'], answer: 1, why: 'Freezing does not degrade DEF; heaters thaw it.' },
      { q: 'The EPA 2010 heavy-duty NOx standard is:', choices: ['2.0 g/bhp-hr', '0.20 g/bhp-hr', '0.01 g/bhp-hr', '0.035 g/bhp-hr'], answer: 1, why: '0.20 g/bhp-hr. 0.01 is the PM limit; 0.035 is the 2027 NOx limit.' },
    ],
    sources: ['epa-86', 'epa-1036', 'epa-2027', 'epa-ulsd', 'iso-22241', 'dieselnet', 'oem-pub'],
    sim: [{ label: 'DEF and NOx sensor codes on the scan tool', href: '#scan' }],
  },
  {
    id: 'eng-brakes',
    area: 'engine',
    task: 'Diesel Engines · F. Air Induction, Exhaust Systems, and Engine Brakes',
    title: 'Engine brakes and retarders',
    summary: 'Compression-release engine brakes, exhaust brakes and driveline retarders let a heavy truck control speed on grades without overheating the service brakes.',
    objectives: [
      'Explain how a compression-release brake turns the engine into an air compressor that absorbs power.',
      'Compare compression-release, bleeder, exhaust and driveline (hydraulic/electric) retarders.',
      'Adjust and test an engine brake and diagnose common faults.',
    ],
    sections: [
      {
        h: 'Compression-release brakes',
        fig: 'engine-brake',
        p: [
          'On a normal compression stroke, the energy used to compress the air is mostly returned on the power stroke. A compression-release brake (commonly called a "Jake brake" after Jacobs Vehicle Systems) opens the exhaust valve near top dead center of the compression stroke when there is no fuel being injected. The compressed air escapes into the exhaust, so the energy spent compressing it is lost and the engine absorbs power. On large engines the retarding power at high rpm can approach the engine\'s rated horsepower.',
          'Traditional brakes use a housing with a hydraulic master piston driven by an injector or exhaust rocker of another cylinder, and a slave piston that opens the exhaust valve at the right moment, switched on by solenoid valves fed with engine oil. Many current engines integrate the brake into the valvetrain with a dedicated brake rocker or cam lobe. The driver selects low, medium or high (number of cylinders active) and the ECM disables the brake when the throttle or clutch is pressed, below a minimum rpm, or when ABS is active.',
          'A bleeder brake holds the exhaust valve slightly open throughout the compression stroke; it is quieter and smoother but absorbs less power. Engine brake noise is limited in some communities; a correctly maintained brake with an intact muffler is much quieter than one on a straight-pipe exhaust.',
        ],
      },
      {
        h: 'Exhaust brakes and driveline retarders',
        p: [
          'An exhaust brake closes a valve in the exhaust pipe (or closes the VGT vanes) to create back-pressure that the pistons must push against on the exhaust stroke. It is common on medium-duty engines and pickups. Driveline retarders are separate: hydraulic retarders in the transmission (Allison, for example) churn fluid and send the heat to the cooling system; electromagnetic retarders on the driveshaft use eddy currents. These are common on buses and vocational trucks.',
          'All retarders should be turned off or set to low on slippery roads, because braking only the drive wheels can make them lock or the trailer jackknife. ABS signals the ECM to cut the engine brake when wheel slip is detected.',
        ],
      },
    ],
    specs: [
      { item: 'Compression-release event', value: 'exhaust valve opened near TDC compression, no fuel' },
      { item: 'Retarding power (large engine, high rpm)', value: 'can approach rated horsepower' },
    ],
    procedures: [
      {
        id: 'jake-adjust',
        title: 'Adjust a housing-type engine brake slave piston lash',
        purpose: 'Set the clearance so the brake opens the exhaust valve at the correct time.',
        tools: ['Feeler gauge', 'Barring tool', 'Torque wrench'],
        steps: [
          { text: 'Set valve lash first; the engine brake lash depends on it.' },
          { text: 'With the cylinder at the position specified (usually with the exhaust valves of that cylinder closed), insert the feeler gauge between the slave piston and the valve bridge or rocker contact.' },
          { text: 'Turn the adjusting screw to a light drag, hold it and torque the locknut.' },
          { text: 'Recheck, repeat for each cylinder, and test the brake on a road test in all switch positions.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Engine brake weak or not working', causes: ['Low oil pressure to brake', 'Failed solenoid or wiring', 'Switch, clutch or throttle switch input', 'Lash set wrong'], checks: ['Check switch inputs on scan tool', 'Solenoid resistance and voltage', 'Lash check'] },
      { symptom: 'Engine brake will not turn off', causes: ['Stuck solenoid', 'Faulty throttle/clutch switch input'], checks: ['Unplug solenoids', 'Check inputs'] },
    ],
    terms: [
      { term: 'Compression-release brake', def: 'Opens exhaust valves near TDC compression to release compressed air and absorb power.' },
      { term: 'Exhaust brake', def: 'Restricts exhaust flow to create back-pressure on the exhaust stroke.' },
      { term: 'Retarder', def: 'Any auxiliary braking device that slows the vehicle without the service brakes.' },
    ],
    quiz: [
      { q: 'A compression-release engine brake opens the exhaust valve:', choices: ['At bottom dead center intake', 'Near top dead center on the compression stroke', 'During the power stroke after fuel is injected', 'Only at idle'], answer: 1, why: 'Releasing compressed air near TDC wastes the compression energy.' },
      { q: 'On a slippery road, engine brakes should be:', choices: ['Set to high', 'Turned off or set to low', 'Used with the clutch pressed', 'Left on with cruise control'], answer: 1, why: 'Retarding only the drive wheels can lock them on ice.' },
      { q: 'Before setting engine brake lash you must:', choices: ['Set valve lash', 'Drain the oil', 'Remove the injectors', 'Warm the engine'], answer: 0, why: 'Brake lash is measured from the valve train position, so valve lash comes first.' },
      { q: 'A hydraulic transmission retarder sends its heat to:', choices: ['The exhaust', 'The engine cooling system', 'The brake drums', 'The DPF'], answer: 1, why: 'It heats the transmission fluid, which is cooled by engine coolant.' },
    ],
    sources: ['oem-pub', 'ase-el-truck'],
  },
  {
    id: 'eng-fuel-supply',
    area: 'engine',
    task: 'Diesel Engines · G. Fuel System · 1. Fuel Supply System',
    title: 'Fuel supply system and diesel fuel',
    summary: 'The low-pressure side: tanks, lines, transfer pump, filters and water separator, plus diesel fuel properties, biodiesel and cold-weather operation.',
    objectives: [
      'Trace fuel from the tank to the high-pressure pump and back through the return.',
      'Measure fuel inlet restriction and supply pressure, and find air in the fuel.',
      'Service filters and water separators and prime the system.',
      'Explain ASTM D975 grades, cetane, cloud point, CFPP, biodiesel blends and ULSD lubricity.',
    ],
    sections: [
      {
        h: 'Supply components',
        p: [
          'Fuel is drawn from one or two tanks through a pickup tube with a screen, through a fuel-water separator / primary filter (on the suction side, typically 10–30 micron), by a gear- or electric transfer (lift) pump. The pump pushes it through the secondary (final) filter, typically 2–5 micron with very high efficiency, to the high-pressure pump. Excess fuel and injector leak-off return to the tank, carrying heat away; some engines cool return fuel in a fuel cooler.',
          'Water is the main enemy of modern injection systems. It causes corrosion, removes lubrication and can make injector tips fail. Separators collect water in a bowl with a drain and often a water-in-fuel sensor that lights a dash lamp. Drain separators daily or as needed. Electric priming pumps or hand primers refill filters after service.',
        ],
      },
      {
        h: 'Testing the supply side',
        p: [
          'Inlet restriction is measured with a vacuum gauge at the transfer pump inlet; high restriction means a plugged pickup screen, kinked line, plugged primary filter or gelled fuel. Supply pressure is measured after the secondary filter. Air in the fuel causes hard starting, rough running and low rail pressure; find it with a clear hose section at the pump inlet or return line. Air enters only on the suction side (loose fittings, a cracked pickup tube, a bad filter seal), because on the pressure side fuel would leak out rather than air in.',
        ],
      },
      {
        h: 'Diesel fuel properties',
        p: [
          'ASTM D975 covers No. 1-D (lighter, lower cloud point, slightly less energy, used in winter blends) and No. 2-D (standard). Grade S15 means 15 ppm maximum sulfur, required for 2007-and-later highway engines. D975 requires a minimum cetane number of 40; premium fuels are often 45–50. ULSD lost some natural lubricity when sulfur was removed, so lubricity additives are added at the refinery to meet the D975 limit (HFRR wear scar).',
          'Biodiesel (fatty acid methyl esters, ASTM D6751 for B100) may be blended up to 5% (B5) in D975 fuel; B6–B20 blends are covered by ASTM D7467. Check engine-maker approval for blends above B5. Biodiesel has more solvency (it can loosen tank deposits and plug filters at first), absorbs more water, and has a higher cloud point.',
          'In cold weather, paraffin wax crystallizes out of diesel. Cloud point is where crystals first appear; the cold filter plugging point (CFPP) is where they plug a standard filter; pour point is where fuel stops flowing. Prevent gelling with winter-blended fuel (No. 1 mixed with No. 2), anti-gel additives added before it gets cold, fuel heaters and keeping tanks full to reduce condensation.',
        ],
      },
    ],
    specs: [
      { item: 'Primary filter / separator', value: 'typically 10–30 µm' },
      { item: 'Secondary filter', value: 'typically 2–5 µm' },
      { item: 'ASTM D975 minimum cetane', value: '40' },
      { item: 'S15 sulfur limit', value: '15 ppm' },
      { item: 'Biodiesel in D975 fuel', value: 'up to B5; B6–B20 per ASTM D7467' },
    ],
    procedures: [
      {
        id: 'fuel-filter',
        title: 'Change fuel filters and prime',
        purpose: 'Replace filters without letting dirt or air into the system.',
        tools: ['Filter wrench', 'Drain pan', 'Clean fuel'],
        steps: [
          { text: 'Clean around the filter heads before opening anything.' },
          { text: 'Drain water from the separator, then remove the filters and make sure the old seals came off.' },
          { text: 'Do not pre-fill the secondary (clean side) filter with unfiltered fuel; dirt would go straight to the injectors. Fill only where the OEM allows, or use the electric/hand primer.', caution: 'Pre-filling the final filter with dirty fuel is a common cause of injector failure.' },
          { text: 'Lubricate the new seals with clean fuel, install and tighten to spec.' },
          { text: 'Prime with the electric or hand primer until resistance is felt, start the engine and check for leaks. Do not crank for long periods to prime; it overheats the starter.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Hard start, stalls, low rail pressure, worse when warm', causes: ['Air entering on suction side', 'Plugged filter', 'Weak transfer pump'], checks: ['Clear hose for bubbles', 'Inlet restriction', 'Supply pressure'], codes: ['SPN 157 FMI 18 / 1', 'SPN 94 (fuel delivery pressure)'] },
      { symptom: 'Loss of power in cold weather', causes: ['Fuel gelling', 'Frozen water in separator'], checks: ['Inspect fuel and filters for wax', 'Fuel heater operation'] },
      { symptom: 'Water-in-fuel lamp', causes: ['Water in separator bowl', 'Bad fuel load'], checks: ['Drain separator', 'Sample tank bottom'], codes: ['SPN 97'] },
    ],
    terms: [
      { term: 'Cloud point', def: 'Temperature at which wax crystals first appear in fuel.' },
      { term: 'CFPP', def: 'Cold filter plugging point.' },
      { term: 'Lift (transfer) pump', def: 'The low-pressure pump that draws fuel from the tank and feeds the high-pressure pump.' },
      { term: 'ULSD', def: 'Ultra-low sulfur diesel, 15 ppm maximum.' },
    ],
    quiz: [
      { q: 'Air can enter a diesel fuel system mainly:', choices: ['On the pressure side', 'On the suction side before the transfer pump', 'Through the injectors', 'Through the return line only'], answer: 1, why: 'Only the suction side is below atmospheric pressure.' },
      { q: 'Why should a final fuel filter not be pre-filled with fuel from a can?', choices: ['It wastes fuel', 'Unfiltered dirt goes straight to the injectors', 'It causes air locks', 'It voids the warranty'], answer: 1, why: 'Fuel poured into the clean side bypasses filtration.' },
      { q: 'Cloud point is:', choices: ['When fuel ignites', 'When wax crystals first appear', 'When fuel stops flowing', 'When water separates'], answer: 1, why: 'Pour point is when it stops flowing; CFPP is when it plugs a filter.' },
      { q: 'Under ASTM D975, how much biodiesel may be in diesel without separate labeling as a blend?', choices: ['None', 'Up to 5%', 'Up to 20%', 'Up to 50%'], answer: 1, why: 'Up to B5 is allowed within D975; B6–B20 is covered by D7467.' },
      { q: 'High fuel inlet restriction can be caused by:', choices: ['Leaking injector', 'Plugged primary filter or pickup screen', 'Worn high-pressure pump', 'Low coolant'], answer: 1, why: 'Restriction is measured on the suction side, upstream of the pump.' },
    ],
    sources: ['astm-d975', 'epa-ulsd', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'eng-injection',
    area: 'engine',
    task: 'Diesel Engines · G. Fuel System · 2. Electronic Fuel Management System',
    title: 'High-pressure fuel injection systems',
    summary: 'From mechanical pumps to unit injectors to high-pressure common rail. How each works, how injection is controlled, and how injectors are tested and replaced.',
    objectives: [
      'Compare inline/rotary pump, mechanical and electronic unit injector (EUI), HEUI, and common rail systems.',
      'Explain rail pressure control, pilot/main/post injections and injector trim codes.',
      'Perform cylinder cutout, rail pressure and injector return-flow (leak-off) tests.',
      'Replace an injector correctly including sleeve inspection, seals, torque and trim code programming.',
    ],
    sections: [
      {
        h: 'System types',
        fig: 'common-rail',
        p: [
          'Older engines used inline or rotary (distributor) injection pumps that built pressure and timed injection mechanically, with spring-loaded nozzles that opened at a set pressure. Unit injectors combine the pumping plunger and nozzle in one unit in the head, driven by a camshaft lobe through a rocker; mechanical unit injectors used a rack to set fuel quantity, and electronic unit injectors (EUI, such as on Detroit Series 60 and many Cummins and Volvo engines) use an ECM-controlled solenoid spill valve to set timing and quantity. Hydraulically actuated electronic unit injectors (HEUI, Navistar and Caterpillar) use high-pressure engine oil to drive the plunger.',
          'High-pressure common rail (HPCR) separates pressure generation from injection: a high-pressure pump keeps a rail (accumulator) at 1,600–2,700 bar, and each injector is opened electrically by a solenoid or piezo actuator. Because pressure is independent of engine speed, the ECM can deliver high pressure at low speed, and split each event into several injections. Rail pressure is controlled by an inlet metering valve on the pump and sometimes a pressure control valve on the rail, using the rail pressure sensor (SPN 157). A mechanical pressure limiting valve protects against overpressure.',
        ],
      },
      {
        h: 'Injection control',
        p: [
          'The ECM calculates fuel quantity from accelerator position, engine speed and load limits, then converts it to an injector on-time at the current rail pressure. Pilot injections reduce combustion noise and NOx; the main injection makes power; post injections help soot oxidation or supply fuel to the DOC for regeneration. Timing is advanced or retarded according to speed, load, temperature and EGR rate.',
          'Each injector is flow-tested at the factory and given a trim code (also called calibration or QR code) that describes its individual flow characteristics. The code must be entered into the ECM when an injector is replaced, so the ECM can correct for it. Skipping this step causes rough running, smoke and contribution faults.',
        ],
      },
      {
        h: 'Testing',
        p: [
          'Cylinder cutout and contribution tests identify a weak cylinder. On common rail systems, injector return (leak-off) flow tests measure how much fuel each injector leaks back to the return; an injector with excess internal leakage reduces rail pressure and cannot hold pressure during cranking. Rail pressure actual vs desired on the scan tool shows whether the pump and metering valve can keep up. Electrical checks include solenoid resistance (often under 1 ohm for solenoid injectors) and harness integrity; piezo injectors have very different values.',
          'Never crack a high-pressure line open on a running common rail engine to find a dead cylinder; the pressure can inject fuel through the skin. High-pressure lines are single use on many engines because their sealing cones deform when torqued; reuse causes leaks.',
        ],
      },
      {
        h: 'Injector replacement',
        p: [
          'Clean the area thoroughly before removing an injector. Remove the high-pressure connector or line, the hold-down clamp and the injector with the OEM puller. Inspect the sleeve (cup) for damage and the bore for carbon. Install a new copper sealing washer (exactly one) and O-rings, seat the injector and torque the clamp in stages before torquing the high-pressure connector, so the parts align. Program the trim code, bleed air and verify with a contribution test.',
        ],
      },
    ],
    specs: [
      { item: 'Common rail pressure (current HD)', value: '≈ 1,600–2,700 bar (23,000–39,000 psi)' },
      { item: 'Injections per cycle', value: 'commonly 2–5' },
      { item: 'Solenoid injector coil resistance', value: 'often < 1 Ω (engine-specific)' },
      { item: 'Injector sealing washer', value: 'one new copper washer per installation' },
    ],
    procedures: [
      {
        id: 'injector-replace',
        title: 'Replace a common rail injector',
        purpose: 'Install an injector so it seals, aligns and is calibrated.',
        tools: ['OEM injector puller', 'Torque wrench', 'Caps and plugs', 'OEM software'],
        steps: [
          { text: 'Shut down and wait the OEM time for rail pressure to bleed down. Clean the area.', caution: 'High-pressure fuel injection injury risk.' },
          { text: 'Remove the valve cover, injector harness, high-pressure connector or line and the hold-down clamp. Cap all openings immediately.' },
          { text: 'Pull the injector with the OEM tool. Make sure the old copper washer came out with it.' },
          { text: 'Inspect the sleeve and bore. Install a new washer and O-rings on the new injector.' },
          { text: 'Install the injector and clamp, torque the clamp in the specified stages, then install and torque a new high-pressure connector or line.' },
          { text: 'Reconnect the harness, program the injector trim code with the OEM software, prime, start and run a contribution test.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Rough idle and contribution fault on one cylinder', causes: ['Injector worn or sticking', 'Low compression on that cylinder', 'Wrong trim code', 'Wiring fault'], checks: ['Cutout test', 'Compression test', 'Verify trim code', 'Solenoid resistance'], codes: ['SPN 651–656 FMI 5/6/7'] },
      { symptom: 'Long crank, rail pressure will not build', causes: ['Air or restriction in supply', 'Excess injector leak-off', 'Pressure limiting valve leaking', 'Metering valve fault'], checks: ['Supply pressure', 'Return flow test', 'Rail pressure during crank'], codes: ['SPN 157 FMI 18', 'SPN 1347 (pump control valve)'] },
    ],
    terms: [
      { term: 'HPCR', def: 'High-pressure common rail fuel system.' },
      { term: 'EUI', def: 'Electronic unit injector: cam-driven plunger with an ECM-controlled spill valve.' },
      { term: 'HEUI', def: 'Hydraulically actuated electronic unit injector, driven by high-pressure oil.' },
      { term: 'Trim code', def: 'Injector calibration code entered into the ECM to correct for individual flow differences.' },
      { term: 'Leak-off', def: 'Fuel that returns from an injector\'s control valve to the tank.' },
    ],
    quiz: [
      { q: 'What is the main advantage of common rail over a cam-driven unit injector?', choices: ['Fewer injectors', 'Injection pressure is independent of engine speed, allowing multiple injections', 'No ECM needed', 'Lower cost'], answer: 1, why: 'The rail stores pressure, so the ECM can inject anytime, at high pressure, several times per cycle.' },
      { q: 'After replacing an injector, you must:', choices: ['Reset the odometer', 'Program the injector trim code into the ECM', 'Change the oil', 'Replace all injectors'], answer: 1, why: 'The trim code compensates for that injector\'s flow characteristics.' },
      { q: 'Why are some high-pressure fuel lines single-use?', choices: ['They rust', 'Their sealing cones deform when tightened', 'They lose pressure rating with age', 'They are made of plastic'], answer: 1, why: 'The seat deforms to seal; a reused line may not seal again.' },
      { q: 'An injector with high internal leakage most likely causes:', choices: ['High rail pressure', 'Low rail pressure and hard starting', 'Coolant loss', 'High oil pressure'], answer: 1, why: 'Leakage returns pressurized fuel to the tank, so the pump cannot hold rail pressure, especially at cranking speed.' },
      { q: 'HEUI injectors are driven by:', choices: ['A cam lobe', 'High-pressure engine oil', 'Rail fuel pressure', 'Compressed air'], answer: 1, why: 'Hydraulically actuated: oil pressure acts on an intensifier piston.' },
    ],
    sources: ['oem-pub', 'dieselnet', 'ase-el-truck'],
    sim: [{ label: 'Injector faults and the rail pressure sensor on the sim', href: '#faults' }],
  },
  {
    id: 'eng-electronics',
    area: 'engine',
    task: 'Diesel Engines · G. Fuel System · 2. Electronic Fuel Management System',
    title: 'Engine electronic controls and fault codes',
    summary: 'The ECM, its sensors and actuators, how fault codes are built (SPN/FMI), OBD rules, and a systematic approach to electronic diagnosis.',
    objectives: [
      'Name the major engine sensors, their types (thermistor, pressure, Hall/magnetic speed) and typical signals.',
      'Decode a J1939 DTC into SPN, FMI, occurrence count and lamp status.',
      'Explain active vs inactive (previously active) codes, freeze frames and OBD MIL rules.',
      'Diagnose a sensor circuit using the 5 V reference, signal and return.',
      'Describe customer parameters, ECM programming and engine protection.',
    ],
    sections: [
      {
        h: 'ECM, sensors and actuators',
        p: [
          'The engine control module (ECM) reads sensors, runs control software and drives actuators. Most engine sensors fall into three groups. Thermistors (coolant, oil, fuel, intake temperature) are two-wire resistors whose resistance falls as temperature rises (negative temperature coefficient); the ECM feeds them through a pull-up resistor and reads the voltage. Three-wire active sensors (pressure sensors, position sensors) get a regulated 5 V reference and a return (ground) from the ECM and send back a signal between about 0.5 and 4.5 V. Speed and position sensors are either two-wire magnetic (variable reluctance) sensors that make an AC signal, or three-wire Hall-effect sensors that make a square wave.',
          'Actuators include injector solenoids or piezo stacks, the fuel pump metering valve, the VGT actuator (often a smart actuator on the CAN bus), the EGR valve, the intake throttle, engine brake solenoids, the fan clutch, and aftertreatment dosers and heaters. Smart actuators and sensors (NOx sensors, for example) have their own processors and talk to the ECM over J1939.',
        ],
      },
      {
        h: 'Fault codes',
        p: [
          'J1939 diagnostic trouble codes have four parts. The Suspect Parameter Number (SPN) identifies what has the problem, for example SPN 110 Engine Coolant Temperature or SPN 651 Injector Cylinder 1. The Failure Mode Identifier (FMI, 0–31) says what kind of problem it is. The occurrence count says how many times it has happened. Lamp status says which dash lamps the code turns on: red stop lamp, amber warning lamp, malfunction indicator lamp (MIL, for emissions) and protect lamp.',
          'Key FMIs: 0 = data valid but above normal, most severe; 1 = below normal, most severe; 2 = erratic or intermittent; 3 = voltage above normal or shorted to a high source; 4 = voltage below normal or shorted to a low source; 5 = current below normal or open circuit; 6 = current above normal or grounded circuit; 7 = mechanical system not responding or out of adjustment; 8 = abnormal frequency or pulse width; 9 = abnormal update rate; 10 = abnormal rate of change; 11 = root cause not known; 12 = bad intelligent device; 13 = out of calibration; 14 = special instructions; 15–18 = above/below normal at least and moderately severe levels; 19 = received network data in error; 31 = condition exists.',
          'Active codes are failing now and are broadcast continuously in the DM1 message; previously active (inactive) codes are stored and read with DM2. Many engine makers also use their own fault code numbers that map to an SPN/FMI. Older trucks (before about 2007) use J1587/J1708 codes with MID, PID/SID and FMI.',
          'HD-OBD (2010–2013 phase-in) requires the MIL to light for emissions-related faults that could raise emissions above set thresholds, stores freeze frame data, and keeps permanent fault codes that cannot be erased with a scan tool; they clear only after the system passes its monitor on its own. This stops a truck from passing an inspection simply by clearing codes.',
        ],
      },
      {
        h: 'Diagnosing a sensor circuit',
        p: [
          'An FMI 3 or 4 on a three-wire sensor means the signal is outside the possible range: FMI 4 (low) usually means the signal is shorted to ground or the 5 V reference is lost; FMI 3 (high) usually means the signal is open (the ECM pull-up raises it) or shorted to the 5 V reference or battery. Because several sensors share one 5 V reference, a short in one sensor can set codes on all of them; unplugging sensors one at a time finds the culprit.',
          'Test at the sensor connector with the key on: reference about 5 V to the return; return to ground nearly 0 V drop; signal within the expected range. Unplug the sensor and check whether the code flips from low to high (jumper the signal to reference or ground as the manual directs). Check for pin drag, corrosion and backed-out terminals; wiggle the harness while watching live data for intermittents. Use breakout harnesses and never pierce wire insulation, which lets water in.',
          'An FMI 2, 7 or 0/1 code often means the circuit is fine but the reading does not make sense or the system does not respond, so look at the mechanical system as well. The simulator\'s fault exercises are built on exactly this distinction.',
        ],
      },
      {
        h: 'Programming and engine protection',
        p: [
          'ECMs store a calibration (software) from the engine maker and customer parameters set by the fleet: road speed limit, cruise limits, idle shutdown timer, PTO settings, progressive shifting, and engine brake settings. Programming requires the OEM software and is logged. After an ECM replacement, the calibration and parameters are downloaded from the OEM server or the old module.',
          'Engine protection monitors coolant temperature and level, oil pressure, intake temperature and other values. Depending on settings it lights warning lamps, derates power, or shuts the engine down after a warning period. Drivers can sometimes override a shutdown once to move the truck to safety.',
        ],
      },
    ],
    specs: [
      { item: 'Sensor reference voltage', value: '5.0 V (± about 0.25 V)' },
      { item: 'Active sensor signal range', value: '≈ 0.5–4.5 V (outside = FMI 3/4)' },
      { item: 'Thermistor type', value: 'NTC: resistance falls as temperature rises' },
      { item: 'FMI range', value: '0–31' },
      { item: 'Active codes message', value: 'DM1 (PGN 65226)' },
      { item: 'Previously active codes', value: 'DM2 (PGN 65227)' },
    ],
    procedures: [
      {
        id: 'sensor-circuit',
        title: 'Check a three-wire pressure sensor circuit',
        purpose: 'Decide whether an FMI 3/4 code is caused by the sensor, the wiring or the ECM.',
        tools: ['DMM', 'Breakout T or test leads', 'Wiring diagram'],
        steps: [
          { text: 'Read and record codes and freeze frame. Note whether other sensors on the same 5 V supply have codes.' },
          { text: 'Inspect the connector for corrosion, bent or pushed-back pins and damaged wires.' },
          { text: 'Key on, sensor unplugged: measure reference to return at the harness side; expect about 5 V.' },
          { text: 'Measure signal to return with the sensor unplugged. Expect about 5 V (pulled up) on most ECMs, so the code should change to FMI 3; this proves the signal wire and ECM input are good.' },
          { text: 'With a jumper from signal to return the code should change to FMI 4. If both happen, the wiring and ECM are good and the sensor is suspect.' },
          { text: 'If reference is missing, unplug other sensors sharing it to find a shorted sensor, then check the wire back to the ECM for opens or shorts.' },
          { text: 'Repair, clear codes, and verify under the conditions that set the fault.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Several sensor codes at once, all FMI 4', causes: ['Shorted 5 V reference (one sensor or a chafed wire)'], checks: ['Unplug sensors one at a time', 'Check reference circuit'], codes: ['SPN 3509 / 3510 (sensor supply)'] },
      { symptom: 'Intermittent code that will not repeat in the shop', causes: ['Chafed harness', 'Loose terminal (pin drag)', 'Water intrusion'], checks: ['Wiggle test with live data', 'Pin drag test', 'Inspect along harness clips'] },
    ],
    terms: [
      { term: 'SPN', def: 'Suspect Parameter Number: identifies the component or value with a problem.' },
      { term: 'FMI', def: 'Failure Mode Identifier: the type of failure, 0–31.' },
      { term: 'DM1', def: 'J1939 message carrying active diagnostic codes and lamp status.' },
      { term: 'NTC thermistor', def: 'A temperature sensor whose resistance decreases as temperature increases.' },
      { term: 'Permanent DTC', def: 'An OBD code that only clears itself after the monitor passes.' },
    ],
    quiz: [
      { q: 'A code reads SPN 110 FMI 4. This means:', choices: ['Coolant temperature very high', 'Coolant temperature sensor circuit voltage below normal / shorted low', 'Oil pressure low', 'Coolant level low'], answer: 1, why: 'SPN 110 is coolant temperature; FMI 4 is voltage below normal or shorted to a low source.' },
      { q: 'Which FMI means current below normal or open circuit?', choices: ['FMI 3', 'FMI 4', 'FMI 5', 'FMI 7'], answer: 2, why: 'FMI 5 is current below normal / open circuit; FMI 6 is current above normal / grounded.' },
      { q: 'An NTC thermistor\'s resistance as the engine warms up:', choices: ['Rises', 'Falls', 'Stays the same', 'Goes to zero'], answer: 1, why: 'Negative temperature coefficient: resistance falls as temperature rises.' },
      { q: 'Boost, rail pressure and oil pressure sensors all set FMI 4 at once. Most likely:', choices: ['All three failed', 'Shared 5 V reference is shorted or open', 'ECM software', 'Low battery'], answer: 1, why: 'Sensors sharing a reference all lose their supply together.' },
      { q: 'An HD-OBD permanent fault code:', choices: ['Clears with the scan tool', 'Clears only after the system passes its monitor', 'Never clears', 'Clears when the key is cycled'], answer: 1, why: 'Permanent codes prevent clearing faults just to pass inspection.' },
      { q: 'With a three-wire sensor unplugged and key on, the signal circuit is jumped to the return and the code changes from FMI 3 to FMI 4. This shows:', choices: ['The sensor is good', 'The wiring and ECM input can see both high and low, so suspect the sensor', 'The ECM is bad', 'The reference is shorted'], answer: 1, why: 'The ECM responds correctly to both extremes, so the circuit works.' },
    ],
    sources: ['sae-j1939', 'sae-j1708', 'epa-86', 'tmc-rp', 'oem-pub'],
    sim: [{ label: 'Fault injection and code library', href: '#faults' }, { label: 'Multimeter harness jobs', href: '#meter' }],
  },
];
