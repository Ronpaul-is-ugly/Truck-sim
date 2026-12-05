// Circuits module, part A: Ohm's law and Watt's law, series/parallel/series-parallel circuits, and voltage drop
// with circuit faults. Practised on the Circuits page (#circuits). Original writing; physics from OpenStax
// University Physics Vol. 2, practice from public OEM and TMC material. Values marked typical are teaching values.
import type { Lesson } from './types';

const TASK = 'Electrical/Electronic Systems · A. General Electrical Systems Diagnosis';

export const CIRCUITS_A: Lesson[] = [
  {
    id: 'elec-ohm',
    area: 'electrical',
    task: TASK,
    title: "Ohm's law and Watt's law on a truck",
    summary: 'What voltage, current, resistance and power really are, how Ohm\'s law and Watt\'s law tie them together, and how to use them to predict what a 12 V or 24 V truck circuit should do before you put a meter on it.',
    objectives: [
      'Define voltage, current, resistance and power, with their units and symbols.',
      'Use E = I × R in all three arrangements to find a missing value.',
      'Use P = E × I, P = I² × R and P = E² ÷ R to find power, current and heat.',
      'Explain why the same load draws twice the current on 24 V that it draws on 12 V, and why that matters.',
      'Estimate current draw from a part\'s wattage rating to size wires and fuses.',
      'Explain why a stalled motor or a cold lamp draws more current than a running motor or a hot lamp.',
    ],
    sections: [
      {
        h: 'Charge, current and the push behind it',
        p: [
          'Every metal wire is full of electrons that are free to drift from atom to atom. Current (symbol I, measured in amperes or amps, A) is the rate at which that charge moves past a point: one amp is one coulomb, about 6.24 × 10¹⁸ electrons, per second. In a truck the current through a marker lamp is a fraction of an amp, a headlamp about 4–5 A, a cooling fan or blower 10–30 A, and a starter several hundred amps while cranking.',
          'Charge only moves when something pushes it. Voltage (E, volts) is that push: the difference in electrical potential energy between two points, per unit of charge. A battery keeps its positive post about 12.6 V higher than its negative post by chemical reaction, and an alternator does it by spinning a magnetic field past copper windings. In Ohm\'s law and on most technician exams voltage is written E, for electromotive force (EMF), the old name for that push; the unit is still the volt, V. So E = 12.6 V reads "the voltage is 12.6 volts": the letter E names the quantity and the letter V names the unit. This course uses E, I and R throughout. Voltage is always measured between two points. "12 volts at the lamp" means 12 V between the lamp feed and something else, usually ground, and saying which two points is the first habit of a good technician.',
          'Technicians and most wiring diagrams use conventional current: current flows out of the positive terminal, through the circuit and back into the negative terminal. The electrons actually drift the other way. It makes no difference to any calculation or test, and this course uses conventional current throughout, as the Circuits page does when it animates current flow.',
        ],
      },
      {
        h: 'Resistance: what limits the current',
        fig: 'ohm-law',
        p: [
          'Resistance (R, ohms, Ω) is opposition to current. Every material has some: copper has very little, so it is used for wire; carbon, nichrome and tungsten have more, so they are used for resistors, heaters and lamp filaments; rubber and plastic have so much that they insulate. The resistance of a wire goes up with its length and down with its cross-sectional area, which is why a long run to the back of a trailer needs a thicker wire than a short one carrying the same current.',
          'Resistance also changes with temperature. Most metals gain resistance as they get hot. A tungsten lamp filament has roughly a twelfth of its working resistance when cold, so a lamp takes a large surge of current for the first fraction of a second, and an ohmmeter on a cold bulb reads far less than the hot-resistance calculation predicts. Thermistors are made to change resistance strongly with temperature, which is how most temperature sensors work.',
          'A load is any part that does useful work with current: a lamp, a motor, a heater, a solenoid, a module. Its resistance (or its behaviour, for motors and electronics) sets how much current the circuit draws. Wires, connectors, switches and grounds should add as little resistance as possible, because any resistance there takes voltage away from the load.',
        ],
      },
      {
        h: "Ohm's law",
        p: [
          'Georg Ohm found that for a resistor the current is proportional to the voltage across it: double the push and you double the flow. Written as an equation, E = I × R. Rearranged, I = E ÷ R and R = E ÷ I. If you know any two of the three you can find the third. The triangle memory aid puts E on top and I and R underneath: cover the one you want and the other two show you whether to multiply or divide.',
          'Worked example: a 12.6 V battery feeds a 2.4 Ω heater element. I = E ÷ R = 12.6 ÷ 2.4 = 5.25 A. Now run the same element on a 25.2 V (24 V system) supply: I = 25.2 ÷ 2.4 = 10.5 A. The resistance did not change, so doubling the voltage doubled the current. That is why a 12 V part fitted to a 24 V truck draws twice the current it was designed for and fails quickly.',
          'Worked example the other way: a relay coil draws 0.15 A when 12.6 V is across it. R = E ÷ I = 12.6 ÷ 0.15 = 84 Ω. Measuring the coil with an ohmmeter should show about that figure. If it reads OL the coil is open; if it reads a few ohms the coil is shorted and will draw too much current from the switch or module output that drives it.',
          'Ohm\'s law is exact for resistors and wires and close enough for lamps once they are hot. It does not describe motors, diodes or electronic modules directly, because their current depends on speed, direction or what the electronics decide. Even so, E = I × R still works for the wires and connections that feed them, which is where most faults live.',
        ],
      },
      {
        h: "Watt's law and heat",
        p: [
          'Power (P, watts, W) is the rate at which a load turns electrical energy into light, heat or motion. P = E × I. A headlamp drawing 4.3 A at 12.8 V uses about 55 W. Substituting Ohm\'s law gives two more forms that are often handier: P = I² × R and P = E² ÷ R. The I² × R form explains heat in wires and connections: double the current through a corroded terminal and it makes four times the heat. That is how a high-resistance connection melts a fuse holder or a connector body while the fuse itself never blows.',
          'Bulbs, heaters and motors are rated in watts at a nominal voltage. Divide watts by volts to get the current the circuit must carry: a 1500 W 120 V block heater draws 12.5 A from the shop outlet; a 300 W inverter load on a 12 V truck draws 25 A from the batteries before inverter losses, which is why inverter cables are so heavy.',
          'The E² ÷ R form explains what happens when a part sees the wrong voltage. A 12 V, 27 W stop lamp has a hot resistance of about 5.3 Ω. On 24 V it would try to make 24² ÷ 5.3 ≈ 109 W, four times its rating, and the filament burns open in moments. On the Circuits page, set the parallel lamp bench to 24 V to see it happen.',
        ],
      },
      {
        h: 'Twelve volts and twenty-four volts',
        p: [
          'North American highway trucks use 12 V electrical systems, usually with three or four 12 V batteries in parallel so that voltage stays at 12 V and their capacity adds. Many buses, military vehicles, off-road machines and trucks built for other markets use 24 V, often two banks of 12 V batteries in series. Some 12 V trucks have a 24 V starter fed through a series-parallel switch only while cranking.',
          'For the same power, a 24 V system carries half the current of a 12 V system (P = E × I). Half the current means a quarter of the I² × R loss in the same wire, or a thinner wire for the same loss, which is the main reason heavy equipment uses 24 V. The battery and charging voltages double too: a healthy 24 V system charges at about 27–28 V instead of 13.5–14.2 V.',
          'When you work on a 24 V truck, every specification written in volts changes with it: bulbs, relays, solenoids and modules are 24 V parts, and a 12 V test light or power probe may be damaged. Voltage drop guidelines are often doubled as well. Check which system you have before you connect anything.',
        ],
      },
      {
        h: 'Why current changes: cold lamps and stalled motors',
        p: [
          'Two everyday truck effects trip up students who use Ohm\'s law blindly. First, lamps: the filament\'s resistance rises as it heats, so the inrush current at switch-on can be ten times the running current. Lamp circuits and their fuses are designed around this, and it is one reason an ohmmeter is a poor way to judge a bulb other than to see if it is open.',
          'Second, motors: a spinning DC motor generates a back voltage (counter-EMF) that opposes the supply and limits current. Stall it and that back voltage disappears, so the only thing limiting current is the resistance of the windings and wiring, perhaps a few tenths of an ohm. A cooling fan that runs at 15 A can draw 35 A or more if its blades are jammed with ice, and that is what blows its fuse. A starter cranking a seized engine draws far more than one cranking a healthy engine. On the relay bench, load the seized motor fault and watch the fuse go.',
        ],
      },
    ],
    specs: [
      { item: "Ohm's law", value: 'E = I × R · I = E ÷ R · R = E ÷ I' },
      { item: "Watt's law", value: 'P = E × I = I² × R = E² ÷ R' },
      { item: 'Charged 12 V battery (rested)', value: '≈ 12.6–12.7 V' },
      { item: '12 V charging voltage', value: '≈ 13.5–14.2 V', note: 'Varies with temperature and the regulator. Use the maker\'s spec.' },
      { item: '24 V charging voltage', value: '≈ 27–28.4 V' },
      { item: 'Halogen headlamp, 55 W at 12.8 V', value: '≈ 4.3 A, ≈ 3 Ω hot' },
      { item: 'Cold filament resistance', value: '≈ 1/10 to 1/15 of hot resistance', note: 'Typical for tungsten.' },
    ],
    procedures: [
      {
        id: 'ohm-predict',
        title: 'Predict, then measure: check a load against Ohm\'s law',
        purpose: 'Decide whether a load is drawing the right current by comparing a calculation with real readings.',
        tools: ['DMM with amp clamp', 'Wiring diagram or component rating'],
        steps: [
          { text: 'Find the load\'s rating (watts, or specified current) and the system voltage. Calculate the expected current: I = P ÷ E.' },
          { text: 'Operate the circuit. Measure the voltage across the load itself (red on the load feed, black on the load ground terminal).', caution: 'Probe from the back of the connector or with proper test leads; do not pierce wire insulation.' },
          { text: 'Clamp the load current with the amp clamp. Zero the clamp first, and clamp only one wire.' },
          { text: 'Calculate the load\'s actual resistance from your readings (R = E ÷ I) and its actual power (P = E × I).' },
          { text: 'Compare. Low voltage at the load with normal resistance points to the wiring (do voltage drop tests). Normal voltage but high current points to a shorted or binding load. Normal voltage but low current points to a worn or high-resistance load.' },
        ],
      },
    ],
    faults: [
      { symptom: 'New bulb or relay burns out within minutes', causes: ['12 V part on a 24 V system', 'Overcharging (voltage regulator fault)'], checks: ['Check the part\'s voltage rating', 'Measure charging voltage with the engine running'] },
      { symptom: 'Fan fuse blows only on cold mornings', causes: ['Fan blades frozen or jammed: stalled motor draws locked-rotor current'], checks: ['Check the fan turns freely', 'Clamp the fan current at start-up'] },
      { symptom: 'Load works but is weak (dim lamp, slow motor)', causes: ['Low voltage at the load from resistance in the feed or ground', 'Worn load'], checks: ['Measure voltage across the load while it runs and compare with the battery', 'Voltage drop test both sides'] },
    ],
    terms: [
      { term: 'Voltage (E)', def: 'Electrical pressure: the difference in potential between two points, in volts. Written E, for electromotive force, in Ohm\'s law: E = I × R.' },
      { term: 'Electromotive force (EMF)', def: 'The push a battery or alternator creates; the reason Ohm\'s law writes voltage as E. Measured in volts.' },
      { term: 'Current (I)', def: 'The rate of flow of charge, in amperes (amps).' },
      { term: 'Resistance (R)', def: 'Opposition to current, in ohms (Ω).' },
      { term: 'Power (P)', def: 'The rate of doing work or making heat, in watts: P = E × I.' },
      { term: 'Conventional current', def: 'Current treated as flowing from positive to negative through the circuit; used on wiring diagrams.' },
      { term: 'Counter-EMF', def: 'The back voltage a spinning motor generates; it limits the motor\'s running current.' },
      { term: 'Inrush current', def: 'The high current a cold lamp or a starting motor draws for a moment before reaching normal operation.' },
    ],
    quiz: [
      { q: 'A 24 V circuit has 8 Ω of resistance. The current is:', choices: ['0.33 A', '3 A', '192 A', '16 A'], answer: 1, why: 'I = E ÷ R = 24 ÷ 8 = 3 A.' },
      { q: 'A relay coil draws 0.18 A from a 12.6 V supply. Its resistance is about:', choices: ['2.3 Ω', '12.6 Ω', '70 Ω', '700 Ω'], answer: 2, why: 'R = E ÷ I = 12.6 ÷ 0.18 = 70 Ω.' },
      { q: 'A 70 W lamp on a 14 V circuit draws:', choices: ['0.2 A', '5 A', '84 A', '980 A'], answer: 1, why: 'I = P ÷ E = 70 ÷ 14 = 5 A.' },
      { q: 'If the current through a corroded terminal doubles, the heat made in it:', choices: ['Halves', 'Stays the same', 'Doubles', 'Is four times as much'], answer: 3, why: 'Heat = I² × R, so twice the current gives four times the heat.' },
      { q: 'A 12 V, 27 W lamp is fitted to a 24 V truck. Its power is about:', choices: ['13.5 W', '27 W', '54 W', '108 W'], answer: 3, why: 'P = E² ÷ R. Doubling the voltage with the same resistance gives four times the power, so the filament burns out.' },
      { q: 'For the same power, a 24 V system compared with a 12 V system carries:', choices: ['Twice the current', 'The same current', 'Half the current', 'A quarter of the current'], answer: 2, why: 'P = E × I. Double E means half I for the same P.' },
      { q: 'Why does a jammed cooling fan blow its fuse?', choices: ['The motor makes more counter-EMF', 'With no rotation there is no counter-EMF, so current rises to the stall value', 'The fan blades short the wiring', 'The fuse is weakened by cold'], answer: 1, why: 'Counter-EMF limits a running motor\'s current. Stalled, only the winding resistance limits it.' },
      { q: 'An ohmmeter on a good 55 W headlamp bulb (cold) reads about 0.25 Ω, yet E²÷P says about 3 Ω. Why?', choices: ['The bulb is shorted', 'The meter is faulty', 'A cold tungsten filament has far less resistance than a hot one', 'Headlamps are not resistive loads'], answer: 2, why: 'Filament resistance rises roughly tenfold or more as it reaches operating temperature.' },
      { q: 'Voltage is always measured:', choices: ['At one point', 'Between two points', 'In series with the load', 'With the circuit off'], answer: 1, why: 'Voltage is a difference in potential between two points; say which two.' },
      { q: 'A load reads normal voltage across it but draws much more current than its rating. The most likely cause is:', choices: ['High resistance in the ground', 'A shorted or binding load', 'A weak battery', 'An open fuse'], answer: 1, why: 'With correct voltage applied, too much current means the load itself has too little resistance or is working too hard.' },
    ],
    sources: ['openstax-up2', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: "Ohm's law bench and practice problems", href: '#circuits' }, { label: 'Multimeter on the whole truck', href: '#meter' }],
  },
  {
    id: 'elec-ohm-dx',
    area: 'electrical',
    task: TASK,
    title: "Using Ohm's law to diagnose: E, I and R on the truck",
    summary: "Ohm's law written the technician's way, E = I × R. How to read the E–I graph, work with milliamps, kilohms and milliohms, reason in proportions without a calculator, and turn three readings into a diagnosis: normal, low, zero or high current each point to a different fault.",
    objectives: [
      'Explain why voltage is written E (electromotive force) in Ohm\'s law and V is kept for the unit.',
      'Read an E–I graph: a resistor gives a straight line through zero whose slope is 1 ÷ R, a lamp filament bends over.',
      'Use the E-I-R-P wheel to find any two quantities from the other two.',
      'Convert between milli, base and kilo units and use them in E = I × R without errors.',
      'Predict by proportion how current and power change when voltage or resistance changes.',
      'Use measured voltage and current to calculate unwanted resistance and decide whether a circuit has an open, a short or a high-resistance fault.',
    ],
    sections: [
      {
        h: 'E, I and R: the letters and what they stand for',
        p: [
          'Textbooks for physicists often write Ohm\'s law as V = I × R. Electrical trade training, ASE-style exams and many service manuals write it E = I × R, and this course does the same. E stands for electromotive force (EMF): the push that a battery makes by chemistry or an alternator makes by spinning a magnetic field past copper. The quantity is E; its unit is the volt, written V. So "E = 12.6 V" reads "the voltage is 12.6 volts". Keeping the letters apart avoids a common mistake on paper: writing V = 12 V and then losing track of which V is the quantity and which is the unit.',
          'I stands for intensity of current, measured in amperes (A). R is resistance in ohms (Ω). Add P for power in watts (W) and you have the four quantities every electrical calculation on a truck uses. Know any two and the other two follow.',
          'You will also see E used for the source and "voltage drop" for what each part uses up. Kirchhoff\'s voltage law says the drops around a loop add up to the source E. When a test asks for "the voltage across the lamp" it is still E, measured between the two lamp terminals, and Ohm\'s law applies to that part alone: E(lamp) = I × R(lamp).',
        ],
      },
      {
        h: 'The E–I graph',
        fig: 'ohm-graph',
        p: [
          'Plot current (I) up the side against voltage (E) along the bottom. For a resistor every point lies on a straight line through zero: zero volts, zero amps; double the volts, double the amps. That straight line is what Ohm\'s law means. The slope of the line is I ÷ E, which is 1 ÷ R, so a steep line is a small resistance and a shallow line is a big one. A 2 Ω heater climbs four times as steeply as an 8 Ω one.',
          'A lamp filament does not give a straight line. As the voltage rises the filament heats, its resistance climbs, and the curve bends over. A 55 W headlamp is about 3 Ω at 12.8 V but well under 1 Ω cold. Any part whose resistance changes with temperature, speed or direction (lamps, motors, diodes, thermistors) is called non-ohmic. Ohm\'s law still applies at any single moment, E = I × R, but R is not a fixed number for that part.',
          'On the Circuits page, the E–I graph in the Ohm\'s law workbench lets you move E and R and watch the operating point slide along the line, with the 12 V and 24 V system bands shaded and the real lamp curve for comparison.',
        ],
      },
      {
        h: 'The E-I-R-P wheel',
        p: [
          'Combining Ohm\'s law with Watt\'s law gives twelve formulas, three for each quantity. For E: E = I × R, E = P ÷ I, E = √(P × R). For I: I = E ÷ R, I = P ÷ E, I = √(P ÷ R). For R: R = E ÷ I, R = E² ÷ P, R = P ÷ I². For P: P = E × I, P = I² × R, P = E² ÷ R. You do not need to memorise all twelve. Memorise E = I × R and P = E × I and substitute one into the other.',
          'Worked example: a 24 V fuel heater is rated 300 W. I = P ÷ E = 300 ÷ 24 = 12.5 A. R = E² ÷ P = 576 ÷ 300 = 1.92 Ω. Check: E = I × R = 12.5 × 1.92 = 24 V. Always check with a formula you did not use: it catches arithmetic slips.',
          'Worked example from two less obvious values: a heated mirror element measures 3.2 Ω and the specification says it makes 57 W. E = √(P × R) = √(57 × 3.2) = √182.4 ≈ 13.5 V, which is a running charging voltage, so the specification is written for the engine running.',
        ],
      },
      {
        h: 'Milli, kilo and the unit traps',
        p: [
          'Truck electrical work spans enormous ranges. A starter draws hundreds of amps through cables of one or two thousandths of an ohm (milliohms, mΩ). A sensor circuit carries a few thousandths of an amp (milliamps, mA) through thousands of ohms (kilohms, kΩ). Milli means ÷ 1000; kilo means × 1000; mega (M) means × 1,000,000. Convert to base units before you calculate, or use the shortcuts: volts ÷ kilohms gives milliamps, millivolts ÷ amps gives milliohms, and amps × milliohms gives millivolts.',
          'Worked example: a 5 V reference feeds a 2.49 kΩ pull-up. If the sensor end is shorted to ground, I = 5 ÷ 2490 = 0.002 A = 2.0 mA, or with the shortcut 5 ÷ 2.49 = 2.0 mA. Worked example: a voltage drop test reads 150 mV across a fuse holder with 20 A flowing. R = 150 ÷ 20 = 7.5 mΩ, and the holder is wasting E × I = 0.15 × 20 = 3 W as heat, enough to discolour the plastic over time.',
          'Meters auto-range, and the prefix on the display is easy to miss. 0.85 on the mV range is not 0.85 V. Read the whole display, unit included, before you write a number down.',
        ],
      },
      {
        h: 'Thinking in proportions',
        p: [
          'Many diagnostic questions need no calculator, only proportion. With the same resistance, current follows voltage: a load on 25.2 V draws twice what it drew on 12.6 V. With the same voltage, current moves opposite to resistance: double the resistance and the current halves. Power follows the square: at the same resistance, double the voltage gives four times the power; at the same resistance, double the current gives four times the heat.',
          'That last rule is why connections fail under load. A connector making 1 W of heat at 10 A makes 4 W at 20 A and 9 W at 30 A, with no change to the connector at all. Adding accessories to an existing circuit raises the current, and the I² × R heat in every splice and terminal along it rises much faster.',
          'Proportion also explains a weak battery. A starter is not a fixed resistance, but if the battery voltage under load drops from 10 V to 8 V the starter\'s torque falls far more than 20 %, because the current and the voltage both fall.',
        ],
      },
      {
        h: 'Three readings, one diagnosis',
        p: [
          'With the circuit operating, measure the voltage at the source, the voltage across the load, and the current. Ohm\'s law then tells you which of four cases you have. Normal: current close to E ÷ R(spec) and nearly all the source voltage across the load. Low current with full source voltage: extra resistance in the loop, from corrosion, a loose pin, a burned switch contact or a poor ground. Zero current: an open circuit. High current: too little resistance, from a short to ground, a shorted coil or a stalled motor.',
          'Ohm\'s law then tells you how much. Worked example: a 100 W work lamp on 12.6 V should draw 7.9 A and be about 1.6 Ω hot. The clamp reads 5.9 A. Total R = 12.6 ÷ 5.9 = 2.14 Ω, so about 0.5 Ω of unwanted resistance is somewhere in the circuit. At 5.9 A that resistance drops 5.9 × 0.5 ≈ 3 V, which you can then find with voltage drop tests on the feed side and the ground side.',
          'For a short, work it backwards. A 15 A fuse on a 12.6 V circuit blows instantly. A normal load on that fuse is at least 12.6 ÷ 15 = 0.84 Ω. If the fault current was around 120 A, the fault path was about 0.1 Ω: bare wire touching the frame, not a failing load. Isolate it with a test lamp or a short finder in place of the fuse, unplugging sections until the lamp goes out.',
          'Ohm\'s law does not replace the voltage drop test; it tells you whether to do one and what reading to expect. A technician who predicts the reading before taking it notices at once when the reading is wrong.',
        ],
      },
    ],
    specs: [
      { item: "Ohm's law", value: 'E = I × R', note: 'E is the quantity (voltage); V is the unit (volts).' },
      { item: 'The twelve forms', value: 'E: I×R, P÷I, √(P×R) · I: E÷R, P÷E, √(P÷R) · R: E÷I, E²÷P, P÷I² · P: E×I, I²×R, E²÷R' },
      { item: 'Unit shortcuts', value: 'V ÷ kΩ = mA · mV ÷ A = mΩ · A × mΩ = mV' },
      { item: 'Same R, E × 2', value: 'I × 2, P × 4' },
      { item: 'Same E, R × 2', value: 'I ÷ 2, P ÷ 2' },
      { item: 'Same R, I × 2', value: 'Heat (I² × R) × 4' },
    ],
    procedures: [
      {
        id: 'ohm-dx-three',
        title: 'Three readings: find how much unwanted resistance a circuit has',
        purpose: 'Use source voltage, load voltage and current with Ohm\'s law to classify a fault and size it before voltage drop testing.',
        tools: ['DMM with amp clamp', 'Wiring diagram or the load\'s rating'],
        steps: [
          { text: 'From the rating, calculate the expected current (I = P ÷ E) and the load\'s hot resistance (R = E² ÷ P).' },
          { text: 'Operate the circuit. Measure E at the source (battery or fuse) and E across the load terminals.', caution: 'Back-probe connectors. Do not pierce insulation.' },
          { text: 'Clamp the current in one wire of the circuit, with the clamp zeroed first.' },
          { text: 'Classify: normal, low, zero or high current compared with your expected value.' },
          { text: 'For low current: total R = E(source) ÷ I. Unwanted R = total R − load R. The voltage it wastes = I × unwanted R.' },
          { text: 'Confirm with voltage drop tests on the feed side and the ground side. The side with the drop you predicted has the fault.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Lamp dim, current low, full battery voltage at the fuse', causes: ['High resistance in the feed, switch or ground'], checks: ['Calculate the unwanted R from E ÷ I', 'Voltage drop test each side under load'] },
      { symptom: 'Fuse blows instantly on a circuit that worked', causes: ['Short to ground: a fraction of an ohm in place of the load'], checks: ['Work out the fault R from E ÷ I', 'Test lamp across the fuse terminals, unplug sections until it goes out'] },
      { symptom: 'Load current far above its rating with normal voltage', causes: ['Shorted turns in a coil or winding', 'Mechanically bound or stalled motor'], checks: ['Ohm the coil cold and compare with spec', 'Check the load turns freely'] },
    ],
    terms: [
      { term: 'E (electromotive force)', def: 'The symbol for voltage in E = I × R: the push a battery or alternator makes. Unit: the volt (V).' },
      { term: 'I (intensity)', def: 'The symbol for current. Unit: the ampere (A).' },
      { term: 'Ohmic', def: 'A part whose current is proportional to voltage at a fixed temperature: a straight E–I line. Resistors and wires.' },
      { term: 'Non-ohmic', def: 'A part whose resistance changes with voltage, temperature or speed: lamps, motors, diodes, thermistors.' },
      { term: 'Milliohm (mΩ)', def: 'One thousandth of an ohm. Battery cables, connections and fuse holders are measured in milliohms.' },
      { term: 'Kilohm (kΩ)', def: 'One thousand ohms. Sensor pull-up resistors and module inputs are measured in kilohms.' },
    ],
    quiz: [
      { q: 'In E = I × R, the letter E stands for:', choices: ['Energy, in joules', 'Electromotive force, the voltage, in volts', 'Electrons per second', 'Efficiency'], answer: 1, why: 'E is electromotive force: the voltage. Its unit is the volt (V).' },
      { q: 'An E–I graph for a resistor is:', choices: ['A curve that flattens out', 'A straight line through zero', 'A horizontal line', 'A vertical line'], answer: 1, why: 'Current is proportional to voltage for a fixed resistance, so the points lie on a straight line through the origin.' },
      { q: 'On an E–I graph (E along the bottom, I up the side), the steeper of two resistor lines has:', choices: ['The higher resistance', 'The lower resistance', 'The same resistance', 'No resistance'], answer: 1, why: 'Slope = I ÷ E = 1 ÷ R, so a steeper line means less resistance.' },
      { q: 'A 24 V heater is rated 300 W. Its current is:', choices: ['0.08 A', '7.2 A', '12.5 A', '7,200 A'], answer: 2, why: 'I = P ÷ E = 300 ÷ 24 = 12.5 A.' },
      { q: 'A heated mirror element is 3.2 Ω and makes 57 W. The voltage across it is about:', choices: ['4.2 V', '13.5 V', '17.8 V', '182 V'], answer: 1, why: 'E = √(P × R) = √(57 × 3.2) ≈ 13.5 V.' },
      { q: '5 V across a 2.5 kΩ resistor gives a current of:', choices: ['2 A', '12.5 A', '2 mA', '0.5 mA'], answer: 2, why: 'Volts ÷ kilohms = milliamps: 5 ÷ 2.5 = 2 mA.' },
      { q: 'A voltage drop test reads 200 mV across a connection carrying 40 A. Its resistance is:', choices: ['5 mΩ', '0.2 Ω', '8 Ω', '200 Ω'], answer: 0, why: 'Millivolts ÷ amps = milliohms: 200 ÷ 40 = 5 mΩ.' },
      { q: 'A splice makes 2 W of heat at 10 A. At 30 A it makes:', choices: ['6 W', '12 W', '18 W', '60 W'], answer: 2, why: 'Heat = I² × R. Three times the current, nine times the heat: 2 × 9 = 18 W.' },
      { q: 'A load\'s resistance doubles because of corrosion while the battery voltage stays the same. The current:', choices: ['Doubles', 'Stays the same', 'Halves', 'Quarters'], answer: 2, why: 'I = E ÷ R. Same E, twice the R, half the I.' },
      { q: 'A 12.6 V, 100 W lamp circuit draws 5.9 A instead of 7.9 A. About how much unwanted resistance is in it?', choices: ['0.05 Ω', '0.5 Ω', '2.1 Ω', '5 Ω'], answer: 1, why: 'Total R = 12.6 ÷ 5.9 ≈ 2.14 Ω; lamp ≈ 12.6² ÷ 100 ≈ 1.59 Ω; extra ≈ 0.55 Ω.' },
      { q: 'With the correct voltage applied, zero current through a load means:', choices: ['A short to ground', 'An open circuit', 'High resistance only', 'Normal operation'], answer: 1, why: 'No current with voltage applied means the path is broken: an open.' },
      { q: 'Why does a 55 W headlamp not follow a straight E–I line?', choices: ['It is a diode', 'Its filament resistance rises as it heats', 'It has a capacitor inside', 'Headlamps run on AC'], answer: 1, why: 'Tungsten\'s resistance rises steeply with temperature, so the curve bends over: the lamp is non-ohmic.' },
    ],
    sources: ['openstax-up2', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: "Ohm's law workbench: E-I-R-P calculator and E–I graph", href: '#circuits' }, { label: 'Multimeter on the whole truck', href: '#meter' }],
  },
  {
    id: 'elec-circuits',
    area: 'electrical',
    task: TASK,
    title: 'Series, parallel and series-parallel circuits',
    summary: 'How current divides and voltage is shared in the three kinds of circuit, Kirchhoff\'s two laws, how to reduce a series-parallel circuit step by step, and where each kind appears on a truck: lamps, sensors, battery banks and the CAN bus.',
    objectives: [
      'State the rules for current, voltage and resistance in series and parallel circuits.',
      'Apply Kirchhoff\'s voltage law and current law to check readings.',
      'Calculate total resistance, total current and individual drops in series, parallel and series-parallel circuits.',
      'Explain how batteries behave in series and in parallel, and why one weak battery affects a whole bank.',
      'Predict how an open or a short in one part changes the readings elsewhere in the circuit.',
    ],
    sections: [
      {
        h: 'Series circuits',
        fig: 'series-parallel',
        p: [
          'In a series circuit there is only one path. Every part carries the same current, because charge has nowhere else to go. The total resistance is the sum of the parts: Rt = R1 + R2 + R3 and so on. The source voltage is shared out among the parts in proportion to their resistance: the biggest resistance takes the biggest share of the voltage.',
          'Worked example: 24 V across 2 Ω, 4 Ω and 6 Ω in series. Rt = 12 Ω, so I = 24 ÷ 12 = 2 A. The drops are 2 × 2 = 4 V, 2 × 4 = 8 V and 2 × 6 = 12 V, which add up to 24 V. Kirchhoff\'s voltage law says this always happens: around any closed loop, the voltage drops add up to the source voltage.',
          'Series is how every truck circuit is built from the load\'s point of view: battery, fuse, switch, wires, connectors, load and ground are all in series. That is why a bad connection anywhere in the path steals voltage from the load, and why one open anywhere stops the whole circuit. Some loads are deliberately in series, such as a dimmer rheostat and the dash lamps it controls, or a ballast resistor.',
        ],
      },
      {
        h: 'Parallel circuits',
        p: [
          'In a parallel circuit each load has its own branch connected across the same two points. Each branch gets the full source voltage. Each branch draws its own current (I = E ÷ R for that branch), and the branch currents add up to the total that flows through the fuse and the feed wire: Kirchhoff\'s current law says current into a junction equals current out.',
          'The total resistance of a parallel circuit is always less than the smallest branch, because every branch you add gives current another path. For any number of branches, 1/Rt = 1/R1 + 1/R2 + 1/R3. For exactly two branches, Rt = (R1 × R2) ÷ (R1 + R2). For equal branches, divide one by the number of branches: two 120 Ω CAN terminators read 60 Ω.',
          'Nearly all truck loads are wired in parallel so that each gets full voltage and each can be switched on its own: every lamp, every module, every motor. The drawback is that the feed and ground they share carry the sum of their currents. A corroded shared ground makes every lamp on it dim together, worse when more of them are on. On the parallel bench, set the shared ground fault and switch lamps on one at a time.',
        ],
      },
      {
        h: 'Series-parallel circuits and how to solve them',
        p: [
          'A series-parallel circuit has some parts in series and some in parallel. The method is always the same. First reduce each parallel group to a single equivalent resistance. Then add the series parts to get the total. Find the total current from Ohm\'s law. Then work back out: the total current goes through the series parts, and the voltage left across the parallel group divides into its branches.',
          'Worked example: a 2 Ω resistor in series with 6 Ω and 3 Ω in parallel, on 12 V. The parallel pair is (6 × 3) ÷ (6 + 3) = 2 Ω. Total = 2 + 2 = 4 Ω. Total current = 12 ÷ 4 = 3 A. The series resistor drops 3 × 2 = 6 V, leaving 6 V across the pair. The 6 Ω branch takes 6 ÷ 6 = 1 A and the 3 Ω branch 6 ÷ 3 = 2 A, which add to the 3 A total.',
          'The instrument lamp bench on the Circuits page is a series-parallel circuit. Notice a surprise: when one lamp burns out, the other two get slightly brighter. Total resistance rises, total current falls, the series dimmer drops less voltage, and the remaining lamps see more. Real truck faults behave this way too, and reasoning through the circuit is how you explain them.',
        ],
      },
      {
        h: 'Batteries in series and parallel',
        p: [
          'Batteries follow the same rules. In series, voltages add and the current capacity (amp-hours, cold cranking amps) stays that of one battery: two 12 V batteries in series give 24 V. In parallel, the voltage stays the same and the capacities add: four 12 V batteries rated 925 CCA give a 12 V bank of about 3700 CCA.',
          'Parallel banks need batteries of the same type, size and age. Because the batteries are connected directly together, a weak battery or one with a shorted cell sits at a lower voltage, and the good batteries discharge into it even with the key off. One bad battery can leave a whole bank flat by morning. That is why bank testing is done one battery at a time with the links disconnected, and why batteries in a bank are usually replaced together.',
        ],
      },
      {
        h: 'Opens and shorts in each kind of circuit',
        p: [
          'An open in a series circuit stops current everywhere. Every part drops 0 V except the open itself, which has the whole source voltage across it: measure across each part in turn and the one with full voltage across it is the open. An open in one branch of a parallel circuit kills that branch only; the others work normally and the total current falls by that branch\'s share.',
          'A short across one part of a series circuit (a bridged resistor or a pinched wire that bypasses a load) removes that resistance, so the current rises and the other parts get more voltage. A short to ground on the feed side of a parallel circuit gives current a path with almost no resistance; current rises until the fuse blows. Recognising these patterns turns meter readings into a diagnosis.',
        ],
      },
    ],
    specs: [
      { item: 'Series', value: 'I same everywhere · Rt = R1 + R2 + … · ΣV drops = source' },
      { item: 'Parallel', value: 'V same on each branch · It = I1 + I2 + … · 1/Rt = 1/R1 + 1/R2 + …' },
      { item: 'Two in parallel', value: 'Rt = (R1 × R2) ÷ (R1 + R2)' },
      { item: 'Two 120 Ω CAN terminators', value: '60 Ω' },
      { item: 'Two 12 V batteries in series', value: '24 V, same Ah and CCA as one' },
      { item: 'Four 12 V batteries in parallel', value: '12 V, 4 × Ah and 4 × CCA' },
    ],
    procedures: [
      {
        id: 'kvl-check',
        title: 'Prove a circuit with Kirchhoff\'s voltage law',
        purpose: 'Find where the voltage is going in a loaded circuit by measuring every drop and adding them up.',
        tools: ['DMM', 'Wiring diagram'],
        steps: [
          { text: 'Operate the circuit. Measure the source voltage at the battery posts.' },
          { text: 'Measure the drop across each part of the loop in turn: feed wire, fuse, switch, connector, load, ground wire, ground connection.' },
          { text: 'Add the drops. They should equal the source voltage within a few hundredths of a volt; if not, you missed part of the loop.' },
          { text: 'The load should have nearly all of the voltage. Any wire, connection, fuse or switch with more than a few tenths of a volt across it is a high-resistance fault.' },
        ],
      },
      {
        id: 'bank-isolate',
        title: 'Test a parallel battery bank one battery at a time',
        purpose: 'Find a weak battery that is dragging down a bank.',
        tools: ['DMM', 'Battery tester (conductance or load)', 'Insulated tools'],
        steps: [
          { text: 'Key off, all loads off. Disconnect the main ground cable first, then remove the links between batteries.', caution: 'Remove the ground first and reconnect it last to avoid sparks if a wrench touches the frame.' },
          { text: 'Measure each battery\'s open-circuit voltage. A battery well below the others (or near 10.5 V) has a problem.' },
          { text: 'Charge any low batteries, let them rest, then test each one alone with the tester.' },
          { text: 'Replace failed batteries, preferably as a matched set, clean the links and terminals, reconnect, and recheck the bank.' },
        ],
      },
    ],
    faults: [
      { symptom: 'All lamps on one circuit dim, worse with more on', causes: ['Corroded shared ground or feed'], checks: ['Voltage drop the shared ground with all lamps on'], codes: [] },
      { symptom: 'One lamp out, the rest normal', causes: ['Open filament', 'Open in that branch only'], checks: ['Voltage at the dead lamp\'s feed and ground'] },
      { symptom: 'Batteries flat overnight with no parasitic draw found', causes: ['Shorted cell in one battery of a parallel bank'], checks: ['Isolate and test each battery separately'] },
      { symptom: 'CAN bus reads 120 Ω instead of 60 Ω across C and D', causes: ['One terminating resistor missing or open'], checks: ['Check each end of the backbone for its terminator'] },
    ],
    terms: [
      { term: 'Series circuit', def: 'A circuit with one path: the same current flows through every part.' },
      { term: 'Parallel circuit', def: 'A circuit with several branches across the same two points: each branch has the same voltage.' },
      { term: 'Series-parallel circuit', def: 'A circuit with some parts in series and some in parallel.' },
      { term: "Kirchhoff's voltage law", def: 'Around any closed loop, the sum of the voltage drops equals the source voltage.' },
      { term: "Kirchhoff's current law", def: 'The current into a junction equals the current out of it.' },
      { term: 'Equivalent resistance', def: 'The single resistance that would draw the same current as a group of resistances.' },
    ],
    quiz: [
      { q: 'Three resistors of 3 Ω, 4 Ω and 5 Ω are in series on 24 V. The current is:', choices: ['1 A', '2 A', '6 A', '24 A'], answer: 1, why: 'Rt = 12 Ω, I = 24 ÷ 12 = 2 A.' },
      { q: 'In the same circuit, the voltage across the 5 Ω resistor is:', choices: ['5 V', '8 V', '10 V', '12 V'], answer: 2, why: 'E = I × R = 2 × 5 = 10 V.' },
      { q: 'Resistors of 6 Ω and 3 Ω in parallel have a total resistance of:', choices: ['9 Ω', '4.5 Ω', '2 Ω', '0.5 Ω'], answer: 2, why: '(6 × 3) ÷ (6 + 3) = 18 ÷ 9 = 2 Ω.' },
      { q: 'Three lamps in parallel draw 4 A, 2 A and 0.5 A. The fuse carries:', choices: ['0.5 A', '4 A', '6.5 A', 'Depends on the voltage'], answer: 2, why: 'Kirchhoff\'s current law: branch currents add.' },
      { q: 'In a parallel circuit, adding another branch makes the total resistance:', choices: ['Higher', 'Lower', 'The same', 'Equal to the new branch'], answer: 1, why: 'Every branch is another path for current, so total resistance falls.' },
      { q: 'A 2 Ω resistor is in series with two 4 Ω resistors in parallel, on 12 V. The total current is:', choices: ['1.2 A', '2 A', '3 A', '6 A'], answer: 2, why: 'Parallel pair = 2 Ω, total = 4 Ω, I = 12 ÷ 4 = 3 A.' },
      { q: 'Two 12 V, 900 CCA batteries in series give:', choices: ['12 V, 1800 CCA', '24 V, 900 CCA', '24 V, 1800 CCA', '12 V, 900 CCA'], answer: 1, why: 'In series voltages add; capacity stays that of one battery.' },
      { q: 'In a series circuit with an open, where do you read full source voltage?', choices: ['Across every part', 'Across the load', 'Across the open', 'Nowhere'], answer: 2, why: 'No current flows, so no part drops voltage except the break, which has the whole source across it.' },
      { q: 'When one of three gauge lamps fed through a series dimmer burns out, the other two:', choices: ['Go out', 'Get slightly brighter', 'Get dimmer', 'Are unaffected'], answer: 1, why: 'Total current falls, so the dimmer drops less voltage and the remaining lamps see more.' },
      { q: 'Why are batteries in a parallel bank tested with the links off?', choices: ['To protect the meter', 'Because connected batteries all read the same bank voltage and a weak one hides', 'Because CCA testers need 24 V', 'It is not necessary'], answer: 1, why: 'Linked batteries share one voltage; only isolated batteries show their own condition.' },
    ],
    sources: ['openstax-up2', 'oem-pub', 'tmc-rp', 'sae-j1939', 'ase-el-truck'],
    sim: [{ label: 'Series, parallel and battery bank benches', href: '#circuits' }, { label: 'CAN network: terminating resistors', href: '#bus' }],
  },
  {
    id: 'elec-vdrop',
    area: 'electrical',
    task: TASK,
    title: 'Voltage drop testing and circuit faults',
    summary: 'The four circuit faults (open, short to ground, short to power, high resistance), why a meter can show full voltage on a broken wire, why ohmmeters miss most real faults, and the step-by-step voltage drop method that finds bad grounds, connectors and cables under load.',
    objectives: [
      'Describe the four basic circuit faults and the symptom each produces.',
      'Explain why a high-impedance DMM shows source voltage on an open circuit with no load.',
      'Explain why resistance tests miss high-resistance faults that carry current.',
      'Perform voltage drop tests on the feed and ground sides of a loaded circuit and locate the fault by moving one lead.',
      'Apply typical voltage drop limits for connections, cables and starter circuits.',
      'Use the split-half method to find opens and shorts quickly.',
    ],
    sections: [
      {
        h: 'The four faults',
        fig: 'vdrop-map',
        p: [
          'Almost every electrical problem on a truck is one of four faults or a mixture of them. An open is a break in the path: a broken wire, a burned-out bulb, a blown fuse, a pushed-out terminal, a relay that does not close. Current stops and the load is dead. A short to ground is an unintended path from the feed side to ground that bypasses the load: a wire chafed through its insulation against the frame. Current rises sharply and blows the fuse.',
          'A short to power (or wire-to-wire short) connects a circuit to a feed it should not have: two wires melted together in a harness, water bridging two pins. A lamp stays on with its switch off, or a sensor signal reads high. High resistance is the most common and the hardest: corrosion, a loose terminal, a cable down to a few strands, a dirty ground. The circuit still works, but weakly: dim lamps, slow motors, slow cranking, modules that reset or set low-voltage codes.',
        ],
      },
      {
        h: 'Why the meter can lie on an open circuit',
        p: [
          'A digital multimeter on volts has an input resistance of about 10 MΩ. When you measure from a point on an open circuit to ground, the meter itself becomes the load. On the battery side of a break almost no current flows through 10 MΩ, so there is almost no drop in the wiring and the meter reads full battery voltage, even if the wire is down to a single strand or has a corroded terminal with hundreds of ohms of resistance. The same wire could not carry the 5 A a headlamp needs.',
          'This is the single most important idea in circuit testing: voltage measured with no current flowing proves only that the circuit is connected, not that it can carry load. Test with the circuit operating and the load connected. Back-probe the connector with the part plugged in, or use a load such as a sealed-beam test lamp in place of the part, and the hidden resistance shows up as lost voltage.',
          'The same 10 MΩ input explains another effect: across an open switch or a broken wire, with the load connected and the circuit switched on, the meter reads full source voltage, because the load connects the meter\'s black lead to ground and nothing is dropped anywhere else. Full voltage across something that should be a connection means it is open.',
        ],
      },
      {
        h: 'Why ohmmeters miss real faults',
        p: [
          'An ohmmeter sends a tiny current, around a milliamp, through the part and measures the voltage. It must be used with the circuit dead, and every parallel path must be disconnected or the reading is wrong. It reliably finds complete opens (OL) and hard shorts (near 0 Ω where there should be resistance). It does not reliably find high resistance.',
          'Take a 14 AWG feed wire with all but one strand broken. Its resistance might be half an ohm. The ohmmeter reads 0.5 Ω, which looks almost like a good wire. But with a 4.5 A headlamp load it drops 2.2 V and the lamp is dim. A corroded terminal can behave the same way, or can read fine until the circuit heats up or the truck vibrates. On the voltage drop bench, load the single-strand fault and compare the ohmmeter with the voltage drop reading.',
        ],
      },
      {
        h: 'The voltage drop method',
        p: [
          'A voltage drop test measures the voltage lost across part of a circuit while it carries its normal current. Put the meter leads at the two ends of the section under test, with the red lead on the end nearer battery positive, and operate the circuit. A wire or connection with no resistance has no voltage across it; any reading is voltage stolen from the load.',
          'Test the feed side and the ground side separately. Feed side: black lead on the load\'s feed terminal, red on the battery positive post (or the reverse for a positive reading, as long as you are consistent). Ground side: red lead on the load\'s ground terminal, black on the battery negative post. Then add the drop across the load itself: the three readings add to battery voltage.',
          'If a side reads too high, keep one lead where it is and move the other lead one connection at a time toward it. The voltage drop disappears when you pass the bad connection. That is fault isolation in minutes instead of guessing. Always connect to the battery post itself, not the cable clamp, so the post-to-clamp connection is included.',
          'Typical limits: about 0.1 V across a single connection, switch contact or fuse; about 0.2–0.3 V for a whole side of a lighting or small motor circuit; about 0.5 V for each side of a starter circuit while cranking, depending on the maker. Doubled on 24 V systems by many makers. Always use the published specification when there is one.',
        ],
      },
      {
        h: 'Split-half troubleshooting for opens and shorts',
        p: [
          'For an open, measure voltage to ground at a connector roughly halfway along the circuit with the circuit switched on. If voltage is present there, the open is between that point and the load; if not, it is between the source and that point. Halve the remaining section and test again. A dozen-connector circuit takes three or four checks.',
          'For a short to ground that blows a fuse, replace the fuse with a short finder, a self-resetting breaker, or a sealed-beam test lamp across the fuse terminals (the lamp limits current and lights while the short is present). Unplug loads and harness connectors one at a time starting at the middle: when the lamp goes out you have isolated the shorted section. Then inspect that section where it passes clips, brackets and frame edges.',
        ],
      },
    ],
    specs: [
      { item: 'DMM input impedance (volts)', value: '≈ 10 MΩ' },
      { item: 'Single connection / switch / fuse', value: '≤ ≈ 0.1 V drop under load', note: 'Guideline; use OEM spec.' },
      { item: 'Lighting circuit, each side', value: '≤ ≈ 0.2–0.3 V' },
      { item: 'Starter circuit, each side while cranking', value: '≤ ≈ 0.5 V', note: 'Some makers specify less; 24 V systems often allow double.' },
      { item: 'Single-strand 14 AWG wire', value: 'May read < 1 Ω yet drop volts under load' },
    ],
    procedures: [
      {
        id: 'vdrop-isolate',
        title: 'Find a high-resistance connection by walking the voltage drop',
        purpose: 'Locate the exact bad connection on a loaded circuit.',
        tools: ['DMM with long test leads', 'Back-probe pins', 'Wiring diagram'],
        steps: [
          { text: 'Operate the circuit with its normal load. Measure voltage across the load. If it is much less than battery voltage, the wiring is losing it.' },
          { text: 'Measure the feed-side drop: battery positive post to the load feed terminal. Measure the ground-side drop: load ground terminal to battery negative post.' },
          { text: 'On the side with the high reading, leave the lead at the battery post and move the other lead back toward the battery one connection at a time: connector, splice, switch, fuse.', caution: 'Back-probe connectors; never pierce insulation, which lets water in and starts new corrosion.' },
          { text: 'The drop falls sharply when you pass the bad connection. Inspect, clean or repair it, then repeat the test to prove the repair.' },
        ],
      },
      {
        id: 'short-isolate',
        title: 'Isolate a short to ground with a test lamp',
        purpose: 'Find where a fuse-blowing short is without burning through fuses.',
        tools: ['Sealed-beam test lamp or short finder', 'Wiring diagram'],
        steps: [
          { text: 'Remove the blown fuse. Connect the test lamp across the two fuse terminals. Switch the circuit on: the lamp lights fully because the short is drawing current through it.' },
          { text: 'Unplug the loads on the circuit one at a time. If the lamp goes out when a load is unplugged, the load is shorted.' },
          { text: 'If the lamp stays lit with all loads unplugged, disconnect harness connectors from the fuse end outward (or split-half). When the lamp goes out, the short is in the section you just disconnected.' },
          { text: 'Inspect that section at clips, brackets and edges. Repair, protect the harness, refit the correct fuse and test.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Load dead, fuse good, 12 V at the feed with the load unplugged', causes: ['High resistance or open that only shows under load', 'Open ground'], checks: ['Test with the load connected and operating', 'Voltage drop feed and ground'] },
      { symptom: 'Headlamps dim, worse at idle', causes: ['Corroded ground eyelet', 'High-resistance headlamp connector', 'Low charging voltage'], checks: ['Voltage across the lamp vs battery voltage', 'Ground-side voltage drop'] },
      { symptom: 'Slow cranking with a charged battery bank', causes: ['High resistance in starter positive or ground cables', 'Loose engine ground strap'], checks: ['Voltage drop each side while cranking'] },
      { symptom: 'Lamp stays on with its switch off', causes: ['Short to power (wire-to-wire)', 'Stuck relay'], checks: ['Unplug the relay', 'Look for voltage on the circuit with the switch off; unplug connectors to isolate'] },
      { symptom: 'Fuse blows as soon as the circuit is switched on', causes: ['Short to ground', 'Seized motor', 'Shorted load'], checks: ['Test lamp across the fuse terminals and isolate'] },
    ],
    terms: [
      { term: 'Open', def: 'A break in a circuit; no current flows and the load does not work.' },
      { term: 'Short to ground', def: 'An unwanted path from the feed side to ground that bypasses the load; it blows the fuse.' },
      { term: 'Short to power', def: 'An unwanted connection to a live feed that powers a circuit when it should be off.' },
      { term: 'High resistance', def: 'Unwanted resistance in a circuit, usually at a connection, that reduces current and voltage at the load.' },
      { term: 'Voltage drop test', def: 'Measuring the voltage lost across a section of a circuit while it carries normal current.' },
      { term: 'Ghost voltage', def: 'A full voltage reading on a circuit that cannot carry load, caused by the meter\'s high input impedance.' },
      { term: 'Split-half', def: 'Testing at the middle of a circuit to halve the area where the fault can be.' },
    ],
    quiz: [
      { q: 'A lamp is dim. With it on, lamp ground to battery negative reads 2.1 V. The fault is:', choices: ['The bulb', 'High resistance in the ground path', 'A short to ground', 'An open feed'], answer: 1, why: 'A good ground path drops only a few tenths of a volt; 2.1 V means resistance in it.' },
      { q: 'Why can a meter show 12.6 V at a connector on a wire that is down to one strand?', choices: ['The meter adds voltage', 'With only the 10 MΩ meter as a load almost no current flows, so there is almost no drop', 'One strand is enough for any load', 'The battery is overcharging'], answer: 1, why: 'Drop = I × R; with almost no current there is almost no drop, even with resistance in the wire.' },
      { q: 'Which test is best for finding a corroded starter ground cable?', choices: ['Ohms with the battery disconnected', 'Voltage drop while cranking', 'Open-circuit voltage at the battery', 'Continuity beep test'], answer: 1, why: 'Only a loaded test shows resistance that matters at hundreds of amps.' },
      { q: 'A typical limit for the voltage drop across one good connection under load is about:', choices: ['0.01 V', '0.1 V', '1 V', '2 V'], answer: 1, why: 'About 0.1 V per connection is a common guideline; use the maker\'s spec when given.' },
      { q: 'With a lamp connected and its switch on, you read 12.6 V across a connector (pin to pin). The connector is:', choices: ['Good', 'Open', 'Shorted to ground', 'Shorted to power'], answer: 1, why: 'Full source voltage across something that should be a connection means it is open.' },
      { q: 'A fuse blows immediately when the circuit is switched on. The fault is most likely:', choices: ['High resistance', 'An open', 'A short to ground', 'A weak battery'], answer: 2, why: 'A short to ground lets current bypass the load and rise until the fuse blows.' },
      { q: 'To isolate a short to ground without replacing fuses, you can:', choices: ['Fit a bigger fuse', 'Put a test lamp across the fuse terminals and unplug sections until it goes out', 'Measure ohms with the circuit on', 'Jump the fuse with a wire'], answer: 1, why: 'The lamp limits the current and shows when the short is present.' },
      { q: 'Split-half troubleshooting means:', choices: ['Testing half the circuits on the truck', 'Testing at the midpoint and halving the suspect section each time', 'Cutting the harness in half', 'Using half the meter range'], answer: 1, why: 'Each test halves the area that can contain the fault.' },
      { q: 'A lamp stays on with its switch off. This is a:', choices: ['Short to ground', 'Short to power', 'High resistance', 'Open'], answer: 1, why: 'Something is feeding power into the circuit downstream of the switch.' },
      { q: 'When walking a voltage drop to find a bad connection, the drop:', choices: ['Disappears when you pass the bad connection', 'Doubles at every connection', 'Is the same everywhere', 'Only shows with the circuit off'], answer: 0, why: 'Once the bad joint is no longer between your leads, the reading falls to near zero.' },
    ],
    sources: ['openstax-up2', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Voltage drop bench and mystery faults', href: '#circuits' }, { label: 'Whole-truck multimeter: cranking drops', href: '#meter' }],
  },
];
