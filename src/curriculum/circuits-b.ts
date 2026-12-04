// Circuits module, part B: wiring, grounds and circuit protection; switches, relays, solenoids and motors; diodes,
// capacitors and sensor circuits. Practised on the Circuits page (#circuits). Original writing based on the listed
// public sources; typical values are for teaching and the maker's specification always wins.
import type { Lesson } from './types';

const TASK = 'Electrical/Electronic Systems · A. General Electrical Systems Diagnosis';

export const CIRCUITS_B: Lesson[] = [
  {
    id: 'elec-wiring',
    area: 'electrical',
    task: TASK,
    title: 'Wiring, grounds and circuit protection',
    summary: 'How wire size, length and insulation are chosen, how terminals, connectors and grounds fail, and how fuses, fusible links and circuit breakers protect the wiring, including how to size them and how to repair a harness properly.',
    objectives: [
      'Relate wire gauge, length and current to resistance and voltage drop.',
      'Identify common truck wire types, connectors and terminal designations.',
      'Explain the role of ground paths and ground straps and the symptoms of a bad ground.',
      'Describe fuses, fusible links, MEGA fuses and Type I, II and III circuit breakers.',
      'Size a fuse for a circuit and explain why it protects the wire, not the load.',
      'Describe an acceptable harness repair.',
    ],
    sections: [
      {
        h: 'Wire size and resistance',
        fig: 'wire-protection',
        p: [
          'Wire resistance is proportional to length and inversely proportional to cross-sectional area. North American wire is sized by American Wire Gauge (AWG), where a smaller number is a thicker wire; every three gauge numbers roughly doubles or halves the area. Metric wire is sized directly in square millimetres. Typical copper resistances: 18 AWG about 6.4 mΩ per foot, 14 AWG about 2.5 mΩ, 10 AWG about 1.0 mΩ, 4 AWG about 0.25 mΩ, and 4/0 battery cable about 0.05 mΩ per foot.',
          'A wire must be big enough for two reasons. It must not overheat (its ampacity, which depends on insulation temperature rating and bundling), and it must not drop too much voltage over its length. On a truck the second limit usually decides. A 20 ft round trip of 14 AWG carrying 10 A loses 10 × 0.05 = 0.5 V. The same load at the back of a 53 ft trailer, with a 120 ft round trip, needs a much heavier wire to keep its lamps bright.',
          'Truck primary wire is stranded copper so that it survives vibration. SAE J1128 defines the common low-voltage types: GPT (general purpose thermoplastic), and the cross-linked GXL, TXL (thin wall) and SXL (heavy wall) types used in engine compartments for their heat and abrasion resistance. Battery and starter cables are much larger, typically 2/0 to 4/0 AWG, and their lugs must be properly crimped and sealed.',
        ],
      },
      {
        h: 'Terminals, connectors and harnesses',
        p: [
          'Connectors are where most electrical faults start. A good terminal joint depends on spring tension in the female terminal, clean plating and a seal that keeps water out. Sealed connectors such as Deutsch DT and Weather-Pack styles have a seal around each wire and a seal at the mating face; every empty cavity must have a plug or water wicks in. Once moisture and road salt get in, terminals corrode and the resistance rises.',
          'Terminal designations on many diagrams follow DIN 72552: 30 is battery positive (always hot), 15 is ignition-switched positive, 31 is ground, 50 is starter control, and relays use 85 and 86 for the coil and 30, 87 and 87a for the contacts. Wire colours and circuit numbers are maker-specific, so always read the diagram for the truck in front of you.',
          'Harnesses are routed and clipped to keep them away from heat, sharp edges and moving parts. Most chafe-throughs happen where a harness has lost a clip, been rerouted after a repair, or rubs on a frame flange or bracket. When you find a short to ground, finding why the insulation wore through is part of the repair.',
        ],
      },
      {
        h: 'Ground paths',
        p: [
          'On a truck the frame, the engine block and the cab carry return current back to the battery negative through ground straps and cables. The engine sits on rubber mounts and the cab on mounts and air springs, so neither has a reliable metal path to the frame without its strap. A missing or corroded engine ground strap makes starter current look for other paths: through throttle cables, transmission cooler lines, harness shields, even wheel bearings, damaging them.',
          'Electronic control modules usually have dedicated ground wires back to the battery negative or to a ground stud with its own heavy return, so that the voltage they measure their sensors against is not disturbed by heavy loads. A module ground with resistance shifts every sensor reading on that module and can cause strange codes or resets. Ground connections must be clean bare metal, tight, and protected with the maker\'s recommended sealant or coating.',
        ],
      },
      {
        h: 'Fuses and fusible links',
        p: [
          'A fuse is a metal element that melts when current exceeds its rating for long enough, opening the circuit before the wire overheats. It protects the wiring, not the load: a fuse sized too large for its wire lets the wire burn before the fuse blows. A fuse must also have a voltage rating at least that of the system.',
          'Blade fuses (mini, low-profile mini, standard ATO/ATC and maxi) are colour coded by rating: 5 A tan, 7.5 A brown, 10 A red, 15 A blue, 20 A yellow, 25 A clear, 30 A green. Higher-current feeds use bolt-in MEGA, MIDI or ANL fuses. ISO 8820 covers road vehicle fuse-links. A fusible link is a short section of wire, typically four gauge sizes smaller than the circuit wire, with special insulation that does not burn; it melts on a severe overload, commonly on main feeds such as the alternator output.',
          'Fuse sizing: the fuse must carry the normal continuous current without blowing and must blow before the wire is damaged. A common shop practice is to choose the next standard size at or above about 125 % of the continuous load current, then confirm the wire is rated above the fuse. Never fit a larger fuse to stop one blowing; find the cause. A fuse that has blown from overload often has a sagged, melted element, while a hard short usually leaves the element vaporised and the window blackened.',
        ],
      },
      {
        h: 'Circuit breakers',
        p: [
          'Truck circuit breakers usually use a bimetal strip that bends and opens the contacts when heated by excess current. SAE J553 defines three types. A Type I breaker resets automatically when it cools, so on a continuing overload it cycles open and closed; it is common on lighting and wiper circuits where a brief interruption is safer than losing the circuit completely. A Type II (modified reset) breaker stays open while power is applied, held hot by a small current through a resistor, and resets only when the circuit is switched off. A Type III breaker has a manual reset button or lever.',
          'A cycling Type I breaker on a shorted circuit keeps heating the wiring every time it closes, so do not leave a truck with a breaker that is cycling. Clamp the circuit current and compare it with the breaker rating to tell an overloaded circuit from a weak breaker.',
        ],
      },
      {
        h: 'Repairing a harness',
        p: [
          'A permanent repair restores the wire size, the insulation and the seal. Use wire of the same gauge or larger and of an equal or better type. Join wires with sealed crimp splices (crimp, then heat the adhesive-lined sleeve) or solder and adhesive-lined heat shrink, as the maker allows, and stagger splices in a bundle so the repair is not one big lump. Do not twist-and-tape. Replace terminals with the correct part for the connector and crimp them with the correct tool; reinsert until the lock clicks and pull-test the wire.',
          'Re-secure the harness in its clips and protect it with convoluted tubing where it was rubbing. On data links such as J1939 keep the twist in the pair right up to the connector and keep the repair short. Check the repair with a loaded voltage drop test, not just continuity.',
        ],
      },
    ],
    specs: [
      { item: '18 AWG copper', value: '≈ 6.4 mΩ per foot' },
      { item: '14 AWG copper', value: '≈ 2.5 mΩ per foot' },
      { item: '10 AWG copper', value: '≈ 1.0 mΩ per foot' },
      { item: '4/0 AWG cable', value: '≈ 0.05 mΩ per foot' },
      { item: 'Blade fuse colours', value: '5 tan · 7.5 brown · 10 red · 15 blue · 20 yellow · 25 clear · 30 green' },
      { item: 'Fusible link', value: 'Typically 4 gauge sizes smaller than the wire it protects' },
      { item: 'SAE J553 breakers', value: 'Type I auto reset · Type II modified reset · Type III manual reset' },
      { item: 'Fuse sizing practice', value: 'Next standard size ≥ about 125 % of continuous load; wire rated above the fuse', note: 'Follow the OEM circuit design where one exists.' },
    ],
    procedures: [
      {
        id: 'fuse-test-live',
        title: 'Check a fuse in place',
        purpose: 'Test a fuse without pulling it, including hidden hairline breaks and hot terminals.',
        tools: ['DMM or test light'],
        steps: [
          { text: 'Switch the circuit on. Black lead to a known-good ground (battery negative). Touch the red lead to each test point on top of the fuse.' },
          { text: 'Battery voltage on both sides: fuse good. Voltage on one side only: fuse blown. No voltage on either: the feed to the fuse box is open.' },
          { text: 'With the load running, measure across the two test points. More than about 0.1 V means a loose or corroded fuse terminal.', caution: 'A hot fuse holder or discoloured plastic is a sign of high resistance; replace the terminal or holder, not just the fuse.' },
        ],
      },
      {
        id: 'splice-repair',
        title: 'Make a sealed splice repair',
        purpose: 'Repair a damaged wire so it carries full current and stays sealed.',
        tools: ['Wire strippers', 'Ratcheting crimper for the splice size', 'Adhesive-lined crimp splices or heat shrink', 'Heat gun'],
        steps: [
          { text: 'Disconnect the battery ground. Cut out the damaged section and match the wire gauge and type.' },
          { text: 'Strip to the length the splice requires without nicking strands.' },
          { text: 'Crimp with the matching die so the barrel is fully closed on the strands. Pull-test each crimp.' },
          { text: 'Heat until the adhesive flows out of both ends of the sleeve. Stagger splices in a bundle.' },
          { text: 'Re-secure and protect the harness, reconnect the battery and prove the circuit with a loaded voltage drop test.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Fuse holder melted, fuse not blown', causes: ['Loose or corroded fuse terminal (I² × R heating)', 'Circuit running near the fuse rating'], checks: ['Voltage drop across the fuse under load', 'Clamp the circuit current'] },
      { symptom: 'Trailer lamps dim at the rear only', causes: ['Wire too small for the run', 'Corroded seven-way connector or ground'], checks: ['Voltage at the rear lamps under load vs at the tractor', 'Ground-side drop'] },
      { symptom: 'Several unrelated gauges and codes act up together', causes: ['Bad module or cab ground'], checks: ['Voltage drop module ground to battery negative with loads on'] },
      { symptom: 'Breaker clicks on and off', causes: ['Overload or intermittent short on a Type I breaker circuit'], checks: ['Clamp current while it cycles', 'Inspect harness for chafing'] },
    ],
    terms: [
      { term: 'AWG', def: 'American Wire Gauge: smaller number, thicker wire.' },
      { term: 'Ampacity', def: 'The current a wire can carry continuously without overheating its insulation.' },
      { term: 'GXL / TXL / SXL', def: 'Cross-linked polyethylene insulated primary wire types in SAE J1128.' },
      { term: 'Fusible link', def: 'A short, smaller-gauge wire section with heat-resistant insulation that melts on a severe overload.' },
      { term: 'Type I breaker', def: 'An automatic-reset (cycling) circuit breaker.' },
      { term: 'Type II breaker', def: 'A modified-reset breaker that stays open until power is removed.' },
      { term: 'Terminal 30 / 15 / 31', def: 'DIN 72552 designations: battery positive, ignition-switched positive, ground.' },
    ],
    quiz: [
      { q: 'Which wire is the thickest?', choices: ['18 AWG', '14 AWG', '10 AWG', '22 AWG'], answer: 2, why: 'Smaller AWG numbers are larger wires.' },
      { q: 'A 14 AWG wire run of 40 ft round trip (≈ 2.5 mΩ/ft) carries 8 A. The drop is about:', choices: ['0.08 V', '0.8 V', '8 V', '0.02 V'], answer: 1, why: 'R = 40 × 0.0025 = 0.1 Ω; V = 8 × 0.1 = 0.8 V.' },
      { q: 'A fuse is chosen mainly to protect:', choices: ['The load', 'The battery', 'The wire', 'The switch'], answer: 2, why: 'The fuse must open before the wire overheats.' },
      { q: 'A circuit draws 9 A continuously. Using the 125 % practice, the fuse is:', choices: ['7.5 A', '10 A', '15 A', '30 A'], answer: 2, why: '9 × 1.25 = 11.25 A; the next standard size is 15 A, and the wire must be rated above it.' },
      { q: 'A circuit breaker that keeps cycling on and off by itself is:', choices: ['Type I', 'Type II', 'Type III', 'A fusible link'], answer: 0, why: 'Type I breakers reset automatically when they cool.' },
      { q: 'A yellow blade fuse is rated:', choices: ['10 A', '15 A', '20 A', '30 A'], answer: 2, why: 'Yellow is 20 A in the common blade fuse colour code.' },
      { q: 'On a DIN 72552 diagram, terminal 31 is:', choices: ['Battery positive', 'Ground', 'Ignition switched', 'Starter control'], answer: 1, why: '30 is battery positive, 15 ignition, 31 ground, 50 starter.' },
      { q: 'Why does a missing engine-to-frame ground strap damage other parts?', choices: ['It raises charging voltage', 'Starter and alternator current finds other paths such as cables, lines and bearings', 'It shorts the batteries', 'It does not'], answer: 1, why: 'The engine is rubber mounted; without its strap current returns through anything metal that connects.' },
      { q: 'The correct permanent wire repair is:', choices: ['Twist and tape', 'Sealed crimp splice or solder with adhesive-lined heat shrink, same gauge or larger', 'A smaller wire to save space', 'Insulation-piercing tap'], answer: 1, why: 'Restore the conductor size and seal against water.' },
      { q: 'A fuse holder is melted but the fuse is intact. The cause is most likely:', choices: ['A short to ground', 'High resistance at the fuse terminal', 'Too small a fuse', 'Low battery voltage'], answer: 1, why: 'Heat = I² × R at a poor connection, while current stays below the fuse rating.' },
    ],
    sources: ['sae-j1128', 'sae-j553', 'iso-8820', 'din-72552', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Parallel bench: blow a fuse with a short', href: '#circuits' }, { label: 'Whole-truck ground strap fault', href: '#faults' }],
  },
  {
    id: 'elec-relays',
    area: 'electrical',
    task: TASK,
    title: 'Switches, relays, solenoids and motors',
    summary: 'How switches and relays control circuits, how electromagnets work in relays and solenoids, why coils need spike suppression, how DC motors make torque and why their current depends on speed, and how to test each one in the truck.',
    objectives: [
      'Name switch types by poles and throws and by normal state.',
      'Explain how a relay lets a small control current switch a large load current, and identify ISO relay terminals.',
      'Explain inductive voltage spikes and how diodes and resistors suppress them.',
      'Describe how a starter solenoid\'s pull-in and hold-in windings work.',
      'Explain counter-EMF and its effect on motor current, and diagnose motor problems from current draw.',
      'Test switches, relays, solenoids and motors with a meter under load.',
    ],
    sections: [
      {
        h: 'Switches',
        p: [
          'A switch opens or closes a circuit. It is described by its poles (how many separate circuits it controls) and throws (how many positions each pole can connect to): single-pole single-throw (SPST) is on/off, single-pole double-throw (SPDT) selects one of two outputs, double-pole versions switch two circuits together. Normally open (NO) and normally closed (NC) describe the contacts at rest, and momentary switches return to rest when released.',
          'Many truck switches respond to a condition instead of a hand: oil and air pressure switches, coolant level and temperature switches, door jamb switches, the clutch and neutral safety switches that permit cranking, and the air-operated stop lamp switch. On newer trucks most dash switches are inputs to a body controller or multiplexed system: they carry a few milliamps and the module drives the load, often through a relay or a solid-state output.',
          'A closed switch should drop almost no voltage under load. Burned contacts add resistance, make heat and starve the load. An open switch has the whole source voltage across it when the load is connected, which is a quick way to see whether a switch is open: measure across it.',
        ],
      },
      {
        h: 'Electromagnets and relays',
        fig: 'relay-motor',
        p: [
          'Current through a coil of wire makes a magnetic field; wound around an iron core the field becomes strong enough to pull an iron armature. The strength depends on ampere-turns: more turns or more current gives more pull. A relay uses this to move a set of contacts. A small current from a switch or a module output energizes the coil, and the contacts switch a much larger load current, so the dash switch and its wiring can be small and the heavy wiring can be short and direct.',
          'The ISO mini relay is the common pattern: coil terminals 85 and 86, common contact 30, normally open contact 87 and, on a changeover relay, normally closed contact 87a. A 12 V relay coil is usually around 60–100 Ω, drawing roughly 0.12–0.2 A; a 24 V coil has about four times the resistance for the same pull. Relays are rated for contact current and coil voltage, and a 12 V relay on a 24 V truck overheats its coil.',
          'Testing a relay in the truck: with the circuit commanded on, check for voltage on 86 and a good ground on 85 (or the reverse, depending on the circuit). If both are right and the load does not run, measure voltage on 30 and then the drop from 30 to 87 under load. A good contact drops under about 0.1–0.2 V. Swapping with an identical relay is a quick check but is not a diagnosis unless it is backed up by readings.',
        ],
      },
      {
        h: 'Inductive spikes and suppression',
        p: [
          'A coil stores energy in its magnetic field. When the current is switched off, the field collapses and induces a voltage that tries to keep the current flowing. With nowhere for it to go the spike can reach well over a hundred volts, enough to arc switch contacts and damage the transistor in a module output that drove the coil.',
          'Relays and solenoids driven by electronics therefore have suppression. A diode across the coil, reverse-biased in normal operation (cathode to the positive side), gives the collapsing current a path and clamps the spike to under a volt beyond the supply. A resistor across the coil does a similar job less completely and is not polarity-sensitive. A diode-suppressed relay fitted the wrong way round, or a suppression diode that has failed shorted, puts a dead short across the coil and blows the control fuse or damages the driver. On the relay bench, load the shorted diode fault.',
        ],
      },
      {
        h: 'Solenoids',
        p: [
          'A solenoid is a coil around a moving iron plunger. It turns electrical energy into a straight-line push or pull to engage a starter drive, open an air or fuel valve, shift a range cylinder or lock a differential. Many solenoids need much more force to start moving than to hold, so they are designed with two windings or a current-limiting driver.',
          'The starter solenoid is the classic example. When the start circuit energizes the S terminal, current flows through both the heavy pull-in winding (which returns to ground through the starter motor) and the lighter hold-in winding (grounded to the solenoid case). Together they pull the plunger in, engaging the pinion and closing the main contacts. Once the contacts close, both ends of the pull-in winding sit at battery voltage, so it carries no current and only the hold-in winding keeps the plunger in. A weak battery or a high-resistance control circuit can leave the solenoid chattering in and out, and burned main contacts give a click but no crank.',
        ],
      },
      {
        h: 'DC motors and counter-EMF',
        p: [
          'A wire carrying current across a magnetic field feels a force. In a DC motor the armature windings sit in the field of permanent magnets or field coils, and the commutator and brushes reverse the current in each winding at the right moment so the shaft keeps turning. Most small truck motors (blower, cooling fan, wiper, window, mirror and seat motors, some fuel pumps) are permanent-magnet motors; reversing their polarity reverses their direction. Starters are high-torque series-wound or permanent-magnet gear-reduction motors.',
          'A spinning armature is also a generator. It makes a counter-EMF that opposes the supply voltage and rises with speed. The current is set by the difference between the supply and the counter-EMF, divided by the small resistance of the windings and wiring. At full speed with a light load the counter-EMF nearly equals the supply and the current is small. Load the motor and it slows, counter-EMF falls and current rises to make more torque. Stall it and counter-EMF is zero: current is limited only by resistance, which is why a seized motor blows its fuse and why a starter draws its highest current at the first instant of cranking.',
          'Diagnosing motors from current: higher than normal current points to binding (dry bearings, a stiff wiper linkage, a fan rubbing) or shorted windings. Lower than normal current with normal voltage at the motor points to worn brushes, a dirty commutator or open windings. Low voltage at the motor points to the circuit: do voltage drop tests on its feed and ground.',
        ],
      },
    ],
    specs: [
      { item: 'ISO relay terminals', value: '85/86 coil · 30 common · 87 normally open · 87a normally closed' },
      { item: '12 V relay coil', value: '≈ 60–100 Ω (≈ 0.12–0.2 A)' },
      { item: 'Relay contact drop under load', value: '≤ ≈ 0.1–0.2 V' },
      { item: 'Unsuppressed coil switch-off spike', value: 'Can exceed 100 V' },
      { item: 'Stalled motor current', value: 'Supply ÷ (winding + wiring resistance): many times running current' },
    ],
    procedures: [
      {
        id: 'relay-in-circuit',
        title: 'Test a relay circuit in the truck',
        purpose: 'Decide whether a dead load is the relay, its control circuit or its load circuit.',
        tools: ['DMM', 'Relay breakout or back-probe pins', 'Wiring diagram'],
        steps: [
          { text: 'Command the load on. At the relay socket, measure 86 to ground (control feed) and 85 to battery positive or the voltage drop 85 to ground (control ground).' },
          { text: 'If control feed or ground is missing, the problem is the switch, module output or wiring on the control side.' },
          { text: 'Measure 30 to ground: it should have battery voltage. If not, check the load-side fuse and feed.' },
          { text: 'With the load commanded on, measure the drop 30 to 87. Under about 0.2 V: relay good, check the load and its ground. Full voltage: the contacts are not closing (relay faulty or coil not energized).', caution: 'Do not jump 30 to 87 with a bare wire on a motor or heater circuit; use a fused jumper of the correct rating.' },
        ],
      },
      {
        id: 'motor-current',
        title: 'Diagnose a DC motor by current draw',
        purpose: 'Separate a binding or worn motor from a wiring problem.',
        tools: ['DMM', 'Amp clamp', 'Maker\'s current specification'],
        steps: [
          { text: 'Run the motor at a known speed setting. Measure voltage across the motor terminals.' },
          { text: 'Clamp the motor current and compare with the specification.' },
          { text: 'Low voltage at the motor: voltage-drop the feed and ground. Normal voltage and high current: binding mechanism or shorted armature. Normal voltage and low current: worn brushes or open windings.' },
          { text: 'For binding, disconnect the load (linkage, belt or fan) and recheck the current to tell motor from mechanism.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Relay clicks but load does not run', causes: ['Burned relay contacts', 'No power on 30', 'Open load or load ground'], checks: ['Voltage on 30', 'Voltage drop 30 to 87 under load'] },
      { symptom: 'Control fuse blows when the switch is turned on', causes: ['Shorted suppression diode', 'Diode relay installed in the wrong socket polarity', 'Shorted coil'], checks: ['Ohms and diode test across 85–86 with the relay out'] },
      { symptom: 'Starter clicks, no crank, batteries good', causes: ['Burned solenoid main contacts', 'High resistance in cables'], checks: ['Voltage drop across the solenoid B and M terminals while cranking'] },
      { symptom: 'Blower motor slow on all speeds, draws high current', causes: ['Dry or seized bushings, debris in the wheel'], checks: ['Spin it by hand', 'Compare current with spec'] },
    ],
    terms: [
      { term: 'SPST / SPDT', def: 'Single-pole single-throw (on/off) / single-pole double-throw (changeover) switch.' },
      { term: 'Relay', def: 'An electromagnetic switch in which a small coil current controls larger contacts.' },
      { term: 'Solenoid', def: 'A coil with a movable plunger that produces linear motion.' },
      { term: 'Pull-in winding', def: 'Heavy solenoid winding that helps move the plunger, then drops out when the contacts close.' },
      { term: 'Hold-in winding', def: 'Lighter solenoid winding that holds the plunger in once it has moved.' },
      { term: 'Inductive kick', def: 'The high voltage a coil produces when its current is switched off.' },
      { term: 'Counter-EMF', def: 'The voltage a turning motor generates that opposes the supply and limits current.' },
    ],
    quiz: [
      { q: 'On an ISO relay, the coil terminals are:', choices: ['30 and 87', '85 and 86', '87 and 87a', '30 and 85'], answer: 1, why: '85 and 86 are the coil; 30, 87 and 87a are contacts.' },
      { q: 'A 12 V relay coil reads 80 Ω. With 12.6 V applied it draws about:', choices: ['0.16 A', '1.6 A', '6.3 A', '16 A'], answer: 0, why: 'I = 12.6 ÷ 80 ≈ 0.16 A.' },
      { q: 'Why is a diode fitted across a relay coil driven by a module?', choices: ['To increase the pull', 'To clamp the switch-off voltage spike', 'To make the relay latch', 'To reduce coil current'], answer: 1, why: 'It gives the collapsing field\'s current a path and protects the driver.' },
      { q: 'With the load on, the voltage from relay terminal 30 to 87 is 12.4 V. The relay contacts are:', choices: ['Closed and good', 'Open', 'Shorted', 'High resistance but working'], answer: 1, why: 'Full source voltage across the contact means it is open.' },
      { q: 'Once a starter solenoid\'s main contacts close, the pull-in winding:', choices: ['Carries the full starter current', 'Has battery voltage at both ends and stops drawing current', 'Shorts to ground', 'Takes over from the hold-in winding'], answer: 1, why: 'Both ends sit at battery voltage, so no current flows in it; the hold-in winding holds the plunger.' },
      { q: 'A DC motor draws the most current when it is:', choices: ['At full speed with no load', 'Stalled', 'Coasting', 'Disconnected'], answer: 1, why: 'Stalled there is no counter-EMF, so only resistance limits current.' },
      { q: 'A wiper motor has normal voltage at its terminals and draws much more current than spec. Likely:', choices: ['Worn brushes', 'Binding linkage or motor', 'Bad ground', 'Open armature'], answer: 1, why: 'Extra mechanical load slows the motor, cutting counter-EMF and raising current.' },
      { q: 'Reversing the polarity on a permanent-magnet motor:', choices: ['Stops it', 'Reverses its direction', 'Doubles its speed', 'Blows the fuse'], answer: 1, why: 'Reversing current in the armature reverses the torque.' },
      { q: 'An SPDT switch:', choices: ['Controls two circuits at once', 'Connects one input to either of two outputs', 'Is always momentary', 'Has no common terminal'], answer: 1, why: 'Single pole, double throw: one common, two outputs.' },
      { q: 'A diode-suppressed relay installed in a socket wired with reversed coil polarity will:', choices: ['Work normally', 'Short the control circuit through the diode', 'Latch on', 'Make no difference to the spike'], answer: 1, why: 'The diode becomes forward-biased across the supply and shorts the coil feed.' },
    ],
    sources: ['openstax-up2', 'din-72552', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Relay and fan motor bench', href: '#circuits' }, { label: 'Whole truck: starting system', href: '#meter' }],
  },
  {
    id: 'elec-semis',
    area: 'electrical',
    task: TASK,
    title: 'Diodes, LEDs, capacitors and sensor circuits',
    summary: 'How diodes, Zener diodes and LEDs behave, what capacitors do and how fast they charge, and how ECM sensor circuits use a 5 V reference, pull-up resistors and voltage dividers, including what FMI 3 and FMI 4 mean and how to test 2-wire and 3-wire sensors.',
    objectives: [
      'Explain forward and reverse bias and test a diode with diode-test mode.',
      'Describe the uses of rectifier, clamping, isolation and Zener diodes on a truck.',
      'Size a current-limiting resistor for an LED.',
      'Explain capacitance and the RC time constant, and where capacitors are used.',
      'Explain how a thermistor and pull-up resistor form a voltage divider and calculate the signal voltage.',
      'Relate sensor circuit opens and shorts to SPN FMI 3 and FMI 4 codes and test 2-wire, 3-wire, Hall-effect and magnetic sensors.',
    ],
    sections: [
      {
        h: 'Diodes',
        fig: 'sensor-circuits',
        p: [
          'A diode is made of P-type and N-type semiconductor material joined together. It conducts in one direction only. Forward biased, with the anode more positive than the cathode by more than about 0.6–0.7 V for silicon, it conducts with a fairly constant drop; reverse biased it blocks until its breakdown voltage. On a schematic the arrow points the way conventional current can flow, and the bar is the cathode, usually marked with a band on the part.',
          'Truck uses: the alternator\'s rectifier bridge (six diodes for three-phase output) turns AC into DC; suppression diodes across relay coils, A/C clutch coils and solenoids clamp switch-off spikes; isolation diodes let two switches feed one load without back-feeding each other; blocking diodes protect modules against reversed polarity from crossed jumper cables. A failed-open alternator diode cuts output and raises AC ripple; a shorted one can drain the batteries through the alternator with the key off.',
          'A Zener diode is made to conduct in reverse at a precise voltage. It is used to regulate a reference voltage or to clamp spikes, and is found inside voltage regulators and module power supplies. Transient voltage suppressor diodes do a similar job on module inputs.',
        ],
      },
      {
        h: 'LEDs',
        p: [
          'A light-emitting diode gives off light when forward biased. Its forward voltage is higher than a silicon diode, roughly 1.8–2.2 V for red and amber and around 3 V for white and blue, and its current rises very steeply above that. An LED must have its current limited by a resistor or a driver circuit. The resistor is R = (supply voltage − LED forward voltage) ÷ desired current: for a 20 mA amber indicator on 12.6 V, R = (12.6 − 2.0) ÷ 0.02 = 530 Ω, so a 560 Ω standard value is used.',
          'LED lamps draw far less current than bulbs, which saves power and wiring but confuses circuits designed to detect a burned-out bulb by its current. A turn signal that flashes fast after an LED conversion is the usual sign; fit an LED-compatible flasher or the load resistor the maker specifies. LED lamp assemblies are usually sealed and replaced as a unit.',
        ],
      },
      {
        h: 'Capacitors',
        p: [
          'A capacitor is two conductive plates separated by an insulator (the dielectric). Connect it to a voltage and charge builds on the plates until the capacitor\'s voltage equals the supply; then current stops, so a charged capacitor blocks steady DC. Capacitance is measured in farads; most truck capacitors are in microfarads (µF) or smaller, while ultracapacitor engine-start modules hold thousands of farads.',
          'Through a resistor, a capacitor charges along a curve. The time constant τ (tau) = R × C, in seconds when R is in ohms and C in farads. After one time constant the capacitor is at about 63 % of the supply; after five it is effectively full. Discharging, it falls to about 37 % in one time constant. On the capacitor bench, 10 kΩ and 470 µF give τ = 4.7 s.',
          'Because a capacitor resists sudden changes in voltage, it is used to smooth ripple, filter electrical noise off sensor signals and power inputs, absorb spikes, and keep a module running through a dropout of a few milliseconds during cranking. Most are inside modules and are not serviced separately. Electrolytic capacitors are polarized and can fail by drying out, losing capacitance, or by shorting.',
        ],
      },
      {
        h: 'Sensor circuits: the 5 V reference and the voltage divider',
        p: [
          'Engine and chassis ECMs supply many sensors with a regulated 5 V reference and a dedicated sensor return (ground) inside the module, so that sensor readings are not affected by the truck\'s varying system voltage or by currents in the chassis ground. The ECM measures the signal voltage between the signal pin and that return.',
          'A 2-wire temperature sensor is a thermistor, almost always NTC (negative temperature coefficient): its resistance falls as it warms. Inside the ECM, the 5 V reference feeds the signal wire through a fixed pull-up resistor. The pull-up and the sensor form a series circuit, a voltage divider: Vsignal = 5 × Rsensor ÷ (Rpull-up + Rsensor). A cold engine (high sensor resistance) gives a high voltage, perhaps 4 V; a hot engine (low resistance) gives a low voltage, under 1 V. The ECM turns the voltage back into temperature with a table.',
          'A 3-wire sensor has 5 V reference, signal and return. Potentiometers (pedal, throttle and lever position) and most pressure sensors (oil, boost, fuel, DPF differential) are 3-wire and give a signal of roughly 0.5–4.5 V. The ECM deliberately never expects 0 V or 5 V from a good sensor, so it can tell a real reading from a broken wire.',
        ],
      },
      {
        h: 'Open, short, FMI 3 and FMI 4',
        p: [
          'J1939 reports a sensor circuit fault as an SPN (what parameter) and an FMI (how it failed). FMI 3 is "voltage above normal, or shorted to high source" and FMI 4 is "voltage below normal, or shorted to low source". For a pull-up circuit, an open signal or return wire, or an unplugged sensor, lets the pull-up pull the signal to 5 V: FMI 3. A signal wire shorted to ground pulls it to 0 V: FMI 4. Some inputs use a pull-down instead, which reverses which fault gives which FMI, so always read the code description.',
          'This gives a fast test that proves the harness and the ECM. With the code set and the key on, unplug the sensor: the code or reading should go to the open state (FMI 3 on a pull-up input). Then jumper the signal pin to the return pin at the harness connector with a fused jumper: it should go to the short state (FMI 4). If the reading follows your jumper, the wiring and ECM are good and the sensor is at fault. If it does not, the fault is in the harness or the ECM.',
          'A shorted 5 V reference, or one sensor shorting its reference to ground internally, takes down every sensor on that reference at once. Several unrelated sensor codes setting together is the classic sign. Unplug the sensors on that reference one at a time until the reference voltage comes back.',
        ],
      },
      {
        h: 'Speed and position sensors',
        p: [
          'Magnetic (variable reluctance) sensors are a coil around a permanent magnet. A toothed wheel passing the tip changes the magnetic field and induces an AC voltage whose amplitude and frequency both rise with speed. They need no power and have two wires; ABS wheel speed sensors are the common truck example, and they need the correct air gap to the tone ring. Test them for resistance (often in the range of about 1–2.5 kΩ for ABS sensors; use the maker\'s figure), for shorts to ground, and for AC output while the wheel is turned.',
          'Hall-effect sensors contain a semiconductor that switches when a magnetic field passes. They have three wires (supply, signal and ground), need power, and output a square wave that is the same height at any speed and works down to zero speed, which is why they are used for many cam and crank position sensors. Test the supply and ground first, then look for the signal switching between near 0 V and near the supply as the target passes, ideally with a graphing meter or scope.',
        ],
      },
    ],
    specs: [
      { item: 'Silicon diode forward drop', value: '≈ 0.6–0.7 V' },
      { item: 'LED forward drop', value: '≈ 1.8–2.2 V red/amber · ≈ 3 V white/blue' },
      { item: 'LED resistor', value: 'R = (Vsupply − Vf) ÷ I' },
      { item: 'Time constant', value: 'τ = R × C · 63 % after 1 τ · ≈ 99 % after 5 τ' },
      { item: 'Sensor reference', value: '5 V regulated, with a dedicated sensor return' },
      { item: 'Normal 3-wire signal range', value: '≈ 0.5–4.5 V' },
      { item: 'FMI 3 / FMI 4', value: 'Voltage above normal or shorted high / below normal or shorted low' },
    ],
    procedures: [
      {
        id: 'diode-test',
        title: 'Test a diode with diode-test mode',
        purpose: 'Check a diode (relay suppression diode, isolation diode, rectifier) for open or short.',
        tools: ['DMM with diode test'],
        steps: [
          { text: 'Power off. Isolate at least one end of the diode so no other path is in parallel.' },
          { text: 'Red lead on the anode, black on the cathode (banded end): a good silicon diode reads about 0.4–0.7 V.' },
          { text: 'Reverse the leads: a good diode reads OL.' },
          { text: 'Near 0 V both ways: shorted. OL both ways: open.' },
        ],
      },
      {
        id: 'sensor-jumper',
        title: 'Prove a 2-wire sensor circuit with the unplug and jumper test',
        purpose: 'Decide whether a temperature sensor code is the sensor, the harness or the ECM.',
        tools: ['Scan tool', 'DMM', 'Fused jumper (about 3 A) with the correct terminal probes'],
        steps: [
          { text: 'Key on. Read the sensor value and code on the scan tool, and measure the signal voltage at the sensor connector (back-probe signal to return).' },
          { text: 'Unplug the sensor. With a pull-up input the signal rises to about 5 V and the reading goes to its extreme cold value (FMI 3).', caution: 'Use proper terminal probes; spreading a female terminal with a meter lead creates a new intermittent fault.' },
          { text: 'Jumper signal to return at the harness connector. The signal falls to near 0 V and the reading goes to its extreme hot value (FMI 4).' },
          { text: 'If both happen, the harness and ECM are good: test or replace the sensor. If not, voltage-drop and check the harness for opens and shorts back to the ECM.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Coolant temperature reads −40 °F/°C, SPN 110 FMI 3', causes: ['Sensor unplugged', 'Open signal or return wire', 'Open sensor'], checks: ['Unplug-and-jumper test', 'Check terminals for corrosion'], codes: ['SPN 110 FMI 3'] },
      { symptom: 'Coolant temperature pegged hot, SPN 110 FMI 4', causes: ['Signal wire shorted to ground', 'Shorted sensor'], checks: ['Unplug the sensor: if the reading does not change, the short is in the harness'], codes: ['SPN 110 FMI 4'] },
      { symptom: 'Several sensor codes at once (pedal, boost, oil pressure)', causes: ['Shared 5 V reference shorted to ground'], checks: ['Measure the reference; unplug sensors on that reference one at a time'], codes: ['Multiple FMI 4 or reference supply codes'] },
      { symptom: 'Battery drains overnight; alternator diode suspected', causes: ['Shorted rectifier diode'], checks: ['Parasitic draw test with the alternator output disconnected', 'AC ripple test running'] },
      { symptom: 'Turn signals flash fast after LED lamps fitted', causes: ['Flasher senses low current as a failed bulb'], checks: ['Fit an LED-compatible flasher or the specified load resistors'] },
    ],
    terms: [
      { term: 'Forward bias', def: 'Anode more positive than cathode: the diode conducts.' },
      { term: 'Zener diode', def: 'A diode made to conduct in reverse at a set voltage, used to regulate or clamp.' },
      { term: 'Rectifier', def: 'Diodes that change AC to DC, as in an alternator.' },
      { term: 'Time constant (τ)', def: 'R × C: the time for a capacitor to reach 63 % of its final voltage through a resistor.' },
      { term: 'NTC thermistor', def: 'A resistor whose resistance falls as its temperature rises.' },
      { term: 'Pull-up resistor', def: 'A resistor from a reference voltage to an input, which sets the input high when the sensor is open.' },
      { term: 'Voltage divider', def: 'Two resistances in series that split a voltage in proportion to their values.' },
      { term: 'Hall-effect sensor', def: 'A powered 3-wire sensor that switches a square-wave signal as a magnetic field passes.' },
    ],
    quiz: [
      { q: 'A silicon diode tested with red on the anode reads 0.62 V and reversed reads OL. It is:', choices: ['Shorted', 'Open', 'Good', 'A Zener'], answer: 2, why: 'A forward drop one way and OL the other is a good diode.' },
      { q: 'An amber LED (2 V) is to run at 20 mA from 14 V. The resistor is:', choices: ['100 Ω', '600 Ω', '700 Ω', '2 kΩ'], answer: 1, why: 'R = (14 − 2) ÷ 0.02 = 600 Ω.' },
      { q: 'A 10 kΩ resistor and 1000 µF capacitor have a time constant of:', choices: ['0.1 s', '1 s', '10 s', '100 s'], answer: 2, why: 'τ = 10 000 × 0.001 = 10 s.' },
      { q: 'After one time constant of charging, a capacitor is at about:', choices: ['37 %', '50 %', '63 %', '99 %'], answer: 2, why: '1 − e⁻¹ ≈ 63 %.' },
      { q: 'An ECM feeds 5 V through a 2.5 kΩ pull-up to a coolant sensor reading 2.5 kΩ. The signal is:', choices: ['0 V', '2.5 V', '5 V', '1.25 V'], answer: 1, why: 'Equal resistances split the 5 V in half.' },
      { q: 'As the engine warms, an NTC coolant sensor signal voltage:', choices: ['Rises', 'Falls', 'Stays the same', 'Goes to 5 V'], answer: 1, why: 'Its resistance falls, so its share of the divider voltage falls.' },
      { q: 'A coolant sensor is unplugged on a pull-up input. The ECM sets:', choices: ['FMI 4', 'FMI 3', 'FMI 2', 'No code'], answer: 1, why: 'The pull-up drives the signal to 5 V: voltage above normal.' },
      { q: 'Pedal, boost and oil pressure codes all set at once. The first thing to check is:', choices: ['Each sensor individually', 'The shared 5 V reference', 'The batteries', 'The CAN bus terminators'], answer: 1, why: 'Sensors sharing a shorted reference all fail together.' },
      { q: 'A Hall-effect sensor differs from a magnetic (VR) sensor because it:', choices: ['Needs no power', 'Has two wires', 'Needs power and gives a square wave even at very low speed', 'Makes more voltage at high speed'], answer: 2, why: 'Hall sensors are powered and switch; VR sensors generate AC that grows with speed.' },
      { q: 'Unplugging a sensor makes the reading go to 5 V; jumping signal to return makes it 0 V. The fault is:', choices: ['In the harness', 'In the ECM', 'In the sensor', 'The 5 V reference'], answer: 2, why: 'The ECM and harness respond correctly, so the sensor is bad.' },
    ],
    sources: ['openstax-up2', 'sae-j1939', 'oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Sensor, diode and capacitor benches', href: '#circuits' }, { label: 'Scan tool: sensor codes', href: '#scan' }],
  },
];
