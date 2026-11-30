// Diesel Engines, part 1: principles, general diagnosis, head and valve train, block and bottom end,
// lubrication and cooling. Organized on the ASE Entry-Level Diesel Engines content areas A–E.
import type { Lesson } from './types';

export const ENGINE_A: Lesson[] = [
  {
    id: 'eng-principles',
    area: 'engine',
    task: 'Diesel Engines · A. General',
    title: 'Diesel engine principles and ratings',
    summary: 'How a diesel turns fuel into work, and the numbers used to describe engines: displacement, compression ratio, torque, horsepower, efficiency and fuel consumption.',
    objectives: [
      'Explain compression ignition and why diesels run unthrottled with excess air.',
      'Calculate displacement, horsepower from torque and rpm, and compression ratio.',
      'Read a torque and horsepower curve and explain rated speed, peak torque and torque rise.',
      'Define brake thermal efficiency, volumetric efficiency and brake specific fuel consumption.',
      'Describe the heat balance of a diesel engine.',
    ],
    sections: [
      {
        h: 'Compression ignition',
        fig: 'four-stroke',
        p: [
          'A diesel compresses air alone. Squeezing air quickly heats it, and at the 15:1 to 18:1 compression ratios of heavy-duty engines the air reaches roughly 500–700 °C by the end of the compression stroke. Diesel fuel autoignites at about 210–250 °C, so fuel injected into that air ignites on its own after a short ignition delay. The ECM controls power by controlling how much fuel is injected; there is no throttle plate limiting airflow (some engines have an intake throttle, but it is used for EGR and aftertreatment control, not for power).',
          'Combustion happens in phases. During the ignition delay, the first fuel sprayed vaporizes and mixes. That premixed portion then burns very quickly, causing the sharp pressure rise heard as diesel knock. The rest of the fuel burns as it is injected, controlled by how fast it mixes with air (mixing-controlled or diffusion combustion). Pilot injection shortens the delay of the main injection, which is why modern engines are much quieter than older ones. Fuel with a higher cetane number has a shorter ignition delay.',
        ],
      },
      {
        h: 'Displacement and compression ratio',
        p: [
          'Displacement is the volume swept by all the pistons in one stroke: bore² × 0.7854 × stroke × number of cylinders. A six-cylinder engine with a 5.4 in (137 mm) bore and 6.65 in (169 mm) stroke displaces 5.4² × 0.7854 × 6.65 × 6 ≈ 913 cubic inches, or about 15 liters. Divide cubic inches by 61.02 to get liters.',
          'Compression ratio = (swept volume + clearance volume) ÷ clearance volume. Clearance volume is the space left above the piston at top dead center, mostly in the piston bowl. Raising compression ratio improves cold starting and efficiency but raises peak cylinder pressure, which current heavy-duty engines already hold to around 220–250 bar.',
        ],
      },
      {
        h: 'Torque, horsepower and the engine curve',
        p: [
          'Torque is twisting force at the crankshaft, in lb-ft or N·m. Power is how fast that work is done: horsepower = torque (lb-ft) × rpm ÷ 5,252. At 5,252 rpm, torque and horsepower are numerically equal; diesels never reach that speed, so their torque number is always larger than their horsepower number. In metric units, kW = N·m × rpm ÷ 9,549; 1 hp = 0.746 kW.',
          'A heavy-duty engine curve shows peak torque at low speed (often 1,000–1,200 rpm) and rated (maximum) horsepower near governed speed (1,600–1,800 rpm). Torque rise is how much torque increases as rpm drops from rated speed to peak torque speed; a high torque rise lets a truck lug down a hill without downshifting. Modern "downsped" powertrains cruise at 1,100–1,300 rpm on the highway, right in the peak-torque and best-fuel region.',
          'Brake mean effective pressure (BMEP) is the average pressure that would produce the measured torque. It lets you compare engines of different sizes: BMEP (psi) = 150.8 × torque (lb-ft) ÷ displacement (in³) for a four-stroke. Heavy-duty diesels run about 300–360 psi (21–25 bar) BMEP at peak torque.',
        ],
      },
      {
        h: 'Efficiency and fuel consumption',
        p: [
          'Brake thermal efficiency is the fraction of fuel energy that comes out of the crankshaft as work. The best current heavy-duty diesels reach about 45–47% at their best point; the U.S. DOE SuperTruck programs demonstrated over 50% on research engines. Of the rest, roughly a quarter to a third leaves in the exhaust, a fifth to a quarter goes to the coolant and charge air cooler, and a few percent is lost as radiation and friction.',
          'Brake specific fuel consumption (BSFC) is fuel used per unit of work, in g/kWh or lb/hp-h. Lower is better. A modern engine at its best point is near 185–195 g/kWh (about 0.30–0.32 lb/hp-h). Volumetric efficiency compares the air actually trapped in the cylinder with the swept volume at intake manifold conditions; turbocharging lets an engine trap far more air mass than an unboosted engine of the same size.',
        ],
      },
    ],
    specs: [
      { item: 'Compression ratio (HD diesel)', value: '15:1 to 18:1 typical' },
      { item: 'End-of-compression air temperature', value: '≈ 500–700 °C' },
      { item: 'Horsepower formula', value: 'hp = lb-ft × rpm ÷ 5,252' },
      { item: 'Displacement formula', value: 'bore² × 0.7854 × stroke × cylinders' },
      { item: 'Peak cylinder pressure (current HD)', value: 'about 220–250 bar' },
      { item: 'Best brake thermal efficiency', value: 'about 45–47% (production)' },
      { item: 'Best BSFC', value: 'about 185–195 g/kWh' },
    ],
    terms: [
      { term: 'Ignition delay', def: 'Time between the start of injection and the start of combustion.' },
      { term: 'Cetane number', def: 'A measure of how readily diesel fuel autoignites; higher cetane gives shorter ignition delay. ASTM D975 requires at least 40.' },
      { term: 'BMEP', def: 'Brake mean effective pressure: the average cylinder pressure equivalent to the engine\'s measured torque.' },
      { term: 'Torque rise', def: 'The percentage increase in torque from rated speed down to peak-torque speed.' },
      { term: 'BSFC', def: 'Brake specific fuel consumption: fuel mass per unit of work output.' },
    ],
    quiz: [
      { q: 'An engine makes 1,850 lb-ft at 1,000 rpm. About how much horsepower is that?', choices: ['185 hp', '352 hp', '525 hp', '1,850 hp'], answer: 1, why: '1,850 × 1,000 ÷ 5,252 ≈ 352 hp.' },
      { q: 'How does a diesel control engine power?', choices: ['With a throttle plate', 'By the quantity of fuel injected', 'With spark timing', 'By the compression ratio'], answer: 1, why: 'A diesel runs unthrottled; output follows fuel quantity.' },
      { q: 'Diesel knock comes mainly from:', choices: ['Fuel burning in the exhaust', 'Rapid burning of fuel that mixed during the ignition delay', 'Loose rod bearings', 'Valve float'], answer: 1, why: 'The premixed fuel burns almost at once, giving a sharp pressure rise. Pilot injection reduces it.' },
      { q: 'Swept volume of one cylinder is 2,000 cc and clearance volume is 125 cc. Compression ratio is:', choices: ['16:1', '17:1', '15:1', '18:1'], answer: 1, why: '(2,000 + 125) ÷ 125 = 17.' },
      { q: 'Fuel with a higher cetane number:', choices: ['Has more energy per gallon', 'Ignites sooner after injection', 'Gels at higher temperature', 'Contains more sulfur'], answer: 1, why: 'Cetane measures ignition quality: higher cetane, shorter ignition delay.' },
      { q: 'Roughly what share of fuel energy becomes crankshaft work in a modern HD diesel at its best point?', choices: ['15%', '30%', '45%', '75%'], answer: 2, why: 'Best production engines reach about 45–47% brake thermal efficiency.' },
      { q: 'Torque rise lets a truck:', choices: ['Reach a higher top speed', 'Pull harder as rpm drops on a grade', 'Idle lower', 'Start easier in cold weather'], answer: 1, why: 'Torque increases as the engine is lugged down from rated speed, so it can hold a gear on a hill.' },
    ],
    sources: ['doe-fund', 'dieselnet', 'astm-d975', 'oem-pub'],
    sim: [{ label: 'Engine physics on the sim engine', href: '#engine' }],
  },
  {
    id: 'eng-diagnosis',
    area: 'engine',
    task: 'Diesel Engines · A. General',
    title: 'General engine diagnosis',
    summary: 'Before opening an engine, a technician narrows the problem with the senses, simple gauges and the ECM. This lesson covers smoke, noise, leaks, fluid analysis, crankcase pressure and cylinder tests.',
    objectives: [
      'Interpret exhaust smoke color and match it to likely causes.',
      'Diagnose knocks and noises by when they happen and how they change with load.',
      'Measure crankcase pressure (blow-by) and interpret it.',
      'Perform cylinder cutout and compression tests and use them to isolate a weak cylinder.',
      'Use oil, coolant and fuel analysis to identify internal leaks and wear.',
    ],
    sections: [
      {
        h: 'Smoke color',
        p: [
          'Black or gray smoke is unburned carbon (soot): too much fuel for the air available. Causes include air intake restriction, a boost leak or failed turbo, a leaking or overfueling injector, wrong injection timing, a stuck EGR valve, or overloading/lugging. On an engine with a DPF, black smoke should never be visible at the stack; if it is, the filter is cracked or missing.',
          'Blue smoke is burning oil. It comes from worn rings or liners, worn valve guides or seals, a turbo seal leak (often caused by a plugged air filter or crankcase over-pressure), or overfilled oil. A turbo leak usually shows oil wetness in the charge air cooler or intake.',
          'White smoke is either unburned fuel vapor or steam. Unburned fuel smoke (stings the eyes, smells of raw diesel) happens on cold start, with low compression, poor-quality or low-cetane fuel, or late injection timing. Steam (sweet smell, disappears quickly, with coolant loss) means coolant entering the cylinders through a head gasket, a cracked head or an injector sleeve (cup) leak.',
        ],
      },
      {
        h: 'Noises',
        p: [
          'A knock that follows engine speed and gets louder under load is often a worn rod bearing; it may change or quiet when that cylinder is cut out. A deep, heavy knock felt in the block under load is often a main bearing. Piston slap is loudest cold and fades as the engine warms. A light ticking at half engine speed is valvetrain (lash too loose, a worn cam follower or rocker). A combustion knock that stops when one cylinder is cut out points to that injector.',
          'A mechanic\'s stethoscope helps pinpoint the source. Cutting out cylinders with the scan tool one at a time is the fastest way to tell whether a noise is related to a specific cylinder.',
        ],
      },
      {
        h: 'Crankcase pressure (blow-by)',
        p: [
          'Some combustion gas always leaks past the rings into the crankcase; this is blow-by. As rings and liners wear, blow-by rises. It is measured as crankcase pressure with a water manometer or a calibrated gauge at the oil fill or dipstick tube, or as flow with a blow-by meter, at rated speed and full load. A sudden increase points to a problem such as a broken ring, a holed piston, a leaking turbo seal or air compressor feeding air back into the crankcase.',
          'Air compressors and turbochargers both return oil to the crankcase and can raise crankcase pressure if they fail. Isolate them before condemning the rings: on many engines the compressor discharge can be disconnected and the turbo oil drain checked.',
        ],
      },
      {
        h: 'Cylinder tests',
        p: [
          'Cylinder cutout (or cylinder contribution / balance test) with the OEM software disables one injector at a time and watches the fuel the governor adds to hold speed. A healthy cylinder causes a noticeable fueling change when cut out; a weak one causes little. The ECM also measures crankshaft acceleration after each firing to estimate contribution automatically. A weak cylinder can be caused by the injector, low compression, or a valvetrain fault; testing compression separates them.',
          'A compression test on a diesel uses a gauge adapter that installs in the injector bore. With fuel disabled, crank at normal cranking speed and read each cylinder. Compression on a healthy heavy-duty engine is typically 350–450 psi depending on model and cranking speed; what matters most is that cylinders are within about 10% of each other. A leak-down test pressurizes a cylinder at TDC with shop air and listens for where it escapes: the exhaust (exhaust valve), the intake (intake valve), the crankcase (rings) or the cooling system (head gasket).',
        ],
      },
      {
        h: 'Fluid analysis',
        p: [
          'Oil analysis measures wear metals (iron from liners and gears, copper and lead from bearings, aluminum from pistons), contaminants (silicon from dirt, sodium and potassium from coolant, fuel dilution, soot) and the oil\'s condition (viscosity, total base number). A trend of samples from the same engine is more useful than a single result. Coolant in the oil makes it milky and destroys bearings quickly; fuel in the oil thins it and lowers oil pressure.',
          'Combustion gas in the coolant is detected with a block tester (chemical fluid changes color) or by bubbles in the surge tank with the engine under load. Oil in the coolant usually comes from a failed oil cooler. Coolant in the fuel or fuel in the coolant points to an injector sleeve or a fuel cooler leak.',
        ],
      },
    ],
    faults: [
      { symptom: 'Black smoke under load, low power', causes: ['Air filter restricted', 'Charge air leak or failed turbo', 'Injector overfueling or dribbling', 'EGR valve stuck open', 'Exhaust restriction'], checks: ['Air restriction gauge', 'Boost vs. commanded on scan tool', 'CAC pressure test', 'Cylinder cutout'], codes: ['SPN 102 (boost)', 'SPN 2795 (VGT position)', 'SPN 27 (EGR position)'] },
      { symptom: 'Blue smoke and high oil consumption', causes: ['Worn rings/liners', 'Worn valve guides/seals', 'Turbo seal leak', 'Overfilled crankcase'], checks: ['Crankcase pressure test', 'Oil in CAC/intake', 'Compression test', 'Oil level and analysis'] },
      { symptom: 'White smoke with coolant loss, no external leak', causes: ['Head gasket breach', 'Cracked head', 'Injector sleeve (cup) leak', 'EGR cooler leak'], checks: ['Cooling system pressure test', 'Block (combustion gas) test', 'Pressurize EGR cooler', 'Inspect each cylinder with a borescope for steam-cleaned piston'], codes: ['SPN 111 (coolant level)'] },
      { symptom: 'Knock that changes when one cylinder is cut out', causes: ['Rod bearing on that cylinder', 'Injector fault on that cylinder', 'Piston/pin damage'], checks: ['Cylinder cutout', 'Oil analysis for copper/lead', 'Stethoscope'] },
      { symptom: 'High crankcase pressure', causes: ['Worn rings/liners', 'Turbo seal leak', 'Air compressor pumping into crankcase', 'Plugged breather/CCV filter'], checks: ['Isolate air compressor', 'Check turbo oil drain', 'Check CCV filter', 'Compression/leak-down'] },
    ],
    procedures: [
      {
        id: 'crankcase-pressure',
        title: 'Measure crankcase pressure',
        purpose: 'Quantify blow-by to judge ring and liner condition.',
        tools: ['Water manometer or blow-by gauge with the OEM orifice', 'Dyno or loaded road test'],
        steps: [
          { text: 'Warm the engine to operating temperature.' },
          { text: 'Install the gauge at the location the OEM specifies (oil fill or dipstick tube) and seal other crankcase openings as directed. On engines with a closed crankcase ventilation system, follow the OEM procedure for isolating it.' },
          { text: 'Run the engine at rated speed and full load (chassis dyno or loaded road test, or the OEM stall/high-idle procedure).' },
          { text: 'Read the pressure and compare with the OEM limit for that engine.', caution: 'Keep the gauge hose clear of the fan, belts and exhaust.' },
          { text: 'If high, isolate the air compressor and turbo before blaming the rings.' },
        ],
      },
      {
        id: 'compression-test',
        title: 'Diesel compression test',
        purpose: 'Confirm whether a weak cylinder has a sealing problem.',
        tools: ['Diesel compression gauge with the adapter for that engine', 'Scan tool or OEM software'],
        steps: [
          { text: 'Disable fueling (OEM software or by disconnecting the injector harness as directed) so the engine cranks without starting.' },
          { text: 'Remove the injector from the cylinder and install the gauge adapter with a new seal.', caution: 'Cap the open fuel passages and keep dirt out of the injector bore.' },
          { text: 'Crank with fully charged batteries for several compression strokes until the needle stops rising; record the reading and cranking rpm.' },
          { text: 'Repeat on the other cylinders.' },
          { text: 'Compare cylinders: a cylinder more than about 10% below the others is suspect. Follow with a leak-down test to find where it is leaking.' },
          { text: 'Reinstall the injector with new seals and torque, and clear any codes set by the test.' },
        ],
      },
    ],
    terms: [
      { term: 'Blow-by', def: 'Combustion gas that leaks past the piston rings into the crankcase.' },
      { term: 'Cylinder cutout', def: 'A test that disables one injector at a time to see how much each cylinder contributes.' },
      { term: 'Leak-down test', def: 'A test that pressurizes a cylinder at TDC with shop air and locates leaks by where the air escapes.' },
      { term: 'TBN', def: 'Total base number: the oil\'s remaining ability to neutralize acids.' },
    ],
    quiz: [
      { q: 'An engine with no DPF shows black smoke only under heavy load. The first thing to check is:', choices: ['Head gasket', 'Air intake restriction and boost', 'Coolant level', 'Oil level'], answer: 1, why: 'Black smoke is too little air for the fuel. Restriction and boost problems are the most common causes.' },
      { q: 'White smoke that smells sweet, with coolant loss, most likely indicates:', choices: ['Late timing', 'Low cetane fuel', 'Coolant entering a cylinder', 'Worn rings'], answer: 2, why: 'Sweet-smelling steam with coolant loss is coolant burning in a cylinder.' },
      { q: 'Oil analysis shows high silicon and high iron. The most likely cause is:', choices: ['Coolant leak', 'Dirt entering the intake', 'Fuel dilution', 'Bearing wear'], answer: 1, why: 'Silicon is dirt; the dirt then wears the liners and rings (iron). Check the air intake for leaks.' },
      { q: 'During a leak-down test, air is heard at the exhaust stack. The leak is at:', choices: ['Intake valve', 'Exhaust valve', 'Rings', 'Head gasket'], answer: 1, why: 'Air escaping into the exhaust means the exhaust valve is not sealing.' },
      { q: 'Compression readings are 410, 405, 400, 340, 408 and 412 psi. Which cylinder is suspect?', choices: ['Cylinder 1', 'Cylinder 3', 'Cylinder 4', 'None'], answer: 2, why: '340 psi is about 17% below the others; more than 10% low is suspect.' },
      { q: 'Before condemning rings for high crankcase pressure, which components should be isolated?', choices: ['Water pump and thermostat', 'Air compressor and turbocharger', 'Starter and alternator', 'Fuel filters'], answer: 1, why: 'Both return oil to the crankcase and can push air or exhaust into it when they fail.' },
      { q: 'A knock is loudest when the engine is cold and fades as it warms up. This is typical of:', choices: ['Rod bearing', 'Piston slap', 'Main bearing', 'Injector'], answer: 1, why: 'Piston-to-liner clearance is largest when cold, so slap fades as the piston expands.' },
    ],
    sources: ['oem-pub', 'dieselnet', 'ase-el-truck'],
    sim: [{ label: 'Engine shop: diagnose mechanical faults', href: '#engine' }],
  },
  {
    id: 'eng-head',
    area: 'engine',
    task: 'Diesel Engines · B. Cylinder Head and Valve Train',
    title: 'Cylinder head and valve train',
    summary: 'The head holds the valves, injectors and on most current engines the camshaft. This lesson covers inspection, measurement and adjustment of the head and valve train.',
    objectives: [
      'Describe overhead-cam and cam-in-block valve trains, valve bridges and rocker arms.',
      'Inspect a head for cracks, flatness and injector sleeve leaks.',
      'Measure valve stem-to-guide clearance, valve recession/protrusion and spring condition.',
      'Adjust valve lash (and unit injector height where used) using the correct crank positions.',
      'Explain why valve timing and lash affect compression, power and emissions.',
    ],
    sections: [
      {
        h: 'Construction',
        p: [
          'Heavy-duty heads are cast iron or compacted graphite iron (CGI), one-piece across all six cylinders on most current engines, though some use individual or paired heads. Each cylinder has two intake and two exhaust valves; a valve bridge (crosshead) lets one rocker arm open a pair. The injector sits in the center, usually in a copper or stainless steel sleeve (cup) that seals it from the coolant passages around it.',
          'Older engines and some current ones use a camshaft in the block with roller followers (cam followers), pushrods and rocker arms. Most current heavy-duty engines put the camshaft (or two camshafts) on top of the head (overhead cam), with roller rocker arms riding directly on the cam lobes. Engines with mechanical or electronic unit injectors use a third lobe for each cylinder to drive the injector plunger.',
          'Valves are made of heat-resistant steel; exhaust valves run hottest and may have special alloys or hard-faced seats. Seats are hardened inserts pressed into the head. Guides are pressed-in bronze or cast iron sleeves. Valve stem seals limit oil running down the guides. Springs close the valve and must keep the follower on the cam at maximum speed; a weak spring lets the valve float.',
        ],
      },
      {
        h: 'Head inspection',
        p: [
          'Clean the head and inspect it for cracks, especially between valve seats and around the injector bore. Cracks can be found with magnetic particle (Magnaflux) inspection, dye penetrant, or by pressure testing the water jacket with heated water and air. Check the deck for flatness with a precision straightedge and feeler gauges and check overall height if it is to be resurfaced; many OEMs limit how much can be machined off because it changes valve protrusion and piston clearance.',
          'Injector sleeves can leak in two directions: coolant into the cylinder (white smoke, coolant loss) or combustion gas into the coolant (bubbles, overflow). A leaking sleeve is replaced with the OEM tools, which roll or press the new sleeve in and then ream or cut its seat.',
        ],
      },
      {
        h: 'Valves, guides, seats and springs',
        p: [
          'Measure stem-to-guide clearance with a dial indicator against the valve head with the valve raised a set distance, or with a small hole gauge and micrometer. Excess clearance lets the valve wobble, wearing the seat and allowing oil down the guide. Measure valve recession (or protrusion) relative to the head deck with a dial indicator; as valves and seats wear, the valve sinks into the head, which changes compression and can make the valve contact the piston if it is too far out after machining.',
          'Valve faces and seats are cut or ground at specified angles, often 30° or 45°, sometimes with an interference angle of about 1° so the seal forms on a narrow line. Check seat width and concentricity. Test springs for free length, squareness and load at installed height on a spring tester. Replace keepers (collets) and rotators when they show wear.',
        ],
      },
      {
        h: 'Valve lash and valve timing',
        fig: 'valve-lash',
        p: [
          'Valve lash (valve clearance) is the small gap between the rocker and the valve bridge (or valve stem) when the valve is closed. It allows the valve train to expand as it heats so the valve still closes fully. Lash that is too tight holds the valve slightly open, loses compression and burns the valve face; lash that is too loose makes noise, reduces lift and opens the valve late. The exhaust lash is usually larger than the intake because exhaust valves run hotter.',
          'Lash is set with the engine cold, on a cylinder whose valves are fully closed: at top dead center (TDC) of its compression stroke, where both rockers are loose. On an inline six with firing order 1-5-3-6-2-4, companion cylinders are 1 & 6, 5 & 2, and 3 & 4: when 1 is at TDC compression, 6 is at TDC on overlap (exhaust closing, intake opening). Many OEMs use a two-position method: set certain valves with cylinder 1 at TDC compression, then rotate 360° and set the rest. Others use a barring tool and timing marks to set each cylinder. Engine brakes and unit injectors are set at the same time with their own spec.',
          'Valve timing is set by the gear train or chain and must line up with the crank at assembly using the timing marks. A camshaft one tooth out changes when the valves open, reducing power, raising smoke, and can let the valves hit the pistons. The ECM checks cam-to-crank position with its sensors and sets a correlation code if they disagree.',
        ],
      },
    ],
    specs: [
      { item: 'Valves per cylinder (current HD)', value: '4 (2 intake, 2 exhaust)' },
      { item: 'Inline six firing order', value: '1-5-3-6-2-4' },
      { item: 'Companion cylinders (inline six)', value: '1 & 6, 5 & 2, 3 & 4' },
      { item: 'Common seat angles', value: '30° or 45°, interference ≈ 1°', note: 'Engine-specific.' },
      { item: 'Exhaust vs intake lash', value: 'exhaust lash larger', note: 'Values are engine-specific; always use the OEM spec.' },
    ],
    procedures: [
      {
        id: 'valve-lash',
        title: 'Adjust valve lash on an inline six (two-position method)',
        purpose: 'Restore correct valve clearance for full sealing, correct timing and quiet operation.',
        tools: ['Engine barring tool', 'Feeler gauges', 'Torque wrench', 'OEM lash chart'],
        steps: [
          { text: 'Let the engine cool to the temperature the OEM specifies (usually below about 60 °C / 140 °F).' },
          { text: 'Remove the valve cover. Bar the engine in the normal direction until the timing mark shows cylinder 1 at TDC. Confirm compression: both cylinder 1 rockers are loose and cylinder 6 valves are rocking (overlap).', caution: 'Never bar the engine backwards unless the procedure allows it; it can upset gear lash and the reading.' },
          { text: 'Set the valves listed in the OEM chart for this position (typically intake and exhaust of cylinder 1, plus selected valves of other cylinders). Loosen the locknut, insert the feeler gauge between rocker and bridge, turn the adjusting screw to a light drag, hold it, and torque the locknut.' },
          { text: 'Recheck with the gauge after torquing the locknut; the drag should be the same.' },
          { text: 'Bar the engine 360° to the second position (cylinder 6 at TDC compression) and set the remaining valves.' },
          { text: 'Set engine brake lash and injector height (if fitted) to their own specs, install the cover with a new gasket and record the work.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Light ticking from valve cover', causes: ['Excess valve lash', 'Worn rocker or roller follower', 'Worn cam lobe'], checks: ['Check lash', 'Inspect rollers and lobes'] },
      { symptom: 'Misfire on one cylinder, low compression, air from exhaust on leak-down', causes: ['Burnt exhaust valve', 'Lash too tight', 'Cracked seat'], checks: ['Lash check', 'Leak-down test', 'Borescope'] },
      { symptom: 'Coolant loss and bubbles in surge tank', causes: ['Injector sleeve leak', 'Cracked head', 'Head gasket'], checks: ['Pressure test cooling system', 'Pressurize cylinders and watch surge tank', 'Pull injectors and inspect'] },
      { symptom: 'Cam/crank correlation code after timing work', causes: ['Camshaft gear one tooth off', 'Sensor reluctor damaged'], checks: ['Verify timing marks', 'Compare sensor signals on oscilloscope'], codes: ['SPN 636/723 + FMI 2 or 7'] },
    ],
    terms: [
      { term: 'Valve bridge (crosshead)', def: 'A bar that lets one rocker arm open two valves at once.' },
      { term: 'Valve lash', def: 'Clearance in the valve train when the valve is closed, allowing for heat expansion.' },
      { term: 'Overlap', def: 'The period near TDC between exhaust and intake strokes when both valves are slightly open.' },
      { term: 'Injector sleeve (cup)', def: 'A thin tube in the head that holds the injector and seals it from the coolant jacket.' },
      { term: 'Valve recession', def: 'How far a valve face sits below the head deck surface; it increases with wear.' },
    ],
    quiz: [
      { q: 'Valve lash is set too tight. The likely result is:', choices: ['Noisy valve train', 'Valve held slightly open, low compression, burnt valve', 'Higher lift and more power', 'No effect'], answer: 1, why: 'With no clearance, heat expansion keeps the valve from closing fully, so it leaks and overheats.' },
      { q: 'On an inline six (1-5-3-6-2-4), when cylinder 1 is at TDC compression, which cylinder is on overlap?', choices: ['Cylinder 2', 'Cylinder 4', 'Cylinder 5', 'Cylinder 6'], answer: 3, why: 'Companion cylinders 1 and 6 reach TDC together; one is on compression while the other is on overlap.' },
      { q: 'Why is exhaust valve lash usually larger than intake lash?', choices: ['Exhaust valves are larger', 'Exhaust valves run hotter and expand more', 'Exhaust opens first', 'To reduce noise'], answer: 1, why: 'More heat means more expansion, so more cold clearance is needed.' },
      { q: 'A leaking injector sleeve can cause:', choices: ['Fuel in the oil only', 'Coolant loss and white smoke, or combustion gas in the coolant', 'Low oil pressure', 'High idle speed'], answer: 1, why: 'The sleeve separates combustion and the coolant jacket; a leak can go either way.' },
      { q: 'Machining a cylinder head deck changes:', choices: ['Nothing important', 'Valve protrusion and piston-to-valve/head clearance', 'Firing order', 'Oil pressure'], answer: 1, why: 'Removing material brings the valves closer to the piston and changes protrusion and compression ratio, which is why OEMs limit it.' },
      { q: 'Which tool checks a valve spring\'s load at installed height?', choices: ['Feeler gauge', 'Spring tester', 'Dial bore gauge', 'Micrometer'], answer: 1, why: 'A spring tester compresses the spring to a set height and reads the force.' },
    ],
    sources: ['oem-pub', 'doe-fund', 'ase-el-truck'],
    sim: [{ label: 'Teardown bench and valve timing', href: '#engine' }],
  },
  {
    id: 'eng-block',
    area: 'engine',
    task: 'Diesel Engines · C. Engine Block',
    title: 'Engine block, cylinders and bottom end',
    summary: 'The block, liners, pistons, rings, connecting rods, crankshaft, bearings, gear train and vibration damper. How to inspect and measure them during an overhaul.',
    objectives: [
      'Compare wet liners, dry liners and parentbore blocks, and measure liner protrusion.',
      'Inspect pistons and rings and measure ring end gap and side clearance.',
      'Measure crankshaft journals, bearing clearance, and crankshaft end play.',
      'Inspect connecting rods, the gear train, the vibration damper and front/rear seals.',
      'Describe in-frame and out-of-frame overhaul and engine break-in.',
    ],
    sections: [
      {
        h: 'Block and cylinders',
        p: [
          'The block is cast iron or CGI and contains the cylinders, main bearing bores, oil galleries and coolant passages. Many heavy-duty engines use replaceable wet liners: the liner is the cylinder wall, coolant touches its outside, and O-rings seal it at the bottom. Dry liners press into a bored cylinder and do not touch coolant. Parentbore engines have the cylinder machined directly in the block.',
          'Liner protrusion is how far the liner flange stands above the block deck. It sets the clamping force on the head gasket fire ring. Protrusion is measured with a dial indicator on a bar or sled at several points around each liner, with the liner clamped down by the OEM tool. Too little protrusion lets combustion gas escape; too much or uneven protrusion between neighbors can crack the flange. Shims under the flange or counterbore machining correct it.',
          'Wet liners are exposed to cavitation erosion. The piston\'s side thrust makes the liner wall vibrate, which forms vapor bubbles in the coolant that collapse against the liner and pit it. Correct coolant additive level (nitrite or the OAT inhibitor package) protects the surface. Pits can eventually go through the wall and put coolant in the oil.',
        ],
      },
      {
        h: 'Pistons and rings',
        p: [
          'Heavy-duty pistons are either two-piece articulated (steel crown, aluminum skirt), one-piece steel (common on current engines because steel handles higher cylinder pressure and temperature) or aluminum on older and medium-duty engines. The crown has a combustion bowl shaped to match the injector spray. Oil from a cooling jet under each piston sprays the underside of the crown.',
          'Typically there are two compression rings and one oil control ring. The top ring is often a keystone (tapered) design so it flexes in its groove and does not stick with carbon. Measure ring end gap with the ring square in the liner using a feeler gauge, and side clearance in the groove. Inspect for scuffing, which shows overheating or lack of oil, and for a broken ring land. Liners or bores are inspected for glazing and wear; new rings need the specified cross-hatch hone pattern to seat.',
        ],
      },
      {
        h: 'Crankshaft, rods and bearings',
        p: [
          'The forged steel crankshaft runs in seven main bearings on an inline six. Bearings are precision insert shells of steel backing with copper-lead or aluminum lining and a thin overlay. Two properties hold them in place: crush (the shells stick out slightly above the bore parting line so the cap clamps them tightly) and spread (the free diameter is slightly larger than the bore so they snap in). Never file bearing caps or shells.',
          'Measure journal diameter, taper and out-of-round with a micrometer, and bearing bore with a bore gauge with caps torqued; oil clearance is the difference. Crankshaft end play is set by the thrust bearing and measured with a dial indicator while prying the crank fore and aft. Inspect journals for scoring and heat discoloration (blue or black) which indicates oil starvation.',
          'Connecting rods are often fracture-split (cracked) at the big end, so the cap only fits its own rod in one position. Check big-end bore size and roundness and rod straightness (bend and twist). Rod bearings that fail usually show the cause: dirt embedded in the lining, a wiped overlay from oil starvation, or fatigue cracking from overload or lugging.',
        ],
      },
      {
        h: 'Gear train, damper and seals',
        p: [
          'A gear train at the front or rear of the engine drives the camshaft(s), high-pressure fuel pump, oil pump, air compressor and power steering pump. Gears are installed with their timing marks aligned, and backlash between gears is measured with a dial indicator. Rear gear trains (many current engines) reduce torsional vibration reaching the cam.',
          'Each cylinder firing twists the crankshaft slightly. At certain speeds these twists build into torsional vibration that can break a crankshaft. The vibration damper on the crank nose absorbs it. Viscous dampers contain a heavy ring floating in silicone fluid; a dented damper, a leaking one, or one that is hot to the touch after running is replaced. Rubber dampers are inspected for cracked or shifted rubber.',
          'Front and rear crankshaft seals are often PTFE (Teflon) lip seals that are installed dry with a special tool and a wear sleeve. They must not be touched with oil before installation unless the instructions say so, and the engine should not be turned for a specified time afterwards so the lip forms to the shaft.',
        ],
      },
      {
        h: 'Overhaul and break-in',
        p: [
          'An in-frame overhaul replaces liners, pistons, rings, bearings and head work with the engine in the truck. An out-of-frame overhaul removes the engine so the block and crankshaft can be fully inspected and machined. In both cases the cause of wear (dirt, coolant problems, overheating) must be found and fixed, and the oil cooler, coolers and lines are cleaned or replaced so debris does not destroy the new parts.',
          'After overhaul, the engine is pre-lubricated (oil pressure brought up before cranking), then run in following the OEM procedure: usually a dyno run-in, or moderate to heavy loads with varied speed and no long idling. Light-load idling glazes new liners so the rings never seat, causing oil consumption ("bore glazing").',
        ],
      },
    ],
    specs: [
      { item: 'Main bearings (inline six)', value: '7' },
      { item: 'Rings per piston (typical HD)', value: '2 compression + 1 oil control' },
      { item: 'Liner protrusion', value: 'a few thousandths of an inch (e.g. about 0.002–0.006 in / 0.05–0.15 mm on many engines)', note: 'Engine-specific; neighboring liners also have a maximum difference.' },
      { item: 'Bearing oil clearance', value: 'a few thousandths of an inch (OEM spec)' },
    ],
    procedures: [
      {
        id: 'liner-protrusion',
        title: 'Measure liner protrusion',
        purpose: 'Make sure the head gasket fire ring will be clamped correctly.',
        tools: ['Liner hold-down clamps', 'Dial indicator on a sled or bar', 'Feeler gauges/shims'],
        steps: [
          { text: 'Clean the liner flange, counterbore and block deck; any burr or dirt changes the reading.' },
          { text: 'Install the liner (without O-rings if the procedure says so) and clamp it with the hold-down tool torqued to spec.' },
          { text: 'Zero the indicator on the block deck next to the liner.' },
          { text: 'Move the indicator onto the liner flange and read. Repeat at four points around the liner (12, 3, 6 and 9 o\'clock).' },
          { text: 'Compare the average and the variation on each liner, and the difference between neighboring liners, with the OEM limits. Correct with shims or counterbore machining as specified.' },
        ],
      },
      {
        id: 'crank-endplay',
        title: 'Measure crankshaft end play',
        purpose: 'Check the thrust bearing.',
        tools: ['Dial indicator with magnetic base', 'Pry bar'],
        steps: [
          { text: 'Mount the indicator with the plunger against the crankshaft flange or nose, parallel to the crank centerline.' },
          { text: 'Pry the crankshaft fully rearward and zero the indicator.' },
          { text: 'Pry it fully forward and read the total movement.', caution: 'Pry against a main bearing cap or counterweight, never against a bearing shell or journal.' },
          { text: 'Compare with the spec. Excess end play means worn thrust bearings, often from clutch problems (riding the clutch) or a transmission pushing on the crank.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Coolant in oil, milky oil', causes: ['Liner cavitation hole', 'Liner O-ring leak', 'Oil cooler failure', 'Cracked head or block'], checks: ['Oil analysis (sodium, potassium, glycol)', 'Pressure test cooling system', 'Pressure test oil cooler'] },
      { symptom: 'Repeated rod bearing failure', causes: ['Dirt in the oil', 'Low oil pressure / starvation', 'Lugging (overload)', 'Bent rod or out-of-round big end'], checks: ['Inspect bearing failure pattern', 'Check oil pump and pickup', 'Measure rod bore'] },
      { symptom: 'Excess crank end play', causes: ['Worn thrust bearing', 'Clutch release problems', 'Torque converter pushing on crank'], checks: ['Dial indicator end play', 'Inspect clutch and release bearing'] },
    ],
    terms: [
      { term: 'Wet liner', def: 'A replaceable cylinder liner with coolant in direct contact with its outer surface.' },
      { term: 'Liner protrusion', def: 'Height of the liner flange above the block deck; sets head gasket clamping on the fire ring.' },
      { term: 'Cavitation erosion', def: 'Pitting of the coolant side of a liner caused by collapsing vapor bubbles from liner vibration.' },
      { term: 'Bearing crush', def: 'The amount bearing shells stand above the bore parting line so the cap clamps them tightly.' },
      { term: 'Viscous damper', def: 'A crankshaft vibration damper with an inertia ring in silicone fluid.' },
    ],
    quiz: [
      { q: 'Liner protrusion is measured to make sure of:', choices: ['Correct piston height', 'Correct head gasket clamping', 'Correct oil clearance', 'Correct valve timing'], answer: 1, why: 'Protrusion sets the clamp on the gasket fire ring that seals combustion.' },
      { q: 'Wet liner cavitation is mainly prevented by:', choices: ['Running higher oil pressure', 'Correct coolant additive level and coolant condition', 'Thicker head gaskets', 'Lower idle speed'], answer: 1, why: 'Inhibitors (nitrite, or an OAT package) form a protective film. Low additive lets bubbles pit the liner.' },
      { q: 'Bearing crush is:', choices: ['Damage from overload', 'The shells standing slightly proud of the bore so the cap clamps them', 'Oil clearance', 'Bearing spread'], answer: 1, why: 'Crush makes the shells press tightly into the bore so they don\'t spin and transfer heat well.' },
      { q: 'A rebuilt engine idles for long periods during break-in. A likely result is:', choices: ['Better ring seating', 'Glazed liners and oil consumption', 'Higher compression', 'Lower blow-by'], answer: 1, why: 'Rings need cylinder pressure from load to seat. Light load glazes the hone pattern.' },
      { q: 'A viscous vibration damper should be replaced if:', choices: ['It is warm after running', 'It is dented or leaking', 'It is more than one year old', 'Its paint is faded'], answer: 1, why: 'A dent can jam the inertia ring and a leak loses the silicone, either way it stops damping.' },
      { q: 'Excessive crankshaft end play is measured with:', choices: ['Plastigage', 'An outside micrometer', 'A dial indicator', 'A feeler gauge only'], answer: 2, why: 'End play is axial movement; a dial indicator reads it while the crank is pried both ways.' },
      { q: 'Why do many current engines use one-piece steel pistons?', choices: ['They are lighter', 'They withstand higher cylinder pressures and temperatures', 'They need no rings', 'They reduce oil changes'], answer: 1, why: 'Steel handles the 200+ bar peak pressures and heat of modern engines better than aluminum.' },
    ],
    sources: ['oem-pub', 'doe-fund', 'ase-el-truck'],
    sim: [{ label: 'Teardown bench', href: '#engine' }],
  },
  {
    id: 'eng-lube',
    area: 'engine',
    task: 'Diesel Engines · D. Lubrication System',
    title: 'Lubrication system and engine oil',
    summary: 'How oil is pumped, filtered, cooled and delivered, what modern heavy-duty oil categories mean, and how to diagnose oil pressure and consumption problems.',
    objectives: [
      'Trace oil flow from pan to bearings, piston cooling jets, valve train, turbo and back.',
      'Explain the jobs of the pressure regulator, relief valve, filter bypass and oil cooler.',
      'Interpret SAE viscosity grades and API CK-4/FA-4 service categories.',
      'Diagnose low and high oil pressure and oil consumption.',
      'Perform an oil and filter service and take a representative oil sample.',
    ],
    sections: [
      {
        h: 'Oil flow',
        fig: 'lube-flow',
        p: [
          'A gear-type oil pump driven by the crankshaft or gear train picks up oil through a screened pickup tube in the pan. It pushes oil through the oil cooler and full-flow filters into the main oil gallery. From there drillings feed the main bearings; drillings in the crankshaft carry oil to the rod bearings. Separate passages feed the camshaft bearings and rocker shafts, the gear train, the turbocharger, the air compressor, and the piston cooling jets that spray oil under each piston crown.',
          'A pressure regulating valve keeps gallery pressure steady by returning extra oil to the pan, and a pump relief valve protects against very high pressure when oil is cold. Filter bypass valves open if a filter is plugged or the oil is very cold, so the engine still gets (unfiltered) oil rather than none. The oil cooler, a plate or tube heat exchanger in the coolant, keeps oil temperature controlled; a thermostatic valve may bypass it when cold.',
          'Many engines use a full-flow filter plus a bypass filter that cleans a small part of the flow very finely, or a centrifugal filter that spins out soot and fine particles. Some use a cartridge filter element in a housing instead of spin-on cans.',
        ],
      },
      {
        h: 'Engine oil',
        p: [
          'SAE J300 viscosity grades: the number before W ("winter") rates cold cranking and pumping, and the second number rates viscosity at 100 °C. 15W-40 has been the traditional heavy-duty grade; 10W-30 and 5W-30 are increasingly specified for fuel economy. Multigrade oils use viscosity index improvers.',
          'API service categories for heavy-duty diesel start with C. API CK-4 and FA-4 were introduced in December 2016. CK-4 is backward compatible with CJ-4 and earlier, with improved oxidation and shear stability and aeration control. FA-4 is a lower high-temperature high-shear (HTHS) viscosity oil (2.9–3.2 cP) for better fuel economy in specific 2017-and-later engines; it is not backward compatible and must only be used where the engine maker approves it. Both are formulated with limits on sulfated ash, phosphorus and sulfur (low-SAPS) to protect DPFs and catalysts. OEMs add their own approvals (for example Cummins CES, Detroit DFS, Volvo VDS, Mack EOS).',
          'Oil in a diesel collects soot from combustion, which thickens it and can cause abrasive wear. Additives keep soot dispersed. The total base number (TBN) falls as the oil neutralizes acids. Oil change intervals depend on the engine, duty cycle and fuel consumption; oil analysis is used to extend them safely.',
        ],
      },
      {
        h: 'Diagnosing oil pressure',
        p: [
          'Low oil pressure can be caused by low oil level, fuel or coolant diluting the oil, wrong viscosity, a stuck-open regulator valve, a worn pump, a cracked pickup tube that sucks air, excessive bearing clearance, a missing piston cooling jet, or a plugged filter or pickup screen. Verify any gauge or ECM reading with a mechanical master gauge before diagnosing; a failed sensor is common. Check oil level and condition first, then measure pressure hot at idle and at rated speed.',
          'High oil pressure is usually a stuck-closed regulator valve or very cold, thick oil. Oil pressure warning and engine protection: the ECM monitors oil pressure (SPN 100) and can derate or shut down the engine if pressure falls below a speed-dependent limit.',
          'Oil consumption has three paths: burning (rings, guides, turbo seals, air compressor), external leaks, and loss through the crankcase ventilation. Measure consumption over a known distance with the truck level before diagnosing.',
        ],
      },
    ],
    specs: [
      { item: 'Common HD viscosity grades', value: '15W-40, 10W-30, 5W-30' },
      { item: 'API CK-4 / FA-4 introduction', value: 'December 2016' },
      { item: 'FA-4 HTHS viscosity', value: '2.9–3.2 cP (not backward compatible)' },
      { item: 'CK-4 HTHS viscosity', value: '≥ 3.5 cP' },
      { item: 'Typical oil pressure', value: 'roughly 10–20 psi hot idle, 35–60 psi at rated speed', note: 'Use the OEM spec for the engine.' },
      { item: 'Oil sample timing', value: 'warm engine, mid-stream or from a sampling valve, before topping up' },
    ],
    procedures: [
      {
        id: 'oil-service',
        title: 'Oil and filter change with sample',
        purpose: 'Replace degraded oil and filters and collect a representative sample for analysis.',
        tools: ['Drain pan', 'Filter wrench', 'Sample bottle and pump', 'Correct oil and filters'],
        steps: [
          { text: 'Run the engine to operating temperature so contaminants are suspended.' },
          { text: 'Take the oil sample from the sampling valve or mid-stream from the drain, before any top-up. Label it with hours/miles, oil type and miles on oil.' },
          { text: 'Drain the oil, inspect it for metal, coolant (milky) and fuel smell. Check the drain plug magnet.', caution: 'Hot oil causes burns. Wear gloves and eye protection.' },
          { text: 'Remove filters, make sure the old gaskets came off, and cut a filter open if a failure is suspected.' },
          { text: 'Fill new filters with clean oil if the OEM allows (some require dry install for the bypass filter), lubricate the gasket, and tighten by hand to spec.' },
          { text: 'Refill with the specified oil grade and category, start, check for leaks and pressure, shut down, wait, and recheck the level.' },
          { text: 'Reset the maintenance interval in the ECM if the engine uses one, and record the service.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Low oil pressure hot', causes: ['Low level', 'Fuel dilution', 'Worn bearings', 'Regulator stuck open', 'Pickup tube leak', 'Failed sensor'], checks: ['Level and smell', 'Mechanical gauge', 'Oil analysis for fuel', 'Inspect regulator'], codes: ['SPN 100 FMI 1 / FMI 17 / FMI 18'] },
      { symptom: 'Rising oil level', causes: ['Fuel leaking into oil (injector, pump seal)', 'Coolant leaking into oil'], checks: ['Smell and analysis', 'Fuel system leak tests', 'Cooling system pressure test'] },
      { symptom: 'Oil pressure gauge reads zero, engine quiet', causes: ['Sensor or circuit fault'], checks: ['Mechanical gauge', 'Check 5 V reference, signal and return'], codes: ['SPN 100 FMI 3 / FMI 4'] },
    ],
    terms: [
      { term: 'Bypass valve', def: 'Opens to let oil around a plugged or cold filter so the engine is never starved.' },
      { term: 'HTHS', def: 'High-temperature high-shear viscosity: a measure of oil film strength in bearings at operating conditions.' },
      { term: 'Low-SAPS', def: 'Low sulfated ash, phosphorus and sulfur: oil formulated to protect aftertreatment.' },
      { term: 'Piston cooling jet', def: 'A nozzle that sprays oil onto the underside of the piston crown.' },
    ],
    quiz: [
      { q: 'What does the "W" in 15W-40 refer to?', choices: ['Weight', 'Winter (cold performance) rating', 'Wear protection', 'Water resistance'], answer: 1, why: 'The W grade rates cold cranking and pumpability.' },
      { q: 'API FA-4 oil may be used:', choices: ['In any diesel engine', 'Only where the engine maker approves it', 'Only in pre-2007 engines', 'In gasoline engines only'], answer: 1, why: 'FA-4 is a lower-viscosity category that is not backward compatible.' },
      { q: 'Oil level is rising and the oil smells of diesel. Likely cause:', choices: ['Coolant leak', 'Fuel leaking into the crankcase', 'Overfilled at last service', 'Turbo seal'], answer: 1, why: 'Fuel dilution raises the level and thins the oil; find the internal fuel leak.' },
      { q: 'The oil filter bypass valve opens when:', choices: ['Oil is hot', 'The filter is plugged or oil is very cold', 'The engine is at high idle', 'Oil level is low'], answer: 1, why: 'It protects the engine from starvation when the filter restricts flow.' },
      { q: 'Before diagnosing a low oil pressure code, you should first:', choices: ['Replace the oil pump', 'Check the oil level and verify pressure with a mechanical gauge', 'Change the bearings', 'Replace the sensor'], answer: 1, why: 'Confirm whether pressure is really low; many complaints are sensor or level problems.' },
      { q: 'Low-SAPS oil formulations are needed to:', choices: ['Improve cold starting', 'Protect the DPF and catalysts', 'Raise oil pressure', 'Extend filter life'], answer: 1, why: 'Ash from oil additives plugs the DPF permanently; phosphorus and sulfur poison catalysts.' },
    ],
    sources: ['api-1509', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Inject low oil pressure on the sim truck', href: '#faults' }],
  },
  {
    id: 'eng-cooling',
    area: 'engine',
    task: 'Diesel Engines · E. Cooling System',
    title: 'Cooling system and coolant',
    summary: 'The cooling system removes roughly a quarter of the fuel\'s energy. This lesson covers flow, thermostats, fans, pressure caps, coolant chemistry and testing.',
    objectives: [
      'Trace coolant flow through the pump, block, head, thermostat, radiator, heaters and coolers.',
      'Explain pressure cap and surge tank operation and why pressure raises boiling point.',
      'Compare conventional (IAF + SCA), fully formulated and extended-life (OAT/NOAT) coolants.',
      'Test freeze point, additive level and system pressure, and test a thermostat and fan clutch.',
      'Diagnose overheating, overcooling and coolant loss.',
    ],
    sections: [
      {
        h: 'Flow and components',
        fig: 'cooling-flow',
        p: [
          'A belt- or gear-driven centrifugal water pump pushes coolant through the oil cooler and block, around the liners, up through the head, and to the thermostat housing. When the engine is cold, the thermostats (heavy-duty engines often have two) send coolant back to the pump through a bypass so the engine warms quickly. As coolant reaches the opening temperature, the thermostats open and send coolant to the radiator. The radiator, in front of the engine with the charge air cooler and A/C condenser, rejects heat to air drawn through by the fan.',
          'Coolant also flows through the EGR cooler (a major heat load on EGR engines), the air compressor head, the transmission or retarder cooler on some trucks, the cab heater cores, and DEF tank and line heating. A surge (expansion) tank above the highest point lets air separate out and gives room for coolant to expand; a de-aeration line from the top of the engine and radiator feeds it.',
          'Fans are clutch-driven. On/off fan clutches are applied by a spring and released by air pressure (or the reverse, depending on design) under ECM control; viscous fan clutches engage progressively with temperature or by an ECM-controlled valve. The ECM turns the fan on for high coolant, intake or A/C pressure, and sometimes for engine braking. A fan running all the time wastes fuel and power; a fan that never engages lets the engine overheat in traffic or on grades.',
        ],
      },
      {
        h: 'Pressure and boiling point',
        p: [
          'The pressure cap holds the system under pressure, which raises the boiling point roughly 3 °F for every psi. A 50/50 glycol mix with a common 15 psi cap boils near 265 °F (129 °C) instead of about 223 °F at atmospheric pressure. The cap also has a vacuum valve that lets air or coolant back in as the system cools. A failed cap lets coolant boil and escape. Never open a hot cap: coolant can flash to steam and cause severe burns.',
        ],
      },
      {
        h: 'Coolant types',
        p: [
          'Coolant is water mixed with ethylene glycol (or propylene glycol) for freeze and boil protection, plus additives that protect metals and prevent liner cavitation. Glycol concentration should normally be 40–60%; 50% protects to about −34 °F (−37 °C). Above about 60% the freeze protection actually gets worse and heat transfer falls. Use distilled or deionized water; hard water forms scale.',
          'Conventional heavy-duty coolant (low-silicate, ASTM D4985 type) needs a supplemental coolant additive (SCA) added at fill and maintained at each service. The SCA contains nitrite (or nitrite/molybdate) to protect wet liners from cavitation. Fully formulated coolants (ASTM D6210) come with the SCA already in them but still need periodic testing. Extended-life coolants (ELC) use organic acid technology (OAT or nitrited OAT); they last much longer (often 600,000 miles or more with an extender at mid-life) and must not be mixed with conventional coolant or dosed with conventional SCA.',
          'Test coolant with a refractometer for glycol concentration (freeze point) and with test strips matched to the coolant type for nitrite/additive level. Too little additive allows cavitation and corrosion; too much SCA can drop out as gel or scale and plug the radiator and EGR cooler. Coolant that is contaminated with oil, fuel or a mix of incompatible types is flushed and replaced.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'Overheating: check coolant level, fan engagement, a blocked radiator or CAC (bugs, debris, or debris packed between cores), the thermostat, the water pump and belt, and combustion gas getting into the coolant (head gasket, EGR cooler, injector sleeve). Overcooling (engine never reaches temperature): thermostat stuck open or missing, or a fan stuck engaged; overcooling raises fuel consumption and soot and keeps the DPF from regenerating.',
          'Coolant loss with no visible leak: pressure test the system cold, then hot; check for coolant in the oil, in the exhaust (white smoke or a wet DPF), in the charge air (a leaking EGR cooler on some layouts) and in the air system (air compressor head gasket). Watch the surge tank for bubbles under load.',
        ],
      },
    ],
    specs: [
      { item: 'Glycol concentration', value: '40–60% (50% common)' },
      { item: '50% ethylene glycol freeze point', value: 'about −34 °F (−37 °C)' },
      { item: 'Boiling point rise', value: 'about 3 °F per psi of cap pressure' },
      { item: 'Thermostat opening', value: 'typically about 180–190 °F (82–88 °C) start-to-open', note: 'Stamped on the thermostat; engine-specific.' },
      { item: 'Common radiator cap ratings', value: 'about 7–15 psi (check the cap)' },
    ],
    procedures: [
      {
        id: 'cooling-pressure-test',
        title: 'Pressure test the cooling system and cap',
        purpose: 'Find external and internal coolant leaks and verify the cap.',
        tools: ['Cooling system pressure tester and adapters', 'Refractometer', 'Coolant test strips'],
        steps: [
          { text: 'With the engine cold, remove the cap.', caution: 'Never open a hot pressure cap.' },
          { text: 'Check coolant level, concentration (refractometer) and additive level (test strips matched to the coolant type).' },
          { text: 'Fit the tester and pump to the cap rating. Hold for the time specified (commonly 10–15 minutes) and watch for pressure drop and leaks at hoses, radiator, pump weep hole, heater core and EGR cooler.' },
          { text: 'If pressure drops with no external leak, check for coolant in the oil, in the cylinders (pull injectors or borescope) and in the intake/exhaust.' },
          { text: 'Test the cap on the tester adapter: it must hold its rated pressure and release above it.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Overheating on a grade, normal on flat road', causes: ['Fan clutch not engaging', 'Plugged radiator/CAC fins', 'Low coolant', 'Weak water pump'], checks: ['Command fan on with scan tool', 'Inspect cores (shine a light through)', 'Measure temperature drop across radiator'], codes: ['SPN 110 FMI 0/16', 'SPN 111 (level)'] },
      { symptom: 'Engine never reaches operating temperature', causes: ['Thermostat stuck open', 'Fan stuck engaged'], checks: ['Watch ECT warm-up', 'Check fan engagement at cold start'] },
      { symptom: 'Surge tank pushes out coolant under load', causes: ['Combustion gas leak (head gasket, sleeve)', 'EGR cooler leak'], checks: ['Block test', 'Pressurize cylinders', 'Pressure test EGR cooler'] },
    ],
    terms: [
      { term: 'SCA', def: 'Supplemental coolant additive: nitrite-based inhibitor package added to conventional coolant.' },
      { term: 'ELC / OAT', def: 'Extended-life coolant using organic acid technology inhibitors.' },
      { term: 'Refractometer', def: 'An optical tool that reads glycol concentration and freeze point from a drop of coolant.' },
      { term: 'Surge tank', def: 'Expansion and de-aeration tank at the top of the cooling system.' },
    ],
    quiz: [
      { q: 'Each psi of cooling system pressure raises the boiling point about:', choices: ['1 °F', '3 °F', '10 °F', '20 °F'], answer: 1, why: 'Roughly 3 °F per psi.' },
      { q: 'Glycol concentration above about 60% will:', choices: ['Improve freeze protection further', 'Reduce freeze protection and heat transfer', 'Have no effect', 'Raise the thermostat opening temperature'], answer: 1, why: 'Freeze point rises again above about 60–68% glycol, and glycol carries heat worse than water.' },
      { q: 'Why do wet-liner engines need nitrite or an equivalent inhibitor in the coolant?', choices: ['To raise boiling point', 'To prevent liner cavitation erosion', 'To color the coolant', 'To lubricate the water pump only'], answer: 1, why: 'The inhibitor film protects the liner surface from collapsing vapor bubbles.' },
      { q: 'Conventional SCA should be added to extended-life OAT coolant:', choices: ['At every service', 'Never, unless the coolant maker specifies', 'Only in winter', 'When the coolant is red'], answer: 1, why: 'ELC uses a different inhibitor chemistry; mixing conventional SCA can cause dropout and shortens life.' },
      { q: 'An engine runs cold and the DPF regenerates poorly. A likely cause is:', choices: ['Plugged radiator', 'Thermostat stuck open', 'Low SCA', 'Weak cap'], answer: 1, why: 'An open thermostat overcools the engine, lowering exhaust temperature.' },
      { q: 'Which tool measures freeze protection accurately?', choices: ['Hydrometer float balls', 'Refractometer', 'Test strip for nitrite', 'Infrared thermometer'], answer: 1, why: 'A refractometer reads glycol concentration accurately for ethylene and propylene glycol.' },
    ],
    sources: ['astm-coolant', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Live engine systems', href: '#engine' }],
  },
];
