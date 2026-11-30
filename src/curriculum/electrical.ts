// Electrical/electronic systems: fundamentals and meter use, batteries, starting, charging, lighting, instruments
// and networks, and cab/chassis circuits. ASE Electrical/Electronic Systems content areas A–G.
import type { Lesson } from './types';

export const ELECTRICAL: Lesson[] = [
  {
    id: 'elec-fundamentals',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · A. General',
    title: 'Electrical fundamentals and meter testing',
    summary: 'Voltage, current and resistance, how series and parallel circuits behave, and how to use a digital multimeter to find opens, shorts and high resistance with voltage drop testing.',
    objectives: [
      'Apply Ohm\'s law and the power formula to truck circuits.',
      'Predict voltage, current and resistance in series and parallel circuits.',
      'Use a DMM to measure voltage, resistance and current safely, including with an amp clamp.',
      'Perform voltage drop tests on loaded circuits and interpret the results.',
      'Define open, short to ground, short to power and high resistance faults.',
    ],
    sections: [
      {
        h: 'Voltage, current, resistance',
        p: [
          'Voltage (V, volts) is electrical pressure: the difference in potential that pushes current. Current (I, amperes) is the flow of charge. Resistance (R, ohms) opposes current. Ohm\'s law ties them together: V = I × R. Power (P, watts) = V × I. A 12 V headlamp drawing 5 A uses 60 W and has a hot resistance of 2.4 Ω.',
          'Trucks in North America use 12 V systems with several batteries in parallel; some equipment and many buses and military vehicles use 24 V. Electric and hybrid trucks add high-voltage systems that need special training.',
          'Every working circuit needs a source, protection (fuse or breaker), a control (switch or relay), a load, and a complete path back to the source (usually the frame and ground cables). If any part of the path is broken, no current flows.',
        ],
      },
      {
        h: 'Series and parallel circuits',
        p: [
          'In a series circuit there is one path. Current is the same everywhere; resistances add (R total = R1 + R2 + ...); the source voltage is divided among the loads (the voltage drops add up to the source voltage). One open stops the whole circuit.',
          'In a parallel circuit each load has its own branch. Each branch gets full source voltage; branch currents add; total resistance is less than the smallest branch (1/Rt = 1/R1 + 1/R2 + ...). Two equal resistors in parallel give half of one, which is why two 120 Ω CAN terminators measure 60 Ω. Truck lighting and batteries are in parallel.',
        ],
      },
      {
        h: 'Using a digital multimeter',
        fig: 'meter-hookup',
        p: [
          'Voltage is measured in parallel with the circuit, with the circuit powered. Resistance is measured with the circuit unpowered and the component isolated, because the meter supplies its own small current and any other voltage or parallel path ruins the reading. Current is measured in series by opening the circuit and routing it through the meter (usually limited to 10 A), or more safely with an inductive amp clamp around one wire.',
          'Use a meter rated CAT III or better, check the leads on a known source before trusting a reading (live-dead-live), and never measure resistance on a powered circuit. Min/max recording catches intermittent dropouts. A DMM has high input impedance (about 10 MΩ), so it can show full voltage on a wire that has a high-resistance break: there is no load to pull the voltage down. That is why loaded testing matters.',
        ],
      },
      {
        h: 'Voltage drop testing',
        p: [
          'The best test for high resistance (corroded terminals, frayed wires, loose grounds) is a voltage drop test with the circuit operating. Put the meter leads at both ends of the part of the circuit you are testing (for example, battery positive post and starter B+ terminal) and run the circuit. The meter reads the voltage lost in that section. A wire or connection should drop very little: a common guideline is no more than about 0.1 V per connection and 0.2–0.5 V for a whole cable side, depending on the circuit and current; use the maker\'s spec.',
          'Fault types: an open is a break that stops current (load does not work; full source voltage appears across the break). A short to ground lets current bypass the load to ground (blows the fuse). A short to power (or a wire-to-wire short) feeds voltage into a circuit that should be off (a lamp that stays on, a sensor reading high). High resistance lowers current so loads work weakly (dim lamps, slow cranking).',
        ],
      },
    ],
    specs: [
      { item: 'Ohm\'s law', value: 'V = I × R' },
      { item: 'Power', value: 'P = V × I' },
      { item: 'Two 120 Ω in parallel', value: '60 Ω' },
      { item: 'DMM input impedance', value: '≈ 10 MΩ (digital)' },
      { item: 'Typical max drop per connection', value: '≈ 0.1 V under load', note: 'Guideline; use OEM spec.' },
    ],
    procedures: [
      {
        id: 'vdrop',
        title: 'Voltage drop test a ground circuit',
        purpose: 'Find high resistance in a ground path under load.',
        tools: ['DMM', 'Wiring diagram'],
        steps: [
          { text: 'Set the meter to DC volts. Connect the black lead to battery negative post (on the post itself, not the clamp).' },
          { text: 'Connect the red lead to the ground terminal of the load (for example the starter housing or the lamp ground).' },
          { text: 'Operate the circuit (crank the engine, turn on the lamp).' },
          { text: 'Read the voltage. It should be close to zero. A high reading means resistance somewhere between the two leads: move the lead along the path to find where the voltage jumps.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Load works weakly (dim lamp, slow motor)', causes: ['High resistance connection', 'Corroded ground'], checks: ['Voltage drop test positive and ground sides under load'] },
      { symptom: 'Fuse blows immediately', causes: ['Short to ground'], checks: ['Unplug loads to isolate', 'Inspect harness at clips and edges'] },
      { symptom: 'Device stays on with switch off', causes: ['Short to power', 'Stuck relay'], checks: ['Unplug relay', 'Check for voltage on circuit with switch off'] },
    ],
    terms: [
      { term: 'Open circuit', def: 'A break in the path; no current flows.' },
      { term: 'Short to ground', def: 'An unintended path to ground that bypasses the load.' },
      { term: 'Voltage drop', def: 'Voltage used up across a part of a circuit; high drop across a wire or connection means high resistance.' },
      { term: 'Amp clamp', def: 'An inductive probe that measures current by the magnetic field around a wire.' },
    ],
    quiz: [
      { q: 'A 12 V circuit has 4 Ω of resistance. Current is:', choices: ['48 A', '3 A', '0.33 A', '16 A'], answer: 1, why: 'I = V ÷ R = 12 ÷ 4 = 3 A.' },
      { q: 'Two 120 Ω resistors in parallel measure:', choices: ['240 Ω', '120 Ω', '60 Ω', '0 Ω'], answer: 2, why: 'Equal resistors in parallel: half of one.' },
      { q: 'The best test for a corroded cable connection is:', choices: ['Resistance with circuit off', 'Voltage drop with circuit operating', 'Continuity beep test', 'Measuring open-circuit voltage'], answer: 1, why: 'High resistance shows clearly only when current flows.' },
      { q: 'Resistance must be measured with the circuit:', choices: ['Powered', 'Unpowered and the part isolated', 'Grounded', 'Running at full load'], answer: 1, why: 'The meter supplies its own current; outside voltage ruins the reading and can damage the meter.' },
      { q: 'In a series circuit:', choices: ['Voltage is the same across each load', 'Current is the same through each load', 'Total resistance is less than the smallest', 'Each load has its own path'], answer: 1, why: 'One path means the same current everywhere.' },
      { q: 'A lamp is dim. Voltage drop from the lamp ground to battery negative is 2.5 V with the lamp on. The problem is:', choices: ['The bulb', 'High resistance in the ground path', 'Low battery', 'Short to power'], answer: 1, why: '2.5 V lost in the ground path is far too much.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Multimeter and harness jobs', href: '#meter' }],
  },
  {
    id: 'elec-batteries',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · B. Battery System',
    title: 'Batteries and battery testing',
    summary: 'Heavy trucks rely on banks of 12 V batteries in parallel to crank big diesels and to run cab loads with the engine off. This lesson covers construction, ratings, testing, charging and jump starting.',
    objectives: [
      'Compare flooded, AGM and lithium auxiliary batteries and their ratings (CCA, reserve capacity).',
      'Determine state of charge from open-circuit voltage.',
      'Perform load and conductance tests and test for parasitic draw.',
      'Charge and jump start batteries safely, and service cables and connections.',
    ],
    sections: [
      {
        h: 'Construction and ratings',
        p: [
          'A 12 V lead-acid battery has six cells of about 2.1 V each, with lead dioxide and sponge lead plates in sulfuric acid electrolyte. Discharging turns both plates toward lead sulfate and the acid toward water; charging reverses it. Flooded batteries have liquid electrolyte; absorbed glass mat (AGM) batteries hold it in glass fiber mats, resist vibration better and handle deeper cycling. Many sleeper trucks add a separate deep-cycle bank or lithium pack for engine-off loads.',
          'Heavy trucks commonly use three or four Group 31 batteries in parallel: the voltage stays 12 V and the capacities add. Ratings: cold cranking amps (CCA) is the current a battery can deliver at 0 °F (−18 °C) for 30 seconds while staying at or above 7.2 V. Reserve capacity (RC) is the minutes it can supply 25 A at 80 °F before falling to 10.5 V.',
        ],
      },
      {
        h: 'Testing',
        p: [
          'Open-circuit voltage after the battery has rested (or after removing surface charge) gives state of charge: about 12.6 V or more is fully charged, 12.4 V about 75%, 12.2 V about 50%, 12.0 V about 25%, and below about 11.9 V is discharged. Charge a battery before load testing it.',
          'A carbon pile load test applies half the CCA rating for 15 seconds; at about 70 °F the voltage should stay at or above 9.6 V (lower minimums apply when colder). Conductance testers estimate battery health without a heavy load and are quick for battery packs, but each battery must be tested separately, disconnected from the others, because a bad battery in a parallel pack drags the others down.',
          'Parasitic draw is current used with everything off. Measure it with an amp clamp or a meter in series at the battery negative, after the modules have gone to sleep (which can take many minutes). Compare with the maker\'s limit; anything over a few tens of milliamps on a truck usually needs explanation.',
        ],
      },
      {
        h: 'Charging, jump starting and cables',
        p: [
          'Charge in a ventilated area: batteries give off hydrogen and oxygen. Use a charger matched to the battery type (AGM needs a correct voltage profile). Do not charge a frozen battery. When jump starting, connect positive to positive first, then the donor negative, then the final negative clamp to a clean engine or frame ground away from the battery. Remove in reverse order.',
          'Clean terminals with a brush and baking soda solution, tighten connections to spec, and protect them with terminal grease. Inspect cables for swelling or corrosion under the insulation (green cable), which adds resistance that a visual check misses.',
        ],
      },
    ],
    specs: [
      { item: 'Fully charged OCV', value: '≥ 12.6 V' },
      { item: '50% state of charge', value: '≈ 12.2 V' },
      { item: 'Load test', value: '½ CCA for 15 s, ≥ 9.6 V at 70 °F' },
      { item: 'CCA definition', value: '30 s at 0 °F while staying ≥ 7.2 V' },
      { item: 'Reserve capacity', value: 'minutes at 25 A to 10.5 V (80 °F)' },
    ],
    procedures: [
      {
        id: 'battery-pack-test',
        title: 'Test a parallel battery pack',
        purpose: 'Find a weak battery in a three- or four-battery pack.',
        tools: ['Battery tester (conductance or load)', 'Charger', 'DMM'],
        steps: [
          { text: 'Turn off the battery disconnect. Disconnect the cables so each battery is isolated.', caution: 'Disconnect grounds first. Wear eye protection.' },
          { text: 'Measure each battery\'s open-circuit voltage. Charge any below about 12.4 V.' },
          { text: 'Test each battery separately with a conductance tester or a load test.' },
          { text: 'Replace failed batteries. Ideally replace the whole pack with matching batteries of the same age and type.' },
          { text: 'Clean and reconnect, torque terminals and apply protectant.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Batteries go dead overnight', causes: ['Parasitic draw', 'Weak battery in pack', 'Alternator diode leakage'], checks: ['Parasitic draw test', 'Test each battery', 'AC ripple / diode test'] },
      { symptom: 'Slow crank in cold weather only', causes: ['Low CCA / aging batteries', 'Undercharged pack'], checks: ['State of charge', 'Load test'] },
    ],
    terms: [
      { term: 'CCA', def: 'Cold cranking amps.' },
      { term: 'AGM', def: 'Absorbed glass mat battery.' },
      { term: 'Parasitic draw', def: 'Current used by the vehicle with the key off.' },
      { term: 'State of charge', def: 'How fully charged a battery is, estimated from open-circuit voltage.' },
    ],
    quiz: [
      { q: 'Four 12 V batteries in parallel produce:', choices: ['48 V', '24 V', '12 V with four times the capacity', '6 V'], answer: 2, why: 'Parallel keeps voltage the same and adds capacity.' },
      { q: 'A rested battery reads 12.2 V. State of charge is about:', choices: ['100%', '75%', '50%', '0%'], answer: 2, why: '12.2 V ≈ 50%.' },
      { q: 'A load test applies:', choices: ['Full CCA for 60 s', 'Half CCA for 15 s', '25 A until 10.5 V', '10 A for 1 minute'], answer: 1, why: 'Half the CCA rating for 15 seconds, minimum 9.6 V at 70 °F.' },
      { q: 'When jump starting, the last connection should be:', choices: ['Dead battery positive', 'Donor positive', 'Engine/frame ground away from the battery', 'Dead battery negative post'], answer: 2, why: 'Any spark happens away from battery gases.' },
      { q: 'Why test each battery in a pack separately?', choices: ['To save time', 'A weak battery is hidden by the others in parallel', 'Testers only read one battery', 'It is required by law'], answer: 1, why: 'Parallel batteries share voltage, masking a bad one.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'osha-1910', 'ase-el-truck'],
    sim: [{ label: 'Battery voltage on the multimeter', href: '#meter' }],
  },
  {
    id: 'elec-starting',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · C. Starting System',
    title: 'Starting system',
    summary: 'Cranking a large diesel takes several hundred to over a thousand amps. This lesson covers starters, solenoids, magnetic switches, protection and cranking diagnosis.',
    objectives: [
      'Describe the starter motor, solenoid, magnetic switch and starter protection.',
      'Trace the cranking control circuit including neutral/clutch safety switches.',
      'Measure cranking voltage, current and circuit voltage drops.',
      'Diagnose no-crank, slow-crank and click-no-crank complaints.',
    ],
    sections: [
      {
        h: 'Components',
        fig: 'starting-circuit',
        p: [
          'Heavy-duty starters are gear-reduction or direct-drive series-wound DC motors. The solenoid on the starter does two jobs: it shifts the pinion into mesh with the flywheel ring gear and closes heavy contacts to send battery current to the motor. Because the solenoid itself draws significant current, many trucks use a separate magnetic switch (or a starter relay) so the key switch only carries a small current. An overrunning clutch lets the pinion freewheel once the engine starts so the engine cannot spin the starter armature too fast.',
          'Some starters have integrated thermal over-crank protection (OCP) that opens the circuit if the motor overheats from long cranking; it resets after cooling. Crank no more than about 30 seconds at a time, then wait two minutes, to protect the starter.',
          'The start circuit is interlocked: the transmission must be in neutral (neutral safety switch) or the clutch pedal pressed on many manuals, and modern trucks often route the start request through the body controller or ECM.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'Start with fully charged, tested batteries. Measure cranking voltage at the batteries (typically should stay above about 9.6 V while cranking) and cranking current with an amp clamp around the main cable. High current with slow cranking points to a mechanical drag (engine problem, wrong oil viscosity in the cold) or a shorted starter; low current with slow cranking points to high resistance in cables or connections.',
          'Voltage drop test the positive side (battery positive post to starter B+ terminal) and the ground side (starter housing to battery negative post) while cranking. Common heavy-duty guidelines allow about 0.5 V on each side in total, less at individual connections; check the starter maker\'s spec. A click with no crank often means the solenoid is getting a signal but its contacts are burned or battery voltage drops too low; a no-click no-crank points to the control circuit, interlocks or magnetic switch.',
        ],
      },
    ],
    specs: [
      { item: 'Cranking voltage (12 V)', value: 'typically ≥ 9.6 V at batteries' },
      { item: 'Cable voltage drop (per side)', value: 'about ≤ 0.5 V total while cranking', note: 'Starter maker spec rules.' },
      { item: 'Maximum cranking time', value: 'about 30 s, then rest about 2 min' },
    ],
    procedures: [
      {
        id: 'crank-test',
        title: 'Cranking circuit voltage drop test',
        purpose: 'Find resistance that causes slow cranking.',
        tools: ['DMM', 'Amp clamp', 'Way to disable fuel'],
        steps: [
          { text: 'Confirm batteries are charged and good.' },
          { text: 'Disable fueling so the engine cranks but does not start.' },
          { text: 'Positive side: red lead on battery positive post, black on starter B+ terminal. Crank and read.' },
          { text: 'Ground side: red lead on starter housing (or ground terminal), black on battery negative post. Crank and read.' },
          { text: 'Solenoid/switch: measure across the magnetic switch and solenoid contacts while cranking.' },
          { text: 'Locate and repair any section that exceeds the spec, then retest.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Click, no crank', causes: ['Low batteries', 'Burned solenoid contacts', 'High resistance in main cables'], checks: ['Battery state', 'Voltage at starter B+ while cranking', 'Voltage drop tests'] },
      { symptom: 'No click, no crank', causes: ['Neutral/clutch interlock', 'Magnetic switch or relay', 'Key switch or start request circuit', 'OCP open (hot starter)'], checks: ['Voltage at magnetic switch coil', 'Check interlock inputs', 'Let starter cool'] },
      { symptom: 'Slow crank with high current', causes: ['Engine drag (thick oil, mechanical)', 'Starter internal fault'], checks: ['Bar engine by hand', 'Bench test starter'] },
    ],
    terms: [
      { term: 'Solenoid', def: 'Electromagnet on the starter that engages the pinion and closes the motor contacts.' },
      { term: 'Magnetic switch', def: 'Relay that switches the solenoid circuit so the key switch carries little current.' },
      { term: 'Overrunning clutch', def: 'One-way clutch in the starter drive that lets the pinion freewheel after start.' },
      { term: 'OCP', def: 'Over-crank protection: a thermal switch that stops cranking when the starter overheats.' },
    ],
    quiz: [
      { q: 'Slow cranking with low current draw suggests:', choices: ['Seized engine', 'High resistance in the circuit', 'Shorted armature', 'Thick oil'], answer: 1, why: 'Resistance limits current, so the starter turns slowly.' },
      { q: 'Why do many trucks use a magnetic switch?', choices: ['To increase starter speed', 'So the key switch carries only small current', 'To charge the batteries', 'To prevent the engine from starting in gear'], answer: 1, why: 'The solenoid draws too much current for the key switch.' },
      { q: 'An overrunning clutch prevents:', choices: ['The starter from engaging', 'The engine from spinning the starter armature too fast', 'Battery drain', 'Gear clash'], answer: 1, why: 'It freewheels when the engine outruns the pinion.' },
      { q: 'A starter that stops working after long cranking and works again later probably has:', choices: ['A broken pinion', 'Thermal over-crank protection', 'Bad batteries', 'A failed neutral switch'], answer: 1, why: 'OCP opens when hot and resets as it cools.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
  },
  {
    id: 'elec-charging',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · D. Charging System',
    title: 'Charging system',
    summary: 'The alternator keeps the batteries charged and powers everything while the engine runs. This lesson covers alternator construction, regulation, output and ripple testing.',
    objectives: [
      'Describe alternator construction: rotor, stator, rectifier and voltage regulator.',
      'State typical regulated voltage and how temperature changes it.',
      'Test charging voltage, output current, ripple and circuit voltage drop.',
      'Diagnose undercharging, overcharging and a battery drain caused by the alternator.',
    ],
    sections: [
      {
        h: 'How an alternator works',
        p: [
          'An alternator spins a magnetized rotor (field) inside a three-phase stator winding. The rotating magnetic field induces AC voltage in the stator; a rectifier bridge of diodes converts it to DC. The voltage regulator controls the field current to hold output voltage steady as speed and load change. Heavy-duty alternators commonly produce 160–320 A or more; brushless designs are common because there are no brushes to wear.',
          'Regulated voltage on a 12 V truck is typically about 13.8–14.4 V, compensated for temperature: higher when cold, lower when hot, to suit the battery chemistry. Some regulators are remote-sensed, measuring voltage at the batteries or a junction so cable drop does not cause undercharging. Many newer trucks let the ECM or body controller command the setpoint.',
        ],
      },
      {
        h: 'Testing',
        p: [
          'With batteries charged and tested, run the engine at fast idle and measure voltage at the batteries: it should rise to the regulated value. Load the system (with a carbon pile or by turning on heavy loads) and measure output current with an amp clamp at the alternator output; it should reach close to its rating at the specified speed when hot. Measure voltage drop on the output cable (alternator B+ to battery positive) and ground side with the alternator under load; commonly no more than about 0.5 V each, but check the maker\'s spec.',
          'Measure AC ripple at the alternator output with the meter on AC volts. More than about 0.5 V AC typically indicates a failed diode or stator phase; a failed diode cuts output and can also let current leak back and drain the batteries when parked. Belt tension and pulley alignment affect output too: a slipping belt squeals and lowers output under load.',
        ],
      },
    ],
    specs: [
      { item: 'Regulated voltage (12 V)', value: 'typically 13.8–14.4 V, temperature compensated' },
      { item: 'HD alternator rating', value: 'commonly 160–320 A' },
      { item: 'AC ripple', value: 'usually < 0.5 V AC' },
      { item: 'Charging circuit drop', value: 'about ≤ 0.5 V per side at full output (maker spec)' },
    ],
    procedures: [
      {
        id: 'alt-test',
        title: 'Charging system output test',
        purpose: 'Confirm the alternator, regulator and cables deliver rated output.',
        tools: ['DMM', 'Amp clamp', 'Carbon pile or electrical loads'],
        steps: [
          { text: 'Charge and test the batteries first. Check belt condition and tension.' },
          { text: 'Start the engine. Measure battery voltage at fast idle: compare with the regulator setpoint.' },
          { text: 'Load the system to obtain maximum output (do not let voltage fall below about 12.5 V). Read amps at the alternator output cable.' },
          { text: 'With the load applied, measure voltage drop on the positive and ground sides.' },
          { text: 'Measure AC ripple at the output terminal.' },
          { text: 'Compare all readings with the alternator spec and repair cables, alternator or belt as indicated.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Undercharging, low voltage on gauge', causes: ['Slipping belt', 'Failed diode or regulator', 'High resistance in output cable', 'Remote sense wire open'], checks: ['Output current', 'Ripple', 'Voltage drop', 'Sense wire voltage'] },
      { symptom: 'Overcharging, boiling batteries, bulbs burning out', causes: ['Failed regulator', 'Poor regulator ground or sense reading low'], checks: ['Battery voltage at fast idle', 'Regulator ground'] },
    ],
    terms: [
      { term: 'Rectifier', def: 'Diode assembly that converts the stator\'s AC output to DC.' },
      { term: 'Ripple', def: 'AC voltage riding on the DC output; high ripple indicates diode or stator failure.' },
      { term: 'Remote sense', def: 'Regulator wire that measures system voltage at the batteries.' },
    ],
    quiz: [
      { q: 'Alternator voltage is controlled by changing:', choices: ['Belt speed', 'Field (rotor) current', 'Stator turns', 'Battery size'], answer: 1, why: 'The regulator varies field current.' },
      { q: 'High AC ripple at the alternator output usually means:', choices: ['Good alternator', 'Failed diode or stator phase', 'Loose belt', 'Overcharged battery'], answer: 1, why: 'A missing phase shows up as ripple.' },
      { q: 'Typical regulated voltage on a 12 V truck is about:', choices: ['12.0 V', '13.8–14.4 V', '16 V', '24 V'], answer: 1, why: 'About 13.8–14.4 V, varying with temperature.' },
      { q: 'A failed alternator diode can also cause:', choices: ['Higher output', 'A battery drain when parked', 'Faster cranking', 'Brighter lights'], answer: 1, why: 'A shorted diode can let current flow back through the alternator.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
  },
  {
    id: 'elec-lighting',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · E. Lighting Systems',
    title: 'Lighting and trailer connections',
    summary: 'Required lamps, the 7-way trailer connector, LED lighting and how to diagnose lighting faults.',
    objectives: [
      'Identify required lamps and reflectors on trucks and trailers (FMVSS 108, 49 CFR 393 Subpart B).',
      'Identify the SAE J560 7-way trailer connector pin functions and wire colors.',
      'Diagnose lighting faults with voltage drop and circuit isolation.',
      'Repair lighting harnesses so they stay corrosion free.',
    ],
    sections: [
      {
        h: 'Requirements',
        p: [
          'FMVSS 108 sets lamp and reflector requirements for new vehicles, and 49 CFR 393.11 lists what must be on a commercial vehicle in service: headlamps, turn signals, hazard warning (four-way flashers), stop lamps, tail lamps, clearance and identification lamps (three amber lamps on the front center of the cab, three red on the rear of trailers over 80 in wide), side marker lamps and reflectors, license plate lamp, and backup lamps. Trailers also need retroreflective conspicuity tape. All required lamps must work at all times, not only at night, during inspections.',
        ],
      },
      {
        h: 'The 7-way connector',
        fig: 'seven-way',
        p: [
          'The SAE J560 seven-way connector carries tractor power to the trailer. Pin assignments and standard wire colors: 1 white, ground; 2 black, clearance/side marker/identification lamps; 3 yellow, left turn and hazard; 4 red, stop lamps (and ABS power on some older setups); 5 green, right turn and hazard; 6 brown, tail and license lamps; 7 blue, auxiliary, which on ABS-equipped trailers supplies continuous trailer ABS power. The center pin is pin 7 on the standard connector.',
          'Because the trailer ground return passes through a single pin and the connector is exposed to road spray, corrosion in the 7-way is the most common cause of trailer lighting and ABS problems. Use dielectric grease, keep the socket cover closed, and check voltage at the trailer end of the cable with the circuit loaded.',
        ],
      },
      {
        h: 'LEDs and diagnosis',
        p: [
          'LED lamps draw much less current and last much longer than incandescent bulbs, but they are sealed and usually replaced as a unit. Some vehicle lamp outage systems measure current; replacing a bulb with an LED may set a lamp-out warning unless the system is set up for LEDs. LED lamps can stay faintly lit from small leakage currents through modules or damaged wiring.',
          'For a lamp that does not work: check if the lamp gets voltage and ground with the circuit on. If voltage is present and ground is good, the lamp is bad. If voltage is missing, work back through the connector, switch or module and fuse. If several lamps on one side are dim or all lamps on a trailer act strangely (for example the turn signal makes the marker lamps flash), suspect a bad ground: current is finding a path back through other lamps.',
          'Repairs: use sealed crimp connectors with adhesive heat shrink, or solder and heat shrink where the OEM allows. Never pierce insulation with a test probe on an exterior harness; water wicks in and corrodes the copper under the insulation for feet.',
        ],
      },
    ],
    specs: [
      { item: 'J560 pin 1', value: 'white, ground' },
      { item: 'J560 pin 2', value: 'black, clearance / marker / ID lamps' },
      { item: 'J560 pin 3', value: 'yellow, left turn / hazard' },
      { item: 'J560 pin 4', value: 'red, stop lamps' },
      { item: 'J560 pin 5', value: 'green, right turn / hazard' },
      { item: 'J560 pin 6', value: 'brown, tail / license lamps' },
      { item: 'J560 pin 7', value: 'blue, auxiliary / continuous trailer ABS power' },
      { item: 'Identification lamps', value: '3 lamps on center front of cab (amber) and rear (red) of vehicles ≥ 80 in wide' },
    ],
    procedures: [],
    faults: [
      { symptom: 'Trailer marker lamps flash with turn signal', causes: ['Poor trailer ground (pin 1 or ground stud)'], checks: ['Voltage drop on ground circuit under load', 'Clean 7-way and ground connections'] },
      { symptom: 'One lamp out', causes: ['Lamp failed', 'Corroded connector', 'Open wire'], checks: ['Voltage and ground at lamp with circuit on'] },
    ],
    terms: [
      { term: 'SAE J560', def: 'Standard for the 7-way tractor–trailer electrical connector.' },
      { term: 'Conspicuity tape', def: 'Red and white retroreflective tape on trailer sides and rear.' },
      { term: 'Identification lamps', def: 'Three closely spaced lamps at the center of the front or rear marking a wide vehicle.' },
    ],
    quiz: [
      { q: 'On the J560 7-way, the white wire is:', choices: ['Stop lamps', 'Ground', 'Left turn', 'ABS power'], answer: 1, why: 'Pin 1, white, is ground.' },
      { q: 'Continuous trailer ABS power uses which pin?', choices: ['Pin 2 (black)', 'Pin 4 (red)', 'Pin 6 (brown)', 'Pin 7 (blue)'], answer: 3, why: 'Pin 7, blue center pin, became dedicated ABS power.' },
      { q: 'When the left turn signal is used, all the trailer marker lamps flicker. The likely cause is:', choices: ['Bad flasher', 'Poor trailer ground', 'Wrong bulbs', 'Shorted ABS module'], answer: 1, why: 'Current finds a return path through other lamp circuits.' },
      { q: 'Why should you avoid piercing exterior wire insulation for testing?', choices: ['It can blow a fuse', 'Water enters and corrodes the wire', 'It voids the warranty', 'It changes the voltage'], answer: 1, why: 'The hole wicks water and corrosion spreads inside the insulation.' },
    ],
    sources: ['cfr-393', 'oem-pub', 'ase-el-truck'],
  },
  {
    id: 'elec-network',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · F. Instrument Cluster and Driver Information Systems',
    title: 'Instruments, networks and driver information',
    summary: 'Gauges and warning lamps on modern trucks are driven by data on the J1939 network. This lesson covers the cluster, network physical layer and diagnosis of communication faults.',
    objectives: [
      'Explain how the instrument cluster receives data from modules over J1939.',
      'State the J1939 physical layer: twisted pair, 250 or 500 kbit/s, two 120 Ω terminators.',
      'Measure network resistance and CAN-H/CAN-L voltages and interpret them.',
      'Diagnose gauge and warning lamp faults caused by sensors, modules or the network.',
    ],
    sections: [
      {
        h: 'Cluster and data',
        p: [
          'On a modern truck almost every gauge reading comes over the J1939 network: the ECM broadcasts engine speed, coolant temperature and oil pressure; the transmission controller broadcasts gear; the ABS controller broadcasts wheel-based speed; and so on. The cluster displays the data, turns on warning lamps and shows diagnostic messages. Some gauges (fuel level, air pressure) may be wired directly or read by a body controller. If a gauge drops to zero and the lamp for that module turns on, the cluster has lost that module\'s messages.',
          'Older trucks used the J1587/J1708 data link (9,600 bit/s), and many from the 1998–2010 era have both J1587 and J1939.',
        ],
      },
      {
        h: 'J1939 physical layer',
        fig: 'can-backbone',
        p: [
          'J1939 uses CAN on a twisted pair: CAN-H (often yellow) and CAN-L (often green), sometimes with a shield. The backbone has a 120 Ω terminating resistor at each end; modules connect via short stubs. Speed is 250 kbit/s on most trucks, with 500 kbit/s (J1939-14) on newer vehicles; all modules on one network must use the same speed.',
          'Tests with the key off and batteries disconnected (or as the maker directs): resistance between CAN-H and CAN-L at the diagnostic connector should be about 60 Ω (two 120 Ω in parallel). About 120 Ω means one terminator or one side of the backbone is open; near 0 Ω means CAN-H and CAN-L are shorted together; a very low resistance to ground on either wire is a short to ground. Key on, idle bus: both wires sit near 2.5 V; while communicating CAN-H rises toward 3.5 V and CAN-L falls toward 1.5 V, so a DMM averages about 2.6–3.0 V on CAN-H and 2.0–2.4 V on CAN-L.',
        ],
      },
      {
        h: 'Diagnosing network faults',
        p: [
          'If one module is missing from the network, check its power, ground and stub wiring. If many modules are missing or communication is erratic, look for a backbone problem: a shorted wire, a missing terminator or a single failed module pulling the bus. Unplugging modules one at a time while watching the network (with a scan tool or oscilloscope) isolates a module that is jamming the bus. Shops with an oscilloscope can view the CAN signals directly to spot noise, reflections and incorrect voltage levels. The simulator\'s CAN page practises these checks.',
        ],
      },
    ],
    specs: [
      { item: 'J1939 speed', value: '250 kbit/s (500 kbit/s on newer J1939-14 networks)' },
      { item: 'Terminating resistors', value: '2 × 120 Ω → 60 Ω across CAN-H/CAN-L' },
      { item: 'Idle bus voltage', value: '≈ 2.5 V on both wires' },
      { item: 'Dominant bit', value: 'CAN-H ≈ 3.5 V, CAN-L ≈ 1.5 V' },
      { item: 'J1708/J1587 speed', value: '9,600 bit/s' },
    ],
    procedures: [
      {
        id: 'can-resistance',
        title: 'Check J1939 backbone resistance',
        purpose: 'Find opens, shorts and missing terminators.',
        tools: ['DMM', '9-pin breakout'],
        steps: [
          { text: 'Key off. Wait for modules to power down (or disconnect batteries as directed).' },
          { text: 'At the 9-pin diagnostic connector, measure between CAN-H (pin C) and CAN-L (pin D).' },
          { text: '≈ 60 Ω: good. ≈ 120 Ω: one terminator or backbone segment open. Near 0 Ω: wires shorted together. Infinite: both terminators missing or connector open.' },
          { text: 'Measure each wire to ground: should be high resistance (no short).' },
        ],
      },
    ],
    faults: [
      { symptom: 'Several gauges dead, many modules not communicating', causes: ['Backbone short', 'Terminator open', 'Module jamming the bus'], checks: ['Resistance check', 'Disconnect modules one at a time'], codes: ['SPN 639 (J1939 network)'] },
      { symptom: 'One module missing', causes: ['Module power/ground', 'Open stub'], checks: ['Power and ground at module', 'Stub continuity'] },
    ],
    terms: [
      { term: 'Backbone', def: 'Main CAN bus run with a terminator at each end.' },
      { term: 'Stub', def: 'Short branch connecting a module to the backbone.' },
      { term: 'Terminating resistor', def: '120 Ω resistor at each end of the backbone that stops signal reflections.' },
    ],
    quiz: [
      { q: 'CAN-H to CAN-L reads 120 Ω at the diagnostic connector. Likely:', choices: ['Normal', 'One terminator or backbone segment open', 'CAN-H shorted to CAN-L', 'CAN-H shorted to ground'], answer: 1, why: 'Normal is 60 Ω; 120 Ω means only one terminator is in the circuit.' },
      { q: 'On most current heavy trucks J1939 runs at:', choices: ['9.6 kbit/s', '250 or 500 kbit/s', '1 Mbit/s only', '10 Mbit/s'], answer: 1, why: '250 kbit/s, or 500 kbit/s on newer networks.' },
      { q: 'An idle CAN bus has both wires at about:', choices: ['0 V', '2.5 V', '5 V', '12 V'], answer: 1, why: 'Recessive state: both near 2.5 V.' },
      { q: 'The coolant temperature gauge on a modern truck usually gets its data from:', choices: ['A direct sender wire', 'The ECM over J1939', 'The ABS module', 'The alternator'], answer: 1, why: 'The ECM reads the sensor and broadcasts the value.' },
    ],
    sources: ['sae-j1939', 'sae-j1708', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'CAN network page', href: '#bus' }],
  },
  {
    id: 'elec-chassis',
    area: 'electrical',
    task: 'Electrical/Electronic Systems · G. Cab and Chassis Electrical Systems',
    title: 'Circuit protection, relays and wiring repair',
    summary: 'Fuses, circuit breakers, relays, multiplexed body controllers, power distribution and how to repair heavy-truck harnesses correctly.',
    objectives: [
      'Compare fuses, fusible links and SAE Type I, II and III circuit breakers.',
      'Identify ISO relay terminals and test a relay.',
      'Describe multiplexed body control and how its inputs and outputs are diagnosed.',
      'Repair wiring and connectors using sealed methods and correct wire gauge.',
    ],
    sections: [
      {
        h: 'Circuit protection',
        p: [
          'Fuses melt to open the circuit when current exceeds their rating. Fusible links and mega/maxi fuses protect heavy feeds. Circuit breakers open on overload and reset: Type I (automatic reset) cycles on and off while the fault exists; Type II (modified reset) stays open until power is removed; Type III (manual reset) has a button to reset. Never install a larger fuse than specified; the wire is sized to the fuse.',
        ],
      },
      {
        h: 'Relays and power distribution',
        fig: 'relay',
        p: [
          'A relay uses a small control current to switch a large load. Standard ISO mini relays number their terminals: 85 and 86 are the coil, 30 is the common (power in), 87 is normally open and 87a normally closed. To test, measure coil resistance (typically 50–100 Ω for 12 V mini relays), energize the coil and check voltage drop across 30–87 under load. Many trucks have relays mounted in a power distribution center under the hood or in the cab.',
          'Multiplexed electrical systems use a body controller and remote power modules that read switches and drive loads electronically over a network, replacing many individual relays and wires. Diagnosis uses the OEM software to view switch inputs and command outputs; a switch that shows the wrong state on the scan tool points to the input side, and a commanded output that does not work points to the output wiring or load.',
        ],
      },
      {
        h: 'Wiring repair',
        p: [
          'Wire size is in AWG (American Wire Gauge) or mm²; smaller AWG numbers are larger wires. Replace like with like, and if anything go larger. Use the OEM-approved repair method: crimp with the correct tool and a sealed butt splice with adhesive-lined heat shrink, or solder and heat shrink. Stagger splices in a bundle, re-secure the harness with the original clips and keep it away from heat, sharp edges and moving parts. Chafing at clips, frame edges and where the harness crosses between cab and frame is the most common cause of shorts.',
          'Connectors: use the correct terminal extraction tool and replace damaged terminals and seals. Check for terminal fit with a pin drag test using a mating terminal. Use dielectric grease only where the maker specifies; some sealed connectors should not be greased.',
        ],
      },
    ],
    specs: [
      { item: 'ISO relay coil terminals', value: '85, 86' },
      { item: 'ISO relay switch', value: '30 common, 87 normally open, 87a normally closed' },
      { item: 'Breaker types (SAE)', value: 'I auto reset · II modified reset · III manual reset' },
    ],
    procedures: [],
    faults: [
      { symptom: 'Circuit breaker cycling', causes: ['Short or overload on a Type I breaker circuit'], checks: ['Amp clamp on circuit', 'Isolate loads'] },
      { symptom: 'Relay clicks but load does not run', causes: ['Burned contacts', 'No power at terminal 30', 'Open to load'], checks: ['Voltage at 30 and 87 with relay energized'] },
    ],
    terms: [
      { term: 'Type I breaker', def: 'Automatically resetting circuit breaker that cycles while overloaded.' },
      { term: 'Multiplexing', def: 'Controlling many loads through modules on a network instead of individual switch wiring.' },
      { term: 'Pin drag', def: 'Test of how firmly a female terminal grips a mating pin.' },
      { term: 'AWG', def: 'American Wire Gauge; lower numbers are thicker wires.' },
    ],
    quiz: [
      { q: 'On an ISO relay, terminals 85 and 86 are:', choices: ['Normally closed contact', 'The coil', 'Power in', 'Normally open contact'], answer: 1, why: '85 and 86 energize the coil.' },
      { q: 'A Type II circuit breaker:', choices: ['Never resets', 'Resets only after power is removed', 'Resets automatically and cycles', 'Has a manual button'], answer: 1, why: 'Modified reset: stays open until power is removed.' },
      { q: 'Which wire is larger?', choices: ['18 AWG', '14 AWG', '10 AWG', 'All the same'], answer: 2, why: 'Smaller gauge number = larger wire.' },
      { q: 'A fuse keeps blowing. Installing a larger fuse:', choices: ['Fixes the problem', 'Can overheat the wire and cause a fire', 'Is required', 'Improves voltage'], answer: 1, why: 'The wire is protected by the fuse size; find the short instead.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Harness diagnosis jobs', href: '#meter' }],
  },
];
