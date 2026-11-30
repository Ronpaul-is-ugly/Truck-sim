// Electrical round 2 and HVAC round 2: wiring diagrams and circuit diagnosis, sensors and the oscilloscope, parasitic
// draw, multiplexed body controls, and A/C electrical controls with pressure diagnosis. ASE Electrical A–G and HVAC.
// Values are typical; the vehicle and component maker's service information always wins.
import type { Lesson } from './types';

export const ELECTRICAL_B: Lesson[] = [
  {
    id: 'elec-diagrams',
    area: 'electrical',
    task: 'Electrical · A. General Electrical Systems',
    title: 'Wiring diagrams and finding opens, shorts and intermittents',
    summary: 'Every electrical problem is one of three faults: an open, a short or unwanted resistance. This lesson teaches how to read a truck wiring diagram and use it to find each one quickly, including the intermittent faults that disappear when you look for them.',
    objectives: [
      'Read a wiring diagram: power source, protection, switches, loads, grounds, connectors and splices.',
      'Classify a fault as an open, a short to ground, a short to power or high resistance from its symptoms.',
      'Use a split-half strategy and loaded voltage readings to locate the fault.',
      'Find intermittent faults with wiggle, heat, cold and water tests and check terminal tension.',
    ],
    sections: [
      {
        h: 'Reading the diagram',
        p: [
          'A wiring diagram shows how a circuit is connected, not where parts sit on the truck. Read it from power to ground: the source (battery, ignition or accessory feed), the protection device (fuse, breaker or a solid-state output), the control (switch, relay or module), the load and finally the ground. Each wire is labelled with a circuit number, colour or both, and sometimes a gauge. Connectors are shown with their name and cavity number, so "C214 pin 7" tells you exactly which terminal to probe. Splices join several wires, and a bad splice can affect every circuit that shares it.',
          'Truck makers use separate locator views that show where each connector, ground point and splice physically is, plus connector end views that number the cavities. Keep three pages open together: the schematic, the locator and the end view. Before testing, trace which other loads share the same fuse, ground or splice; if they work, the shared parts are probably good.',
        ],
        fig: 'circuit-faults',
      },
      {
        h: 'The three faults',
        p: [
          'An open is a break in the path: a broken wire, a corroded or pushed-out terminal, a blown fuse or a burnt contact. The load does not work at all and the fuse is fine (unless the fuse is the open). With the circuit switched on, the full source voltage appears across the open, so a voltmeter across the break reads battery voltage.',
          'A short to ground lets current bypass the load to ground, usually through chafed insulation touching the frame. Current rises and the fuse blows, often immediately. A short to power connects the circuit to another powered circuit, so a load may run when it should be off, or two loads operate together. High resistance (corrosion, a loose ring terminal, a few broken strands) does not stop the circuit but starves the load: lamps are dim, motors are slow, and a module may reset under load. It shows up as voltage drop.',
        ],
      },
      {
        h: 'Test with the circuit loaded',
        p: [
          'An open-circuit voltage reading proves almost nothing, because a single strand can carry 12 V to a meter that draws almost no current. Always test with the circuit switched on and the load connected. Measure available voltage at the load\'s power pin and its ground pin: a good ground is under about 0.2 V to battery negative, and the power pin should be within a few tenths of battery voltage. Then voltage drop each side of the circuit to find which side has the resistance.',
          'Split-half testing saves time on long harnesses: check at a connector near the middle of the circuit. If voltage is good there, the problem is downstream; if not, it is upstream. Keep halving until the bad section is a short length you can inspect.',
          'To find a short to ground that blows fuses, replace the fuse with a short-finding tool or a self-resetting breaker of the same rating that pulses current, and follow the harness with an inductive probe or compass until the signal stops; the short is near that point. Unplugging connectors one at a time also splits the circuit.',
        ],
      },
      {
        h: 'Intermittent faults',
        p: [
          'An intermittent fault is a real fault that only appears under some condition: vibration, heat, cold, moisture or load. Ask when it happens and recreate it. With a meter or scope connected (or the scan tool watching the signal), wiggle connectors and harness sections, tap components, heat them gently with a heat gun, cool them with cold spray, or mist them with water. A change in the reading at the moment you disturb something points to the fault.',
          'Many intermittents are terminal problems. A female terminal that has been spread by a meter probe or a wrong-size pin may no longer grip its mating pin. Check terminal tension with the correct mating test pin from a terminal kit: it should feel a firm drag. Never push meter probes into the front of a connector; use back-probe pins or breakout leads. Look for green or white corrosion, water tracks and pushed-back terminals with the connector open.',
        ],
      },
      {
        h: 'Repairs that last',
        p: [
          'Repair with the same or larger gauge wire, the maker\'s approved splice method (crimp-and-seal butt connectors with adhesive-lined heat shrink are common in heavy-duty work), and stagger splices so the harness does not get a lump. Replace damaged terminals with the correct part and crimp tool, then reseat them in the right cavity until the lock clicks. Restore loom, convolute tubing and clips so the repair does not chafe again. Solder repairs, where allowed, must be strain-relieved because solder wicks into the strands and makes a stiff point that can break with vibration.',
        ],
      },
    ],
    specs: [
      { item: 'Good ground circuit drop', value: 'under ≈ 0.2 V loaded (many makers 0.1–0.3 V)' },
      { item: 'Voltage across an open (circuit on)', value: '≈ source voltage' },
      { item: 'Short to ground', value: 'high current; fuse blows' },
      { item: 'High resistance', value: 'voltage drop under load; dim or slow load' },
    ],
    procedures: [
      {
        id: 'elec-split-half',
        title: 'Locate an open with loaded voltage readings',
        purpose: 'Find a break or high resistance in a circuit that does not work.',
        tools: ['DMM', 'Back-probe pins', 'Wiring diagram, locator and end views'],
        steps: [
          { text: 'Confirm the complaint and check other loads on the same fuse, ground and splice.' },
          { text: 'With the circuit switched on, measure voltage at the load\'s power pin to battery negative.' },
          { text: 'If voltage is missing, move back toward the source to a connector near the middle of the circuit. Repeat until you find the point where voltage appears.' },
          { text: 'If power is present, measure the ground pin to battery negative. More than a few tenths means a bad ground path.' },
          { text: 'Inspect the identified section, repair, and retest under load.' },
        ],
      },
      {
        id: 'elec-terminal-tension',
        title: 'Check terminal tension',
        purpose: 'Find loose female terminals that cause intermittent opens.',
        tools: ['Terminal test kit with mating pins', 'Magnifier', 'Light'],
        steps: [
          { text: 'Disconnect the connector and inspect for corrosion, water and pushed-back terminals.' },
          { text: 'Pick the correct size mating test pin for the terminal family.' },
          { text: 'Insert the pin into each female terminal. It should have a firm, even drag.' },
          { text: 'Replace any loose terminal with the correct part and crimp; do not squeeze terminals closed with pliers.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Load dead, fuse good', causes: ['Open in feed', 'Open ground', 'Failed switch or relay', 'Failed load'], checks: ['Voltage at load power pin', 'Ground voltage drop', 'Switch and relay output'] },
      { symptom: 'Fuse blows immediately', causes: ['Short to ground', 'Shorted load'], checks: ['Unplug load and retest', 'Short-finder along harness'] },
      { symptom: 'Load works only sometimes', causes: ['Loose terminal', 'Chafed wire touching intermittently', 'Corrosion'], checks: ['Wiggle test', 'Terminal tension', 'Inspect harness at clamps and pivot points'] },
      { symptom: 'Lamp or motor weak', causes: ['High resistance in feed or ground'], checks: ['Voltage drop each side under load'] },
    ],
    terms: [
      { term: 'Open', def: 'A break in a circuit path that stops current.' },
      { term: 'Short to ground', def: 'An unintended path to ground that bypasses the load.' },
      { term: 'Short to power', def: 'An unintended connection to another powered circuit.' },
      { term: 'Split-half testing', def: 'Testing at the middle of a circuit to cut the search area in half each time.' },
      { term: 'Terminal tension', def: 'How tightly a female terminal grips its mating pin.' },
      { term: 'Back-probe', def: 'Testing a connector from the wire side without damaging the terminal.' },
    ],
    quiz: [
      { q: 'With the switch on, a voltmeter across an open in a 12 V circuit reads about:', choices: ['0 V', '12 V', '6 V', 'It cannot be measured'], answer: 1, why: 'All the source voltage appears across the open because no current flows.' },
      { q: 'A fuse that blows as soon as the circuit is switched on suggests:', choices: ['An open', 'A short to ground', 'High resistance', 'A weak battery'], answer: 1, why: 'A short to ground lets excess current flow, which opens the fuse.' },
      { q: 'Why test voltage with the circuit loaded?', choices: ['It is safer', 'A damaged wire can show full voltage with no current flowing', 'Meters only work under load', 'It saves time'], answer: 1, why: 'Resistance only shows as voltage drop when current flows.' },
      { q: 'The best way to check a connector terminal is:', choices: ['Push a meter probe into the front', 'Back-probe it or use a breakout lead, and check tension with a mating pin', 'Bend it closed with pliers', 'Spray it with oil'], answer: 1, why: 'Front-probing spreads terminals and causes the very fault you are looking for.' },
      { q: 'Dim lamps on one circuit with normal battery voltage point to:', choices: ['An open', 'High resistance in feed or ground', 'A short to power', 'Overcharging'], answer: 1, why: 'High resistance reduces current and voltage at the load.' },
    ],
    sources: ['ase-el-truck', 'tmc-rp', 'oem-pub'],
    sim: [{ label: 'Multimeter simulator', href: '#meter' }],
  },
  {
    id: 'elec-sensors',
    area: 'electrical',
    task: 'Electrical · A. General · G. Fuel Electronics',
    title: 'Sensors, actuators and the oscilloscope',
    summary: 'Electronic controls are only as good as their inputs and outputs. This lesson explains how each common sensor type makes its signal, how actuators are driven, and how to test them with a meter and an oscilloscope.',
    objectives: [
      'Explain thermistor, three-wire pressure, Hall-effect and variable reluctance sensor operation.',
      'Predict the signal voltage for open and shorted sensor circuits.',
      'Describe PWM control of solenoids and actuators and measure duty cycle.',
      'Use an oscilloscope to check speed and position sensor signals.',
    ],
    sections: [
      {
        h: 'Thermistors and pressure sensors',
        p: [
          'Most temperature sensors are NTC thermistors: their resistance falls as temperature rises. The ECM feeds the sensor through an internal pull-up resistor from a regulated 5 V supply and reads the voltage at the junction. Cold sensor, high resistance, high voltage (near 4 V or more); hot sensor, low resistance, low voltage. An open circuit makes the ECM see about 5 V, which reads as extremely cold and sets a voltage-high code (FMI 3). A short to ground reads near 0 V, extremely hot, and sets voltage-low (FMI 4).',
          'Three-wire sensors (pressure, position) have a 5 V reference, a signal and a sensor return. Inside, electronics turn pressure or position into a signal typically between about 0.5 and 4.5 V. Keeping the normal range away from 0 and 5 V lets the ECM tell a real reading from a wiring fault. Several sensors often share one 5 V reference, so a short in one sensor can pull the reference down and set codes on all of them.',
        ],
      },
      {
        h: 'Speed and position sensors',
        p: [
          'A variable reluctance (magnetic) sensor has two wires, a permanent magnet and a coil. As teeth on a tone wheel pass, they change the magnetic field and induce an AC voltage. Output voltage and frequency both rise with speed, and at very low speed the signal may be too small to read. The air gap matters: too large a gap gives a weak signal. Test with an ohmmeter (the coil often reads a few hundred to a couple thousand ohms; check spec) and by spinning the wheel while reading AC volts or watching a scope.',
          'A Hall-effect sensor has three wires (supply, signal, ground) and switches its output on and off as teeth pass, giving a square wave whose amplitude does not change with speed. It works down to zero speed, which is why cam and crank position sensors are often Hall type. Test it with power applied: the signal should switch cleanly between near 0 V and the high level as the target moves. Many ABS, transmission and engine speed sensors are one type or the other, so check which before testing.',
        ],
      },
      {
        h: 'Actuators and PWM',
        p: [
          'Modules drive solenoids, motors and relays through transistor drivers. A low-side driver switches the ground side (the load has constant power); a high-side driver switches the power side. To control a valve or motor proportionally, the module uses pulse-width modulation (PWM): it switches the output on and off at a fixed frequency and varies the percentage of on-time, called duty cycle. A 75 percent duty cycle at a fixed frequency delivers about 75 percent of the average power. Many meters read duty cycle and frequency, but a scope shows the shape and whether the driver is switching cleanly.',
          'Measure solenoid coil resistance against specification; a shorted coil can damage the driver. Injector drivers on diesel engines use high voltage (often 48 V or more) and must not be probed with the engine running unless the procedure says so.',
        ],
      },
      {
        h: 'Oscilloscope basics',
        p: [
          'A scope draws voltage (vertical) against time (horizontal). Set the voltage scale so the signal fills most of the screen, the time base so a few cycles are visible, and the trigger level in the middle of the signal so the picture is stable. A good digital signal has square edges and clean high and low levels; a magnetic sensor gives a smooth AC wave that grows with speed. Look for missing teeth (often a designed sync gap), dropouts, noise riding on the signal and a low or shifted high level.',
          'A scope catches glitches a meter averages away. A speed sensor that drops out for a few milliseconds can set codes or cause a stumble while a meter still reads normal. Most service tools also graph data, but at slower update rates than a scope.',
        ],
      },
    ],
    specs: [
      { item: 'Sensor reference voltage', value: '≈ 5.0 V regulated' },
      { item: 'Typical three-wire sensor signal range', value: '≈ 0.5–4.5 V' },
      { item: 'NTC thermistor', value: 'resistance falls as temperature rises' },
      { item: 'Open thermistor circuit', value: 'reads ≈ 5 V, very cold, FMI 3' },
      { item: 'Hall sensor output', value: 'square wave; amplitude constant with speed' },
      { item: 'Variable reluctance output', value: 'AC; amplitude and frequency rise with speed' },
    ],
    procedures: [
      {
        id: 'elec-scope-speed',
        title: 'Check a speed sensor with a scope',
        purpose: 'Verify signal quality from a magnetic or Hall speed sensor.',
        tools: ['Oscilloscope or graphing meter', 'Back-probe pins', 'Wiring diagram'],
        steps: [
          { text: 'Identify the sensor type and its signal and ground pins from the diagram.' },
          { text: 'Back-probe the signal and ground. Set the scope to about 2–5 V per division and 5–20 ms per division to start.' },
          { text: 'Turn the wheel or shaft, or run the engine, and adjust until several clean cycles are visible.' },
          { text: 'Check amplitude, shape and regularity. Look for missing or distorted pulses.' },
          { text: 'For a weak magnetic signal, check air gap, tone wheel damage and debris on the sensor tip.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Temperature reads −40 °F, FMI 3', causes: ['Open sensor or signal wire', 'Disconnected connector'], checks: ['Unplug sensor, check reference at harness', 'Sensor resistance vs temperature chart'], codes: ['SPN 110 FMI 3'] },
      { symptom: 'Several sensors with FMI 4 at once', causes: ['Shared 5 V reference shorted to ground'], checks: ['Unplug sensors one at a time and watch reference recover'] },
      { symptom: 'Speed signal lost at low speed only', causes: ['Excess air gap on magnetic sensor', 'Weak sensor magnet'], checks: ['Push sensor to tone wheel (ABS type)', 'Scope signal amplitude'] },
      { symptom: 'Actuator does not move', causes: ['Open coil', 'Driver fault', 'Mechanical sticking'], checks: ['Coil resistance', 'Scope driver output', 'Actuator test in service tool'] },
    ],
    terms: [
      { term: 'NTC thermistor', def: 'Resistor whose resistance falls as its temperature rises.' },
      { term: 'Pull-up resistor', def: 'Resistor from a supply to a signal line inside the module.' },
      { term: 'Hall-effect sensor', def: 'Three-wire sensor that switches on and off in a magnetic field, giving a square wave.' },
      { term: 'Variable reluctance sensor', def: 'Two-wire magnetic sensor that generates AC voltage as teeth pass.' },
      { term: 'Duty cycle', def: 'Percentage of time a pulsed signal is on.' },
      { term: 'Time base', def: 'The horizontal scale of an oscilloscope, in time per division.' },
    ],
    quiz: [
      { q: 'As engine coolant warms, an NTC sensor signal voltage:', choices: ['Rises', 'Falls', 'Stays the same', 'Becomes AC'], answer: 1, why: 'Resistance falls with heat, so the junction voltage falls.' },
      { q: 'A temperature sensor circuit that is open reads:', choices: ['Near 0 V, very hot', 'Near 5 V, very cold', 'Normal', '12 V'], answer: 1, why: 'With no path to ground the pull-up holds the signal near 5 V.' },
      { q: 'Which sensor gives a signal whose amplitude grows with speed?', choices: ['Hall-effect', 'Variable reluctance (magnetic)', 'Thermistor', 'Pressure transducer'], answer: 1, why: 'A magnetic sensor generates more voltage as teeth pass faster.' },
      { q: 'A PWM signal on at 30% of each cycle has a duty cycle of:', choices: ['30%', '70%', '130%', '3%'], answer: 0, why: 'Duty cycle is the on-time percentage.' },
      { q: 'Why do three-wire sensors use about 0.5–4.5 V instead of 0–5 V?', choices: ['To save power', 'So the ECM can tell a wiring fault from a real reading', 'Because the battery is 12 V', 'To make the signal AC'], answer: 1, why: 'Readings near 0 or 5 V are recognized as shorts or opens.' },
    ],
    sources: ['ase-el-truck', 'sae-j1939', 'oem-pub'],
    sim: [{ label: 'Multimeter simulator', href: '#meter' }, { label: 'Scan tool', href: '#scan' }],
  },
  {
    id: 'elec-drain',
    area: 'electrical',
    task: 'Electrical · B. Battery · D. Charging',
    title: 'Battery drain, parasitic draw and low voltage protection',
    summary: 'A truck that is dead after the weekend has a battery problem, a charging problem or a key-off drain. This lesson shows how to measure parasitic draw correctly, find what is causing it, and understand disconnects and low voltage protection.',
    objectives: [
      'Separate a weak battery, an undercharging system and a key-off drain.',
      'Measure parasitic draw without waking modules or blowing the meter.',
      'Find the drawing circuit by pulling fuses or measuring voltage drop across them.',
      'Explain battery disconnects, low voltage disconnects and auxiliary battery isolation.',
    ],
    sections: [
      {
        h: 'Three reasons a truck goes dead',
        p: [
          'Start by charging and testing every battery in the pack. One bad battery in a parallel pack drags the others down. Next check that the charging system brings the batteries back to full charge in normal use; a truck that mostly idles or makes short trips may never fully recharge. Only then measure key-off draw. Ask about added equipment: inverters, telematics units, refrigerators, lift gates, cameras and aftermarket lights are common sources of drain.',
        ],
      },
      {
        h: 'Measuring parasitic draw',
        fig: 'parasitic-draw',
        p: [
          'Parasitic draw is the current the truck uses with the key off and everything shut down. Modules stay awake for a while after key-off and then go to sleep; some take several minutes and a few take longer. Opening a door, turning the key or disconnecting a battery cable can wake them and restart the timer.',
          'The cleanest method is a low-current DC amp clamp around all the negative cables. If you must put a meter in series, install a jumper or a battery disconnect switch across the meter first, so the circuit never opens and the modules do not wake; then open the jumper to read through the meter. Start on the 10 A range and only move to the milliamp range when you know the current is small, or the meter fuse will blow. Wait for the draw to settle to its sleep value.',
          'Compare with the maker\'s limit. As a rule of thumb, current × hours = amp-hours removed: 50 mA for 30 days removes about 36 Ah, which a large pack can tolerate, but 500 mA removes the same in three days. Keep in mind cranking needs the batteries well charged, especially in cold weather.',
        ],
      },
      {
        h: 'Finding the circuit',
        p: [
          'Once draw is too high, find which circuit carries it. Pulling fuses one at a time works, but pulling fuses can wake modules. A faster way that does not disturb the circuit is to measure the tiny voltage drop across each fuse with a meter on the millivolt range: any fuse with measurable drop is carrying current, and published charts convert fuse drop to milliamps for each fuse size. Then follow that circuit on the diagram to the loads and unplug them one at a time.',
          'Also check circuits that bypass the fuse box: alternator output (a failed diode can drain the battery), starter feed, direct battery feeds to inverters or the power distribution module, and aftermarket equipment wired straight to the battery.',
        ],
      },
      {
        h: 'Disconnects and low voltage protection',
        p: [
          'Many trucks have a manual battery disconnect switch that isolates the batteries for storage or service. Some circuits, such as the engine ECM memory, tachograph or telematics, may be wired ahead of it by design. A low voltage disconnect (LVD) automatically opens non-essential circuits, usually sleeper loads, when battery voltage falls to a set point (often around 12 V) so the driver can still start the engine. Trucks with an auxiliary battery for sleeper or APU loads use an isolator or a battery separator that charges both banks while running but keeps the auxiliary bank from draining the starting batteries.',
        ],
      },
    ],
    specs: [
      { item: 'Amp-hours removed', value: 'current (A) × hours' },
      { item: '50 mA for 30 days', value: '≈ 36 Ah' },
      { item: 'Meter range', value: 'start on 10 A; go to mA only after confirming small current' },
      { item: 'Typical LVD set point', value: 'often around 12 V (programmable)' },
    ],
    procedures: [
      {
        id: 'elec-draw-test',
        title: 'Parasitic draw test',
        purpose: 'Measure key-off current without waking modules.',
        tools: ['Low-amp DC clamp or DMM with jumper lead', 'Wiring diagram', 'Fuse voltage drop chart'],
        steps: [
          { text: 'Fully charge and test the batteries. Turn off all loads, close doors and remove the key. Latch door switches if you need the doors open.' },
          { text: 'Clamp all negative cables with the low-amp clamp, or install the meter in series with a jumper across it, then remove the jumper.', caution: 'Start on the 10 A range to protect the meter fuse.' },
          { text: 'Wait for modules to sleep and the reading to stabilize. Record the value.' },
          { text: 'If over spec, measure millivolt drop across each fuse to find the circuit carrying current.' },
          { text: 'Follow that circuit to the load, unplug loads one at a time, and fix or reconfigure the cause.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Dead batteries after a weekend', causes: ['Excessive key-off draw', 'Weak battery in pack', 'Undercharging'], checks: ['Test each battery', 'Charging output', 'Parasitic draw'] },
      { symptom: 'Draw high but drops when alternator is disconnected', causes: ['Leaking alternator diode'], checks: ['AC ripple test', 'Alternator draw'] },
      { symptom: 'Draw high, no fuse shows drop', causes: ['Load wired directly to battery', 'Inverter or aftermarket equipment'], checks: ['Clamp each battery cable branch', 'Inspect direct battery connections'] },
      { symptom: 'Sleeper loads shut off at night', causes: ['LVD operating as designed on low batteries', 'Weak sleeper batteries'], checks: ['Battery state of charge', 'LVD setting'] },
    ],
    terms: [
      { term: 'Parasitic draw', def: 'Current used by a vehicle with the key off and systems asleep.' },
      { term: 'Sleep mode', def: 'Low-power state modules enter some time after key-off.' },
      { term: 'LVD', def: 'Low voltage disconnect that drops non-essential loads at a set voltage.' },
      { term: 'Battery isolator', def: 'Device that charges two battery banks but keeps one from draining the other.' },
    ],
    quiz: [
      { q: 'A 50 mA draw for 30 days removes about:', choices: ['1.5 Ah', '36 Ah', '150 Ah', '360 Ah'], answer: 1, why: '0.05 A × 720 h = 36 Ah.' },
      { q: 'Why install a jumper across the meter before opening the circuit?', choices: ['To keep modules from waking up and to protect the meter', 'To charge the battery', 'To measure voltage', 'It is not needed'], answer: 0, why: 'Opening the circuit can wake modules and give a false high reading.' },
      { q: 'A quick way to find which fuse carries a draw without pulling fuses is to:', choices: ['Measure millivolt drop across each fuse', 'Measure battery voltage', 'Check fuse color', 'Use a test light on each fuse'], answer: 0, why: 'Current through a fuse creates a small, measurable voltage drop.' },
      { q: 'A low voltage disconnect is designed to:', choices: ['Charge the batteries', 'Shed non-essential loads so the engine can still start', 'Raise alternator output', 'Disable ABS'], answer: 1, why: 'It protects starting capacity.' },
    ],
    sources: ['ase-el-truck', 'tmc-rp', 'oem-pub'],
    sim: [{ label: 'Multimeter simulator', href: '#meter' }],
  },
  {
    id: 'elec-mux',
    area: 'electrical',
    task: 'Electrical · F. Gauges, Warning Devices · G. Related Systems',
    title: 'Multiplexed body controls and smart power distribution',
    summary: 'Modern trucks run lights, wipers, gauges and accessories through body controllers and solid-state power modules rather than hard-wired switches and relays. This lesson explains how multiplexed systems work and how to diagnose them with the service tool and a meter.',
    objectives: [
      'Explain multiplexing: inputs, the network, and outputs controlled by modules.',
      'Describe solid-state outputs and their built-in fault detection.',
      'Use the service tool to read inputs, command outputs and change feature parameters.',
      'Diagnose a multiplexed feature by deciding whether the fault is input, logic, network or output.',
    ],
    sections: [
      {
        h: 'What multiplexing means',
        p: [
          'In a multiplexed system, a switch does not carry the load current. It sends a low-current signal to a module, which tells another module, over a data network, to turn the load on. A headlamp switch may be read by a cab switch pack on a LIN or proprietary bus, passed to the body controller, sent over the vehicle CAN network to a chassis module near the front of the truck, which then switches power to the lamps. This cuts the number and size of wires through the cab, allows features such as automatic headlamps and daytime running lights in software, and lets modules report faults.',
          'Body controllers (often called the central or cab controller) hold the logic and parameters. Chassis or power distribution modules near the loads hold solid-state outputs. Instrument clusters, door modules and switch packs are inputs and outputs too. Different truck makers use different names and architectures, but the input–logic–network–output idea is the same.',
        ],
      },
      {
        h: 'Solid-state outputs',
        p: [
          'Instead of a fuse and relay, many outputs use a smart high-side driver (a MOSFET with built-in current sensing). It switches the load, limits current, shuts off when it sees a short, and reports open loads or shorts to the module, which sets a fault code. Some outputs reset automatically when the fault clears; others need a key cycle. Because of this, a test light may not light on some outputs, and an incandescent bulb replaced with an LED may be flagged as an open load unless the module is reconfigured for LEDs.',
          'Do not jump power to a module output or load with a fused jumper unless the procedure allows it, and never back-feed a module output. Check the output with the service tool\'s output test, measuring voltage at the load with the load connected.',
        ],
      },
      {
        h: 'Diagnosing a multiplexed feature',
        p: [
          'Break the problem into four parts. Input: does the module see the switch? Watch the switch status in the service tool while operating it. Logic: are the conditions to run the feature met, and is the feature enabled in the parameters? Many features need conditions such as park brake set or engine running. Network: is every module online and is the backbone healthy? Output: when commanded (by the feature or by the service tool output test), does the output turn on, and does the load receive voltage?',
          'If the input is seen and the output works on command, the problem is logic or programming. If the output test works but the load does not, the fault is in the output wiring or the load. If the module cannot see the switch, test the switch and its circuit. A feature that suddenly stops working after a module replacement often needs parameters copied or reprogrammed.',
        ],
      },
    ],
    specs: [
      { item: 'Inputs', value: 'switches and sensors read by modules (low current)' },
      { item: 'Outputs', value: 'relays or solid-state drivers controlled by modules' },
      { item: 'Common sub-buses', value: 'LIN for switch packs; J1939 / proprietary CAN between modules' },
    ],
    procedures: [
      {
        id: 'elec-mux-diag',
        title: 'Diagnose an inoperative multiplexed feature',
        purpose: 'Find whether a feature fault is input, logic, network or output.',
        tools: ['Maker\'s service tool', 'DMM', 'Wiring diagram'],
        steps: [
          { text: 'Read codes in all body and chassis modules.' },
          { text: 'Operate the switch while watching its input status in the service tool.' },
          { text: 'Check the feature\'s enable parameter and required conditions.' },
          { text: 'Use the output test to command the load on. Measure voltage at the load with it connected.' },
          { text: 'Repair the failed part; if a module was replaced, restore its parameters.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Switch has no effect, input not seen in service tool', causes: ['Failed switch', 'Switch pack off its sub-bus', 'Wiring fault'], checks: ['Switch status', 'Switch pack communication', 'Switch circuit'] },
      { symptom: 'Output works in output test but not with switch', causes: ['Feature disabled', 'Required condition not met', 'Wrong parameter after module replacement'], checks: ['Parameters', 'Conditions list'] },
      { symptom: 'Output test commands on, load does not work', causes: ['Open output wiring', 'Bad ground at load', 'Failed load'], checks: ['Voltage at load connected', 'Ground drop'] },
      { symptom: 'Open-load code after LED lamp install', causes: ['Module expects incandescent current'], checks: ['Set output to LED mode or use approved lamp'] },
    ],
    terms: [
      { term: 'Multiplexing', def: 'Sending many control signals over a shared network instead of individual wires.' },
      { term: 'Body controller', def: 'Module that holds the logic for cab and body features.' },
      { term: 'Solid-state output', def: 'Transistor-based switch that controls a load and detects faults.' },
      { term: 'LIN bus', def: 'Low-speed single-wire network often used for switch packs and small devices.' },
      { term: 'Output test', def: 'Service tool function that commands a module output on or off.' },
    ],
    quiz: [
      { q: 'In a multiplexed lighting system, the headlamp switch usually:', choices: ['Carries full lamp current', 'Sends a low-current signal to a module', 'Is connected straight to the battery', 'Replaces the fuse'], answer: 1, why: 'Modules switch the load; the switch is only an input.' },
      { q: 'If the service tool output test turns the lamp on but the switch does not, the fault is most likely:', choices: ['The lamp', 'The output wiring', 'Input, logic or parameters', 'The battery'], answer: 2, why: 'The output path works, so the problem is before it.' },
      { q: 'Replacing a bulb with an LED sets an open-load code because:', choices: ['LEDs draw much less current than the module expects', 'LEDs are illegal', 'LEDs short the circuit', 'LEDs need AC'], answer: 0, why: 'Smart outputs detect low current as an open circuit.' },
      { q: 'After replacing a body controller, features stop working. The likely fix is:', choices: ['Replace switches', 'Program or copy the parameters into the new module', 'Change the battery', 'Replace the cluster'], answer: 1, why: 'New modules need the truck\'s feature configuration.' },
    ],
    sources: ['ase-el-truck', 'sae-j1939', 'oem-pub', 'tmc-rp'],
    sim: [{ label: 'CAN bus simulator', href: '#bus' }, { label: 'Scan tool', href: '#scan' }],
  },
];

export const HVAC_B: Lesson[] = [
  {
    id: 'hvac-electrical',
    area: 'hvac',
    task: 'HVAC · A/C Electrical Controls and Diagnosis',
    title: 'A/C electrical controls and pressure pattern diagnosis',
    summary: 'Many no-cool complaints are electrical: a clutch that does not engage, a switch that opens, a fan that does not come on. This lesson covers the A/C control circuit on heavy trucks and how to read high- and low-side pressure patterns to find the fault.',
    objectives: [
      'Trace the compressor clutch circuit through its switches and controls.',
      'Test a compressor clutch coil and air gap.',
      'Explain how A/C pressure controls engine fan engagement on heavy trucks.',
      'Use high- and low-side pressure patterns to diagnose refrigerant and component faults.',
      'Describe refrigerant identification and the risks of mixing refrigerants.',
    ],
    sections: [
      {
        h: 'The clutch control circuit',
        fig: 'ac-clutch-circuit',
        p: [
          'The compressor runs only when its electromagnetic clutch is energized, pulling the armature plate against the spinning pulley. On most trucks power to the clutch passes through the HVAC control (or a module output), a low-pressure cutout switch that opens if charge is too low to protect the compressor from running without oil flow, a high-pressure cutout that opens if pressure rises too high, and sometimes an evaporator freeze switch or thermistor that cycles the clutch to keep the evaporator from icing. Combined binary or trinary switches put several of these functions in one housing. Many newer trucks read a pressure transducer and let a module decide.',
          'Diagnose a clutch that will not engage by checking for voltage at the clutch connector with A/C requested. Voltage present: check the clutch ground, coil resistance (typically a few ohms; check spec) and air gap. No voltage: work back through the switches and control using the diagram, starting with the pressure switches, since a low charge is the most common reason a low-pressure switch opens.',
          'The clutch air gap between armature and pulley is set with shims and checked with a non-magnetic feeler gauge; a common range is roughly 0.015 to 0.030 in, but use the specification. Too large a gap causes slipping and noise; too small causes drag and noise when disengaged.',
        ],
      },
      {
        h: 'Fan control and condenser airflow',
        p: [
          'The condenser sits in front of the radiator and must reject heat to outside air. At low road speed or idle there is not enough ram air, so heavy trucks engage the engine fan when A/C head pressure rises to a set point. A pressure switch or transducer signals the ECM (or the fan control solenoid directly) to engage the fan. If the fan does not engage, head pressure climbs, cooling falls off at idle, and the high-pressure cutout may cycle the compressor. Check the fan request in live data, the switch and the fan clutch air supply or solenoid.',
          'Dirt, bugs and bent fins on the condenser, a missing shroud seal or a condenser blocked by a bug screen raise head pressure the same way. Clean the condenser from the engine side out.',
        ],
      },
      {
        h: 'Reading pressure patterns',
        p: [
          'With gauges connected, engine at a fast idle (often about 1,500 rpm), doors open, blower on high and maximum cooling selected, compare high- and low-side pressures with the maker\'s chart for the ambient temperature and humidity. A rough rule for R-134a is that normal high-side pressure is about two to two-and-a-half times ambient temperature in °F, read as psi, but the chart rules. The patterns below are the classic ones; the faults table lists them with causes and checks.',
          'Low on both sides: undercharge from a leak. High on both sides: overcharge, poor condenser airflow, a fan not engaging or air in the system. Low side high and high side low: a weak compressor that cannot pump. Low side very low or in vacuum with high side low or normal: a restriction (clogged orifice, stuck-closed expansion valve, plugged drier) or moisture freezing at the metering device; frost often forms right after the restriction. Low side high with high side normal-to-high and a frosted suction line: an expansion valve stuck open, flooding the evaporator.',
        ],
      },
      {
        h: 'Refrigerant identification',
        p: [
          'Most heavy trucks use R-134a; some newer vehicles use R-1234yf, which has its own service fittings, equipment and oils and is mildly flammable. Always check the underhood label. Use a refrigerant identifier before recovering from an unknown system; contaminated or mixed refrigerant (including hydrocarbon "stop leak" refills) can ruin a recovery machine and its supply of recycled refrigerant. Do not mix refrigerants or oils. Recovery and recharge rules from the existing A/C service lesson still apply.',
        ],
      },
    ],
    specs: [
      { item: 'Clutch coil resistance', value: 'typically a few ohms (check spec)' },
      { item: 'Clutch air gap', value: 'often ≈ 0.015–0.030 in (check spec)' },
      { item: 'Test conditions', value: 'fast idle ≈ 1,500 rpm, blower high, max cool, doors open' },
      { item: 'R-134a high-side rule of thumb', value: '≈ 2–2.5 × ambient °F, in psi', note: 'Use the maker\'s chart.' },
    ],
    procedures: [
      {
        id: 'hvac-clutch-test',
        title: 'Compressor clutch will not engage',
        purpose: 'Find why the A/C clutch does not engage when A/C is requested.',
        tools: ['DMM', 'Manifold gauges', 'Wiring diagram', 'Feeler gauge (non-magnetic)'],
        steps: [
          { text: 'Connect gauges. If static pressure is very low, the low-pressure switch is likely open; find the leak first.', caution: 'Wear eye protection when connecting refrigerant gauges.' },
          { text: 'Request A/C and measure voltage at the clutch connector.' },
          { text: 'If voltage is present, check the ground and the coil resistance, then the air gap.' },
          { text: 'If no voltage, check each switch in the circuit for continuity with the system charged, and the control or module output.' },
          { text: 'Repair and confirm the clutch cycles normally and pressures are in range.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Low side low, high side low', causes: ['Undercharge (leak)'], checks: ['Leak test', 'Recover, repair and recharge by weight'] },
      { symptom: 'Low side high, high side high', causes: ['Overcharge', 'Poor condenser airflow', 'Fan not engaging at set pressure', 'Air in system'], checks: ['Condenser condition', 'Fan request and engagement', 'Recover and recharge by weight'] },
      { symptom: 'Low side high, high side low', causes: ['Weak compressor (worn valves)'], checks: ['Compressor performance', 'Clutch slipping'] },
      { symptom: 'Low side very low or vacuum, high side low or normal', causes: ['Restriction at orifice tube or TXV', 'Plugged receiver-drier', 'Moisture freezing'], checks: ['Frost location', 'Replace restricted part and drier, evacuate fully'] },
      { symptom: 'Low side high, suction line frosted', causes: ['Expansion valve stuck open'], checks: ['TXV sensing bulb mounting', 'Replace TXV'] },
      { symptom: 'Cools on the highway, not at idle', causes: ['Fan not engaging on A/C pressure', 'Dirty condenser'], checks: ['Fan switch and live data', 'Clean condenser'] },
    ],
    terms: [
      { term: 'Binary / trinary switch', def: 'Pressure switch with low and high cutout functions (trinary adds a fan signal).' },
      { term: 'Clutch air gap', def: 'Clearance between the clutch armature and pulley when disengaged.' },
      { term: 'Head pressure', def: 'High-side (discharge) pressure.' },
      { term: 'Refrigerant identifier', def: 'Instrument that checks refrigerant type and purity before recovery.' },
      { term: 'Flooding', def: 'Too much liquid refrigerant entering the evaporator, often from a stuck-open TXV.' },
    ],
    quiz: [
      { q: 'High and low side pressures both low most likely means:', choices: ['Overcharge', 'Undercharge from a leak', 'Weak compressor', 'Stuck-open TXV'], answer: 1, why: 'Not enough refrigerant lowers pressure on both sides.' },
      { q: 'A/C cools on the highway but not at idle on a truck. A likely cause is:', choices: ['Fan not engaging on high A/C pressure', 'Overcharge of oil', 'Bad blower motor', 'Low coolant'], answer: 0, why: 'At idle the condenser needs the engine fan for airflow.' },
      { q: 'Low side high and high side low indicates:', choices: ['A restriction', 'A weak compressor', 'Overcharge', 'Air in system'], answer: 1, why: 'A compressor that cannot pump leaves pressures close together.' },
      { q: 'Before recovering refrigerant from an unknown system you should:', choices: ['Vent a little to smell it', 'Use a refrigerant identifier', 'Add R-134a', 'Run the engine at max rpm'], answer: 1, why: 'Contaminated refrigerant can ruin the machine and its stored refrigerant.' },
      { q: 'If voltage is present at the clutch but it does not engage, check:', choices: ['The low-pressure switch', 'Clutch ground, coil resistance and air gap', 'The blower', 'Refrigerant type'], answer: 1, why: 'Power is reaching the clutch, so the clutch or its ground is at fault.' },
    ],
    sources: ['epa-608', 'ase-t', 'oem-pub', 'tmc-rp'],
  },
];
