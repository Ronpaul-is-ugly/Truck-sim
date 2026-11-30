// Deeper reading, batch 6: the last twelve lessons. Merged into each lesson in index.ts.
// Values marked "typical" are teaching values: always work to the OEM spec for the vehicle in front of you.
import type { LessonExtra } from './types';

export const DEEP_6: Record<string, LessonExtra> = {
  'fuel-gov-nozzle': {
    sections: [
      {
        h: 'Hole and pintle nozzles',
        p: [
          'Direct-injection engines, where fuel is sprayed straight into a bowl in the piston, use multi-hole nozzles. Several small holes spread the fuel in a pattern that matches the bowl shape, and the hole size, number and angle are matched to the engine. Indirect-injection engines, which spray into a prechamber or swirl chamber in the head, use pintle nozzles: a single opening with a shaped pin (pintle) that forms a hollow cone of spray and keeps the hole clean.',
          'Some nozzle holders have two springs that open the needle in two stages, giving a small first injection before the main one. This softens combustion noise in the same way that pilot injection does on electronic systems.',
        ],
      },
      {
        h: 'Nozzle cleaning and assessment',
        p: [
          'Clean carbon from a nozzle tip with a brass brush and the cleaning tools made for nozzles, never a steel wire brush, which can damage the spray holes and seat. Clear spray holes with probing wires of the correct size held in a pin vise. The needle and body are a matched pair lapped together and must never be swapped between nozzles.',
          'A simple check of the needle fit is the slide test: with the needle and body clean and wet with test fluid, pull the needle about a third of the way out with the body held vertical. It should slide back down under its own weight. A needle that sticks is varnished or damaged. On the tester, check opening pressure, leakage (no dripping below opening pressure for the specified time), chatter and spray pattern, and reset opening pressure with shims as the maker directs.',
        ],
      },
    ],
    terms: [
      { term: 'Pintle nozzle', def: 'A single-opening nozzle with a shaped pin, used in indirect-injection engines.' },
      { term: 'Slide test', def: 'Checking that a clean, wet nozzle needle slides back into its body under its own weight.' },
    ],
    quiz: [
      { q: 'Why should a steel wire brush not be used on a nozzle tip?', choices: ['It can damage the spray holes and seat', 'It is too slow', 'It removes too little carbon', 'It magnetizes the needle'], answer: 0, why: 'Spray holes and the seat are precise; a brass brush cleans without damaging them.' },
      { q: 'Multi-hole nozzles are used on:', choices: ['Direct-injection engines', 'Indirect-injection engines only', 'Gasoline engines', 'Engines without a governor'], answer: 0, why: 'They spray into a piston bowl; pintle nozzles serve prechamber engines.' },
    ],
  },

  'fuel-mech-today': {
    sections: [
      {
        h: 'Diagnosing an engine with no computer',
        p: [
          'A mechanically injected engine has no fault codes, so diagnosis depends on gauges and careful observation. Useful tools are a fuel pressure gauge for transfer pump pressure, a vacuum gauge for inlet restriction, a boost gauge, a pyrometer for exhaust gas temperature, a tachometer, a smoke meter or opacity meter, and a timing light or dial indicator for pump timing.',
          'Work through the basics first: fuel supply and filters, air intake restriction, exhaust restriction, and boost. Then check pump timing and governor settings against the engine data plate, and nozzles. Many power complaints on older engines come from simple causes such as a plugged fuel tank screen, a collapsed intake hose or a sticking aneroid (boost compensator).',
        ],
      },
      {
        h: 'Keeping old systems running',
        p: [
          'Parts and test equipment for mechanical pumps are getting harder to find. Shops that service them rely on the pump data sheets (which list the delivery at each test speed and rack or lever position), calibrated test benches, and remanufactured exchange pumps. Keep the pump\'s identification plate and the engine\'s data plate clean and readable, because they tell the pump shop exactly which settings to use.',
          'Ultra-low sulfur diesel has less natural lubricity than the fuel these pumps were designed for. Modern fuel meets a lubricity standard, but some owners of older engines add a lubricity additive. Replace old rubber seals in pumps and fuel lines with materials suited to modern fuels and biodiesel blends when they are serviced.',
        ],
      },
    ],
    terms: [
      { term: 'Pyrometer', def: 'A gauge that reads exhaust gas temperature.' },
      { term: 'Engine data plate', def: 'The plate that identifies an engine and its fuel settings, used to set pump timing and calibration.' },
    ],
    quiz: [
      { q: 'An older mechanical engine is low on power with no visible smoke. What should be checked early?', choices: ['Fuel supply restriction, intake restriction and boost', 'Fault codes', 'The NOx sensor', 'DEF quality'], answer: 0, why: 'Simple supply and air problems are common causes and easy to check with gauges.' },
      { q: 'Why keep the pump identification plate readable?', choices: ['It tells the pump shop which settings to use', 'It is a legal requirement for driving', 'It shows the oil change interval', 'It records the mileage'], answer: 0, why: 'Calibration data is looked up from the pump\'s identification.' },
    ],
  },

  'fuel-mech-overview': {
    sections: [
      {
        h: 'Mechanical and electronic control compared',
        p: [
          'In a mechanical system, the pump\'s cams set when injection happens, the governor and rack or control collar set how much fuel is injected, and add-on devices such as an aneroid (boost compensator) or a cold-start advance adjust these for conditions. Every adjustment is made with springs, levers and fuel or air pressure, and set on a test bench.',
          'In an electronic system the controller reads sensors and decides timing and quantity for every injection, can make several injections per cycle, and can protect the engine and report faults. The jobs are the same, which is why understanding mechanical pumps makes electronic systems easier to learn: metering, timing, pressure and distribution all still have to happen.',
        ],
      },
      {
        h: 'Fuel quality and older pumps',
        p: [
          'Mechanical pumps are lubricated by the fuel passing through them (distributor pumps) or by engine oil (most in-line pumps). Water in fuel is especially damaging to distributor pumps, where it washes away lubrication and causes scoring and seizure of the plunger and cam plate. Keep the water separator drained and replace filters on schedule.',
          'Dirt is the other enemy. A mechanical pump has close-fitting plungers and barrels just like a modern injector, so the same cleanliness rules apply when opening fuel lines: clean first, cap openings and use new sealing washers.',
        ],
      },
    ],
    terms: [
      { term: 'Aneroid', def: 'A boost-sensing device that limits fuel until enough boost is present, reducing smoke on acceleration.' },
    ],
    quiz: [
      { q: 'Water in the fuel is especially damaging to distributor pumps because:', choices: ['The fuel lubricates the pump, and water washes the lubrication away', 'Water raises injection pressure', 'Water freezes the governor', 'Water changes the timing'], answer: 0, why: 'Distributor pumps rely on fuel for lubrication, so water causes scoring and seizure.' },
      { q: 'Which jobs must both mechanical and electronic injection systems perform?', choices: ['Metering, timing, pressure and distribution', 'Only metering', 'Only timing', 'Only pressure'], answer: 0, why: 'The control method differs, but the jobs are the same.' },
    ],
  },

  'fuel-ve': {
    sections: [
      {
        h: 'Common VE pump problems in the field',
        list: [
          'No start, no fuel to the nozzles: check the fuel shut-off solenoid first. It should click when the key is turned on; a failed solenoid or a broken wire keeps the pump from delivering.',
          'External leaks at the top cover, throttle shaft and other seals: older seal materials harden with age and modern fuels; replace with updated seals.',
          'Slow to rev or sluggish at speed: a sticking timing advance piston, wrong transfer pressure or a worn governor.',
          'Black smoke on acceleration: a leaking or misadjusted aneroid (boost compensator) diaphragm on turbocharged versions.',
          'Hard starting cold: a failed cold-start advance or fast idle device.',
          'Scored or seized pump after running out of fuel or with water in the fuel: the pump has lost its lubrication.',
        ],
        p: [],
      },
      {
        h: 'Electronically controlled distributor pumps',
        p: [
          'Before common rail became universal, distributor pumps were adapted to electronic control. Bosch\'s VP37 kept the axial-piston VE design but replaced the mechanical governor with an electric actuator moving the control collar, with a position sensor and a timing solenoid controlled by the engine controller. The VP44 used radial pistons for much higher pressure and a high-speed solenoid valve to control injection, with the pump\'s own control unit communicating with the engine controller.',
          'These pumps appeared on many light- and medium-duty diesels in the late 1990s and early 2000s. They are diagnosed with a scan tool like other electronic systems, but they share the VE family\'s sensitivity to fuel supply problems: low lift pump pressure starves the pump and is a common cause of failure. Check supply pressure whenever an electronic distributor pump is replaced.',
        ],
      },
    ],
    terms: [
      { term: 'Shut-off solenoid', def: 'An electric valve on a distributor pump that stops fuel delivery when de-energized.' },
      { term: 'VP44', def: 'An electronically controlled radial-piston distributor pump.' },
    ],
    quiz: [
      { q: 'A VE-pump engine cranks but gets no fuel at the nozzles. First check:', choices: ['The fuel shut-off solenoid and its power', 'Nozzle opening pressure', 'Valve lash', 'The aneroid'], answer: 0, why: 'A failed shut-off solenoid blocks delivery completely and is quick to check.' },
      { q: 'Why check lift pump pressure when replacing an electronically controlled distributor pump?', choices: ['Low supply pressure starves the pump and is a common cause of failure', 'It sets the timing', 'It calibrates the pump', 'It is not necessary'], answer: 0, why: 'A new pump fed by a weak lift pump can fail the same way.' },
    ],
  },

  'fuel-inline': {
    sections: [
      {
        h: 'Test benches and calibration',
        p: [
          'An in-line pump is calibrated on a test bench that drives it at set speeds and measures the fuel delivered by each element into graduated cylinders or electronic flow meters, through standard test nozzles and lines. The technician compares each element with the pump data sheet at several speeds and rack positions and balances them, typically by rotating the barrel or adjusting the control sleeve or clamp on each element, so every cylinder gets the same fuel.',
          'The bench also sets port closing (the start of injection) for each element, checks the governor\'s breakpoints and the aneroid, and checks for leaks. This needs specialized equipment and data, so in-line pumps are normally sent to a qualified pump shop rather than adjusted on the engine.',
        ],
      },
      {
        h: 'Adjustments and tampering',
        p: [
          'In-line pumps on some older engines are well known for being easy to turn up for more power by adjusting the fuel plate, governor springs or aneroid. Doing so increases smoke, exhaust temperature and stress on pistons, head gaskets and the turbo, and on engines certified to emissions standards it is tampering under the Clean Air Act. A pump that has been turned up often leaves signs: broken tamper seals, black smoke, high exhaust temperatures and, eventually, engine damage.',
          'When a customer brings in such an engine, record the condition, return the pump to its certified settings, and explain why. Shops that alter emissions controls face significant penalties.',
        ],
      },
    ],
    terms: [
      { term: 'Pump test bench', def: 'Equipment that drives an injection pump and measures delivery from each element for calibration.' },
      { term: 'Tamper seal', def: 'A seal on pump adjustment points that shows whether settings have been changed.' },
    ],
    quiz: [
      { q: 'How is an in-line pump balanced so each cylinder gets the same fuel?', choices: ['On a test bench, adjusting each element against the data sheet', 'By changing nozzles', 'By adjusting valve lash', 'By changing the governor spring only'], answer: 0, why: 'Each element is measured and adjusted on a calibrated bench.' },
      { q: 'An in-line pump has broken tamper seals and the engine makes heavy black smoke. This suggests:', choices: ['The fuel settings have been altered', 'Normal wear', 'A failed lift pump', 'Low boost from a clean filter'], answer: 0, why: 'Broken seals and smoke point to the pump being turned up.' },
    ],
  },

  'eng-block': {
    sections: [
      {
        h: 'Measuring cylinder bores and liners',
        p: [
          'Measure each bore or liner with a dial bore gauge at the top, middle and bottom of ring travel, in line with the crankshaft and at 90 degrees to it. The difference between top and bottom readings is taper; the difference between the two directions at one height is out-of-round. Compare with the maker\'s limits and look at the surface: a good bore shows an even crosshatch pattern from honing, while a glazed bore is shiny and smooth and will not seat new rings.',
          'Dry liners are pressed into the block and do not touch coolant. Wet liners form the cylinder wall and the coolant passage, sealed with O-rings at the bottom and clamped at the top flange. When fitting wet liners, use the specified lubricant on the O-rings, install them without rolling or twisting the rings, and measure protrusion before fitting the head.',
        ],
      },
      {
        h: 'Front and rear crankshaft seals',
        p: [
          'Crankshaft seals keep oil in where the crankshaft leaves the block. Many modern heavy-duty seals are PTFE (Teflon) lip seals that come with an installation sleeve and must be installed dry, without oil on the lip or shaft, because the PTFE needs to transfer a film onto the shaft to seal. Others are installed with a wear sleeve as a unit. Follow the seal maker\'s instructions exactly; the wrong method causes leaks from the first start.',
          'Before replacing a leaking rear main seal, confirm the oil is really coming from it and not from the oil pan gasket, the flywheel housing gasket, a cam plug or crankcase pressure pushing oil out. Check crankshaft end play and the condition of the seal surface; a grooved surface needs a wear sleeve or the seal moved to a new running position.',
        ],
      },
    ],
    terms: [
      { term: 'Glazing', def: 'A smooth, shiny cylinder wall with no crosshatch, which prevents new rings from seating.' },
      { term: 'PTFE seal', def: 'A crankshaft seal with a Teflon lip, usually installed dry with a sleeve.' },
    ],
    quiz: [
      { q: 'A bore measures larger at the top of ring travel than at the bottom. This is called:', choices: ['Taper', 'Out-of-round', 'Glazing', 'Protrusion'], answer: 0, why: 'Taper is the difference in diameter along the bore\'s length.' },
      { q: 'Many PTFE crankshaft seals must be installed:', choices: ['Dry, with the installation sleeve', 'With heavy grease on the lip', 'With sealant on the lip', 'With engine oil on the lip'], answer: 0, why: 'The PTFE lip must transfer a film onto a clean, dry shaft to seal properly.' },
    ],
  },

  'eng-emissions': {
    sources: ['epa-tamper'],
    sections: [
      {
        h: 'DPF ash and cleaning',
        p: [
          'Regeneration burns soot out of the DPF, but it cannot remove ash. Ash comes mostly from additives in engine oil that burn in the cylinders, plus small amounts of wear metals. It collects in the filter channels and slowly raises backpressure and regeneration frequency. Low-ash oils such as API CK-4 and FA-4 slow this down, and high oil consumption speeds it up.',
          'Filters are removed and cleaned at intervals set by the engine maker (often several hundred thousand miles in highway service, sooner in vocational work) or when soot and ash readings call for it. Cleaning shops usually bake the filter to burn off remaining soot and then blow the ash out with pulses of air in the reverse direction, inside an enclosure that captures it. Install the cleaned filter with new gaskets and clamps, and reset the ash load counter with the service tool.',
        ],
      },
      {
        h: 'DEF dosing system service',
        p: [
          'The DEF system has a tank with a heater and level and quality sensors, a pump module with a filter, heated lines, and a dosing valve (doser) in the exhaust. Change the DEF filter on schedule. Inspect the doser for white crystal buildup, which can block the spray or stick the valve; crystals usually mean a leak, poor spray or the doser running too cool.',
          'Many service tools run a dosing test: the doser is removed and pointed into a graduated container, and the system doses for a set time. The quantity collected is compared with the specification. This separates a dosing problem from a NOx sensor or catalyst problem when chasing an SCR efficiency fault. Remember that removing, disabling or reprogramming emission controls is prohibited, and that DEF must stay clean: use dedicated containers and funnels only for DEF.',
        ],
      },
    ],
    terms: [
      { term: 'Ash', def: 'Non-combustible residue, mostly from oil additives, that collects in a DPF and must be cleaned out.' },
      { term: 'Dosing test', def: 'A service test that measures how much DEF the doser delivers in a set time.' },
    ],
    quiz: [
      { q: 'Why can regeneration not clean ash out of a DPF?', choices: ['Ash does not burn; it must be removed by off-vehicle cleaning', 'Regeneration is too short', 'Ash is a gas', 'Regeneration only works at idle'], answer: 0, why: 'Ash is non-combustible residue from oil additives, so it stays until the filter is cleaned.' },
      { q: 'During an SCR efficiency diagnosis, a dosing test collects much less DEF than specified. The problem is likely in:', choices: ['The DEF supply or doser', 'The NOx sensor', 'The DPF', 'The EGR valve'], answer: 0, why: 'Low delivered quantity points to the pump, filter, lines or doser.' },
    ],
  },

  'tools-measure': {
    sections: [
      {
        h: 'Keeping tools accurate',
        p: [
          'Measuring tools drift and get damaged, so they must be checked. Check a micrometer\'s zero with its anvils clean and closed (or on its standard for larger sizes) before use, and adjust it as the maker describes. Have torque wrenches calibrated regularly; a common guideline in industry standards is once a year or after a set number of uses, and immediately after one is dropped. Store click-type torque wrenches at their lowest setting so the spring does not take a set.',
          'Keep a record of calibration dates, and label tools with the date they are due. Many shops and quality programs require it, and warranty and safety-critical work such as wheel and head bolt torque depends on it.',
        ],
      },
      {
        h: 'Choosing the right tool for the measurement',
        p: [
          'Resolution is the smallest step a tool can show; accuracy is how close its reading is to the true value. A useful rule is that the tool should be about ten times more precise than the tolerance you are checking. If a bearing clearance must be held within 0.001 in, a tool that reads only to 0.001 in cannot tell you reliably whether a part is in or out. Use one that reads to 0.0001 in.',
          'Temperature matters too. Steel grows about 6 to 7 millionths of an inch per inch for every degree Fahrenheit, so a large part measured hot, or a micrometer warmed in the hand, can read noticeably different from the specification, which assumes room temperature. Let parts and tools come to the same temperature before precise measurement.',
        ],
      },
    ],
    terms: [
      { term: 'Resolution', def: 'The smallest increment a measuring tool can display.' },
      { term: 'Calibration', def: 'Checking a tool against a known standard and adjusting it to read correctly.' },
    ],
    quiz: [
      { q: 'How should a click-type torque wrench be stored?', choices: ['At its lowest setting', 'At its highest setting', 'At the last value used', 'Disassembled'], answer: 0, why: 'Leaving the spring compressed can change its calibration over time.' },
      { q: 'A tolerance is ±0.001 in. Roughly what resolution should the measuring tool have?', choices: ['0.0001 in', '0.001 in', '0.01 in', '0.1 in'], answer: 0, why: 'A tool about ten times more precise than the tolerance gives a reliable answer.' },
    ],
  },

  'brk-troubleshoot': {
    sections: [
      {
        h: 'Reading drum temperatures',
        p: [
          'After a road test with several moderate stops, measure each brake drum or rotor with an infrared thermometer in the same spot on each wheel. Brakes doing equal work should be at similar temperatures. A drum much cooler than the others is doing little or no work: check stroke, chamber, slack adjuster, lining and air supply at that wheel. A drum much hotter than the others is doing more than its share or dragging: check for a stuck chamber, a weak return spring, a seized cam or a misadjusted slack.',
          'This simple test finds problems that a stationary stroke check misses, such as glazed linings, wrong lining material on one wheel or a slow-releasing valve. Record the readings on the repair order.',
        ],
      },
      {
        h: 'Friction material and stopping distance',
        p: [
          'Since the reduced stopping distance changes to FMVSS 121, most new tractors must stop in a much shorter distance than before, which led to larger brakes and higher-performing linings on steer and drive axles. When relining these trucks, use friction material that keeps the original performance. Linings that only meet older standards can leave the truck unable to stop as it was designed to.',
          'Use the same lining type on both ends of an axle, and do not mix lining edge codes across an axle. Fleets often standardize on one approved lining per axle position so performance stays consistent across the fleet.',
        ],
      },
    ],
    terms: [
      { term: 'Infrared thermometer', def: 'A non-contact thermometer used to compare brake drum or rotor temperatures.' },
      { term: 'Reduced stopping distance', def: 'The tightened FMVSS 121 stopping requirements that apply to most newer tractors.' },
    ],
    quiz: [
      { q: 'After a road test, one drum is much cooler than the others. This means:', choices: ['That brake is doing little or no work', 'That brake is dragging', 'That brake is working best', 'The thermometer is faulty'], answer: 0, why: 'A brake that is not applying properly does not heat up; check stroke, chamber and lining.' },
      { q: 'When relining a tractor built to the reduced stopping distance rules, you should:', choices: ['Use friction material that keeps the original performance', 'Use any lining with the right shape', 'Mix lining types across the axle', 'Use the cheapest lining'], answer: 0, why: 'Lower-performing linings can leave the truck unable to meet its designed stopping distance.' },
    ],
  },

  'eng-perf': {
    sections: [
      {
        h: 'When the parameters are the problem',
        p: [
          'Some low-power and slow-truck complaints are not faults at all but settings. Road speed limit, cruise control limit, progressive shifting (which limits engine speed in lower gears to encourage early upshifts), gear-down protection (which limits road speed or power when the driver is not in top gear), idle shutdown, PTO limits and fleet fuel-economy settings all change how the truck performs.',
          'Before diagnosing a performance complaint, read the parameter settings and compare them with what the fleet intended. Ask whether the complaint started after a software update, a parameter change or a new driver. A truck that is "slow on the highway" may simply be set to a lower road speed than the driver expects.',
        ],
      },
      {
        h: 'Fuel supply under load',
        p: [
          'A fuel supply problem that is fine at idle can starve the engine at full load, when fuel flow is highest. Inlet restriction from a partly plugged pickup screen or primary filter, air leaks on the suction side, or a weak lift pump may only show up on a loaded hill. Measure supply restriction and pressure with gauges on a road test at full load, or watch fuel pressure and rail pressure in the data log.',
          'Signs include power that fades on long grades, surging, rail pressure that falls below desired under load, and codes for low fuel pressure that set only under load. Fueling at a station with contaminated fuel or a tank vent that plugs can produce the same symptoms.',
        ],
      },
    ],
    terms: [
      { term: 'Progressive shifting', def: 'A setting that limits engine speed in lower gears to encourage early upshifts.' },
      { term: 'Parameter', def: 'A programmable setting in a controller, such as road speed limit or idle shutdown time.' },
    ],
    quiz: [
      { q: 'A driver says a newly purchased used truck tops out at 62 mph. What should be checked first?', choices: ['The road speed limit parameter', 'The turbocharger', 'The fuel filters', 'Injector trims'], answer: 0, why: 'Speed limits are commonly programmed by fleets and travel with the truck.' },
      { q: 'Power fades only on long loaded grades. A fuel supply cause would be:', choices: ['Inlet restriction that limits flow at high demand', 'A failed glow plug', 'A slipping fan clutch', 'Low tire pressure'], answer: 0, why: 'Restrictions often show up only when fuel flow is at its highest.' },
    ],
  },

  'brk-trailer': {
    sources: ['tmc-rp'],
    sections: [
      {
        h: 'Trailer brake maintenance',
        p: [
          'Trailers often spend long periods away from their home shop, are pulled by many different tractors, and are easy to leave out of a PM schedule. Yet trailer brakes do much of the stopping work on a loaded combination. Check trailer pushrod stroke, slack adjuster operation, lining thickness and drum condition at each inspection, drain the reservoirs, and look for leaks in the trailer\'s air system with the brakes applied and released.',
          'Trailer brakes that are out of adjustment or not working put more work on the tractor brakes, which wear faster and overheat. Lining that wears much faster on the tractor than on the trailer, or the reverse, is a sign of a balance problem between the two.',
        ],
      },
      {
        h: 'Tractor and trailer compatibility',
        p: [
          'A tractor and trailer from different makers, years and fleets must work together as one braking system. Differences in valve crack pressures, line sizes and lengths, and chamber sizes change how quickly and how hard each unit brakes. If the trailer brakes late or lightly, it pushes the tractor during stops; if it brakes early or hard, the trailer drags the tractor back.',
          'TMC recommended practices set guidelines for crack pressures and timing so that compliant tractors and trailers match well. When drivers complain of trailer push or jerky stops with certain trailers, check that the trailer\'s valves are the correct type and that its air system is in good repair before blaming the tractor.',
        ],
      },
    ],
    terms: [
      { term: 'Trailer push', def: 'The trailer pushing the tractor during braking because the trailer brakes apply late or lightly.' },
    ],
    quiz: [
      { q: 'Tractor brake linings are wearing much faster than the trailer\'s. This suggests:', choices: ['The trailer brakes are not doing their share', 'Normal operation', 'The trailer is overloaded', 'The tractor has ABS'], answer: 0, why: 'Unequal wear points to a balance or adjustment problem on the trailer.' },
      { q: 'A driver feels the trailer pushing the tractor during stops. The trailer brakes are likely:', choices: ['Applying late or lightly', 'Applying early', 'Perfectly balanced', 'Locked'], answer: 0, why: 'When the trailer brakes lag, the trailer\'s momentum pushes the tractor.' },
    ],
  },

  'shop-safety': {
    sections: [
      {
        h: 'Compressed air',
        p: [
          'Compressed air is everywhere in a truck shop and is easy to misuse. OSHA allows compressed air for cleaning only when the pressure is reduced to less than 30 psi and the nozzle has chip guarding and other personal protective equipment is worn. Never point an air nozzle at yourself or anyone else, never use it to blow off clothing or skin, and never use it to clean brake parts. Air forced through the skin can cause serious injury.',
          'Check air hoses and couplers for damage, use whip checks or safety couplers on large hoses so they cannot flail if a coupling separates, and release pressure before disconnecting a line. Wear eye protection whenever using air tools or blowguns, since debris travels fast.',
        ],
      },
      {
        h: 'Noise, lifting and housekeeping',
        p: [
          'Impact guns, air hammers, running engines and grinders can easily exceed safe noise levels. Under OSHA\'s noise standard, employers must run a hearing conservation program when workers are exposed at or above an 8-hour average of 85 dBA. Wear earplugs or earmuffs around loud work; hearing loss is gradual and permanent.',
          'Many shop injuries are strains from lifting and awkward positions. Use lift tables, hoists, transmission jacks and wheel dollies for heavy parts, get help with awkward loads, and lift with the load close to the body. Keep floors clean and dry: wipe up spills immediately, keep hoses and cords out of walkways, and return tools to storage. A tidy shop is a safer and faster shop.',
        ],
      },
    ],
    terms: [
      { term: 'Chip guarding', def: 'A feature on an air nozzle that limits pressure and stops debris from blowing back at the user.' },
      { term: 'Whip check', def: 'A cable restraint across a hose coupling that stops the hose from whipping if it separates.' },
    ],
    quiz: [
      { q: 'Under OSHA, compressed air used for cleaning must be reduced to:', choices: ['Less than 30 psi with chip guarding and PPE', 'Less than 90 psi', 'Shop line pressure', 'Less than 5 psi'], answer: 0, why: 'OSHA limits cleaning air to under 30 psi and requires effective chip guarding and PPE.' },
      { q: 'At what 8-hour average noise level must an employer run a hearing conservation program?', choices: ['85 dBA', '60 dBA', '100 dBA', '120 dBA'], answer: 0, why: 'OSHA\'s action level is an 8-hour time-weighted average of 85 dBA.' },
    ],
  },
};
