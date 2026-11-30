// Brakes: air supply and service system, foundation brakes, valves and dual circuits, spring/parking brakes,
// hydraulic brakes, ABS/ATC/ESC and wheel ends. ASE Brakes content areas A–D. Regulatory numbers are from
// 49 CFR 393, FMVSS 121/136 and the model CDL manual; check the current eCFR text before relying on them.
import type { Lesson } from './types';

export const BRAKES: Lesson[] = [
  {
    id: 'brk-air-supply',
    area: 'brakes',
    task: 'Brakes · A. Air Brakes · 1. General / 2. Air Supply and Service Systems',
    title: 'Air supply: compressor, governor, dryer and tanks',
    summary: 'Every air brake starts with clean, dry, regulated air. This lesson follows air from the compressor to the reservoirs and covers the tests every technician and driver must know.',
    objectives: [
      'Trace air from the compressor through the governor, dryer, supply tank, check valves and primary/secondary reservoirs.',
      'State typical governor cut-in and cut-out pressures, safety valve setting and low-pressure warning point.',
      'Explain air dryer operation, purge cycle and desiccant cartridge service.',
      'Perform build-up, governor, leakage and low-pressure warning tests.',
      'Diagnose oil carry-over, slow build-up and moisture in the system.',
    ],
    sections: [
      {
        h: 'Compressor and governor',
        p: [
          'The air compressor is a one- or two-cylinder piston pump driven by the engine gear train. It is lubricated and usually cooled by the engine and takes its intake air from the engine intake (often after the turbo on current engines). It runs whenever the engine runs, but only compresses (loads) when the governor tells it to; in unloaded mode the unloader mechanism holds the intake valves open or a valve vents the head so it pumps no air.',
          'The governor watches supply reservoir pressure. When pressure reaches cut-out (typically about 120–135 psi, commonly around 125 psi), it sends an air signal to the compressor unloader and the dryer purge valve. When pressure falls to cut-in (typically about 100–105 psi; the difference is usually about 20–25 psi), the signal is exhausted and the compressor pumps again. A safety (pop-off) valve on the supply tank, usually set at 150 psi, protects the system if the governor fails.',
        ],
      },
      {
        h: 'Air dryer',
        p: [
          'Hot compressed air carries water vapor and some oil. Water in the system freezes in valves in winter, corrodes components and washes out lubricants. The air dryer cools the air and passes it through a desiccant cartridge that adsorbs moisture and an oil coalescing filter. When the governor cuts out, the dryer purges: a purge valve opens and a small volume of dry air from a purge tank (or the supply tank) flows backward through the desiccant to regenerate it, blowing the collected water and oil out with a pop. A heater in the purge valve keeps it from freezing.',
          'Desiccant cartridges are replaced on a schedule (often annually or by mileage) or when water appears in the tanks. Oil in the dryer or tanks points to compressor oil carry-over (worn rings, restricted intake, high discharge temperature or too much duty cycle from a leak). A small amount of oily mist is normal; oil collecting in tanks or valves is not.',
        ],
      },
      {
        h: 'Reservoirs and check valves',
        fig: 'air-dual',
        p: [
          'Air goes from the dryer to the supply (wet) tank, then through one-way check valves to the primary reservoir (usually feeding the rear axle service brakes) and the secondary reservoir (usually feeding the front axle). Because of the check valves, a leak in one circuit cannot drain the other. A pressure protection valve keeps accessories (seats, suspension, horns) from drawing the brake tanks below a set pressure.',
          'Reservoirs are drained daily on trucks without automatic drain valves; drain them completely by opening the valve until air stops and no more water comes out. Dash gauges show primary and secondary pressure. A low-pressure warning (light and buzzer) must come on before supply pressure falls below 60 psi (or half of governor cut-out on older vehicles).',
          'FMVSS 121 sets requirements for new vehicles such as reservoir capacity, build-up time and warning devices. 49 CFR 393.50 and 393.51 cover reservoirs and warning devices for vehicles in service.',
        ],
      },
      {
        h: 'Standard air brake checks',
        p: [
          'These are the same checks taught in the CDL air brake test and done by technicians at every brake inspection. Build-up: with the engine at operating rpm, pressure should rise from 85 to 100 psi within about 45 seconds on a dual air system (vehicles with larger reservoirs may take longer; see the maker\'s spec). Governor: note cut-out and, while fanning the brakes, cut-in. Leakage, engine off, brakes released: no more than 2 psi in one minute on a single vehicle or 3 psi on a combination. Leakage, full brake application held: no more than 3 psi in one minute single or 4 psi combination, after the initial drop. Low-pressure warning: fan the brakes; the warning must operate at or above 60 psi. Spring brakes: continue fanning; the parking brake valve (yellow knob) should pop out, and the spring brakes apply, typically between 20 and 45 psi.',
        ],
      },
    ],
    specs: [
      { item: 'Governor cut-out', value: 'typically ≈ 120–135 psi (commonly 125)' },
      { item: 'Governor cut-in', value: 'typically ≈ 100–105 psi' },
      { item: 'Safety valve', value: 'usually 150 psi' },
      { item: 'Build-up (dual system)', value: '85 → 100 psi in ≤ 45 s (typical CDL check)' },
      { item: 'Leakage, brakes released', value: '≤ 2 psi/min single, ≤ 3 psi/min combination' },
      { item: 'Leakage, brakes applied', value: '≤ 3 psi/min single, ≤ 4 psi/min combination' },
      { item: 'Low-pressure warning', value: 'on at or above 60 psi' },
      { item: 'Spring brake / PP valve pop-out', value: 'typically 20–45 psi' },
    ],
    procedures: [
      {
        id: 'air-check',
        title: 'Air system performance check',
        purpose: 'Verify build-up, governor settings, leakage and warning devices.',
        tools: ['Accurate test gauge (or verified dash gauges)', 'Wheel chocks', 'Watch'],
        steps: [
          { text: 'Chock the wheels. Drain tanks to zero so the test starts from empty.', caution: 'Spring brakes will apply when air is drained; make sure the truck is chocked.' },
          { text: 'Start the engine and run at fast idle or the speed the maker specifies. Time the build-up from 85 to 100 psi.' },
          { text: 'Let pressure build to cut-out; record the reading and listen for the dryer purge.' },
          { text: 'With the engine off and parking brakes released (if chocked) watch the gauges for one minute: released leakage.' },
          { text: 'Make and hold a full brake application (block the pedal). After the initial drop, watch for one minute: applied leakage.' },
          { text: 'Key on, fan the brake pedal to lower pressure. Record when the low-air warning comes on and when the parking brake knob pops out.' },
          { text: 'Restart the engine, fan the brakes and record governor cut-in.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Slow air build-up', causes: ['Leak in the system', 'Worn compressor or restricted intake', 'Stuck-open unloader', 'Dryer purge valve leaking', 'Restricted discharge line (carbon)'], checks: ['Leak test with soapy water', 'Listen at dryer exhaust while building', 'Inspect discharge line for carbon'] },
      { symptom: 'Water in tanks', causes: ['Desiccant saturated', 'Dryer purge not working', 'Dryer bypassed'], checks: ['Check purge at cut-out', 'Replace cartridge', 'Check governor signal line to dryer'] },
      { symptom: 'Oil in tanks and valves', causes: ['Compressor carry-over (worn, high duty cycle, high discharge temperature)', 'Restricted compressor intake'], checks: ['Duty cycle (leaks causing constant pumping)', 'Discharge line temperature and length', 'Compressor condition'] },
      { symptom: 'Safety valve pops off', causes: ['Governor not cutting out', 'Unloader stuck', 'Blocked governor signal line'], checks: ['Governor cut-out test', 'Signal line and unloader'] },
    ],
    terms: [
      { term: 'Cut-out / cut-in', def: 'Pressures at which the governor unloads and reloads the compressor.' },
      { term: 'Unloader', def: 'Device that stops the compressor from pumping when signaled by the governor.' },
      { term: 'Desiccant', def: 'Drying agent in the air dryer cartridge that adsorbs water vapor.' },
      { term: 'Purge', def: 'Backflow of dry air through the desiccant to regenerate it, exhausted through the dryer.' },
      { term: 'Pressure protection valve', def: 'Closes to keep accessory circuits from drawing the brake reservoirs below a set pressure.' },
    ],
    quiz: [
      { q: 'What controls when the compressor stops pumping air?', choices: ['The safety valve', 'The governor', 'The dryer', 'The relay valve'], answer: 1, why: 'At cut-out the governor signals the unloader and the dryer purge valve.' },
      { q: 'The low-air warning must come on before pressure falls below:', choices: ['20 psi', '45 psi', '60 psi', '100 psi'], answer: 2, why: 'The warning must activate at or above 60 psi.' },
      { q: 'With the engine off and brakes released, a combination vehicle may lose no more than:', choices: ['1 psi/min', '2 psi/min', '3 psi/min', '5 psi/min'], answer: 2, why: '3 psi per minute for combinations (2 for a single vehicle).' },
      { q: 'Why do primary and secondary reservoirs have check valves?', choices: ['To raise pressure', 'So a leak in one circuit cannot drain the other', 'To filter oil', 'To warm the air'], answer: 1, why: 'Check valves isolate the circuits for dual-system redundancy.' },
      { q: 'Oil collecting in the air tanks most likely comes from:', choices: ['The air dryer', 'Compressor oil carry-over', 'The governor', 'Brake chambers'], answer: 1, why: 'The compressor is engine-lubricated; worn or overworked compressors pass oil.' },
      { q: 'A safety valve on the supply tank is typically set at about:', choices: ['60 psi', '100 psi', '150 psi', '250 psi'], answer: 2, why: 'Typically 150 psi, above governor cut-out.' },
    ],
    sources: ['fmvss-121', 'cfr-393', 'nhtsa-cdl', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Air brakes simulator', href: '#air' }],
  },
  {
    id: 'brk-valves',
    area: 'brakes',
    task: 'Brakes · A. Air Brakes · 2. Air Supply and Service Systems',
    title: 'Service brake valves and dual circuits',
    summary: 'How the foot valve, relay valves, quick release valves, tractor protection system and trailer connections deliver an application to every chamber quickly and evenly.',
    objectives: [
      'Explain the dual (primary/secondary) foot brake valve and which axles each circuit feeds.',
      'Describe relay, quick release, ratio and inversion valves and why they are used.',
      'Explain the tractor protection valve, trailer supply (red) and service (blue) lines and the trailer emergency function.',
      'Measure application and release timing problems and find a sticking valve.',
    ],
    sections: [
      {
        h: 'Dual foot valve',
        p: [
          'The foot brake valve (treadle valve) is a graduating valve: the harder the driver pushes, the higher the delivered pressure, up to full reservoir pressure. It has two sections. The primary section, fed by the primary reservoir, usually delivers to the rear (drive) axles; the secondary section, fed by the secondary reservoir, usually delivers to the front axle. If one circuit loses air, the other still brakes. In normal operation the secondary section is operated by the primary piston\'s air pressure, so both sections apply together.',
        ],
      },
      {
        h: 'Relay and quick release valves',
        p: [
          'Running a large volume of air from the foot valve all the way to the rear chambers would be slow. A relay valve near the rear axles is fed directly by a reservoir; a small control signal from the foot valve opens it, and it delivers air to the chambers at the same pressure as the signal, quickly. When the signal is released it exhausts the chambers right there, so the brakes release fast. Quick release valves near the front chambers do the same for exhausting.',
          'Other valves shape the application: a front axle ratio (limiting) valve reduced front pressure on light applications on older trucks (rarely used now); a double check valve selects the higher of two supplies (for example, to the trailer control line from the foot valve or the hand valve); a spring brake control or inversion valve lets service air apply the spring brakes if the rear service circuit fails (modulated spring brake application).',
        ],
      },
      {
        h: 'Tractor protection and trailer connections',
        p: [
          'A tractor and trailer are joined by two air lines with gladhands: the red supply (emergency) line, which charges the trailer reservoirs and keeps the trailer spring brakes released, and the blue service (control) line, which carries the brake application signal. The trailer supply valve (red octagonal knob) in the cab opens the supply line.',
          'The tractor protection valve protects the tractor\'s air if the trailer breaks away or its lines rupture. If tractor supply pressure falls to a point typically between 20 and 45 psi, the trailer supply valve pops out, the tractor protection valve closes off both lines, and the trailer\'s spring brakes apply (trailer emergency function). On the trailer, a relay-emergency valve or the spring brake valve applies the trailer brakes from its own reservoir when supply pressure is lost.',
          'Crossed gladhands (service connected to supply) mean the trailer brakes stay applied, or release only when the brakes are applied. Always check that lines are connected red-to-red and blue-to-blue and test with a tug test.',
        ],
      },
    ],
    specs: [
      { item: 'Primary circuit (typical)', value: 'rear (drive) axle service brakes' },
      { item: 'Secondary circuit (typical)', value: 'front axle service brakes' },
      { item: 'Trailer supply line', value: 'red gladhand (emergency)' },
      { item: 'Trailer service line', value: 'blue gladhand (control)' },
      { item: 'Trailer supply valve pop-out', value: 'typically 20–45 psi' },
    ],
    procedures: [
      {
        id: 'tp-test',
        title: 'Test the tractor protection system',
        purpose: 'Confirm the tractor keeps its air and the trailer brakes apply if the trailer lines are lost.',
        tools: ['Gladhand with valve or test gladhands', 'Gauge'],
        steps: [
          { text: 'Build full pressure and charge the trailer (push in the red knob).' },
          { text: 'Shut off the engine. Disconnect the blue service line and make a brake application: air should not escape from the tractor service gladhand (the tractor protection valve keeps the service line closed while supply is maintained only on some systems; follow the maker\'s procedure).' },
          { text: 'Disconnect the red supply line: the trailer brakes should apply and the tractor should hold its air.' },
          { text: 'With lines connected, fan the brakes down: the red knob should pop out between about 20 and 45 psi, closing the tractor protection valve.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Slow brake release at the rear', causes: ['Relay valve sticking or exhaust blocked', 'Kinked delivery line', 'Spring brake partially applied'], checks: ['Watch relay exhaust', 'Measure chamber pressure decay'] },
      { symptom: 'Trailer brakes drag after hookup', causes: ['Crossed gladhands', 'Trailer supply not fully charged', 'Spring brake valve fault'], checks: ['Check line connections', 'Check trailer reservoir pressure'] },
      { symptom: 'Air leaks from foot valve exhaust with brakes released', causes: ['Inlet valve not seating (debris)'], checks: ['Soap test', 'Rebuild or replace valve'] },
    ],
    terms: [
      { term: 'Relay valve', def: 'Delivers reservoir air to chambers in response to a small control signal; speeds application and release.' },
      { term: 'Quick release valve', def: 'Exhausts chamber air close to the chamber for fast release.' },
      { term: 'Tractor protection valve', def: 'Closes the trailer lines to keep tractor air if trailer supply is lost.' },
      { term: 'Gladhand', def: 'Quick coupling for trailer air lines.' },
    ],
    quiz: [
      { q: 'A relay valve is used on the rear axles to:', choices: ['Reduce pressure', 'Speed up application and release', 'Dry the air', 'Hold the parking brake'], answer: 1, why: 'It supplies chamber air from a nearby reservoir on a small signal and exhausts locally.' },
      { q: 'The red trailer gladhand is the:', choices: ['Service (control) line', 'Supply (emergency) line', 'Electrical line', 'ABS line'], answer: 1, why: 'Red = supply/emergency; blue = service/control.' },
      { q: 'If the trailer breaks away and the supply line ruptures, the trailer:', choices: ['Rolls free', 'Applies its spring/emergency brakes', 'Keeps its service brakes released', 'Dumps its air suspension only'], answer: 1, why: 'Loss of supply pressure applies the trailer brakes automatically.' },
      { q: 'In a dual air system, the front brakes are usually on the:', choices: ['Primary circuit', 'Secondary circuit', 'Trailer circuit', 'Parking circuit'], answer: 1, why: 'Typically the secondary feeds the front axle and the primary the rear.' },
      { q: 'A double check valve:', choices: ['Delivers the higher of two inputs', 'Delivers the lower of two inputs', 'Blocks all flow', 'Dries the air'], answer: 0, why: 'It shuttles to pass whichever supply has higher pressure.' },
    ],
    sources: ['fmvss-121', 'nhtsa-cdl', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Air brakes simulator', href: '#air' }],
  },
  {
    id: 'brk-foundation',
    area: 'brakes',
    task: 'Brakes · A. Air Brakes · 3. Mechanical/Foundation Brake System',
    title: 'Foundation brakes: S-cam drums, slack adjusters and air disc brakes',
    summary: 'The foundation brake turns air pressure into stopping force. This lesson covers chambers, slack adjusters, S-cam drum brakes, air disc brakes, lining and drum limits, and the pushrod stroke check.',
    objectives: [
      'Explain how a brake chamber, slack adjuster and S-cam apply a drum brake.',
      'Calculate brake force from chamber area, pressure and slack length.',
      'Measure applied pushrod stroke and compare it with the readjustment limit for the chamber type.',
      'Explain why automatic slack adjusters should not be manually adjusted to correct stroke.',
      'Inspect linings, drums, rotors and calipers against federal and OEM limits.',
    ],
    sections: [
      {
        h: 'How force is made',
        fig: 's-cam',
        p: [
          'Air enters the service chamber and pushes a rubber diaphragm and pushrod outward. The pushrod pulls the slack adjuster, a lever splined to the S-camshaft. Turning the S-shaped cam forces the two brake shoes outward against the drum. Chamber size is its effective diaphragm area in square inches: a Type 30 chamber has about 30 in², so at 100 psi it pushes with about 3,000 lb. Torque on the camshaft = pushrod force × slack adjuster length (typically 5.5 or 6 in), and the cam multiplies that again at the shoes.',
          'Stroke matters because force falls off near the end of the chamber\'s travel. As linings and drums wear, the pushrod has to travel farther to apply the brake. Past the readjustment limit, braking force drops sharply, and a brake that is "out of adjustment" gives the driver less stopping power without any warning feel.',
        ],
      },
      {
        h: 'Slack adjusters and stroke checks',
        p: [
          'Automatic slack adjusters (ASAs), required on air-braked trucks built on or after October 20, 1994 (49 CFR 393.53), sense excess stroke and take up the clearance during normal applications. When an ASA-equipped brake is over the limit, something is wrong: a worn or seized ASA, worn camshaft bushings, worn cam rollers, a weak return spring, bent components, or a cracked drum. Manually backing off and readjusting an ASA hides the problem and the stroke will return. Find and fix the cause, then set initial adjustment by the maker\'s procedure.',
          'Applied stroke is measured with 90–100 psi in the reservoirs and a full service application held. Mark the pushrod at the chamber face released, apply, and measure how far the mark moved. The federal readjustment limits (49 CFR 393.47(e)) depend on chamber type: for example, Type 30 standard stroke 2 in, Type 30 long stroke 2.5 in, Type 24 1.75 in, Type 24 long stroke 2 in, Type 36 2.25 in. A brake more than 1/4 in past the limit counts as a defective brake under the CVSA out-of-service criteria, and the vehicle can be placed out of service if 20% or more of its brakes are defective.',
        ],
      },
      {
        h: 'Linings and drums',
        p: [
          'Lining is riveted or bonded to the shoes. 49 CFR 393.47(d) sets minimum lining thickness: air drum brakes not less than 1/4 in at the shoe center, air disc brakes 1/8 in, and hydraulic or electric brakes 1/16 in. Replace linings in axle sets with the same friction rating (the edge code letters) so both sides pull equally. Inspect for cracks, contamination with oil or grease (which ruins the lining; fix the leaking seal), and loose rivets.',
          'Drums have a maximum diameter cast or stamped on them; a drum past that size is too thin to handle heat and may crack. Heat checks (fine surface cracks) are normal; cracks that go through to an edge are not. Blue spots, hard spots and out-of-round (felt as a pulsing pedal) are reasons to replace. Most fleets replace rather than turn heavy-duty drums.',
        ],
      },
      {
        h: 'Air disc brakes',
        p: [
          'Air disc brakes (ADB) use a floating caliper with an internal lever mechanism driven by the brake chamber pushrod, clamping two pads on a vented rotor. They resist fade better than drums, are self-adjusting internally, and shorten stopping distances. Inspect pad thickness (minimum 1/8 in lining per 393.47, but the maker\'s replacement point is usually higher), the caliper slide (it should move freely on its guide pins), the rotor for cracks across the face and minimum thickness, and the boots for tears. Rotors can have short surface heat cracks; follow the maker\'s chart for allowed crack length.',
        ],
      },
    ],
    specs: [
      { item: 'Type 30 chamber area', value: '≈ 30 in² (≈ 3,000 lb at 100 psi)' },
      { item: 'Readjustment limit Type 30 / 30 long stroke', value: '2 in / 2.5 in' },
      { item: 'Readjustment limit Type 24 / 24 long stroke', value: '1.75 in / 2 in' },
      { item: 'Readjustment limit Type 36', value: '2.25 in' },
      { item: 'Stroke test pressure', value: '90–100 psi reservoir, full application' },
      { item: 'Minimum lining, air drum (393.47)', value: '1/4 in at shoe center' },
      { item: 'Minimum lining, air disc', value: '1/8 in' },
      { item: 'Automatic slack adjusters required', value: 'air-braked vehicles built on or after Oct 20, 1994' },
    ],
    procedures: [
      {
        id: 'stroke-check',
        title: 'Measure applied pushrod stroke',
        purpose: 'Find brakes that are out of adjustment.',
        tools: ['Ruler or stroke gauge', 'Chalk or marker', 'Helper or pedal holder', 'Wheel chocks'],
        steps: [
          { text: 'Chock the wheels. Build reservoir pressure to 90–100 psi and shut off the engine. Release the parking brakes.' },
          { text: 'Identify each chamber type and size (stamped or tagged; long-stroke chambers have a tag or square ports).' },
          { text: 'Mark each pushrod where it leaves the chamber with brakes released.' },
          { text: 'Have a helper make and hold a full application (pressure stays at 90–100 psi). Measure from the chamber face to the mark.', caution: 'Never put hands between the slack adjuster and the chamber during an application.' },
          { text: 'Compare with the readjustment limit for that chamber. Any brake at or over the limit needs diagnosis of the foundation brake and ASA, not just readjustment.' },
        ],
      },
    ],
    faults: [
      { symptom: 'ASA brake over stroke limit', causes: ['Worn camshaft bushings', 'Worn cam rollers or shoes', 'Faulty or seized ASA', 'Wrong ASA installation (clevis position)', 'Cracked or oversize drum'], checks: ['Check bushing play', 'Check ASA function per maker', 'Inspect linings and drum'] },
      { symptom: 'Pull to one side when braking', causes: ['Mismatched linings', 'Contaminated lining', 'One side out of adjustment', 'Steering/suspension issue'], checks: ['Compare strokes side to side', 'Inspect linings for oil', 'Check lining codes'] },
      { symptom: 'Brake fade on long grades', causes: ['Brakes out of adjustment', 'Glazed or wrong linings', 'Overheated drums'], checks: ['Stroke check', 'Inspect drums for blue/heat damage'] },
    ],
    terms: [
      { term: 'Slack adjuster', def: 'Lever that connects the chamber pushrod to the S-camshaft and takes up lining wear.' },
      { term: 'S-cam', def: 'S-shaped cam that spreads the shoes when rotated.' },
      { term: 'Applied stroke', def: 'Pushrod travel during a full brake application.' },
      { term: 'Long stroke chamber', def: 'Chamber with a longer rated stroke and higher readjustment limit; identified by tags or square ports.' },
      { term: 'Edge code', def: 'Letters on a lining edge identifying the maker, compound and friction rating.' },
    ],
    quiz: [
      { q: 'What is the readjustment limit for a standard-stroke Type 30 chamber?', choices: ['1.75 in', '2 in', '2.5 in', '3 in'], answer: 1, why: '2 in for standard Type 30; 2.5 in for long stroke Type 30.' },
      { q: 'A truck with automatic slack adjusters has a brake over the stroke limit. The correct action is:', choices: ['Manually adjust the ASA and release it', 'Find the cause in the foundation brake or ASA', 'Ignore it until the next PM', 'Raise governor cut-out'], answer: 1, why: 'ASAs should keep stroke in range; over-stroke means a mechanical problem.' },
      { q: 'At 100 psi, about how much force does a Type 24 chamber produce?', choices: ['240 lb', '2,400 lb', '24,000 lb', '1,000 lb'], answer: 1, why: '24 in² × 100 psi ≈ 2,400 lb.' },
      { q: 'Minimum lining thickness for an air drum brake at the shoe center is:', choices: ['1/16 in', '1/8 in', '1/4 in', '1/2 in'], answer: 2, why: '49 CFR 393.47(d): 1/4 in for air drum brakes.' },
      { q: 'Brake linings soaked with gear oil should be:', choices: ['Cleaned with brake cleaner', 'Replaced, and the leaking wheel seal fixed', 'Sanded', 'Left alone'], answer: 1, why: 'Oil-soaked lining cannot be restored; the leak must be repaired.' },
      { q: 'Stroke is measured with reservoir pressure at:', choices: ['60 psi', '90–100 psi', '120–130 psi', 'Any pressure'], answer: 1, why: 'The standard is 90–100 psi with a full application.' },
    ],
    sources: ['cfr-393', 'cvsa-oos', 'fmvss-121', 'tmc-rp', 'oem-pub', 'ase-el-truck'],
    sim: [{ label: 'Air brakes: stroke and chamber faults', href: '#air' }],
  },
  {
    id: 'brk-parking',
    area: 'brakes',
    task: 'Brakes · A. Air Brakes · 4. Parking Brake System',
    title: 'Spring brakes and parking brakes',
    summary: 'Spring brake chambers provide parking and emergency braking with a powerful spring held off by air. This lesson covers how they work, how they are controlled and how to service them safely.',
    objectives: [
      'Explain the service and spring sections of a spring brake chamber.',
      'Describe the parking brake control (yellow knob) and spring brake modulation.',
      'Cage and replace a spring brake chamber safely.',
      'Diagnose dragging or slow-releasing spring brakes.',
    ],
    sections: [
      {
        h: 'How spring brakes work',
        p: [
          'A spring brake chamber has two sections in one housing: the service section at the front (pushrod end) and the spring (parking) section at the back. A large, powerful spring in the spring section pushes the pushrod out and applies the brake. Air pressure in the spring section compresses the spring and releases the brake. So, unlike service brakes, spring brakes need air to release and apply when air is lost.',
          'The parking brake control valve in the dash (yellow diamond knob) supplies or exhausts air to the spring sections, usually through a spring brake relay or quick release valve for speed. Pulling the knob exhausts the air and applies the parking brake. The valve pops out on its own when system pressure falls to the 20–45 psi range, so the spring brakes apply automatically as an emergency brake.',
          'Spring brake modulation: if the rear service circuit fails, a spring brake control valve partly exhausts the spring chambers in proportion to the foot valve signal from the remaining circuit, so the driver can still brake the rear axle with the pedal.',
          'Federal rules require parking brakes that hold the vehicle (49 CFR 393.41) and that are held applied by mechanical means, not by air pressure that can leak away.',
        ],
      },
      {
        h: 'Safety: caging and replacement',
        p: [
          'The spring in a parking chamber stores enough energy to kill. Never try to disassemble the spring section; most current chambers are sealed ("tamper-resistant") for this reason. To remove a chamber, cage the spring: remove the dust plug from the back, insert the caging (release) bolt through the hole and into the piston, turn it a quarter turn to lock, and run the nut down until the spring is fully compressed. Then the chamber can be removed with no air.',
          'A chamber that has a cracked or corroded housing, a broken clamp band, or that leaks air from the breather when the service brake is applied (a leaking service diaphragm) or with brakes released (spring section diaphragm or seal) is replaced. Replace chambers in axle pairs so both sides match.',
        ],
      },
    ],
    specs: [
      { item: 'Parking knob', value: 'yellow diamond; trailer supply knob red octagon' },
      { item: 'Automatic application', value: 'parking valve pops out at ≈ 20–45 psi' },
    ],
    procedures: [
      {
        id: 'cage-chamber',
        title: 'Cage a spring brake chamber',
        purpose: 'Make a spring brake chamber safe to remove or to move a truck without air.',
        tools: ['Caging (release) bolt, washer and nut', 'Wrench'],
        steps: [
          { text: 'Chock the wheels. If air is available, release the parking brakes so the spring is already compressed (this makes caging easier).' },
          { text: 'Remove the dust plug from the rear of the chamber.' },
          { text: 'Insert the caging bolt through the hole and into the pressure plate; turn it 1/4 turn clockwise so the bolt lugs lock into the plate. Pull back to confirm it is locked.', caution: 'If the bolt is not locked, tightening the nut can pull the bolt out and the spring will not be caged.' },
          { text: 'Install the washer and nut and tighten until the bolt extends the specified length, which fully compresses the spring.' },
          { text: 'The brake is now released mechanically. Remember the wheel has no parking brake; keep it chocked.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Air leaks from chamber when parking brake released', causes: ['Spring section diaphragm or seal leak'], checks: ['Soap test at breather holes'] },
      { symptom: 'Spring brakes slow to release', causes: ['Low system pressure', 'Restricted line', 'Quick release / relay valve fault', 'Corroded chamber'], checks: ['Pressure at chamber', 'Valve exhaust', 'Chamber condition'] },
      { symptom: 'Truck rolls with parking brake set', causes: ['Brakes out of adjustment', 'Contaminated linings', 'Weak or broken spring'], checks: ['Stroke check', 'Inspect linings', 'Inspect chamber'] },
    ],
    terms: [
      { term: 'Spring brake chamber', def: 'Chamber with a service section and a spring section that applies the parking/emergency brake.' },
      { term: 'Caging', def: 'Mechanically compressing the parking spring with a release bolt.' },
      { term: 'Spring brake modulation', def: 'Using controlled release of spring brake air to provide braking when a service circuit fails.' },
    ],
    quiz: [
      { q: 'Spring brakes are applied by:', choices: ['Air pressure', 'Spring force when air is exhausted', 'Hydraulic pressure', 'Electric solenoids'], answer: 1, why: 'Air holds the spring compressed; exhausting air lets the spring apply the brake.' },
      { q: 'The yellow diamond knob controls:', choices: ['Trailer supply', 'Parking brakes', 'Engine brake', 'Axle lock'], answer: 1, why: 'Yellow diamond = parking brake; red octagon = trailer air supply.' },
      { q: 'Before removing a spring brake chamber you must:', choices: ['Drain the oil', 'Cage the spring with the release bolt', 'Remove the slack adjuster first', 'Open the clamp band'], answer: 1, why: 'Caging compresses and holds the spring so the chamber can be removed safely.' },
      { q: 'If the rear service circuit fails, rear braking can still be obtained through:', choices: ['The trailer hand valve only', 'Spring brake modulation', 'The engine brake only', 'The ABS ECU'], answer: 1, why: 'The spring brake control valve exhausts spring air in proportion to the foot valve signal.' },
    ],
    sources: ['cfr-393', 'fmvss-121', 'nhtsa-cdl', 'oem-pub'],
    sim: [{ label: 'Air brakes simulator', href: '#air' }],
  },
  {
    id: 'brk-hydraulic',
    area: 'brakes',
    task: 'Brakes · B. Hydraulic Brakes',
    title: 'Hydraulic brakes and power assist',
    summary: 'Medium-duty trucks and buses often use hydraulic brakes with vacuum, hydraulic (Hydro-Boost) or electric power assist. This lesson covers the system, fluids, bleeding and diagnosis.',
    objectives: [
      'Explain Pascal\'s law and how a master cylinder and wheel cylinders or calipers multiply force.',
      'Compare DOT 3, DOT 4, DOT 5.1 and DOT 5 fluids and their boiling points.',
      'Describe vacuum, Hydro-Boost and electric-hydraulic power assist and air-over-hydraulic systems.',
      'Bleed a hydraulic brake system and diagnose a spongy, low or hard pedal.',
    ],
    sections: [
      {
        h: 'Hydraulic principles',
        fig: 'hyd-brake',
        p: [
          'Pressure in a confined liquid acts equally in all directions (Pascal\'s law). A small master cylinder piston pushed by the pedal creates pressure; a large caliper piston feels the same pressure over a bigger area and so produces a larger force. Force = pressure × area. Liquids do not compress, so any air in the system compresses instead and makes the pedal spongy.',
          'The tandem master cylinder has two pistons feeding two separate circuits (front/rear or diagonal), so one leak leaves half the brakes working. A warning switch lights the brake lamp if pressure is unequal between the circuits.',
        ],
      },
      {
        h: 'Brake fluid',
        p: [
          'DOT 3, DOT 4 and DOT 5.1 are glycol-ether fluids (FMVSS 116). They are hygroscopic: they absorb moisture from the air, which lowers the boiling point over time and causes corrosion. Minimum dry/wet boiling points are about 401/284 °F for DOT 3, 446/311 °F for DOT 4 and 500/356 °F for DOT 5.1. DOT 5 is silicone-based, not hygroscopic, and must never be mixed with glycol fluids. Use the fluid on the reservoir cap. Glycol fluid strips paint. Never contaminate the system with petroleum products, which swell rubber seals.',
        ],
      },
      {
        h: 'Power assist',
        p: [
          'Vacuum boosters use engine vacuum (diesels need a separate vacuum pump). Hydro-Boost uses power steering pump pressure to assist the master cylinder, with an accumulator that stores enough pressure for a few assisted stops if the engine stops; many systems add an electric backup pump. Medium trucks also use electric-hydraulic power units. Air-over-hydraulic systems use an air chamber to push a master cylinder, combining an air supply with hydraulic wheel brakes.',
          'Test a booster: with the engine off, pump the pedal to deplete the reserve, hold light pressure, start the engine; the pedal should drop slightly as assist begins.',
        ],
      },
    ],
    specs: [
      { item: 'DOT 3 dry / wet boiling point (min.)', value: '401 °F / 284 °F (205 / 140 °C)' },
      { item: 'DOT 4 dry / wet boiling point (min.)', value: '446 °F / 311 °F (230 / 155 °C)' },
      { item: 'DOT 5.1 dry / wet boiling point (min.)', value: '500 °F / 356 °F (260 / 180 °C)' },
      { item: 'Minimum lining, hydraulic brakes (393.47)', value: '1/16 in' },
    ],
    procedures: [
      {
        id: 'bleed',
        title: 'Manual bleed of a hydraulic brake system',
        purpose: 'Remove air from the hydraulic system.',
        tools: ['Correct fluid', 'Bleeder wrench', 'Clear hose and catch bottle', 'Helper'],
        steps: [
          { text: 'Fill the reservoir with the specified fluid and keep it full throughout.' },
          { text: 'Start at the wheel farthest from the master cylinder unless the maker specifies a different order (ABS units may have their own sequence and scan tool procedure).' },
          { text: 'Helper presses and holds the pedal; open the bleeder, let fluid and air out, close it, then helper releases.', caution: 'Do not pump the pedal to the floor on an old master cylinder; it can damage seals in the unused bore area.' },
          { text: 'Repeat until no bubbles appear, then move to the next wheel.' },
          { text: 'Check pedal height and firmness, top up the reservoir and road test.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Spongy pedal', causes: ['Air in lines', 'Boiled fluid', 'Flexing hoses'], checks: ['Bleed', 'Check fluid moisture', 'Inspect hoses'] },
      { symptom: 'Pedal slowly sinks', causes: ['Internal master cylinder leak', 'External leak'], checks: ['Inspect for leaks', 'Isolate master cylinder'] },
      { symptom: 'Hard pedal, long stops', causes: ['Power assist failure', 'Glazed linings', 'Seized calipers'], checks: ['Booster test', 'Hydro-Boost pressure', 'Inspect brakes'] },
    ],
    terms: [
      { term: 'Hygroscopic', def: 'Absorbs moisture from the air.' },
      { term: 'Tandem master cylinder', def: 'Master cylinder with two pistons and two separate hydraulic circuits.' },
      { term: 'Hydro-Boost', def: 'Power brake booster driven by power steering hydraulic pressure.' },
    ],
    quiz: [
      { q: 'A master cylinder makes 1,000 psi. A caliper piston has 4 in² area. Force at the piston is:', choices: ['250 lb', '1,000 lb', '4,000 lb', '40,000 lb'], answer: 2, why: 'Force = pressure × area = 1,000 × 4 = 4,000 lb.' },
      { q: 'Which brake fluid is silicone based?', choices: ['DOT 3', 'DOT 4', 'DOT 5', 'DOT 5.1'], answer: 2, why: 'DOT 5 is silicone; DOT 3, 4 and 5.1 are glycol ether.' },
      { q: 'Why does brake fluid need periodic replacement?', choices: ['It evaporates', 'It absorbs moisture, lowering its boiling point', 'It turns into gel', 'It loses color'], answer: 1, why: 'Glycol fluids are hygroscopic.' },
      { q: 'A spongy pedal is most often caused by:', choices: ['Air in the system', 'Low engine vacuum', 'Worn rotors', 'Overfilled reservoir'], answer: 0, why: 'Air compresses; fluid does not.' },
      { q: 'Hydro-Boost power assist is driven by:', choices: ['Engine vacuum', 'Power steering hydraulic pressure', 'Air pressure', 'The alternator'], answer: 1, why: 'It uses the power steering pump.' },
    ],
    sources: ['cfr-393', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'brk-abs',
    area: 'brakes',
    task: 'Brakes · C. Vehicle Dynamic Brake Systems: ABS, ATC and ESC',
    title: 'Antilock brakes, traction control and stability control',
    summary: 'Electronic brake control keeps wheels from locking, drive wheels from spinning and the vehicle from rolling over or jackknifing. This lesson covers components, rules and diagnosis.',
    objectives: [
      'Explain how ABS uses wheel speed sensors and modulator valves to prevent lockup.',
      'Describe 4S/4M and 6S/6M configurations and trailer ABS with power line carrier.',
      'Explain ATC (automatic traction control) and ESC/RSC and the sensors they add.',
      'Test a wheel speed sensor and modulator and read ABS blink or J1939 codes.',
      'State the federal ABS and ESC requirements.',
    ],
    sections: [
      {
        h: 'ABS operation',
        p: [
          'Each monitored wheel has a toothed tone ring and a magnetic wheel speed sensor, held close to it by a friction sleeve. The sensor makes an AC voltage whose frequency is proportional to wheel speed. The ABS electronic control unit (ECU) compares wheel speeds; when one wheel decelerates much faster than the vehicle (about to lock), it pulses the modulator valve for that wheel or axle to hold or release air pressure, then reapplies it, several times per second. The driver keeps steering control and the vehicle stops in a straight line.',
          'Configurations are named for sensors (S) and modulators (M): a tractor is typically 4S/4M (sensors and modulators on the steer axle and one drive axle) or 6S/6M (all three axles sensed). Trailers commonly use 2S/1M or 4S/2M. FMVSS 121 requires ABS on truck tractors built on or after March 1, 1997, and on other air-braked trucks, buses and trailers built on or after March 1, 1998. Hydraulic-braked trucks over 10,000 lb GVWR require ABS from March 1, 1999 (FMVSS 105).',
          'The ABS warning lamp lights for a bulb check at key-on and stays on if a fault is detected. Trailer ABS faults are signaled to the tractor through power line carrier (PLC, SAE J2497) on the trailer power circuit, which lights a trailer ABS lamp in the cab. ABS also tells the engine to cut the engine brake when wheels slip.',
        ],
      },
      {
        h: 'Traction and stability control',
        p: [
          'Automatic traction control (ATC) adds a traction relay valve that can apply the brake on a spinning drive wheel and asks the engine ECM (over J1939) to reduce torque. A deep snow/mud switch allows more wheel spin to dig through soft surfaces.',
          'Electronic stability control (ESC) adds a steering angle sensor, a yaw rate and lateral acceleration sensor, and brake pressure sensors. It compares the driver\'s intended path with the actual motion and applies individual brakes (including trailer brakes) and reduces engine torque to prevent spinouts, jackknifes and rollovers. Roll stability control (RSC) handles rollover only. FMVSS 136 requires ESC on most truck tractors over 26,000 lb GVWR, phased in from August 2017 (three-axle tractors) to August 2019. After steering or alignment work, the steering angle sensor often must be calibrated with a scan tool.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'Read codes with a scan tool (J1939 SPN/FMI) or with the ECU\'s blink code procedure on older systems. A wheel speed sensor is tested for resistance (typically roughly 1,000–2,500 Ω, check the maker\'s spec), for AC output while the wheel is turned (at least a fraction of a volt at slow rotation), and for a short to ground. Low output or intermittent signals usually mean excessive gap: push the sensor back against the tone ring (it is self-setting by wheel bearing play), and check bearing adjustment and the tone ring for damaged teeth. Modulators are tested for coil resistance and by the "chuff" test, where the ECU cycles each valve at key-on and you hear the exhaust in sequence.',
        ],
      },
    ],
    specs: [
      { item: 'ABS required: tractors', value: 'built on/after March 1, 1997 (FMVSS 121)' },
      { item: 'ABS required: other air-braked trucks, buses, trailers', value: 'built on/after March 1, 1998' },
      { item: 'ESC required (FMVSS 136)', value: 'most truck tractors > 26,000 lb, phased in Aug 2017–Aug 2019' },
      { item: 'Trailer ABS signaling', value: 'power line carrier (SAE J2497)' },
      { item: 'Wheel speed sensor resistance', value: 'often ≈ 1,000–2,500 Ω (maker spec)' },
    ],
    procedures: [
      {
        id: 'wss-test',
        title: 'Test an ABS wheel speed sensor',
        purpose: 'Find the cause of a wheel speed sensor code.',
        tools: ['DMM', 'Scan tool', 'Jack and stands'],
        steps: [
          { text: 'Read codes and note the wheel and the FMI (open, short, erratic, gap).' },
          { text: 'Unplug the sensor at the ECU end or the nearest connector; measure resistance through the harness and sensor. Compare with spec.' },
          { text: 'Check each sensor lead to ground: it should be open (no continuity).' },
          { text: 'Raise the wheel and spin it at about 1 revolution per second; measure AC volts. Low output indicates excessive gap.' },
          { text: 'If gap is suspected, push the sensor fully against the tone ring; check wheel bearing end play and tone ring condition.' },
          { text: 'Clear codes and verify with a road test above the speed the ECU needs to check sensors (often around 4–7 mph).' },
        ],
      },
    ],
    faults: [
      { symptom: 'ABS lamp on, sensor code on one wheel, intermittent', causes: ['Sensor gap from bearing play', 'Damaged tone ring', 'Chafed sensor cable'], checks: ['AC output test', 'Bearing end play', 'Inspect cable and connector'] },
      { symptom: 'Trailer ABS lamp on', causes: ['Trailer ABS fault', 'Poor trailer power/ground (PLC)', 'Low voltage at trailer'], checks: ['Trailer ECU codes', 'Voltage at 7-way pin'] },
      { symptom: 'ESC intervenes on a straight road after alignment', causes: ['Steering angle sensor not calibrated'], checks: ['Calibrate SAS with scan tool'] },
    ],
    terms: [
      { term: 'Tone ring', def: 'Toothed ring on the hub that the wheel speed sensor reads.' },
      { term: 'Modulator', def: 'ABS solenoid valve that holds or releases chamber pressure.' },
      { term: 'PLC', def: 'Power line carrier: signals trailer ABS status over the trailer power wire (SAE J2497).' },
      { term: 'ESC', def: 'Electronic stability control: brakes individual wheels and reduces torque to keep the vehicle on its intended path.' },
    ],
    quiz: [
      { q: 'An ABS wheel speed sensor produces:', choices: ['A DC voltage proportional to speed', 'An AC signal whose frequency rises with wheel speed', 'A 5 V square wave always', 'No signal until the brake is applied'], answer: 1, why: 'Magnetic (variable reluctance) sensors make AC signals with speed-proportional frequency.' },
      { q: 'In "6S/4M" the M stands for:', choices: ['Motors', 'Modulators', 'Monitors', 'Magnets'], answer: 1, why: 'S = sensors, M = modulator valves.' },
      { q: 'Low sensor output with correct resistance usually means:', choices: ['Open sensor', 'Excess air gap', 'Shorted sensor', 'Bad ECU'], answer: 1, why: 'Output depends on gap; resistance shows the coil is intact.' },
      { q: 'After an alignment on a tractor with ESC you may need to:', choices: ['Replace the ABS ECU', 'Calibrate the steering angle sensor', 'Bleed the brakes', 'Reset the governor'], answer: 1, why: 'ESC needs to know the steering center precisely.' },
      { q: 'Truck tractors built on or after what date must have ABS?', choices: ['March 1, 1995', 'March 1, 1997', 'March 1, 1998', 'August 1, 2017'], answer: 1, why: 'FMVSS 121: tractors from March 1, 1997; other air-braked vehicles from March 1, 1998.' },
    ],
    sources: ['fmvss-121', 'cfr-393', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'ABS codes on the scan tool', href: '#scan' }],
  },
  {
    id: 'brk-wheelends',
    area: 'brakes',
    task: 'Brakes · D. Wheel Bearings',
    title: 'Wheel bearings and wheel ends',
    summary: 'Wheel-end failures cause wheel-offs and fires. This lesson covers tapered roller bearing adjustment, preset and unitized hubs, seals and lubrication.',
    objectives: [
      'Identify tapered roller bearing components and conventional vs preset/unitized hubs.',
      'Adjust conventional bearings to the industry end-play range and lock the nuts correctly.',
      'Install wheel seals and fill hubs with the correct lubricant.',
      'Inspect bearings for failure patterns and decide on replacement.',
    ],
    sections: [
      {
        h: 'Bearings and hubs',
        fig: 'wheel-end',
        p: [
          'Heavy-duty wheel ends use an inner and outer tapered roller bearing in each hub: a cone (inner race with rollers and cage) and a cup (outer race pressed into the hub). Conventional hubs are adjusted by the technician with an adjusting nut. Preset (pre-adjusted) hubs use a precision spacer between the bearings so that tightening the spindle nut to a specified torque sets end play automatically. Unitized hub systems are sealed assemblies with the bearings and seals built in.',
          'Lubrication is oil (most common on steer and trailer axles, with a sight-glass hubcap) or semi-fluid grease. Drive axle wheel ends are lubricated by the axle\'s gear oil. Check oil level and condition at every inspection: milky oil means water; metal or dark burnt oil means bearing trouble.',
        ],
      },
      {
        h: 'Adjustment',
        p: [
          'The industry procedure for conventional hubs (TMC RP 618) results in end play of 0.001–0.005 in measured with a dial indicator. The general method: tighten the adjusting nut to seat the bearings while rotating the wheel (for example 200 lb-ft), back it off a set amount, tighten again to a lower torque (for example 50 lb-ft), back off a specified fraction of a turn based on thread count and nut system, install the locking device and jam nut, then verify end play with the dial indicator. Use the exact values from the RP or the maker for the nut system on the axle. Too tight (preload) overheats bearings; too loose lets the wheel wobble, damages seals and opens ABS sensor gap.',
        ],
      },
      {
        h: 'Seals and inspection',
        p: [
          'Wheel seals are installed with the correct driver so they go in square and to the right depth. Never reuse a seal. Contaminated brake linings are often the first sign of a leaking seal. When inspecting bearings look for spalling (flaking from fatigue), brinelling (dents from impact), etching (water), heat discoloration and cage damage. Replace cup and cone as a set.',
        ],
      },
    ],
    specs: [
      { item: 'Conventional bearing end play (TMC RP 618)', value: '0.001–0.005 in' },
      { item: 'Bearing set', value: 'replace cup and cone together' },
    ],
    procedures: [
      {
        id: 'bearing-adjust',
        title: 'Verify wheel bearing end play',
        purpose: 'Confirm a wheel end is correctly adjusted.',
        tools: ['Dial indicator with magnetic base', 'Jack and stands'],
        steps: [
          { text: 'Raise the axle and support it. Mount the dial indicator on the hub with the plunger against the end of the spindle, parallel to it.' },
          { text: 'Grasp the wheel or hub at 3 and 9 o\'clock and push in while rocking; zero the indicator. Pull out while rocking; read.' },
          { text: 'Repeat at 12 and 6 o\'clock. End play should be 0.001–0.005 in. Any preload (no end play) or more than 0.005 in requires readjustment.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Hot hub, smoke from wheel end', causes: ['Bearing over-tightened (preload)', 'No lubricant', 'Dragging brake'], checks: ['Infrared temperature comparison', 'Oil level', 'Brake drag'] },
      { symptom: 'Milky hub oil', causes: ['Water entering through vent or seal'], checks: ['Seal and hubcap gasket', 'Replace lubricant'] },
    ],
    terms: [
      { term: 'Cone / cup', def: 'Inner race with rollers and cage / outer race pressed into the hub.' },
      { term: 'End play', def: 'Axial free movement of the wheel on the spindle.' },
      { term: 'Spalling', def: 'Flaking of bearing surfaces from fatigue.' },
      { term: 'Brinelling', def: 'Dents in a race from impact or overload.' },
    ],
    quiz: [
      { q: 'Correct end play for a conventionally adjusted wheel bearing (TMC RP 618) is:', choices: ['0', '0.001–0.005 in', '0.010–0.020 in', '0.050 in'], answer: 1, why: '0.001–0.005 in measured with a dial indicator.' },
      { q: 'Preset hubs set end play by:', choices: ['Feel', 'A precision spacer and a specified nut torque', 'Backing off one full turn', 'Using a thinner seal'], answer: 1, why: 'The spacer controls bearing position; torque the nut to spec.' },
      { q: 'Milky oil in a hubcap sight glass means:', choices: ['Normal', 'Water contamination', 'Overheating', 'Too much oil'], answer: 1, why: 'Water mixes with oil and turns it milky.' },
      { q: 'Loose wheel bearings can cause ABS faults because:', choices: ['They short the sensor', 'Wheel movement opens the sensor gap', 'They drain the battery', 'They change tire size'], answer: 1, why: 'Hub wobble pushes the sensor away from the tone ring.' },
    ],
    sources: ['tmc-rp', 'oem-pub', 'ase-el-truck'],
  },
];
