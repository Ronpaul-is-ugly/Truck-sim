// Mechanical fuel injection module: system basics, in-line piston pumps, VE axial distributor pumps, governors,
// timing and nozzles, and where mechanical injection is still used. ASE T2 Diesel Engines (fuel system).
// Pump figures come from the Bosch VE technical publication (bosch-ve) and are paraphrased, not copied. Always use
// the service information and test-stand data for the exact pump part number.
import type { Lesson } from './types';

const SIM = [{ label: 'Engine simulator', href: '#engine' }];

export const ENGINE_D: Lesson[] = [
  {
    id: 'fuel-mech-overview',
    area: 'engine',
    task: 'T2 Diesel Engines · Fuel System',
    title: 'Mechanical fuel injection: how it works',
    summary: 'Before electronic control, every diesel used a pump, governor and nozzles that metered and timed fuel entirely with cams, springs, ports and flyweights. This lesson covers the parts of a mechanical system, the jobs the pump must do, and the main pump families.',
    objectives: [
      'Trace fuel through the low-pressure and high-pressure sides of a mechanical system.',
      'List the four jobs of an injection pump: pressurize, meter, time and distribute.',
      'Compare in-line, distributor, unit pump and unit injector designs.',
      'Explain injection lag and why mechanical pumps advance timing with speed.',
    ],
    sections: [
      {
        h: 'The fuel circuit',
        fig: 'mech-fuel-flow',
        p: [
          'The low-pressure side starts at the tank. Fuel is drawn through a primary filter and water separator by a transfer (lift) pump, which may be a plunger pump on the injection pump camshaft, a diaphragm pump on the engine camshaft, or a vane pump inside a distributor pump. The transfer pump pushes fuel through the secondary (fine) filter to the injection pump gallery at a few bar. An overflow valve holds gallery pressure and returns excess fuel, which carries away heat and air bubbles, to the tank.',
          'The high-pressure side is inside the injection pump and the steel lines to each nozzle. The pump raises fuel to injection pressure only for the few degrees of crank rotation when that cylinder needs it. The pressure wave travels down the injection line, lifts the nozzle needle against its spring, and the fuel sprays into the cylinder. A small amount of fuel leaks past each nozzle needle to lubricate it and returns through leak-off lines.',
        ],
      },
      {
        h: 'Four jobs of the injection pump',
        p: [
          'Every injection pump, mechanical or electronic, has to do four things. It must pressurize fuel well above cylinder compression pressure so it atomizes. It must meter the right quantity for the load and speed, the same for every cylinder. It must time the start of injection relative to piston position and adjust that timing with speed. And it must distribute the fuel to the right cylinder in firing order.',
          'In a mechanical pump the cam lobe profile sets pressure and rate; a helix, port or control collar sets quantity; the pump drive phase and an advance mechanism set timing; and either one plunger per cylinder (in-line) or a rotating distributor (distributor pump) handles distribution. The governor, a set of flyweights balanced against springs, moves the fuel control to hold or limit engine speed.',
        ],
      },
      {
        h: 'Pump families',
        p: [
          'In-line (PE) pumps have one plunger and barrel per cylinder in a row, driven by their own camshaft. They are rugged, lubricated by engine oil, and were used on almost all medium and heavy diesels until the 1990s. Distributor pumps use one pumping element for all cylinders: the Bosch VE type has an axial plunger driven by a cam plate, and radial types (Stanadyne/Roosa Master DB, Lucas/Delphi DPA) use opposed plungers inside a cam ring. They are compact and cheaper, and were used on light trucks, cars, tractors and small industrial engines, usually up to six cylinders.',
          'Single-plunger (PF) pumps are driven by the engine camshaft, one per cylinder, and are used on small engines and on large locomotive and marine engines. Mechanical unit injectors combine pump and nozzle in one part in the cylinder head, operated by a camshaft and rocker; Detroit Diesel two-stroke engines used rack-controlled unit injectors, and Cummins used its own pressure-time (PT) system with cam-operated injectors on engines such as the NTC, L10 and N14.',
        ],
      },
      {
        h: 'Injection lag and timing',
        p: [
          'The start of pump delivery is not the start of injection. When the plunger closes the port, pressure builds and a wave travels down the line at about the speed of sound in diesel fuel (around 1,500 m/s per Bosch). Only when it reaches the nozzle and exceeds the opening pressure does injection begin. That delay is roughly constant in time, so at higher rpm it takes more crank degrees. The fuel then needs a short ignition delay before it burns. To keep combustion starting near the right crank angle, mechanical pumps use an automatic advance: a flyweight coupling on in-line pumps or a hydraulic piston on distributor pumps. Injection lines on an engine are all the same length so every cylinder sees the same lag.',
        ],
      },
    ],
    specs: [
      { item: 'Low-pressure supply', value: 'a few bar from the transfer pump' },
      { item: 'Pump camshaft speed (4-stroke)', value: 'half crankshaft speed' },
      { item: 'Pressure wave speed in fuel', value: '≈ 1,500 m/s' },
      { item: 'In-line pump peak pressure (Bosch P7100)', value: 'up to ≈ 1,200 bar at the nozzle' },
      { item: 'VE distributor pump', value: 'up to ≈ 1,200 bar DI / 350 bar IDI, 3–6 cylinders' },
    ],
    procedures: [
      {
        id: 'mech-bleed',
        title: 'Bleed air from a mechanical fuel system',
        purpose: 'Remove air after a filter change or running out of fuel.',
        tools: ['Line wrenches', 'Rags and a drain pan', 'Eye protection'],
        steps: [
          { text: 'Fill new filters with clean fuel if the maker allows, and make sure the tank has fuel.' },
          { text: 'Open the filter head bleed screw and work the hand primer until fuel flows with no bubbles; close it.' },
          { text: 'Bleed the injection pump inlet or gallery screw the same way.' },
          { text: 'If the engine will not start, crack two or three injector line nuts at the nozzles and crank in short bursts until fuel spurts out, then tighten them.', caution: 'Keep hands well away from escaping fuel at injector lines and never feel for a leak with your hand. High-pressure fuel can pierce skin.' },
          { text: 'Start the engine, check for leaks and clean up spilled fuel.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Hard starting after filter change, then runs rough', causes: ['Air in the pump or lines', 'Loose filter fitting drawing air'], checks: ['Bleed the system', 'Clear hose on the supply to look for bubbles'] },
      { symptom: 'Engine dies after running a while, restarts after sitting', causes: ['Plugged tank pickup or vent', 'Weak transfer pump', 'Plugged filter'], checks: ['Supply restriction test', 'Transfer pump pressure'] },
      { symptom: 'One cylinder misfires', causes: ['Nozzle sticking or dribbling', 'Cracked or loose injection line', 'Worn pumping element for that cylinder'], checks: ['Crack each line in turn at idle (from a safe distance)', 'Pop test the nozzle'] },
    ],
    terms: [
      { term: 'Transfer pump', def: 'Low-pressure pump that supplies fuel to the injection pump. Also called a lift or supply pump.' },
      { term: 'Injection lag', def: 'Delay between the start of pump delivery and the start of injection at the nozzle.' },
      { term: 'Leak-off', def: 'Fuel that lubricates the nozzle needle and returns to the tank.' },
      { term: 'Unit injector', def: 'Pump and nozzle combined in one part, driven by the engine camshaft.' },
      { term: 'PT system', def: 'Cummins pressure-time fuel system that meters by supply pressure and the time the metering orifice is open.' },
    ],
    quiz: [
      { q: 'Which is NOT one of the injection pump\'s jobs?', choices: ['Pressurize', 'Meter', 'Time', 'Filter water'], answer: 3, why: 'Filters and water separators do that; the pump pressurizes, meters, times and distributes.' },
      { q: 'Why does a mechanical pump advance timing as rpm rises?', choices: ['To reduce smoke at idle', 'Injection and ignition delays take more crank degrees at higher speed', 'To lower pump pressure', 'To cool the nozzles'], answer: 1, why: 'The lag is roughly fixed in time, so it covers more crank angle at high rpm.' },
      { q: 'A distributor pump differs from an in-line pump because it:', choices: ['Has a plunger for each cylinder', 'Uses one pumping element for all cylinders', 'Cannot be governed', 'Needs no nozzles'], answer: 1, why: 'One plunger or one set of plungers serves every cylinder through a distributor.' },
      { q: 'Why are injection lines on an engine the same length?', choices: ['Cheaper to make', 'So each cylinder has the same injection lag', 'To fit the valve cover', 'Required by EPA'], answer: 1, why: 'Different lengths would change timing from cylinder to cylinder.' },
      { q: 'Cummins engines such as the N14 used which mechanical system?', choices: ['Common rail', 'Pressure-time (PT)', 'VE distributor', 'HEUI'], answer: 1, why: 'Cummins PT used a PT pump and cam-operated injectors.' },
    ],
    sources: ['bosch-ve', 'ase-t', 'oem-pub', 'dieselnet'],
    sim: SIM,
  },
  {
    id: 'fuel-inline',
    area: 'engine',
    task: 'T2 Diesel Engines · Fuel System',
    title: 'In-line piston pumps',
    summary: 'The in-line plunger pump is the classic heavy-duty injection pump. This lesson explains how a plunger and helix meter fuel, how the delivery valve ends injection cleanly, how the rack and governor control it, and how these pumps are timed and serviced.',
    objectives: [
      'Explain port-and-helix metering and effective stroke.',
      'Describe the delivery valve and why it has a retraction collar.',
      'Describe how the rack, governor and boost compensator control fuel.',
      'Time an in-line pump to an engine and recognize common failures.',
    ],
    sections: [
      {
        h: 'Plunger, barrel and helix',
        fig: 'helix-metering',
        p: [
          'Each cylinder has a pumping element: a plunger lapped into a barrel to a clearance of a few microns, so the pair seals without rings and must always be replaced together. A roller tappet rides on the pump camshaft and pushes the plunger up; a spring returns it. The plunger always travels the same total stroke. What changes is how much of that stroke actually pumps fuel, the effective stroke.',
          'The barrel has one or two ports open to the fuel gallery. On the down stroke fuel fills the space above the plunger. As the plunger rises its top edge covers the port and pressure builds: this is port closing, the start of delivery. A vertical slot and a spiral groove, the helix, are machined into the plunger. When the helix uncovers the port, fuel spills back to the gallery and delivery ends. Rotating the plunger moves the helix relative to the port: turned one way, the helix uncovers the port late and the effective stroke is long (full fuel); turned the other way, it uncovers early (little fuel); with the vertical slot lined up with the port, nothing is pumped (stop).',
          'A lower helix gives a constant start of delivery and a variable end, the most common type. An upper helix varies the start of delivery with load, and some plungers have both. Some pumps have a start-retard groove that gives extra fuel and later timing for cold starting.',
        ],
      },
      {
        h: 'Rack and control',
        p: [
          'All the plungers are turned together by a toothed control rack (or a control rod with levers on larger pumps) that engages a gear or sleeve on each plunger. Moving the rack changes fuel for every cylinder at once. The rack is connected to the governor, never directly to the throttle: the throttle sets the governor spring, and the governor moves the rack. A full-load stop limits rack travel and sets maximum fuel; on many pumps this is a fuel plate or adjustable screw that is sealed at the factory.',
          'Turbocharged engines have a boost compensator (Bosch calls it LDA; Cummins called it the AFC, air-fuel control). It is a diaphragm that senses intake manifold pressure and limits rack travel until boost builds, which prevents black smoke during acceleration. Some pumps also have an altitude compensator that cuts fuel in thin air.',
        ],
      },
      {
        h: 'Delivery valve',
        p: [
          'A delivery valve sits on top of each barrel. It opens when pump pressure exceeds line pressure plus its spring. Below the valve face is a small piston, the retraction collar. When delivery ends and the valve drops, the collar enters its bore first and seals, and the rest of its travel pulls a small volume of fuel back out of the line. That drops line pressure quickly so the nozzle snaps shut without dribbling or a second injection, and it leaves the line at a steady residual pressure ready for the next stroke. A leaking or worn delivery valve causes hard starting (the line drains), smoke and uneven running. Some pumps also have a return-flow restriction or snubber valve to damp pressure waves.',
        ],
      },
      {
        h: 'Lubrication, drive and timing',
        p: [
          'In-line pumps are lubricated by engine oil, either from a feed line or by an oil level in the pump that must be checked at service. The pump is gear-driven from the engine timing gears at half crankshaft speed on four-stroke engines. Many larger pumps have a mechanical flyweight timing advance coupling on the drive.',
          'To time a pump, the engine is set to the specified degrees before top dead center on cylinder 1 compression, and the pump is set to port closing on its number 1 element. The traditional method is spill timing: with the delivery valve removed, fuel flows from the outlet until the plunger closes the port, and the point where flow stops marks port closing. Many newer pumps use a timing pin or a locking bolt instead, for example the Bosch P7100 on the Cummins 5.9 litre engine is locked at the correct position for installation. Follow the engine maker\'s method; a few degrees error changes power, smoke and emissions.',
        ],
      },
      {
        h: 'Where you meet them',
        p: [
          'The Bosch A, MW, P and P7100/P8500 families and similar pumps from Denso, Zexel and others were fitted to medium and heavy trucks, buses, tractors, construction equipment, generators and marine engines. A well-known example is the P7100 on the 1994 to 1998 Cummins 5.9 litre 12-valve engine in Dodge pickups and on 8.3 litre C-series engines. Bosch rates the P7100 for up to about 250 mm³ per stroke and 1,200 bar, up to 12 cylinders. Late versions of these pumps got an electronic rack actuator in place of the flyweight governor, a bridge to full electronic control.',
        ],
      },
    ],
    specs: [
      { item: 'Plunger stroke', value: 'fixed; quantity set by effective stroke' },
      { item: 'Start of delivery', value: 'port closing (lower helix: constant)' },
      { item: 'Lubrication', value: 'engine oil' },
      { item: 'Bosch P7100', value: '≈ 250 mm³/stroke, ≈ 1,200 bar, 4–12 cylinders' },
      { item: 'Pumping element', value: 'plunger and barrel are a matched pair' },
    ],
    procedures: [
      {
        id: 'inline-spill-timing',
        title: 'Spill-time an in-line pump (general method)',
        purpose: 'Find port closing on the number 1 element to check or set static timing.',
        tools: ['Timing pointer or degree wheel', 'Spill pipe (gooseneck)', 'Low-pressure fuel supply', 'Barring tool'],
        steps: [
          { text: 'Bar the engine to cylinder 1 compression stroke, a little before the specified timing mark.' },
          { text: 'Remove the number 1 delivery valve and spring and fit the spill pipe.', caution: 'Keep parts in a clean tray; the valve and seat are a matched set.' },
          { text: 'With low-pressure fuel supplied and the rack at full fuel, fuel flows from the spill pipe.' },
          { text: 'Bar the engine slowly forward until the flow slows to the maker\'s drip rate. That is port closing; read the crank angle.' },
          { text: 'If it is not within spec, loosen the pump drive and adjust, then recheck. Refit the delivery valve to its torque.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Black smoke on acceleration only', causes: ['Boost compensator (AFC/LDA) diaphragm torn or line leaking', 'Boost compensator adjusted too rich'], checks: ['Check the boost line and diaphragm', 'Compare boost with spec'] },
      { symptom: 'Engine will not shut off', causes: ['Rack stuck at fuel', 'Shutoff lever or solenoid not moving the rack'], checks: ['Shut off the air or fuel supply safely', 'Free and inspect the rack'] },
      { symptom: 'Engine oil level rising, oil thin', causes: ['Fuel leaking past plungers into the pump sump', 'Lift pump diaphragm leak'], checks: ['Fuel dilution in oil analysis', 'Pump test'] },
      { symptom: 'Hard start after sitting, normal when warm', causes: ['Leaking delivery valves draining lines', 'Worn elements'], checks: ['Bench test pump', 'Check for drain-back'] },
    ],
    terms: [
      { term: 'Helix', def: 'Spiral groove on the plunger that ends delivery when it uncovers the spill port.' },
      { term: 'Effective stroke', def: 'Part of the plunger stroke between port closing and spill that actually delivers fuel.' },
      { term: 'Control rack', def: 'Toothed bar that rotates all plungers together to change fuel quantity.' },
      { term: 'Retraction collar', def: 'Piston on the delivery valve that pulls fuel back from the line to stop dribble.' },
      { term: 'Port closing', def: 'Point when the plunger covers the inlet port and delivery begins; used for static timing.' },
      { term: 'AFC / LDA', def: 'Boost-sensing fuel limiter that prevents smoke until turbo boost builds.' },
    ],
    quiz: [
      { q: 'In a port-and-helix pump, fuel quantity is changed by:', choices: ['Changing plunger stroke', 'Rotating the plunger', 'Changing camshaft speed', 'Changing nozzle pressure'], answer: 1, why: 'Rotation moves the helix relative to the spill port, changing effective stroke.' },
      { q: 'With the vertical slot lined up with the spill port, the pump delivers:', choices: ['Full fuel', 'Half fuel', 'No fuel', 'Start fuel'], answer: 2, why: 'The port is never closed by solid plunger, so no pressure builds: that is the stop position.' },
      { q: 'What does the delivery valve retraction collar do?', choices: ['Raises line pressure', 'Pulls a small volume from the line so the nozzle closes sharply', 'Lubricates the plunger', 'Sets timing'], answer: 1, why: 'Lowering line pressure ends injection cleanly and prevents dribble.' },
      { q: 'In-line injection pumps are usually lubricated by:', choices: ['Diesel fuel only', 'Engine oil', 'Grease', 'Transmission fluid'], answer: 1, why: 'They use engine oil, unlike fuel-lubricated distributor pumps.' },
      { q: 'Spill timing finds:', choices: ['End of injection', 'Port closing on number 1', 'Nozzle opening pressure', 'Governor cut-off speed'], answer: 1, why: 'Fuel stops spilling at the moment the plunger covers the port.' },
    ],
    sources: ['bosch-ve', 'ase-t', 'oem-pub'],
    sim: SIM,
  },
  {
    id: 'fuel-ve',
    area: 'engine',
    task: 'T2 Diesel Engines · Fuel System',
    title: 'VE axial-piston distributor pumps',
    summary: 'The Bosch VE pump pressurizes, meters, times and distributes fuel for every cylinder with one plunger that both rotates and reciprocates. This lesson walks through its supply stage, high-pressure stage, control collar, timing device and add-on modules.',
    objectives: [
      'Describe the vane supply pump, pressure-control valve and overflow restriction.',
      'Explain how the cam plate and roller ring drive the distributor plunger.',
      'Explain how the control collar meters fuel and the timing device advances delivery.',
      'Identify common add-on modules and failure causes.',
    ],
    sections: [
      {
        h: 'Supply stage',
        fig: 've-pump',
        p: [
          'A vane-type supply pump sits on the drive shaft inside the pump housing. It draws fuel from the tank through the filter and fills the pump interior. Its output rises with speed, and a spring-loaded pressure-control valve returns some of it to the suction side, so the interior pressure rises in a controlled way as rpm rises. That speed-dependent pressure is used later to drive the timing device. An overflow restriction screwed into the governor cover lets a steady flow return to the tank, carrying away heat and air.',
          'Because the whole pump is filled with and lubricated by diesel fuel, fuel quality matters more than with an oil-lubricated in-line pump. Water, dirt or fuel with poor lubricity scuffs the plunger, cam plate and rollers. The fuel filter on these systems has a water separator that must be drained.',
        ],
      },
      {
        h: 'High-pressure stage',
        p: [
          'The drive shaft turns a cam plate through a yoke coupling. The face of the cam plate has one lobe per cylinder and rides on rollers held in a roller ring. Springs hold the cam plate against the rollers, so as it turns, the lobes lift and drop it: the plunger fixed to the cam plate both rotates and moves back and forth. On a four-cylinder pump it makes four strokes per revolution.',
          'On the return stroke the plunger uncovers an inlet passage and fuel fills the high-pressure chamber in the distributor head. As it turns, a metering slot closes the inlet and a distributor slot lines up with the outlet passage to one cylinder. The plunger then moves forward and pressurizes the fuel, which opens that cylinder\'s delivery valve and goes to the nozzle. On the next stroke the distributor slot lines up with the next outlet, in firing order. The plunger, bushing and control collar are lapped together, so the distributor head is replaced only as a complete assembly. The cam plate profile is made for each engine and is not interchangeable.',
        ],
      },
      {
        h: 'Metering with the control collar',
        p: [
          'A cross drilling (cutoff bore) in the plunger is covered by a sliding control collar during the pumping stroke. When the plunger has moved far enough for the bore to come out from under the collar, fuel spills into the pump interior and delivery ends. Moving the collar toward the head lets the bore escape sooner: less fuel. Moving it the other way: more fuel. The governor linkage positions the collar. This is the same idea as the in-line pump helix: a fixed stroke with a variable effective stroke.',
        ],
      },
      {
        h: 'Governor and timing device',
        p: [
          'A small flyweight governor driven from the drive shaft pushes on a lever assembly against the governor spring set by the speed control (throttle) lever. VE pumps come with either a variable-speed governor (holds any set speed, common on tractors and equipment) or a min-max governor (controls idle and maximum speed only, with the pedal acting directly on fuel in between, common on road vehicles). Starting extra fuel is given by a start lever and spring that let the collar sit at its full-fuel position until the engine starts.',
          'The hydraulic timing device is a spring-loaded piston across the bottom of the pump connected to the roller ring. Interior pressure rises with speed and pushes the piston against its spring, rotating the roller ring against the direction of rotation, so the lobes meet the rollers earlier and delivery advances. Static timing is set by rotating the whole pump on its mounting, checked with a dial indicator in the plug on the back of the head measuring plunger lift from bottom dead center.',
        ],
      },
      {
        h: 'Add-on modules',
        p: [
          'VE pumps are built from modules matched to each engine: a boost compensator (LDA) that limits full-load fuel until boost builds; an altitude compensator; a load-dependent start of delivery; a cold-start accelerator (KSB) that advances timing when cold; a hydraulically controlled torque control; and an electric shutoff valve (ELAB), a solenoid that closes the inlet passage to stop the engine. A dead shutoff solenoid is a common reason an engine cranks but will not start. Later versions added electronic control (VE-EDC) with an electric actuator moving the control collar, and then solenoid-valve control (VE-MV), the bridge to the electronic pumps that followed.',
        ],
      },
    ],
    specs: [
      { item: 'Cylinders served', value: '3–6 (one plunger for all)' },
      { item: 'Plunger strokes per revolution', value: 'equal to the number of cylinders' },
      { item: 'Max nozzle pressure (Bosch VE)', value: '≈ 1,200 bar DI / 350 bar IDI' },
      { item: 'Max speed (Bosch VE)', value: '≈ 4,500 rpm' },
      { item: 'Lubrication', value: 'diesel fuel' },
    ],
    procedures: [
      {
        id: 've-static-timing',
        title: 'Check VE pump static timing with a dial indicator',
        purpose: 'Confirm plunger lift at the engine\'s timing mark.',
        tools: ['Dial indicator with VE adapter', 'Barring tool', 'New sealing washer'],
        steps: [
          { text: 'Set cylinder 1 at top dead center compression and confirm the timing marks.' },
          { text: 'Remove the central plug on the back of the distributor head and fit the dial indicator adapter.', caution: 'Clean around the plug first; dirt in the head damages the plunger.' },
          { text: 'Bar the engine backward until the indicator stops moving (plunger at bottom), and zero the gauge.' },
          { text: 'Bar forward to the specified timing mark and read the plunger lift. Compare with the engine maker\'s spec, typically about 1 mm.' },
          { text: 'If out of spec, loosen the pump mounting nuts, rotate the pump body until the reading is correct, tighten and recheck. Refit the plug with a new washer.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Cranks but will not start, no fuel at nozzles', causes: ['Shutoff solenoid (ELAB) not opening', 'No supply fuel', 'Seized pump'], checks: ['Listen for a click and check voltage at the solenoid', 'Supply restriction and filter'] },
      { symptom: 'Timing does not advance, sluggish at speed', causes: ['Timing piston sticking', 'Low interior pressure (worn vane pump, pressure valve)'], checks: ['Timing light or advance test on the stand', 'Interior pressure test'] },
      { symptom: 'Pump seized or scored after water in fuel', causes: ['Water or poor-lubricity fuel'], checks: ['Drain separator', 'Inspect fuel', 'Replace or rebuild pump and clean system'] },
      { symptom: 'Fuel leaking from pump top', causes: ['Governor cover or throttle shaft seal leak'], checks: ['Reseal the cover and shaft'] },
    ],
    terms: [
      { term: 'Cam plate', def: 'Disc with one lobe per cylinder that rides on rollers and drives the VE plunger.' },
      { term: 'Roller ring', def: 'Ring holding the rollers; rotating it changes timing.' },
      { term: 'Control collar', def: 'Sliding sleeve on the VE plunger that ends delivery when the cutoff bore is uncovered.' },
      { term: 'ELAB', def: 'Electric shutoff valve on a VE pump that stops fuel to stop the engine.' },
      { term: 'KSB', def: 'Cold-start accelerator that advances timing when the engine is cold.' },
    ],
    quiz: [
      { q: 'How many strokes does a VE plunger make per revolution on a 4-cylinder pump?', choices: ['1', '2', '4', '8'], answer: 2, why: 'One stroke per cylinder per revolution.' },
      { q: 'What ends delivery in a VE pump?', choices: ['The helix', 'The cutoff bore leaving the control collar', 'The nozzle spring', 'The overflow valve'], answer: 1, why: 'Once the bore leaves the collar, pressure spills to the pump interior.' },
      { q: 'The VE timing device is moved by:', choices: ['Engine oil pressure', 'Pump interior fuel pressure that rises with speed', 'A vacuum diaphragm', 'The throttle cable'], answer: 1, why: 'Interior pressure pushes the timing piston against its spring.' },
      { q: 'Why is fuel quality critical for a VE pump?', choices: ['It is lubricated by fuel', 'It has no filter', 'It runs on gasoline', 'It uses oil only'], answer: 0, why: 'Water or low-lubricity fuel scores the internal parts.' },
      { q: 'An engine cranks but gets no fuel, and the pump does not click with the key on. Check first:', choices: ['Nozzle pressure', 'The shutoff solenoid', 'Valve lash', 'Turbo boost'], answer: 1, why: 'A failed ELAB keeps the inlet closed.' },
    ],
    sources: ['bosch-ve', 'ase-t', 'oem-pub'],
    sim: SIM,
  },
  {
    id: 'fuel-gov-nozzle',
    area: 'engine',
    task: 'T2 Diesel Engines · Fuel System',
    title: 'Governors, nozzles and pump testing',
    summary: 'The mechanical governor decides how much fuel the engine gets, and the nozzle decides how well it burns. This lesson covers governor types and adjustment, nozzle types and pop testing, and how pumps are calibrated on a test stand.',
    objectives: [
      'Explain how a flyweight governor balances spring force against speed.',
      'Compare min-max and variable-speed governors and define droop.',
      'Pop test a nozzle for opening pressure, leakage and spray.',
      'Describe what a pump calibration on a test stand checks.',
    ],
    sections: [
      {
        h: 'How a governor works',
        p: [
          'A diesel has no throttle plate, so without a governor it would race to destruction when load is removed, or stall at idle. In a mechanical governor, flyweights spin with the pump shaft and swing outward with speed. Their force acts through a sliding sleeve and lever against a spring. The throttle lever does not move the fuel control directly; it changes the spring tension. When the engine slows under load, flyweight force drops, the spring wins and fuel increases. When speed rises, flyweights win and fuel decreases.',
          'Every mechanical governor limits maximum speed. Beyond rated speed, the governor pulls fuel back until the engine reaches high idle (maximum no-load speed). Governors also control low idle, provide extra fuel for starting and often shape the torque curve with a torque control spring that adds fuel as speed falls from rated speed.',
        ],
      },
      {
        h: 'Governor types and droop',
        p: [
          'A min-max (limiting speed) governor controls only idle and maximum speed; in between, the pedal sets fuel directly, which gives a car-like feel. Road vehicles usually use this type. A variable-speed (all-speed) governor holds whatever speed the lever is set to, adding fuel as load comes on, which suits tractors, construction machines and PTO work. A constant-speed governor holds one speed for generators.',
          'Droop is the drop in speed from no load to full load at a fixed lever setting, or the rise when load is removed. It is usually stated as a percentage of rated speed. Some droop makes the governor stable; zero droop (isochronous) is needed for generators that must hold frequency, and on mechanical systems this needs special governors. A governor that hunts (speed surges up and down) is often caused by sticking linkage, worn flyweight parts, air in the fuel or uneven cylinders.',
        ],
      },
      {
        h: 'Nozzles',
        p: [
          'Pintle nozzles have a needle with a shaped tip that projects through a single hole and spray a hollow cone. They are used on indirect-injection (prechamber and swirl chamber) engines, open at lower pressures and stay cleaner. Hole-type nozzles have several small spray holes and are used on direct-injection engines where the spray must reach across the bowl in the piston. Opening pressure is set by a spring and shims or an adjusting screw in the nozzle holder. Two-spring holders open in two stages to give a small first injection, which makes combustion quieter.',
          'Signs of a bad nozzle: dribbling after injection (smoke, carbon and piston damage), low opening pressure (early injection, knock), a stuck-open needle (heavy smoke, washing the cylinder), or plugged holes (low power, uneven running).',
        ],
      },
      {
        h: 'Pump testing and calibration',
        p: [
          'Injection pumps are tested and calibrated on a pump test stand by specialist fuel injection shops. The stand drives the pump at set speeds, supplies fuel at controlled temperature and pressure, and collects each outlet\'s delivery through calibrated test nozzles into graduated tubes or electronic flow meters. Technicians check delivery at full load, idle and start, balance between cylinders, governor cut-in and cut-off speeds, timing advance, boost compensator action and interior pressure, against the data sheet for that pump part number. In the shop, a technician removes and installs pumps, sets static timing and adjusts idle; internal calibration and fuel settings are not field adjustments.',
        ],
      },
    ],
    specs: [
      { item: 'High idle', value: 'max no-load speed set by the governor' },
      { item: 'Droop', value: 'speed change from full load to no load, % of rated speed' },
      { item: 'Pintle nozzle', value: 'indirect injection, hollow cone, lower opening pressure' },
      { item: 'Hole nozzle', value: 'direct injection, multiple spray holes, higher opening pressure' },
      { item: 'Nozzle seat test (typical)', value: 'no drip holding just below opening pressure for the maker\'s time' },
    ],
    procedures: [
      {
        id: 'nozzle-pop-test',
        title: 'Pop test a mechanical injection nozzle',
        purpose: 'Check opening pressure, seat sealing and spray pattern.',
        tools: ['Nozzle tester with test oil', 'Spray containment box', 'Clean shop towels', 'Eye protection and gloves'],
        steps: [
          { text: 'Fit the nozzle to the tester with the spray pointing into the containment box.', caution: 'Never put any part of your body near the spray. Fuel at nozzle pressure can inject into skin; this is a medical emergency even if it looks small.' },
          { text: 'With the gauge isolated, pump a few quick strokes to flush the nozzle.' },
          { text: 'Open the gauge and press slowly until the nozzle opens. Read the opening pressure and compare with spec.' },
          { text: 'Hold pressure just below opening for the specified time. The tip must stay dry; a drip means a leaking seat.' },
          { text: 'Pump at the specified rate and check the spray is fine, even from every hole, and the nozzle chatters. Reshim or replace as needed.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Engine hunts at idle', causes: ['Sticking governor linkage', 'Air in fuel', 'Low idle set too low', 'One weak cylinder'], checks: ['Bleed system', 'Check linkage', 'Cylinder cut-out test'] },
      { symptom: 'Engine overspeeds when load drops', causes: ['Governor fault or tampering', 'Engine fed oil or fuel from another source'], checks: ['Stop the engine safely (shut off air if needed)', 'Bench test governor'] },
      { symptom: 'Knock and white smoke on one cylinder', causes: ['Nozzle opening pressure low', 'Dribbling nozzle'], checks: ['Pop test that nozzle'] },
    ],
    terms: [
      { term: 'Flyweights', def: 'Spinning weights whose outward force measures engine speed in a mechanical governor.' },
      { term: 'Droop', def: 'Speed change between full load and no load at one lever setting.' },
      { term: 'Isochronous', def: 'Governing with zero droop, holding exactly the same speed at any load.' },
      { term: 'Pintle nozzle', def: 'Single-hole nozzle with a shaped needle tip, used on indirect injection engines.' },
      { term: 'Opening pressure', def: 'Pressure at which the nozzle needle lifts and injection starts.' },
    ],
    quiz: [
      { q: 'In a mechanical governor, the throttle lever changes:', choices: ['Flyweight mass', 'Governor spring tension', 'Nozzle pressure', 'Pump timing'], answer: 1, why: 'Spring tension sets the speed the flyweights balance at.' },
      { q: 'Which governor suits a tractor doing PTO work?', choices: ['Min-max', 'Variable-speed', 'None', 'Overspeed only'], answer: 1, why: 'It holds a set speed as load changes.' },
      { q: 'Hole-type nozzles are used on:', choices: ['Indirect injection engines', 'Direct injection engines', 'Gasoline engines', 'Only generators'], answer: 1, why: 'Multiple holes spread fuel across an open combustion bowl.' },
      { q: 'A nozzle that drips when held just below opening pressure has:', choices: ['A leaking seat', 'Correct operation', 'High opening pressure', 'A plugged hole'], answer: 0, why: 'The needle is not sealing on its seat.' },
      { q: 'Zero-droop governing is called:', choices: ['Hunting', 'Isochronous', 'High idle', 'Torque control'], answer: 1, why: 'Isochronous means the same speed at every load.' },
    ],
    sources: ['bosch-ve', 'ase-t', 'osha-1910', 'oem-pub'],
    sim: SIM,
  },
  {
    id: 'fuel-mech-today',
    area: 'engine',
    task: 'T2 Diesel Engines · Fuel System',
    title: 'Mechanical injection in today\'s diesel market',
    summary: 'New on-highway trucks have not used mechanical injection for decades, yet technicians still meet these pumps every week. This lesson explains why emissions rules ended mechanical injection on new trucks, where it is still built and used, and the legal and practical rules for working on it.',
    objectives: [
      'Explain why emissions standards moved engines to electronic, high-pressure injection.',
      'Name the markets where mechanical injection is still built or common.',
      'Apply the anti-tampering rules when servicing certified engines.',
      'Decide when to repair, rebuild or replace a mechanical pump.',
    ],
    sections: [
      {
        h: 'Why new trucks went electronic',
        fig: 'emissions-timeline',
        p: [
          'Mechanical pumps can only change timing and quantity in simple ways tied to speed, boost and lever position. As US EPA heavy-duty limits on NOx and particulate matter tightened through the 1990s, makers needed precise timing at every speed and load, higher injection pressure for fine spray, and later multiple injections per cycle. Electronic unit injectors, electronic unit pumps and finally common rail systems controlled by an ECM did that. By the 2007 and 2010 standards, which require diesel particulate filters and SCR (40 CFR Part 86 and Part 1036), engines also need the sensors and controls to run aftertreatment, which a mechanical pump cannot do. No new US on-highway truck engine has used mechanical injection for many years.',
        ],
      },
      {
        h: 'Where mechanical injection is still used',
        p: [
          'In service: older trucks, buses, tractors, construction and farm machines, generators, boats and military vehicles built before the electronic changeover. Engines like the Cummins B and C series with Bosch VE or P7100 pumps, Detroit two-strokes, Caterpillar 3406B and 3208, and Cummins PT engines are still working, and many are kept because they are simple to repair without software.',
          'Built new: small non-road engines. Under the EPA Tier 4 non-road rules (40 CFR Part 1039), engines below 19 kW (25 hp) can meet their limits without a particulate filter, and many small Kubota, Yanmar and similar engines in mowers, compact equipment and generator sets still use mechanical in-line or single-plunger pumps, sometimes with an electronic governor actuator added. Emergency standby stationary engines have their own, less strict rules (40 CFR Part 60 Subpart IIII). Outside the US and Europe, some markets with older emission standards or no standards still take new vehicles and engines with mechanical distributor or in-line pumps, because they tolerate poor fuel and are easy to service.',
          'Large and specialty engines: PF single-plunger pumps and mechanical unit injectors are found on older locomotive, marine and industrial engines, and some can burn heavy fuel oils.',
        ],
      },
      {
        h: 'Tampering rules',
        p: [
          'The Clean Air Act prohibits removing or making inoperative any emission-related part or design element on a certified vehicle or engine, and selling parts that do so. On a mechanical engine that includes the fuel plate or full-load stop setting, the boost compensator (AFC/LDA), timing and governor settings, and seals placed on the pump. Turning up fuel or advancing timing beyond spec on a certified engine is tampering and also raises exhaust temperature and smoke. Restore settings to the original pump data, and record what was done. EPA\'s tampering policy explains how it enforces these rules.',
        ],
      },
      {
        h: 'Repair, rebuild or replace',
        p: [
          'The field technician\'s job with mechanical injection is diagnosis, removal and installation, timing and basic adjustments: supply system checks, bleeding, nozzle testing, idle and high-idle checks, and shutoff and boost-compensator checks. When the pump itself is worn (low delivery, poor balance, leaks, seized parts), it goes to a fuel injection specialist for a calibrated rebuild to its part-number data, or is exchanged for a rebuilt unit. Always flush the fuel system and replace filters after a pump failure caused by water or dirt, or the new pump will fail too. Record the pump and governor part numbers and settings before removal; they are needed to order and calibrate the right unit.',
        ],
      },
    ],
    specs: [
      { item: 'Non-road small engines', value: '< 19 kW (25 hp): Tier 4 met without a DPF; mechanical pumps still common' },
      { item: 'On-highway 2007/2010+', value: 'DPF and SCR; electronic injection required in practice' },
      { item: 'Tampering', value: 'Clean Air Act prohibits removing or defeating emission controls' },
    ],
    procedures: [
      {
        id: 'mech-pump-remove',
        title: 'Remove and install a mechanical injection pump',
        purpose: 'Replace a pump without losing timing.',
        tools: ['Line wrenches', 'Caps and plugs', 'Barring tool', 'Pump puller if required', 'Torque wrench'],
        steps: [
          { text: 'Record pump and governor part numbers and settings, and clean the area thoroughly.' },
          { text: 'Set cylinder 1 at the timing position and lock the pump or mark the drive and pump flange as the maker specifies.' },
          { text: 'Remove injection lines and cap every opening immediately.', caution: 'Dirt entering the pump or lines will damage the new or rebuilt parts.' },
          { text: 'Remove the drive gear nut and pull the pump if needed; remove the pump.' },
          { text: 'Install the replacement at the same timing position, torque fasteners, refit lines, bleed, start and check idle, high idle and leaks.' },
        ],
      },
    ],
    faults: [
      { symptom: 'New pump fails soon after installation', causes: ['Contaminated fuel or tank not cleaned', 'Wrong pump calibration', 'Timing set wrong'], checks: ['Fuel sample', 'Part number match', 'Static timing'] },
      { symptom: 'Excess black smoke and high exhaust temperature after "tuning"', causes: ['Fuel setting or boost compensator altered'], checks: ['Restore to pump data', 'Check seals'] },
    ],
    terms: [
      { term: 'Tampering', def: 'Removing or defeating an emission control on a certified engine or vehicle.' },
      { term: 'Tier 4', def: 'Current EPA emission standards for non-road diesel engines.' },
      { term: 'Glider kit', def: 'New truck body and chassis built around an older or rebuilt engine and transmission; EPA limits their engines.' },
      { term: 'Pump data sheet', def: 'Test-stand settings for a specific pump part number.' },
    ],
    quiz: [
      { q: 'Why do new on-highway trucks use electronic injection?', choices: ['It is cheaper', 'Precise timing, high pressure and aftertreatment control are needed for emissions limits', 'Mechanical pumps are banned from all engines', 'Electronic pumps last longer always'], answer: 1, why: 'Tight NOx and PM limits require control a mechanical pump cannot give.' },
      { q: 'Where are new mechanical pumps still common in the US?', choices: ['New Class 8 trucks', 'Small non-road engines under 19 kW', 'All new pickups', 'Nowhere'], answer: 1, why: 'Those engines can meet Tier 4 without a filter and often use mechanical pumps.' },
      { q: 'Turning up the fuel plate on a certified engine is:', choices: ['Routine maintenance', 'Tampering under the Clean Air Act', 'Required for altitude', 'A warranty repair'], answer: 1, why: 'It defeats an emission-related setting.' },
      { q: 'After a pump failure caused by water, you should:', choices: ['Only replace the pump', 'Flush the fuel system and replace filters too', 'Add more fuel', 'Raise idle'], answer: 1, why: 'Otherwise the replacement pump is contaminated and fails.' },
    ],
    sources: ['bosch-ve', 'epa-86', 'epa-1036', 'epa-1039', 'epa-tamper', 'oem-pub'],
    sim: SIM,
  },
];
