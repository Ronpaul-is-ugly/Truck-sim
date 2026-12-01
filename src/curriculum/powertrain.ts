// Powertrain round 2: gearing math, fully automatic transmissions, PTOs and all-wheel drive, powertrain lubricants and
// driveline vibration. ASE Drive Train (T3) A–E. Figures are typical published values; the component maker's service
// literature for the exact model always wins.
import type { Lesson } from './types';

const SIM = [{ label: 'Powertrain simulator', href: '#drive' }];

export const POWERTRAIN: Lesson[] = [
  {
    id: 'pt-gearing',
    area: 'drivetrain',
    task: 'Drive Train · A. General · C. Transmission · E. Drive Axles',
    title: 'Powertrain fundamentals: gearing, torque and road speed',
    summary: 'The powertrain turns engine torque into pulling force at the tires. This lesson shows how gear ratios multiply torque, how to calculate road speed and wheel torque, and how fleets choose ratios for fuel economy and startability.',
    objectives: [
      'Trace power from the crankshaft to the tires and name each component it passes through.',
      'Calculate overall gear ratio, road speed from engine rpm, and engine rpm from road speed.',
      'Explain how gear reduction trades speed for torque and why efficiency is lost at each mesh.',
      'Describe startability, gradeability and downspeeding and how axle ratio affects each.',
    ],
    sections: [
      {
        h: 'The path of power',
        p: [
          'In a conventional Class 8 tractor, power leaves the engine crankshaft through the flywheel and clutch (or a torque converter on a fully automatic), passes through the transmission, then the main driveshaft to the forward drive axle. On a tandem, an inter-axle differential (power divider) in the forward axle splits torque between the forward axle gearing and a short inter-axle driveshaft to the rear axle. Each axle has a ring and pinion and a wheel differential that lets the left and right wheels turn at different speeds in a turn. The axle shafts drive the wheel hubs.',
          'The engine, transmission, driveshafts and axles together are the powertrain. Drive train (or driveline) usually means everything after the engine. On the ASE side, the Drive Train test (T3) covers clutches, transmissions, driveshafts and drive axles, while the engine is its own test.',
        ],
        fig: 'powertrain-flow',
      },
      {
        h: 'Ratios multiply torque',
        p: [
          'A gear ratio is input turns divided by output turns. A 12.5:1 first gear turns its output once for every 12.5 turns of its input, and multiplies torque by nearly 12.5 (minus friction losses). A ratio below 1:1 is an overdrive, such as 0.74:1, where the output turns faster than the input and torque is reduced. Direct drive is 1:1.',
          'Overall ratio is the transmission ratio times the axle ratio. In a 12.5:1 low gear with a 3.55:1 axle, the overall ratio is 44.4:1, so 1,650 lb-ft of engine torque could become about 73,000 lb-ft at the axle shafts before losses. Each gear mesh loses a little power as heat; a heavy-duty transmission and axle together are often around 90 to 95 percent efficient, which is why transmission and axle oil gets hot under load.',
        ],
      },
      {
        h: 'Road speed calculations',
        p: [
          'Tire makers publish tire revolutions per mile for each size; a common 295/75R22.5 drive tire turns roughly 500 times per mile. With that number, road speed in mph equals engine rpm × 60 divided by (transmission ratio × axle ratio × tire revolutions per mile). For example, at 1,500 rpm in direct gear (1.00) with a 3.55 axle and 500 rev/mile, speed is 90,000 ÷ 1,775 = about 50.7 mph.',
          'Turn it around to find cruise rpm: engine rpm = mph × transmission ratio × axle ratio × tire rev/mile ÷ 60. At 65 mph in a 0.74 overdrive with a 2.64 axle and 500 rev/mile, rpm = 65 × 0.74 × 2.64 × 500 ÷ 60 ≈ 1,058 rpm. The ECM uses the same relationship: it learns tire size and axle ratio from programmed parameters to calculate vehicle speed from the output shaft speed sensor. If tires or axle ratio change and the parameters are not updated, the speedometer, odometer and speed limiter are all wrong.',
        ],
      },
      {
        h: 'Choosing ratios: startability, gradeability and downspeeding',
        p: [
          'Startability is the steepest grade on which the truck can start from rest in its lowest gear, and gradeability is the steepest grade it can hold at a given speed. Both depend on engine torque, overall ratio, gross combination weight, tire size and rolling resistance. A deep (numerically high) axle ratio helps both but raises engine rpm at cruise.',
          'Downspeeding means pairing a fast (numerically low) axle ratio and overdrive with an engine that makes high torque at low rpm, so the truck cruises around 1,050 to 1,200 rpm instead of 1,400 or more. Lower rpm cuts friction and pumping losses and saves fuel, but the engine and driveline see higher torque, so the transmission, driveshafts and axles must be rated for it. Engine software often limits torque in lower gears to protect the driveline.',
        ],
      },
    ],
    specs: [
      { item: 'Road speed (mph)', value: 'rpm × 60 ÷ (trans ratio × axle ratio × tire rev/mile)' },
      { item: 'Engine rpm', value: 'mph × trans ratio × axle ratio × tire rev/mile ÷ 60' },
      { item: 'Overall ratio', value: 'transmission ratio × axle ratio' },
      { item: 'Typical 295/75R22.5 tire', value: '≈ 500 rev/mile (check tire data book)' },
      { item: 'Typical drive train efficiency', value: 'often ≈ 90–95% transmission + axle', note: 'Varies with gear, load and oil temperature.' },
    ],
    procedures: [
      {
        id: 'pt-speed-verify',
        title: 'Verify speedometer and road speed calibration',
        purpose: 'Confirm programmed tire size and axle ratio match the truck so road speed, odometer and speed limits are correct.',
        tools: ['Service tool', 'Tire data book', 'GPS speed reference'],
        steps: [
          { text: 'Read the axle ratio from the axle tag and the tire size from the sidewall. Look up revolutions per mile.' },
          { text: 'Read the programmed tire rev/mile, axle ratio and output shaft pulses per revolution in the engine ECM.' },
          { text: 'Correct any mismatch using the maker\'s procedure. Record the old and new values.' },
          { text: 'Road test at a steady speed and compare dash speed with a GPS reference.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Speedometer reads wrong after tire or axle change', causes: ['Tire rev/mile or axle ratio not updated in ECM'], checks: ['Compare programmed values with actual parts'], codes: ['SPN 84'] },
      { symptom: 'Truck will not pull grades in top gear', causes: ['Axle ratio too fast for the load', 'Engine torque limited by programming', 'Real engine low power'], checks: ['Calculate cruise rpm', 'Review torque limits', 'Low-power diagnosis'] },
    ],
    terms: [
      { term: 'Overall ratio', def: 'Transmission ratio multiplied by axle ratio.' },
      { term: 'Overdrive', def: 'A gear ratio below 1:1 where the output turns faster than the input.' },
      { term: 'Startability', def: 'Steepest grade on which a loaded vehicle can start from rest.' },
      { term: 'Gradeability', def: 'Steepest grade a vehicle can maintain at a given speed.' },
      { term: 'Downspeeding', def: 'Running at lower cruise rpm with faster ratios and a high-torque engine to save fuel.' },
      { term: 'Tire revolutions per mile', def: 'Published number of turns a tire makes in one mile under load.' },
    ],
    quiz: [
      { q: 'At 1,500 rpm in direct gear with a 3.55 axle and 500 tire rev/mile, road speed is about:', choices: ['38 mph', '51 mph', '65 mph', '72 mph'], answer: 1, why: '1,500 × 60 ÷ (1.00 × 3.55 × 500) = 90,000 ÷ 1,775 ≈ 50.7 mph.' },
      { q: 'A transmission ratio of 0.74:1 is:', choices: ['Direct drive', 'An overdrive', 'A reverse gear', 'A deep reduction'], answer: 1, why: 'Ratios below 1:1 make the output turn faster than the input.' },
      { q: 'Overall ratio with a 12.5:1 low gear and a 3.55:1 axle is:', choices: ['16.05:1', '3.52:1', '44.4:1', '8.95:1'], answer: 2, why: 'Overall ratio is the product: 12.5 × 3.55 ≈ 44.4.' },
      { q: 'If larger tires are installed and the ECM is not updated, the speedometer will read:', choices: ['High', 'Low', 'Correct', 'Zero'], answer: 1, why: 'Larger tires turn fewer times per mile, so the truck goes faster than the ECM calculates.' },
      { q: 'Downspeeding saves fuel mainly by:', choices: ['Raising cruise rpm', 'Lowering cruise rpm with faster ratios', 'Using a deeper axle', 'Removing overdrive'], answer: 1, why: 'Lower rpm reduces friction and pumping losses.' },
    ],
    sources: ['ase-el-truck', 'tmc-rp', 'oem-pub', 'doe-fund'],
    sim: SIM,
  },
  {
    id: 'pt-automatic',
    area: 'drivetrain',
    task: 'Drive Train · C. Transmission',
    title: 'Fully automatic transmissions: torque converters and planetary gears',
    summary: 'Vocational trucks, buses and many medium-duty trucks use fully automatic transmissions with a torque converter and planetary gear sets. This lesson covers how they work, how the TCM controls them, fluid checks and common problems.',
    objectives: [
      'Explain how a torque converter multiplies torque and why it has a lockup clutch.',
      'Describe planetary gear sets and how clutches select ratios.',
      'Perform a correct transmission fluid level check, hot and cold.',
      'Diagnose slipping, harsh shifts and overheating using codes and live data.',
    ],
    sections: [
      {
        h: 'Torque converter',
        p: [
          'A torque converter is a fluid coupling with three main parts: the pump (impeller), driven by the engine; the turbine, splined to the transmission input; and the stator, on a one-way clutch between them. The pump throws fluid at the turbine, turning it. When the turbine is much slower than the pump, as when pulling away, the stator redirects fluid leaving the turbine back into the pump in a helpful direction, multiplying torque, often around 2:1 or more at stall. As turbine speed approaches pump speed the stator freewheels and the converter acts as a plain fluid coupling.',
          'A fluid coupling always slips a little, which wastes fuel and makes heat. A lockup clutch inside the converter mechanically locks the turbine to the pump once the vehicle is moving in a range, giving a direct connection like a manual clutch. Converter stall speed (engine rpm with the output held and full throttle) is a classic test of engine power and converter health, but follow the maker\'s procedure and time limits because the fluid heats very quickly.',
        ],
      },
      {
        h: 'Planetary gear sets and clutches',
        p: [
          'A simple planetary gear set has a sun gear in the middle, planet gears on a carrier around it, and a ring gear with internal teeth around the planets. Holding one member, driving another and taking output from the third gives a reduction, an overdrive or reverse. Locking any two members together gives direct drive. Several planetary sets in a row give six or more forward speeds.',
          'Multi-disc clutches, applied by hydraulic pistons, either connect members to each other (rotating clutches) or hold them to the case (stationary clutches, sometimes called brakes). The transmission control module (TCM) chooses which clutches to apply with solenoid valves that control hydraulic pressure. Modern TCMs control clutch-to-clutch shifts closely and adapt fill times as parts wear, so a transmission that has had its TCM replaced or adaptives reset may shift roughly until it relearns.',
        ],
      },
      {
        h: 'TCM inputs and the J1939 link',
        p: [
          'The TCM reads input (turbine) speed, output speed and often an engine speed or a main shaft speed sensor; it compares them to calculate converter slip and clutch slip. It also reads fluid temperature, a shift selector, and sometimes pressure switches. Over J1939 it receives engine torque and pedal information and sends torque reduction requests during shifts so the engine backs off momentarily for a smooth shift. Output speed is often the source of vehicle speed for the whole truck.',
          'Codes for a ratio or clutch slip problem usually point to a mechanical cause (worn clutch, low pressure, a leaking piston seal) after the speed sensors check out. Speed sensor codes are worked like any sensor: resistance, AC output while turning, and wiring. Always check the fluid level and condition first, because low fluid causes slipping, aeration and overheating that look like hard failures.',
        ],
      },
      {
        h: 'Fluid level and condition',
        p: [
          'Use the fluid the maker specifies; many heavy-duty automatics require an approved synthetic fluid. Check level on level ground, engine at idle, transmission in neutral, parking brake set. Most makers give a cold check range for a first fill or a quick check, but the hot check, with sump temperature in the normal operating range (often around 160 to 200 °F), is the accurate one. Some transmissions have no dipstick and use an electronic oil level sensor read on the shift selector display or service tool.',
          'Overfilling is as harmful as underfilling: the rotating parts churn the fluid into foam, which overheats and causes slipping and fluid blowing out of the vent. Dark fluid with a burnt smell, metal particles or friction material in the pan point to internal wear. Water or coolant contamination (milky fluid) can come from a failed transmission oil cooler in the radiator and will destroy clutch friction material.',
        ],
      },
      {
        h: 'Retarders and PTO on automatics',
        p: [
          'Many automatics offer an integral hydraulic output retarder: a vaned rotor on the output shaft spins in a chamber that fills with transmission fluid when the driver applies the retarder, turning vehicle momentum into heat in the fluid, which the cooler then rejects. Retarder use adds heavy cooling load, so cooler condition and coolant flow matter. Automatics also have PTO openings driven from the converter (engine speed), so a PTO can run while the vehicle is stopped in neutral.',
        ],
      },
    ],
    specs: [
      { item: 'Torque converter multiplication at stall', value: 'often ≈ 2:1 or more', note: 'Model specific.' },
      { item: 'Hot fluid check range', value: 'commonly sump ≈ 160–200 °F (71–93 °C)', note: 'Use the maker\'s chart.' },
      { item: 'Planetary rule', value: 'hold one, drive one, output the third; lock two = direct' },
    ],
    procedures: [
      {
        id: 'pt-at-fluid',
        title: 'Hot fluid level check on an automatic',
        purpose: 'Get an accurate fluid level reading.',
        tools: ['Lint-free rag', 'Service tool or temperature reading'],
        steps: [
          { text: 'Park on level ground, set the parking brake, chock the wheels.' },
          { text: 'Run until sump temperature is in the specified hot range.' },
          { text: 'Idle in neutral. Pull the dipstick, wipe, reinsert and read. Read twice; both readings should agree.', caution: 'Keep hands clear of moving fan and belts.' },
          { text: 'Add or remove fluid to bring it into the hot range. Do not overfill.' },
          { text: 'On transmissions with an oil level sensor, use the selector display or service tool and follow its conditions.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Slipping or flare on upshift', causes: ['Low fluid', 'Worn clutch pack', 'Leaking piston seal', 'Low main pressure'], checks: ['Fluid level and condition', 'Clutch slip data and codes', 'Pressure test'] },
      { symptom: 'Fluid overheating', causes: ['Low or high fluid level', 'Restricted cooler', 'Heavy retarder use', 'Converter not locking up'], checks: ['Fluid level', 'Cooler temperature in and out', 'Lockup status in live data'] },
      { symptom: 'Milky fluid', causes: ['Coolant leaking into transmission through cooler'], checks: ['Pressure test cooler', 'Fluid analysis for glycol'] },
      { symptom: 'Harsh shifts after repair', causes: ['Adaptives reset', 'Wrong fluid', 'Calibration mismatch'], checks: ['Run adaptive relearn', 'Confirm fluid type', 'Check calibration level'] },
    ],
    terms: [
      { term: 'Stator', def: 'Torque converter member on a one-way clutch that redirects fluid to multiply torque.' },
      { term: 'Lockup clutch', def: 'Clutch that mechanically locks the converter turbine to its pump.' },
      { term: 'Planetary gear set', def: 'Sun gear, planet carrier and ring gear giving several ratios from one set.' },
      { term: 'Stall speed', def: 'Engine rpm at full throttle with the converter output held stationary.' },
      { term: 'Adaptive shift', def: 'TCM learning that adjusts clutch fill timing as the transmission wears.' },
      { term: 'Output retarder', def: 'Hydraulic brake in the transmission that turns momentum into heat in the fluid.' },
    ],
    quiz: [
      { q: 'What part of the torque converter makes torque multiplication possible?', choices: ['The pump', 'The stator', 'The flexplate', 'The lockup clutch'], answer: 1, why: 'The stator redirects fluid back into the pump at low turbine speed.' },
      { q: 'In a planetary set, locking any two members together gives:', choices: ['Reverse', 'Neutral', 'Direct drive (1:1)', 'Maximum reduction'], answer: 2, why: 'With two members locked the whole set turns as one.' },
      { q: 'The most accurate automatic transmission fluid check is made:', choices: ['Cold, engine off', 'Hot, at idle in neutral, in the specified temperature range', 'At highway speed', 'With the engine at governed speed'], answer: 1, why: 'Fluid expands when hot; the hot check range is the accurate one.' },
      { q: 'Milky transmission fluid most likely means:', choices: ['Normal wear', 'Coolant leaking in through the cooler', 'Overfilled', 'Wrong dipstick'], answer: 1, why: 'Water or glycol from a failed cooler makes fluid milky.' },
      { q: 'Why does a converter have a lockup clutch?', choices: ['To multiply torque', 'To remove fluid slip and save fuel at cruise', 'To make reverse', 'To cool fluid'], answer: 1, why: 'Locking the converter removes the slip losses of a fluid coupling.' },
    ],
    sources: ['ase-el-truck', 'oem-pub', 'tmc-rp', 'sae-j1939'],
    sim: SIM,
  },
  {
    id: 'pt-pto',
    area: 'drivetrain',
    task: 'Drive Train · A. General · C. Transmission',
    title: 'Power takeoffs, transfer cases and all-wheel drive',
    summary: 'Dump trucks, tankers, wreckers and refuse trucks use engine power for work through power takeoffs. Off-road and plow trucks add a transfer case and a front drive axle. This lesson covers types, ratios, controls, installation checks and safety.',
    objectives: [
      'Name the types of PTO and where each is mounted.',
      'Calculate PTO output speed from engine speed and the PTO ratio.',
      'Explain PTO engagement controls and the ECM interlocks used with them.',
      'Describe transfer case operation and front drive axle service points.',
    ],
    sections: [
      {
        h: 'PTO types',
        fig: 'pto-types',
        p: [
          'A transmission-mounted PTO bolts to a standard opening on the side or bottom of the transmission (SAE 6-bolt and 8-bolt openings are common) and meshes with a gear inside, usually on the countershaft of a manual or a converter-driven gear on an automatic. It is the most common type, driving hydraulic pumps for dump bodies, cranes and liftgates. A front-mounted or crankshaft PTO is driven from the front of the engine. A rear engine PTO (REPTO) is driven from the engine\'s gear train at the flywheel housing and runs whenever the engine runs, independent of the clutch. A split-shaft PTO is installed in the driveshaft; it sends all engine power either to the axles or to the PTO output, for high-power jobs like large pumps and blowers.',
          'Clutch-shifted PTOs (manual, with lever, cable or air shift) can only be engaged with the clutch depressed and the gears stopped. Hot-shift PTOs have their own wet clutch and can be engaged while the engine and transmission are turning, usually by an air or hydraulic valve. Hot-shift PTOs are common on automatic transmissions.',
        ],
      },
      {
        h: 'PTO speed and torque',
        p: [
          'PTO makers publish a ratio between the PTO output and engine speed for each transmission model, because the PTO gear meshes with a transmission gear that already turns at some ratio to the engine. PTO output rpm = engine rpm × PTO percentage (or ratio). For example, a PTO rated at 70 percent of engine speed turns 840 rpm at 1,200 engine rpm. A hydraulic pump\'s flow equals its displacement times rpm, so the pump size, PTO ratio and engine speed together set flow.',
          'PTOs have continuous and intermittent torque and horsepower ratings, and the transmission opening also has a rating. Exceeding either shortens life. Direct-mount pumps hang their weight on the PTO; heavy pumps need a support bracket.',
        ],
      },
      {
        h: 'Controls and interlocks',
        p: [
          'Most trucks use the engine ECM\'s PTO mode to hold a set engine speed with switches in the cab or at the body, and limit speed so the pump is not overspeeded. The ECM can require conditions before allowing PTO engagement or engine speed control: parking brake set, transmission in neutral, vehicle speed zero, service brake not applied. These interlocks keep the truck from moving while workers are near the body. Diagnose PTO engagement complaints by reading the ECM PTO status and which interlock condition is not met, using the service tool.',
          'Safety: never work near a rotating PTO shaft. Exposed shafts must be guarded. Lock out the PTO and engine before servicing driven equipment, and relieve hydraulic pressure before opening lines.',
        ],
      },
      {
        h: 'Transfer cases and front drive axles',
        p: [
          'All-wheel-drive trucks add a transfer case behind the transmission. It sends power to the rear axles and, when engaged, to a front drive axle through a front driveshaft. Some transfer cases have a high and low range for extra reduction. Part-time systems lock front and rear together with no differential, so they should only be engaged on loose surfaces; on dry pavement the front and rear try to turn at slightly different speeds and the driveline winds up. Full-time systems include a differential in the transfer case.',
          'A steer drive axle uses constant-velocity or universal joints at the steering knuckles so the wheels can steer while driven. Service points include knuckle joint wear, kingpin or ball joint wear, axle shaft seals and the transfer case and axle oil levels. Driveline angles on the front shaft are often steep and need careful phasing.',
        ],
      },
    ],
    specs: [
      { item: 'PTO output speed', value: 'engine rpm × PTO % of engine speed' },
      { item: 'Common PTO openings', value: 'SAE 6-bolt and 8-bolt' },
      { item: 'Pump flow', value: 'displacement × rpm (gpm = in³/rev × rpm ÷ 231)' },
    ],
    procedures: [
      {
        id: 'pt-pto-nocontrol',
        title: 'PTO will not engage or hold speed',
        purpose: 'Find why PTO engine speed control or engagement is not working.',
        tools: ['Service tool', 'DMM', 'Air gauge'],
        steps: [
          { text: 'Confirm interlock conditions: parking brake, neutral, vehicle speed zero, brake pedal released.' },
          { text: 'Read ECM PTO status and switch states in the service tool. Operate each switch and watch it change.' },
          { text: 'For air-shift PTOs, check air at the shift cylinder when commanded.' },
          { text: 'Check the PTO engaged indicator switch and wiring.' },
          { text: 'Confirm PTO programming (set speeds, limits, interlocks) matches the body equipment.' },
        ],
      },
    ],
    faults: [
      { symptom: 'PTO gear noise', causes: ['Incorrect backlash (wrong gasket thickness)', 'Worn PTO or transmission gear', 'Low transmission oil'], checks: ['Measure backlash', 'Inspect gears', 'Oil level'] },
      { symptom: 'PTO speed control not working', causes: ['Interlock not satisfied', 'Switch or wiring fault', 'PTO not programmed'], checks: ['Service tool status', 'Switch inputs', 'Parameters'] },
      { symptom: 'Driveline binding in turns (AWD)', causes: ['Part-time 4WD engaged on dry pavement'], checks: ['Disengage front drive', 'Driver training'] },
    ],
    terms: [
      { term: 'PTO', def: 'Power takeoff: a device that takes engine power to drive auxiliary equipment.' },
      { term: 'Hot shift', def: 'PTO with its own clutch that can be engaged while gears are turning.' },
      { term: 'REPTO', def: 'Rear engine PTO driven from the engine gear train at the flywheel housing.' },
      { term: 'Split-shaft PTO', def: 'Unit in the driveshaft that sends engine power either to the axles or to a PTO output.' },
      { term: 'Transfer case', def: 'Gearbox that divides power between front and rear axles on all-wheel-drive trucks.' },
    ],
    quiz: [
      { q: 'A PTO rated at 70% of engine speed turns at what speed with the engine at 1,200 rpm?', choices: ['840 rpm', '1,200 rpm', '1,714 rpm', '700 rpm'], answer: 0, why: '1,200 × 0.70 = 840 rpm.' },
      { q: 'Which PTO runs whenever the engine is running, regardless of the clutch?', choices: ['Clutch-shift transmission PTO', 'Rear engine PTO (REPTO)', 'Split-shaft PTO', 'Transfer case'], answer: 1, why: 'A REPTO is driven from the engine gear train.' },
      { q: 'Why does the ECM require the parking brake and neutral for PTO mode?', choices: ['To save fuel', 'So the truck cannot move while equipment is operated', 'To cool the transmission', 'For emissions'], answer: 1, why: 'Interlocks protect people working near the body.' },
      { q: 'Running a part-time 4WD on dry pavement causes:', choices: ['Better traction', 'Driveline windup and binding', 'Lower fuel use', 'Nothing'], answer: 1, why: 'Without a center differential, front and rear axles fight each other.' },
      { q: 'A noisy new PTO installation is often caused by:', choices: ['Wrong gasket thickness giving incorrect backlash', 'Too much air pressure', 'A new battery', 'Too much engine oil'], answer: 0, why: 'Gasket thickness sets gear backlash between PTO and transmission.' },
    ],
    sources: ['ase-el-truck', 'oem-pub', 'osha-1910', 'tmc-rp'],
    sim: SIM,
  },
  {
    id: 'pt-lube',
    area: 'drivetrain',
    task: 'Drive Train · C. Transmission · E. Drive Axles · IMMR',
    title: 'Powertrain lubricants, temperatures and oil analysis',
    summary: 'Transmissions and axles live or die by their oil. This lesson covers lubricant types and ratings, correct fill levels, operating temperatures, change intervals and how to read oil analysis for gearboxes.',
    objectives: [
      'Match lubricant types (API GL-5, API MT-1, approved transmission fluids) to the components that need them.',
      'Fill transmissions and axles to the correct level, including inter-axle and pump-equipped units.',
      'State typical operating temperatures and the effects of overheating.',
      'Interpret oil analysis results for gearboxes.',
    ],
    sections: [
      {
        h: 'Lubricant types',
        p: [
          'Drive axles with hypoid ring and pinion gears need extreme-pressure gear oil, rated API GL-5, because the sliding contact of hypoid teeth breaks down oil films that ordinary oils cannot hold. Many fleets use synthetic 75W-90 or similar for longer change intervals and better cold flow. Heavy-duty manual transmissions are a different case: many makers specify their own approved synthetic transmission lubricant (often SAE 50 grade) or engine oil, and many do not approve EP gear oils in the transmission. API MT-1 is a category for non-synchronized manual transmissions in buses and heavy trucks. Automated manuals usually follow the base manual transmission\'s lubricant rules, while fully automatics use approved automatic transmission fluids.',
          'Mixing lubricant types or using the wrong viscosity can void warranty and shorten life. Always check the component maker\'s lubricant list, which also sets the change interval allowed with each fluid.',
        ],
      },
      {
        h: 'Fill level',
        p: [
          'Most manual transmissions and drive axles are filled to the bottom of the fill plug hole with the vehicle level. "Close enough to touch with a finger" is not full: a level a little low on a tandem axle starves bearings at the top. Overfilling causes churning, aeration, heat and leaks past seals. Some forward tandem axles have the inter-axle differential lubricated from the main sump and need an extra amount after a rebuild or an oil change with the axle components dry; follow the maker\'s fill procedure, which may list the inter-axle fill point separately. Transmissions with an oil pump and cooler need a top-up after running, because the cooler and lines hold oil.',
          'Breathers (vents) let the case breathe as it heats and cools. A plugged breather builds pressure and pushes oil past seals; a breather in a location that gets washed can let water in. Check breathers at every PM.',
        ],
      },
      {
        h: 'Temperatures',
        p: [
          'Normal transmission and axle temperatures under load are commonly in the 160 to 220 °F range. Many makers state that sustained temperatures above about 250 °F accelerate oil oxidation, harden seals and reduce oil life sharply, and they require a cooler for some applications. Causes of overheating include low or high oil level, wrong oil, overloading, too-low gearing for the job, restricted airflow around the case and, on axles, a failing bearing or tight preload. An infrared thermometer after a road test quickly shows a hot component; compare with the other axle.',
        ],
      },
      {
        h: 'Oil analysis for gearboxes',
        p: [
          'Gear oil analysis looks for wear metals (iron from gears and bearings, copper or bronze from thrust washers and synchronizer parts), contaminants (silicon from dirt, water) and oil condition (viscosity, oxidation). Trends matter more than one result: a sudden jump in iron after a stable history points to an active wear problem. Water in an axle often comes from a plugged or poorly placed breather or pressure washing. Magnetic drain plugs collect fine iron; a fuzzy coating is normal, while chips or flakes mean damage.',
        ],
      },
    ],
    specs: [
      { item: 'Hypoid drive axle', value: 'API GL-5 gear oil (often 75W-90 or 80W-140)', note: 'Use the axle maker\'s list.' },
      { item: 'Heavy-duty manual transmission', value: 'maker-approved transmission lube (often SAE 50 synthetic) or API MT-1' },
      { item: 'Fill level (most manuals and axles)', value: 'bottom of the fill plug hole, vehicle level' },
      { item: 'Normal operating temperature', value: 'commonly ≈ 160–220 °F' },
      { item: 'Overheat concern', value: 'sustained above ≈ 250 °F' },
    ],
    procedures: [
      {
        id: 'pt-axle-oil',
        title: 'Drive axle oil change',
        purpose: 'Change tandem axle oil and fill correctly.',
        tools: ['Drain pan', 'Fill pump', 'Sample bottle', 'Infrared thermometer'],
        steps: [
          { text: 'Road test to warm the oil. Take a sample from mid-stream during draining.' },
          { text: 'Drain both axles. Inspect magnetic plugs for chips or flakes.' },
          { text: 'Clean and reinstall drain plugs to spec. Clean the breathers.' },
          { text: 'Fill each axle to the bottom of the fill hole with the specified oil. Follow any extra inter-axle fill step.', caution: 'Vehicle must be level for a correct level.' },
          { text: 'Road test, check for leaks and recheck the level.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Axle running hot', causes: ['Low or high oil level', 'Wrong oil', 'Bearing preload too tight', 'Failing bearing'], checks: ['Level', 'Oil type', 'IR temperature compared with other axle', 'Noise and play'] },
      { symptom: 'Oil leaking at seals', causes: ['Plugged breather', 'Overfill', 'Worn seal or yoke surface'], checks: ['Breather', 'Fill level', 'Yoke sealing surface'] },
      { symptom: 'Water in gear oil', causes: ['Breather location or damage', 'Pressure washing', 'Seal damage'], checks: ['Breather', 'Oil analysis', 'Seals'] },
    ],
    terms: [
      { term: 'API GL-5', def: 'Gear oil category with extreme-pressure additives for hypoid gears.' },
      { term: 'API MT-1', def: 'Lubricant category for non-synchronized manual transmissions in heavy vehicles.' },
      { term: 'Breather', def: 'Vent that lets a gear case breathe as it heats and cools.' },
      { term: 'Oxidation', def: 'Chemical breakdown of oil from heat and oxygen, thickening it and forming sludge.' },
    ],
    quiz: [
      { q: 'Hypoid drive axles require gear oil rated:', choices: ['API GL-1', 'API GL-5', 'API CK-4', 'DOT 4'], answer: 1, why: 'Hypoid gears need GL-5 extreme-pressure protection.' },
      { q: 'Most manual transmissions and axles are filled to:', choices: ['One inch below the fill hole', 'The bottom of the fill plug hole with the vehicle level', 'Halfway up the case', 'Until oil comes out of the breather'], answer: 1, why: 'Level with the bottom of the fill hole is the usual spec.' },
      { q: 'A plugged axle breather tends to cause:', choices: ['Oil leaks past seals', 'Low tire pressure', 'Brake fade', 'Better lubrication'], answer: 0, why: 'Pressure builds inside the housing and pushes oil past seals.' },
      { q: 'Sustained gearbox temperatures above about this level are a common concern:', choices: ['120 °F', '180 °F', '250 °F', '400 °F'], answer: 2, why: 'Above about 250 °F oil oxidizes and seals harden quickly.' },
      { q: 'Large flakes on a magnetic drain plug mean:', choices: ['Normal fine wear', 'Active gear or bearing damage', 'Water contamination', 'Overfilled'], answer: 1, why: 'A fine fuzz is normal; chips or flakes are not.' },
    ],
    sources: ['ase-el-truck', 'oem-pub', 'tmc-rp'],
    sim: SIM,
  },
  {
    id: 'pt-vibration',
    area: 'drivetrain',
    task: 'Drive Train · D. Driveshaft and Universal Joints · A. General',
    title: 'Driveline vibration diagnosis',
    summary: 'Vibration complaints are solved by matching the vibration frequency to the part turning at that speed. This lesson shows how to classify vibrations, calculate component frequencies and find the source.',
    objectives: [
      'Classify a vibration as engine speed, driveshaft speed or tire speed related.',
      'Calculate first-order and second-order frequencies for tires, driveshafts and the engine.',
      'Explain why incorrect U-joint working angles cause a second-order driveshaft vibration.',
      'Use a road test and a vibration analyzer to isolate the cause.',
    ],
    sections: [
      {
        h: 'Order and frequency',
        p: [
          'Every rotating part shakes at its own rotating speed if it is out of balance or out of round. That is a first-order vibration. Some faults shake two or more times per revolution: second order, third order and so on. Frequency in hertz (cycles per second) = rpm ÷ 60 × order.',
          'Find the speed of each part from road speed and ratios. Driveshaft rpm = engine rpm ÷ transmission ratio. Tire rpm = driveshaft rpm ÷ axle ratio. Engine firing frequency for a four-stroke six-cylinder is three pulses per crank revolution, so its firing order is third order of engine speed. A vibration analyzer (or a phone-based one) measures the strongest frequencies and compares them to these calculated values.',
        ],
      },
      {
        h: 'Classify by road test',
        p: [
          'Road test and note the road speed and engine rpm where the vibration is worst. Then change one thing at a time. Hold the same road speed in a different gear: if the vibration stays with road speed, it is driveshaft or tire related; if it moves with engine rpm, it is engine or engine-driven accessory related. Coast in neutral at the vibration speed: if it stays, it is tires, wheels or the rear driveshaft; if it goes away, it needs torque (often U-joint angles). Compare loaded and empty if possible, since angles change with suspension height.',
        ],
      },
      {
        h: 'Driveshaft causes',
        fig: 'ujoint-phasing',
        p: [
          'A single U-joint operating at an angle does not turn its output at a steady speed: the output speeds up and slows down twice per revolution. A driveshaft with yokes in phase and equal working angles at each end cancels this. If working angles are unequal, too large, or the yokes are out of phase, the shaft accelerates and decelerates twice per revolution, which is a second-order driveshaft vibration, often felt most under torque. Common guidelines are working angles of at least about 1/2 degree (so the needle bearings rotate) and no more than about 3 degrees, with the two ends within about 1 degree of each other; use the driveline maker\'s chart.',
          'First-order driveshaft vibration comes from imbalance (lost balance weight, mud buildup, dented tube), excessive runout, worn U-joints or slip spline, or a center bearing that is loose or failed. Driveshaft length and diameter also set a critical speed; a shaft too long for its diameter can whip at high speed. Ride height on air suspension changes axle pinion angle, so check and set ride height before measuring angles.',
        ],
      },
      {
        h: 'Tire and wheel causes',
        p: [
          'Tire and wheel vibrations are first order of tire speed (out of balance or radial runout) and are usually felt in the seat and steering at highway speed. Check radial and lateral runout, balance, mounting (hub-piloted wheels must be centered on the pilots), tire wear patterns and brake drum balance. A mismatched tire on a dual set can also create vibration and wear.',
        ],
      },
    ],
    specs: [
      { item: 'Frequency (Hz)', value: 'rpm ÷ 60 × order' },
      { item: 'Driveshaft rpm', value: 'engine rpm ÷ transmission ratio' },
      { item: 'Tire rpm', value: 'driveshaft rpm ÷ axle ratio' },
      { item: 'U-joint working angle (typical guidance)', value: '≈ ½° minimum, ≈ 3° maximum, ends within ≈ 1°', note: 'Use the driveline maker\'s chart.' },
      { item: 'Six-cylinder four-stroke firing', value: 'third order of engine speed' },
    ],
    procedures: [
      {
        id: 'pt-vib-classify',
        title: 'Classify a driveline vibration',
        purpose: 'Determine which rotating part is the source.',
        tools: ['Vibration analyzer', 'Service tool for rpm and speed', 'Inclinometer'],
        steps: [
          { text: 'Road test and record road speed, engine rpm and gear at the worst point.' },
          { text: 'Same road speed, different gear: decide road-speed related or engine-rpm related.' },
          { text: 'Coast in neutral at that speed: decide torque-sensitive or not.' },
          { text: 'Record the vibration frequency with the analyzer and compare to calculated tire, driveshaft and engine frequencies.' },
          { text: 'Inspect the matching parts: driveshaft angles and phasing for second order, balance and runout for first order, tires and wheels for tire order.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Vibration under load at highway speed, gone when coasting', causes: ['Unequal or excessive U-joint working angles', 'Wrong ride height', 'Yokes out of phase'], checks: ['Measure angles loaded', 'Set ride height', 'Check phasing marks'] },
      { symptom: 'Vibration at a road speed in any gear, also coasting', causes: ['Driveshaft imbalance', 'Tire or wheel imbalance or runout', 'Brake drum imbalance'], checks: ['Analyzer frequency vs calculated', 'Runout', 'Balance'] },
      { symptom: 'Vibration that follows engine rpm', causes: ['Engine misfire', 'Fan or accessory imbalance', 'Loose engine mount', 'Clutch or flywheel imbalance'], checks: ['Cylinder cutout', 'Inspect fan and accessories', 'Mounts'] },
      { symptom: 'Clunk on take-off', causes: ['Worn U-joint or slip spline', 'Loose yoke', 'Excess backlash in axle'], checks: ['Driveline play check', 'Yoke nut torque', 'Axle backlash'] },
    ],
    terms: [
      { term: 'First order', def: 'Vibration occurring once per revolution of a part.' },
      { term: 'Second order', def: 'Vibration occurring twice per revolution; typical of U-joint angle problems.' },
      { term: 'Working angle', def: 'Angle between two shafts connected by a universal joint.' },
      { term: 'Phasing', def: 'Alignment of the yokes at each end of a driveshaft so their speed variations cancel.' },
      { term: 'Critical speed', def: 'Rotating speed at which a shaft starts to bend and whip.' },
    ],
    quiz: [
      { q: 'At 1,500 rpm in direct drive, a first-order driveshaft vibration is at:', choices: ['12.5 Hz', '25 Hz', '50 Hz', '75 Hz'], answer: 1, why: 'Driveshaft turns 1,500 rpm in direct; 1,500 ÷ 60 = 25 Hz.' },
      { q: 'Unequal U-joint working angles cause vibration at:', choices: ['Tire speed', 'Twice driveshaft speed', 'Half engine speed', 'Camshaft speed'], answer: 1, why: 'A U-joint at an angle speeds up and slows down twice per turn.' },
      { q: 'A vibration that changes when you hold road speed but change gear is related to:', choices: ['Tires', 'Driveshaft', 'Engine speed', 'Brake drums'], answer: 2, why: 'Changing gear changes engine rpm but not road speed.' },
      { q: 'Before measuring driveline angles on air suspension you must:', choices: ['Deflate the bags', 'Set the correct ride height', 'Remove the driveshaft', 'Drain the axle'], answer: 1, why: 'Ride height changes pinion angle and so working angles.' },
      { q: 'Why should U-joint working angles not be zero?', choices: ['The needle bearings need some rotation to stay lubricated', 'It is illegal', 'Zero angle raises speed', 'It causes overdrive'], answer: 0, why: 'A small angle keeps the needles rolling instead of brinelling the cups.' },
    ],
    sources: ['ase-el-truck', 'tmc-rp', 'oem-pub'],
    sim: SIM,
  },
];
